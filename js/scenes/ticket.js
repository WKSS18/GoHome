/**
 * 第一幕：抢票
 * 放票倒计时结束后车票开始滚动。抢不到也没有失败，只是多累一点。
 */

import { Scene } from '../core/scene.js';
import { view, vibrate } from '../platform.js';
import { state, addFatigue } from '../data/state.js';
import { C } from '../art/palette.js';
import { SnowField } from '../art/weather.js';
import {
  drawRoomWalls, drawWindow, drawDeskLamp, finishFrame,
} from '../art/scenery.js';
import {
  fillRound, roundRect, rgba, glow, text, softShadow, clearShadow, ellipse,
} from '../core/draw.js';
import { easeOutCubic, clamp } from '../core/ease.js';

const HOME_STATION = '青石桥';

const TRAINS = [
  { code: 'G1234', from: '北京西', to: HOME_STATION, dep: '08:12', dur: '4小时32分', correct: true },
  { code: 'G201', from: '北京南', to: '上海虹桥', dep: '08:20', dur: '5小时48分' },
  { code: 'K7721', from: '北京西', to: '广州', dep: '09:05', dur: '21小时07分' },
  { code: 'G87', from: '北京西', to: '西安北', dep: '07:45', dur: '5小时12分' },
  { code: 'D325', from: '北京南', to: '青岛北', dep: '08:36', dur: '4小时05分' },
  { code: 'G1739', from: '北京西', to: '成都东', dep: '09:18', dur: '7小时44分' },
];

const CARD_H = 156;
const CARD_GAP = 18;

export default class TicketScene extends Scene {
  constructor(game) {
    super(game);
    const w = view.width;
    const h = view.height;
    this.w = w;
    this.h = h;

    this.phoneW = 560;
    this.phoneH = Math.min(760, h * 0.56);
    this.phoneX = w / 2;
    this.phoneY = h * 0.5;
    this.screenX = this.phoneX - this.phoneW / 2 + 16;
    this.screenY = this.phoneY - this.phoneH / 2 + 16;
    this.screenW = this.phoneW - 32;
    this.screenH = this.phoneH - 32;

    this.snow = new SnowField(w, h, 26, { speed: 0.6 });
    this.reset();
  }

  reset() {
    // 打乱车次，保证正确票不在固定位置
    const pool = TRAINS.slice();
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = pool[i];
      pool[i] = pool[j];
      pool[j] = t;
    }

    const startY = this.screenY + 24;
    this.cards = pool.map((train, i) => ({
      train,
      y: startY + i * (CARD_H + CARD_GAP),
      alpha: 1,
      gone: false,
    }));

