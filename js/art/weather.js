/**
 * 天气与粒子
 * 只有雪、雾、暖色光尘，没有火花与爆炸。
 */

import { rgba, glow, ellipse } from '../core/draw.js';
import { C } from './palette.js';

export class SnowField {
  constructor(w, h, count, opts = {}) {
    this.w = w;
    this.h = h;
    this.wind = opts.wind || 0;
    this.speed = opts.speed || 1;
    this.size = opts.size || 1;
    this.flakes = [];
    for (let i = 0; i < count; i += 1) {
      this.flakes.push(this.makeFlake(true));
    }
  }

  makeFlake(spread) {
    return {
      x: Math.random() * this.w,
      y: spread ? Math.random() * this.h : -20,
      r: (1.2 + Math.random() * 2.6) * this.size,
      vy: (26 + Math.random() * 58) * this.speed,
      drift: 10 + Math.random() * 26,
      phase: Math.random() * Math.PI * 2,
      freq: 0.5 + Math.random() * 1.1,
      alpha: 0.3 + Math.random() * 0.55,
    };
  }

  update(dt) {
    for (let i = 0; i < this.flakes.length; i += 1) {
      const f = this.flakes[i];
      f.phase += dt * f.freq;
      f.y += f.vy * dt;
      f.x += (Math.sin(f.phase) * f.drift + this.wind) * dt;
      if (f.y > this.h + 12 || f.x < -30 || f.x > this.w + 30) {
        this.flakes[i] = this.makeFlake(false);
      }
    }
  }

  render(g) {
    g.save();
    for (let i = 0; i < this.flakes.length; i += 1) {
      const f = this.flakes[i];
      g.globalAlpha = f.alpha;
      ellipse(g, f.x, f.y, f.r, f.r, C.snow);
    }
    g.restore();
  }
}

export class MistField {
  constructor(w, h, opts = {}) {
    this.w = w;
    this.h = h;
    this.puffs = [];
    const count = opts.count || 6;
    for (let i = 0; i < count; i += 1) {
      this.puffs.push({
        x: Math.random() * w,
        y: (opts.baseY || h * 0.5) + Math.random() * h * 0.25,
        r: w * (0.22 + Math.random() * 0.3),
        vx: (6 + Math.random() * 12) * (opts.dir || 1),
        alpha: 0.05 + Math.random() * 0.07,
      });
    }
  }

  update(dt) {
    for (let i = 0; i < this.puffs.length; i += 1) {
      const p = this.puffs[i];
      p.x += p.vx * dt;
      if (p.x - p.r > this.w) p.x = -p.r;
      if (p.x + p.r < 0) p.x = this.w + p.r;
    }
  }

  render(g) {
    g.save();
    for (let i = 0; i < this.puffs.length; i += 1) {
      const p = this.puffs[i];
      glow(g, p.x, p.y, p.r, C.snowSoft, p.alpha);
    }
    g.restore();
  }
}

/** 暖色光尘，用于室内与第四幕 */
export class LightDust {
  constructor(w, h, count = 18) {
    this.particles = [];
    for (let i = 0; i < count; i += 1) {
      this.particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.5 + Math.random() * 2.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.2 + Math.random() * 0.5,
        rise: 4 + Math.random() * 10,
        alpha: 0.15 + Math.random() * 0.35,
      });
    }
  }

  update(dt, h) {
    for (let i = 0; i < this.particles.length; i += 1) {
      const p = this.particles[i];
      p.phase += dt * p.speed;
      p.y -= p.rise * dt;
      p.x += Math.sin(p.phase) * 6 * dt;
      if (p.y < -10) {
        p.y = h + 10;
        p.x = Math.random() * (h * 2);
      }
    }
  }

  render(g) {
    g.save();
    for (let i = 0; i < this.particles.length; i += 1) {
      const p = this.particles[i];
      g.globalAlpha = p.alpha * (0.6 + Math.sin(p.phase) * 0.4);
      glow(g, p.x, p.y, p.r * 6, C.lamp, 0.9);
    }
    g.restore();
  }
}

/** 远处灯光的一闪一闪 */
export function drawTwinkle(g, x, y, r, t, seed, color = C.lamp) {
  const tw = 0.55 + Math.sin(t * 1.4 + seed) * 0.25 + Math.sin(t * 3.1 + seed * 2) * 0.1;
  glow(g, x, y, r * 2.4, color, 0.35 * tw);
  ellipse(g, x, y, r, r, rgba(color, 0.75 + tw * 0.2));
}
