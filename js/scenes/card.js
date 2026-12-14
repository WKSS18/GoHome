/**
 * 纪念卡
 * 把这一趟的路程、带回去的东西和疲惫都收进一张卡里。
 */

import { Scene } from '../core/scene.js';
import { view } from '../platform.js';
import { state, fatigueLevel } from '../data/state.js';
import { itemById } from '../data/items.js';
import { C } from '../art/palette.js';
import {
  drawNightSky, drawVillageFar, drawSnowGround, finishFrame,
} from '../art/scenery.js';
import {
  fillRound, roundRect, rgba, glow, text, ellipse, softShadow, clearShadow,
} from '../core/draw.js';
import { easeOutCubic } from '../core/ease.js';
import { SoftButton } from '../ui/button.js';
import { drawItemIcon } from '../ui/icons.js';

export default class CardScene extends Scene {
  constructor(game) {
    super(game);
    const w = view.width;
    const h = view.height;
    this.w = w;
    this.h = h;

    this.cardW = Math.min(580, w * 0.82);
    this.cardH = Math.min(880, h * 0.72);
    this.cardX = (w - this.cardW) / 2;
    this.cardY = (h - this.cardH) / 2 - h * 0.03;

    this.reveal = 0;

    this.button = new SoftButton({
      x: w / 2,
      y: Math.round(h * 0.93),
      w: 300,
      h: 92,
      label: '再走一次',
      tone: C.brick,
      onTap: () => this.game.goTo('title'),
    });
    this.button.appear = 0;
  }

  enter() {
    this.reveal = 0;
  }

  summary() {
    const n = state.luggage.length;
    if (state.fatigue < 30 && n >= 4) return '这一趟，你带回了很多东西，也没把自己弄太累。';
    if (state.fatigue < 30) return '路不算远，你到得挺轻松。';
    if (state.fatigue < 65) return '有点累，但门一开就值了。';
    return '你几乎是撑着到的。可你还是到了。';
  }

  pointer(type, points) {
    if (this.reveal < 0.8) return;
    this.button.pointer(type, points);
  }

  update(dt) {
    super.update(dt);
    this.reveal = Math.min(1, this.reveal + dt * 1.1);
    this.button.update(dt, this.time);
    if (this.reveal > 0.9) this.button.appear = Math.min(1, this.button.appear + dt * 2);
  }

  render(g) {
    const { w, h, time } = this;
    const r = easeOutCubic(this.reveal);

    g.fillStyle = '#2B221C';
    g.fillRect(0, 0, w, h);
    glow(g, w / 2, h * 0.5, w * 0.9, C.lamp, 0.1 * r);

    g.save();
    g.globalAlpha = r;
    g.translate(0, (1 - r) * 40);

    softShadow(g, rgba('#000000', 0.4), 46, 18);
    fillRound(g, this.cardX, this.cardY, this.cardW, this.cardH, 26, '#FBF6EF');
    clearShadow(g);

    roundRect(g, this.cardX + 14, this.cardY + 14, this.cardW - 28, this.cardH - 28, 20);
    g.strokeStyle = rgba('#B08F6E', 0.35);
    g.lineWidth = 1.5;
    g.stroke();

    const cx = this.cardX + this.cardW / 2;
    const top = this.cardY + 74;

    text(g, '回 家', cx, top, { size: 56, color: C.text, weight: '600' });
    fillRound(g, cx - 40, top + 40, 80, 2, 1, rgba('#B08F6E', 0.4));
    text(g, '腊月廿八 · 除夕前夜', cx, top + 76, { size: 22, color: C.textLight });

    // 插画
    const artY = top + 112;
    const artH = this.cardH * 0.3;
    const artX = this.cardX + 40;
    const artW = this.cardW - 80;

    g.save();
    roundRect(g, artX, artY, artW, artH, 16);
    g.clip();
    g.translate(artX, artY);
    drawNightSky(g, artW, artH, artH * 0.66, time);
    drawVillageFar(g, artW, artH * 0.66, time);
    drawSnowGround(g, artW, artH, artH * 0.66);
    g.restore();

    // 数据行
    const rowY = artY + artH + 68;
    const cols = 3;
    const colW = (this.cardW - 80) / cols;
    const left = this.cardX + 40;
    const level = fatigueLevel();

    const stats = [
      { value: `${state.luggage.length}`, label: '件带回去' },
      { value: `${state.leftBehind.length}`, label: '件下次带' },
      { value: level.label, label: '疲惫', color: level.color },
    ];

    for (let i = 0; i < cols; i += 1) {
      const x = left + colW * i + colW / 2;
      text(g, stats[i].value, x, rowY, {
        size: 38, color: stats[i].color || C.text, weight: '600',
      });
      text(g, stats[i].label, x, rowY + 36, { size: 20, color: C.textLight });
    }

    // 带回去的东西
    const iconY = rowY + 100;
    const shown = state.luggage.slice(0, 5);
    if (shown.length > 0) {
      const gap = 62;
      const startX = cx - ((shown.length - 1) * gap) / 2;
      for (let i = 0; i < shown.length; i += 1) {
        const item = itemById(shown[i]);
        if (!item) continue;
        ellipse(g, startX + i * gap, iconY, 26, 26, rgba('#F1E3D0', 0.9));
        drawItemIcon(g, item.icon, startX + i * gap, iconY, 34);
      }
    }

    text(g, this.summary(), cx, iconY + 84, { size: 24, color: C.text });
    text(g, '—— 到家了', cx, this.cardY + this.cardH - 54, {
      size: 22, color: rgba('#B08F6E', 0.9),
    });

    g.restore();

    this.button.render(g);
    finishFrame(g, w, h, 0.26);
  }
}