    this.scroll = 0;
    this.speed = 0;
    this.phase = 'ready';
    this.phaseT = 0;
    this.result = null;
    this.flash = 0;
  }

  enter() {
    this.reset();
  }

  cardAt(p) {
    if (p.x < this.screenX || p.x > this.screenX + this.screenW) return null;
    for (let i = 0; i < this.cards.length; i += 1) {
      const c = this.cards[i];
      if (c.gone) continue;
      if (p.y >= c.y && p.y <= c.y + CARD_H) return c;
    }
    return null;
  }

  pointer(type, points) {
    if (type !== 'end') return;
    const p = points && points[0];
    if (!p) return;

    if (this.phase === 'result') {
      if (this.phaseT > 0.6) this.game.goTo('packing');
      return;
    }

    if (this.phase !== 'rushing') return;

    const card = this.cardAt(p);
    if (!card) return;

    if (card.train.correct) {
      card.gone = true;
      this.win('ticket');
    } else {
      card.gone = true;
      this.flash = 1;
      addFatigue(6);
      vibrate();
      this.result = {
        title: `这趟不到${HOME_STATION}`,
        sub: `${card.train.code} 开往${card.train.to}`,
        tone: 'miss',
      };
    }
  }

  win(kind) {
    this.phase = 'result';
    this.phaseT = 0;
    if (kind === 'ticket') {
      this.result = {
        title: '抢到了',
        sub: `G1234 · 腊月廿八 08:12 · 二等座`,
        tone: 'win',
      };
      state.ticket = { code: 'G1234', dep: '08:12' };
    } else {
      addFatigue(18);
      this.result = {
        title: '只剩站票了',
        sub: '四个半小时，站着也行。',
        tone: 'stand',
      };
      state.ticket = { code: 'G1234', dep: '08:12', stand: true };
    }
  }

  update(dt) {
    super.update(dt);
    this.snow.update(dt);
    this.phaseT += dt;
    this.flash = Math.max(0, this.flash - dt * 3);

    if (this.phase === 'ready' && this.phaseT > 3.0) {
      this.phase = 'rushing';
      this.phaseT = 0;
      this.speed = 74;
    }

    if (this.phase === 'rushing') {
      this.speed = Math.min(340, this.speed + dt * 42);
      const dy = this.speed * dt;
      for (let i = 0; i < this.cards.length; i += 1) {
        this.cards[i].y -= dy;
      }

      // 正确那张滑出屏幕顶部 —— 只剩站票
      const correct = this.cards.find((c) => c.train.correct && !c.gone);
      if (correct && correct.y + CARD_H < this.screenY) {
        this.win('stand');
      }
    }

    if (this.phase === 'result' && this.phaseT > 2.4) {
      this.game.goTo('packing');
    }
  }

  render(g) {
    const { w, h } = this;
    const t = this.time;

    drawRoomWalls(g, w, h, { wallTop: '#3E3A38', wallBottom: '#4A443F', floorY: h * 0.74 });
    drawWindow(g, w * 0.16, h * 0.1, 200, 240, t);
    drawDeskLamp(g, w * 0.86, h * 0.72, t);
    this.snow.render(g);

    // 手机
    this.renderPhone(g, t);

    // 顶部说明
    g.save();
    g.globalAlpha = 0.9;
    text(g, '腊月廿八 · 放票', w / 2, h * 0.135, {
      size: 30, color: rgba(C.paperWarm, 0.82), weight: '500',
    });
    g.restore();

    // 结果提示
    if (this.phase === 'result' && this.result) {
      this.renderResult(g, t);
    } else if (this.phase === 'ready') {
      const left = Math.max(0, 3.0 - this.phaseT);
      g.save();
      g.globalAlpha = 0.9;
      text(g, `放票倒计时 ${Math.ceil(left)}`, w / 2, this.phoneY + this.phoneH / 2 + 56, {
        size: 28, color: rgba('#FFF4DE', 0.85),
      });
      text(g, `目的地：${HOME_STATION}`, w / 2, this.phoneY + this.phoneH / 2 + 100, {
        size: 24, color: rgba('#FFF4DE', 0.55),
      });
      g.restore();
    }

    finishFrame(g, w, h, 0.3);
  }

  renderPhone(g, t) {
    const { phoneX, phoneY, phoneW, phoneH, screenX, screenY, screenW, screenH } = this;

    glow(g, phoneX, phoneY, phoneW * 1.25, '#9FB8C9', 0.16 + this.flash * 0.1);

    softShadow(g, rgba('#1F1A17', 0.5), 46, 18);
    fillRound(g, phoneX - phoneW / 2, phoneY - phoneH / 2, phoneW, phoneH, 54, '#2A2523');
    clearShadow(g);

    // 屏幕
    fillRound(g, screenX, screenY, screenW, screenH, 42, '#FCF8F1');

    g.save();
    roundRect(g, screenX, screenY, screenW, screenH, 42);
    g.clip();

    // 屏幕内的车票列表
    for (let i = 0; i < this.cards.length; i += 1) {
      const c = this.cards[i];
      if (c.gone) continue;
      if (c.y + CARD_H < screenY - 20 || c.y > screenY + screenH + 20) continue;
      this.renderCard(g, c);
    }

    // 顶部渐隐，制造滚动进出感
    const topFade = g.createLinearGradient(0, screenY, 0, screenY + 46);
    topFade.addColorStop(0, rgba('#FCF8F1', 1));
    topFade.addColorStop(1, rgba('#FCF8F1', 0));
    g.fillStyle = topFade;
    g.fillRect(screenX, screenY, screenW, 46);

    const bottomFade = g.createLinearGradient(0, screenY + screenH - 56, 0, screenY + screenH);
    bottomFade.addColorStop(0, rgba('#FCF8F1', 0));
    bottomFade.addColorStop(1, rgba('#FCF8F1', 1));
    g.fillStyle = bottomFade;
    g.fillRect(screenX, screenY + screenH - 56, screenW, 56);

    if (this.flash > 0.01) {
      g.fillStyle = rgba('#C25540', this.flash * 0.16);
      g.fillRect(screenX, screenY, screenW, screenH);
    }

    g.restore();
  }

  renderCard(g, card) {
    const x = this.screenX + 18;
    const y = card.y;
    const w = this.screenW - 36;
    const train = card.train;

    softShadow(g, rgba('#8A7055', 0.14), 14, 5);
    fillRound(g, x, y, w, CARD_H, 22, '#FFFFFF');
    clearShadow(g);

    // 左侧出发时间
    text(g, train.dep, x + 28, y + 50, {
      size: 42, color: C.text, weight: '600', align: 'left',
    });
    text(g, train.code, x + 28, y + 88, {
      size: 22, color: C.textLight, align: 'left',
    });

    // 右侧线路
    text(g, train.to, x + w - 28, y + 44, {
      size: 34, color: train.correct ? C.brick : C.text, weight: '500', align: 'right',
    });
    text(g, `${train.from} 开`, x + w - 28, y + 80, {
      size: 21, color: C.textLight, align: 'right',
    });

    // 分隔线
    fillRound(g, x + 24, y + 106, w - 48, 2, 1, rgba('#8A7055', 0.14));
    text(g, `${train.dur} · 二等座 有票`, x + 28, y + 130, {
      size: 21, color: C.textLight, align: 'left',
    });

    // 正确车次的目的地加一点暖光，但不做显眼标记
    if (train.correct) {
      glow(g, x + w - 60, y + 44, 74, C.lamp, 0.16);
    }
  }

  renderResult(g, t) {
    const alpha = clamp(this.phaseT / 0.4, 0, 1);
    const { w, h } = this;

    g.save();
    g.globalAlpha = alpha;

    const boxW = 560;
    const boxH = 200;
    const bx = (w - boxW) / 2;
    const by = h * 0.5 - boxH / 2;

    softShadow(g, rgba('#1F1A17', 0.4), 40, 14);
    fillRound(g, bx, by, boxW, boxH, 32, rgba('#FCF8F1', 0.97));
    clearShadow(g);

    const toneColor = this.result.tone === 'win' ? C.brick : C.textLight;
    text(g, this.result.title, w / 2, by + 74, {
      size: 40, color: toneColor, weight: '600',
    });
    text(g, this.result.sub, w / 2, by + 128, {
      size: 24, color: C.textLight,
    });

    g.globalAlpha = alpha * 0.6;
    text(g, '轻点继续', w / 2, by + boxH - 26, { size: 20, color: C.textLight });
    g.restore();
  }
}
