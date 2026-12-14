/**
 * 第二幕：收拾行李
 * 行李箱只有 12 格，装不下的进「下次带」清单，不是丢弃。
 */

import { Scene } from '../core/scene.js';
import { view } from '../platform.js';
import { state } from '../data/state.js';
import { ITEMS, LUGGAGE_COLS, LUGGAGE_ROWS, itemById } from '../data/items.js';
import { C } from '../art/palette.js';
import { SnowField } from '../art/weather.js';
import {
  drawRoomWalls, drawWindow, drawLuggage, finishFrame,
} from '../art/scenery.js';
import {
  fillRound, roundRect, rgba, glow, text, softShadow, clearShadow,
} from '../core/draw.js';
import { damp, clamp, easeOutCubic } from '../core/ease.js';
import { SoftButton } from '../ui/button.js';
import { drawItemIcon } from '../ui/icons.js';

const CELL = 86;
const GAP = 10;
const PAD = 26;

export default class PackingScene extends Scene {
  constructor(game) {
    super(game);
    const w = view.width;
    const h = view.height;
    this.w = w;
    this.h = h;

    this.gridW = LUGGAGE_COLS * CELL + (LUGGAGE_COLS - 1) * GAP;
    this.gridH = LUGGAGE_ROWS * CELL + (LUGGAGE_ROWS - 1) * GAP;
    this.boxW = this.gridW + PAD * 2;
    this.boxH = this.gridH + PAD * 2 + 18;
    this.boxX = w / 2 - this.boxW / 2;
    this.boxY = Math.round(h * 0.155);

    this.itemTop = Math.round(h * 0.545);
    this.itemW = 128;
    this.itemH = 150;
    this.itemGap = 12;

    this.snow = new SnowField(w, h, 24, { speed: 0.55 });
    this.button = new SoftButton({
      x: w / 2,
      y: Math.round(h * 0.9),
      w: 340,
      h: 96,
      label: '合上箱子',
      onTap: () => this.finish(),
    });

    this.reset();
  }

  reset() {
    this.grid = [];
    for (let r = 0; r < LUGGAGE_ROWS; r += 1) {
      this.grid.push(new Array(LUGGAGE_COLS).fill(null));
    }

    const startX = (this.w - (5 * this.itemW + 4 * this.itemGap)) / 2;
    this.cards = ITEMS.map((item, i) => ({
      id: item.id,
      x: startX + (i % 5) * (this.itemW + this.itemGap),
      y: this.itemTop + Math.floor(i / 5) * (this.itemH + this.itemGap),
      placed: false,
      pop: 0,
    }));

    this.drag = null;
    this.toast = null;
    this.toastT = 0;
    this.backpackIntro = 0;
  }

  enter() {
    this.reset();
  }

  showToast(str) {
    this.toast = str;
    this.toastT = 0;
  }

  cardAt(p) {
    if (p.y < this.itemTop - 20) return null;
    for (let i = 0; i < this.cards.length; i += 1) {
      const c = this.cards[i];
      if (c.placed) continue;
      if (p.x >= c.x && p.x <= c.x + this.itemW && p.y >= c.y && p.y <= c.y + this.itemH) {
        return c;
      }
    }
    return null;
  }

  inBox(p) {
    return p.x >= this.boxX && p.x <= this.boxX + this.boxW && p.y >= this.boxY && p.y <= this.boxY + this.boxH;
  }

  tryPlace(id) {
    const item = itemById(id);
    if (!item) return false;

    for (let r = 0; r < LUGGAGE_ROWS; r += 1) {
      for (let c = 0; c < LUGGAGE_COLS; c += 1) {
        if (item.cells === 1) {
          if (!this.grid[r][c]) {
            this.grid[r][c] = id;
            return true;
          }
        } else if (c + 1 < LUGGAGE_COLS && !this.grid[r][c] && !this.grid[r][c + 1]) {
          this.grid[r][c] = id;
          this.grid[r][c + 1] = id;
          return true;
        }
      }
    }
    return false;
  }

