/**
 * 柔和按钮
 * 按下只做轻微收拢，松手回弹，不做弹跳与抖动。
 */

import {
  fillRound, rgba, glow, text, softShadow, clearShadow,
} from '../core/draw.js';
import { damp } from '../core/ease.js';
import { C } from '../art/palette.js';

export class SoftButton {
  constructor(opts = {}) {
    this.x = opts.x || 0;
    this.y = opts.y || 0;
    this.w = opts.w || 320;
    this.h = opts.h || 104;
    this.label = opts.label || '';
    this.onTap = opts.onTap || (() => {});
    this.tone = opts.tone || C.brick;
    this.textColor = opts.textColor || '#FFF6E8';
    this.visible = true;
    this.enabled = true;
    this.pressed = false;
    this.scale = 1;
    this.appear = opts.appear === undefined ? 0 : opts.appear;
    this.hoverGlow = 0;
  }

  update(dt, time = 0) {
    this.scale = damp(this.scale, this.pressed ? 0.955 : 1, 16, dt);
    if (this.appear < 1) this.appear = Math.min(1, this.appear + dt * 2.2);
    this.hoverGlow = 0.72 + Math.sin(time * 1.5) * 0.28;
  }

  hit(p) {
    return (
      p.x >= this.x - this.w / 2 &&
      p.x <= this.x + this.w / 2 &&
      p.y >= this.y - this.h / 2 &&
      p.y <= this.y + this.h / 2
    );
  }

  pointer(type, points) {
    if (!this.visible || !this.enabled) return false;
    const p = points && points[0];
    if (!p) return false;

    if (type === 'start') {
      if (this.hit(p)) {
        this.pressed = true;
        return true;
      }
    } else if (type === 'move') {
      if (this.pressed && !this.hit(p)) this.pressed = false;
    } else if (type === 'end') {
      if (this.pressed) {
        this.pressed = false;
        if (this.hit(p)) {
          this.onTap();
          return true;
        }
      }
    }
    return false;
  }

  render(g) {
    if (!this.visible) return;
    const ease = 0.88 + 0.12 * this.appear;
    const w = this.w * this.scale * ease;
    const h = this.h * this.scale * ease;
    const x = this.x - w / 2;
    const y = this.y - h / 2;

    g.save();
    g.globalAlpha = this.appear;

    glow(g, this.x, this.y, this.w * 0.82, this.tone, (this.pressed ? 0.16 : 0.3) * this.hoverGlow);

    softShadow(g, rgba('#8A5A3C', 0.28), 24, 9);
    fillRound(g, x, y, w, h, h / 2, this.tone);
    clearShadow(g);

    // 顶部柔光
    g.save();
    fillRound(g, x, y, w, h, h / 2);
    g.clip();
    g.fillStyle = rgba('#FFFFFF', 0.18);
    g.beginPath();
    g.ellipse(this.x, y + h * 0.18, w * 0.42, h * 0.3, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    text(g, this.label, this.x, this.y + 1, {
      size: this.h * 0.4,
      color: this.textColor,
      weight: '500',
    });
    g.restore();
  }
}

/** 一段自动淡入的提示文字 */
export function drawHint(g, str, x, y, alpha, opts = {}) {
  g.save();
  g.globalAlpha = alpha;
  text(g, str, x, y, {
    size: opts.size || 26,
    color: opts.color || rgba(C.textLight, 0.9),
    weight: '400',
  });
  g.restore();
}