  usedCells() {
    let n = 0;
    for (let r = 0; r < LUGGAGE_ROWS; r += 1) {
      for (let c = 0; c < LUGGAGE_COLS; c += 1) {
        if (this.grid[r][c]) n += 1;
      }
    }
    return n;
  }

  finish() {
    const placed = [];
    const left = [];
    this.cards.forEach((c) => {
      if (c.placed) placed.push(c.id);
      else left.push(c.id);
    });
    state.luggage = placed;
    state.leftBehind = left;
    this.game.goTo('drive');
  }

  pointer(type, points) {
    const p = points && points[0];
    if (!p) return;

    if (type === 'start') {
      const card = this.cardAt(p);
      if (card) {
        this.drag = {
          id: card.id,
          x: p.x,
          y: p.y,
        };
        return;
      }
    } else if (type === 'move') {
      if (this.drag) {
        this.drag.x = p.x;
        this.drag.y = p.y;
      }
      return;
    } else if (type === 'end') {
      if (this.drag) {
        const id = this.drag.id;
        this.drag = null;
        if (this.inBox(p)) {
          if (this.tryPlace(id)) {
            const card = this.cards.find((c) => c.id === id);
            if (card) {
              card.placed = true;
              card.pop = 0;
            }
          } else {
            this.showToast('箱子满了，这个下次带');
          }
        }
        return;
      }
    }

    this.button.pointer(type, points);
  }

  update(dt) {
    super.update(dt);
    this.snow.update(dt);
    this.button.update(dt, this.time);
    this.toastT += dt;
    this.backpackIntro = Math.min(1, this.backpackIntro + dt * 1.5);

    for (let i = 0; i < this.cards.length; i += 1) {
      if (this.cards[i].pop < 1) this.cards[i].pop = Math.min(1, this.cards[i].pop + dt * 4);
    }
  }

  render(g) {
    const { w, h } = this;
    const t = this.time;

    drawRoomWalls(g, w, h, { floorY: h * 0.82 });
    drawWindow(g, w * 0.08, h * 0.045, 150, 190, t);
    this.snow.render(g);

    // 顶部说明
    g.save();
    g.globalAlpha = 0.92;
    text(g, '带点什么回去', w / 2, h * 0.062, {
      size: 34, color: C.text, weight: '500',
    });
    text(g, `箱子只有 12 格 · 已用 ${this.usedCells()}`, w / 2, h * 0.062 + 42, {
      size: 22, color: C.textLight,
    });
    g.restore();

    this.renderBox(g, t);

    // 物品卡片
    for (let i = 0; i < this.cards.length; i += 1) {
      const c = this.cards[i];
      if (c.placed) continue;
      if (this.drag && this.drag.id === c.id) continue;
      this.renderCard(g, c, t);
    }

    // 拖拽中的卡片
    if (this.drag) {
      const item = itemById(this.drag.id);
      if (item) {
        g.save();
        g.globalAlpha = 0.94;
        this.drawCardBody(g, this.drag.x - this.itemW / 2, this.drag.y - this.itemH / 2, item, 1.04);
        g.restore();

        if (item.hint) {
          text(g, item.hint, w / 2, this.boxY - 26, {
            size: 24, color: rgba('#8A6F58', 0.9),
          });
        }
      }
    }

    // 提示条
    if (this.toast && this.toastT < 2.2) {
      const a = clamp(Math.min(this.toastT / 0.2, (2.2 - this.toastT) / 0.4), 0, 1);
      g.save();
      g.globalAlpha = a;
      const tw = 400;
      softShadow(g, rgba('#6B5A50', 0.16), 18, 6);
      fillRound(g, w / 2 - tw / 2, h * 0.475, tw, 66, 33, rgba('#FFFDF8', 0.96));
      clearShadow(g);
      text(g, this.toast, w / 2, h * 0.475 + 34, { size: 24, color: C.text });
      g.restore();
    }

    this.button.render(g);
    finishFrame(g, w, h, 0.16);
  }

  renderBox(g, t) {
    const { boxX, boxY, boxW, boxH } = this;
    const active = this.drag && this.drag.y < this.boxY + this.boxH && this.drag.y > this.boxY - 60;

    softShadow(g, rgba('#6B5A50', 0.2), 26, 12);
    fillRound(g, boxX, boxY, boxW, boxH, 26, '#B98A5E');
    clearShadow(g);

    fillRound(g, boxX + PAD * 0.55, boxY + PAD * 0.55, boxW - PAD * 1.1, boxH - PAD * 1.1, 20, '#E8D9C4');

    // 格子
    const gx = boxX + PAD;
    const gy = boxY + PAD;
    for (let r = 0; r < LUGGAGE_ROWS; r += 1) {
      for (let c = 0; c < LUGGAGE_COLS; c += 1) {
        const x = gx + c * (CELL + GAP);
        const y = gy + r * (CELL + GAP);
        const id = this.grid[r][c];
        if (!id) {
          roundRect(g, x, y, CELL, CELL, 12);
          g.strokeStyle = rgba('#B08F6E', 0.32);
          g.lineWidth = 2;
          g.setLineDash([7, 8]);
          g.stroke();
          g.setLineDash([]);
        }
      }
    }

    // 已放置物品
    for (let r = 0; r < LUGGAGE_ROWS; r += 1) {
      for (let c = 0; c < LUGGAGE_COLS; c += 1) {
        const id = this.grid[r][c];
        if (!id) continue;
        if (c > 0 && this.grid[r][c - 1] === id) continue;

        const item = itemById(id);
        const wide = item.cells;
        const x = gx + c * (CELL + GAP);
        const y = gy + r * (CELL + GAP);
        const bw = wide * CELL + (wide - 1) * GAP;

        fillRound(g, x, y, bw, CELL, 12, rgba('#FFFCF4', 0.94));
        drawItemIcon(g, item.icon, x + bw / 2, y + CELL * 0.4, 54);
        text(g, item.name, x + bw / 2, y + CELL * 0.8, { size: 19, color: C.textLight });
      }
    }

    if (active) {
      roundRect(g, boxX - 6, boxY - 6, boxW + 12, boxH + 12, 30);
      g.strokeStyle = rgba(C.amber, 0.65);
      g.lineWidth = 4;
      g.stroke();
      glow(g, boxX + boxW / 2, boxY + boxH / 2, boxW * 0.8, C.lamp, 0.1);
    }
  }

  renderCard(g, card, t) {
    const item = itemById(card.id);
    if (!item) return;
    const pop = easeOutCubic(card.pop);
    g.save();
    g.globalAlpha = 0.55 + pop * 0.45;
    this.drawCardBody(g, card.x, card.y - (1 - pop) * 8, item, 1);
    g.restore();
  }

  drawCardBody(g, x, y, item, scale) {
    const w = this.itemW;
    const h = this.itemH;
    const sx = x + (w * (1 - scale)) / 2;
    const sy = y + (h * (1 - scale)) / 2;
    const sw = w * scale;
    const sh = h * scale;

    softShadow(g, rgba('#6B5A50', 0.14), 14, 5);
    fillRound(g, sx, sy, sw, sh, 18, '#FFFDF8');
    clearShadow(g);

    drawItemIcon(g, item.icon, sx + sw / 2, sy + sh * 0.38, 56);

    text(g, item.name, sx + sw / 2, sy + sh * 0.76, {
      size: 21, color: C.text, weight: '500',
    });
    text(g, item.cells === 2 ? '占 2 格' : '占 1 格', sx + sw / 2, sy + sh * 0.9, {
      size: 17, color: rgba('#8A786C', 0.85),
    });
  }
}
