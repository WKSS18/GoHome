/**
 * 第三幕：雪夜开车
 * 后视视角，左右拖动避让。撞到不掉命，只是更累；捡到热汤面能缓一缓。
 */

import { Scene } from '../core/scene.js';
import { view, vibrate } from '../platform.js';
import { state, addFatigue, fatigueLevel } from '../data/state.js';
import { C } from '../art/palette.js';
import { SnowField, MistField } from '../art/weather.js';
import {
  drawNightSky, drawFarHills, drawRoadsidePole, drawBareTree, finishFrame,
} from '../art/scenery.js';
import {
  fillRound, roundRect, rgba, glow, text, ellipse, softShadow, clearShadow, hGrad,
} from '../core/draw.js';
import { clamp, damp, easeOutCubic } from '../core/ease.js';
import { SoftButton } from '../ui/button.js';

const TOTAL_KM = 486;

export default class DriveScene extends Scene {
  constructor(game) {
    super(game);
    const w = view.width;
    const h = view.height;
    this.w = w;
    this.h = h;

    this.roadTop = Math.round(h * 0.4);
    this.roadBottom = Math.round(h * 0.99);
    this.roadTopW = w * 0.2;
    this.roadBottomW = w * 1.5;

    this.snow = new SnowField(w, h, 90, { speed: 1.5, size: 0.9 });
    this.mist = new MistField(w, h, { baseY: h * 0.4, count: 5, dir: 1 });

    this.btnAnswer = new SoftButton({
      x: w / 2 - 108,
      y: h * 0.56,
      w: 188,
      h: 84,
      label: '接',
      tone: C.pine,
      onTap: () => this.answerPhone(true),
    });
    this.btnIgnore = new SoftButton({
      x: w / 2 + 108,
      y: h * 0.56,
      w: 188,
      h: 84,
      label: '不接',
      tone: '#8A7A6E',
      onTap: () => this.answerPhone(false),
    });

    this.reset();
  }

  reset() {
    this.player = { x: 0, targetX: 0, bob: 0 };
    this.progress = 0;
    this.objects = [];
    this.spawnT = 0;
    this.spawnInterval = 1.5;
    this.speed = 1;
    this.speedBoost = 1;
    this.hitFlash = 0;
    this.shake = 0;
    this.toast = null;
    this.toastT = 0;
    this.dashScroll = 0;
    this.poleScroll = 0;
    this.called = false;
    this.phone = null;
    this.phoneMsg = null;
    this.phoneMsgT = 0;
    this.dragging = false;
    this.dragStartX = 0;
    this.playerStartX = 0;
    this.finished = false;
  }

  enter() {
    this.reset();
  }

  project(z) {
    const t = z * z;
    const y = this.roadTop + (this.roadBottom - this.roadTop) * t;
    const scale = 0.12 + 0.88 * t;
    const roadW = this.roadTopW + (this.roadBottomW - this.roadTopW) * t;
    return { y, scale, roadW };
  }

  answerPhone(yes) {
    this.phone = null;
    if (yes) {
      addFatigue(-12);
      state.choices.answered = true;
      this.phoneMsg = '妈：到哪儿了？路滑，慢点开。';
      this.speedBoost = 0.92;
    } else {
      addFatigue(6);
      state.choices.answered = false;
      this.phoneMsg = '你没接。屏幕暗下去，又亮了一下。';
      this.speedBoost = 1;
    }
    this.phoneMsgT = 0;
  }

  showToast(str) {
    this.toast = str;
    this.toastT = 0;
  }

  pointer(type, points) {
    const p = points && points[0];
    if (!p) return;

    if (this.phone) {
      this.btnAnswer.pointer(type, points);
      this.btnIgnore.pointer(type, points);
      return;
    }

    if (type === 'start') {
      this.dragging = true;
      this.dragStartX = p.x;
      this.playerStartX = this.player.targetX;
    } else if (type === 'move') {
      if (this.dragging) {
        const dx = (p.x - this.dragStartX) / (this.w * 0.36);
        this.player.targetX = clamp(this.playerStartX + dx, -0.86, 0.86);
      }
    } else if (type === 'end') {
      this.dragging = false;
    }
  }

  spawn() {
    const r = Math.random();
    const lane = (Math.random() - 0.5) * 1.5;
    if (r < 0.26) {
      this.objects.push({ type: 'noodle', x: lane, z: 0.02, spin: Math.random() * 6 });
    } else if (r < 0.55) {
      this.objects.push({ type: 'car', x: lane, z: 0.02, tint: Math.random() < 0.5 ? '#7E93A3' : '#8C7A6E' });
    } else {
      this.objects.push({ type: 'cone', x: lane, z: 0.02 });
    }
  }

  update(dt) {
    super.update(dt);
    this.snow.update(dt);
    this.mist.update(dt);
    this.toastT += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt * 3);
    this.shake = Math.max(0, this.shake - dt * 3.4);

    if (this.phone) {
      this.btnAnswer.update(dt, this.time);
      this.btnIgnore.update(dt, this.time);
      return;
    }

    if (this.phoneMsg) {
      this.phoneMsgT += dt;
      if (this.phoneMsgT > 3.4) {
        this.phoneMsg = null;
        this.phoneMsgT = 0;
      }
    }

    if (this.finished) {
      if (this.progress >= 1.06) this.game.goTo('home');
      this.progress = Math.min(1.06, this.progress + dt * 0.5);
      return;
    }

    this.player.targetX = clamp(this.player.targetX, -0.86, 0.86);
    this.player.x = damp(this.player.x, this.player.targetX, 9, dt);
    this.player.bob += dt * 6;

    this.progress += dt * 0.026 * this.speedBoost;
    this.speed = 1 + this.progress * 0.7;

    this.dashScroll = (this.dashScroll + dt * 0.85 * this.speed) % 1;
    this.poleScroll = (this.poleScroll + dt * 0.13 * this.speed) % 1;

    // 电话事件
    if (!this.called && this.progress > 0.42) {
      this.called = true;
      this.phone = { t: 0 };
      this.btnAnswer.appear = 0;
      this.btnIgnore.appear = 0;
      vibrate();
    }

    // 生成障碍
    this.spawnT += dt;
    this.spawnInterval = Math.max(0.62, 1.55 - this.progress * 0.9);
    if (this.spawnT > this.spawnInterval) {
      this.spawnT = 0;
      this.spawn();
    }

    // 更新对象
    for (let i = this.objects.length - 1; i >= 0; i -= 1) {
      const o = this.objects[i];
      o.z += dt * 0.42 * this.speed;
      if (o.z > 1.12) {
        this.objects.splice(i, 1);
        continue;
      }

      if (!o.hit && o.z > 0.9 && o.z < 1.02) {
        const dx = Math.abs(o.x - this.player.x);
        if (o.type === 'noodle') {
          if (dx < 0.26) {
            o.hit = true;
            addFatigue(-8);
            this.showToast('一碗热汤面');
            this.objects.splice(i, 1);
            continue;
          }
        } else if (dx < 0.24) {
          o.hit = true;
          addFatigue(7);
          this.speedBoost = 0.8;
          this.hitFlash = 1;
          this.shake = 1;
          vibrate();
          this.showToast(o.type === 'car' ? '蹭到了，慢下来' : '压过雪堆，滑了一下');
          this.objects.splice(i, 1);
          continue;
        }
      }
    }

    this.speedBoost = damp(this.speedBoost, 1, 1.2, dt);

    if (this.progress >= 1) {
      this.finished = true;
      this.progress = 1;
    }
  }

  render(g) {
    const { w, h, time } = this;
    const shakeX = this.shake > 0 ? Math.sin(time * 58) * 6 * this.shake : 0;
    const shakeY = this.shake > 0 ? Math.cos(time * 47) * 3 * this.shake : 0;

    g.save();
    g.translate(shakeX, shakeY);

    drawNightSky(g, w, h, this.roadTop + 30, time);
    drawFarHills(g, w, this.roadTop + 26, time);

    this.renderRoad(g);
    this.renderRoadside(g, time);
    this.renderObjects(g);
    this.renderPlayerCar(g, time);

    this.mist.render(g);
    this.snow.render(g);

    g.restore();

    this.renderHud(g);

    if (this.phone) this.renderPhone(g);
    else if (this.phoneMsg) this.renderPhoneMsg(g);

    if (this.toast && this.toastT < 2) {
      const a = clamp(Math.min(this.toastT / 0.2, (2 - this.toastT) / 0.5), 0, 1);
      g.save();
      g.globalAlpha = a;
      text(g, this.toast, w / 2, h * 0.34, {
        size: 28, color: rgba('#FFF4DE', 0.95), weight: '500',
      });
      g.restore();
    }

    if (this.hitFlash > 0.01) {
      g.fillStyle = rgba('#C25540', this.hitFlash * 0.1);
      g.fillRect(0, 0, w, h);
    }

    finishFrame(g, w, h, 0.32);
  }

  renderRoad(g) {
    const { w, roadTop, roadBottom, roadTopW, roadBottomW } = this;
    const cx = w / 2;

    // 远景薄雾
    const haze = g.createLinearGradient(0, roadTop - 40, 0, roadTop + 120);
    haze.addColorStop(0, rgba('#5E6E7C', 0));
    haze.addColorStop(0.6, rgba('#7E93A3', 0.28));
    haze.addColorStop(1, rgba('#7E93A3', 0));
    g.fillStyle = haze;
    g.fillRect(0, roadTop - 40, w, 170);

    // 路面
    g.beginPath();
    g.moveTo(cx - roadTopW / 2, roadTop);
    g.lineTo(cx + roadTopW / 2, roadTop);
    g.lineTo(cx + roadBottomW / 2, roadBottom);
    g.lineTo(cx - roadBottomW / 2, roadBottom);
    g.closePath();
    const roadGrad = g.createLinearGradient(0, roadTop, 0, roadBottom);
    roadGrad.addColorStop(0, '#3A434D');
    roadGrad.addColorStop(0.5, '#333B44');
    roadGrad.addColorStop(1, '#2A3138');
    g.fillStyle = roadGrad;
    g.fill();

    // 两侧雪坡
    g.beginPath();
    g.moveTo(0, roadTop + 6);
    g.lineTo(cx - roadTopW / 2, roadTop);
    g.lineTo(cx - roadBottomW / 2, roadBottom);
    g.lineTo(0, roadBottom);
    g.closePath();
    g.fillStyle = '#E4EDF3';
    g.fill();

    g.beginPath();
    g.moveTo(w, roadTop + 6);
    g.lineTo(cx + roadTopW / 2, roadTop);
    g.lineTo(cx + roadBottomW / 2, roadBottom);
    g.lineTo(w, roadBottom);
    g.closePath();
    g.fill();

    // 中线虚线
    const dashes = 12;
    for (let i = 0; i < dashes; i += 1) {
      const z = (i / dashes + this.dashScroll) % 1;
      if (z < 0.02) continue;
      const a = this.project(z);
      const b = this.project(Math.min(1, z + 0.045));
      const wHalf = 13 * a.scale;
      g.beginPath();
      g.moveTo(cx - wHalf, a.y);
      g.lineTo(cx + wHalf, a.y);
      g.lineTo(cx + wHalf * 1.5, b.y);
      g.lineTo(cx - wHalf * 1.5, b.y);
      g.closePath();
      g.fillStyle = rgba('#F0E2C4', 0.42 * (0.3 + z * 0.7));
      g.fill();
    }
  }

  renderRoadside(g, time) {
    const { w, roadTop, roadBottom, roadTopW, roadBottomW } = this;
    const cx = w / 2;
    const poles = 6;
    for (let i = 0; i < poles; i += 1) {
      const z = (i / poles + this.poleScroll) % 1;
      if (z < 0.04) continue;
      const p = this.project(z);
      const roadW = roadTopW + (roadBottomW - roadTopW) * z * z;
      const side = i % 2 === 0 ? -1 : 1;
      const x = cx + side * (roadW / 2 + 40 * p.scale + 26);
      if (x < -60 || x > w + 60) continue;
      drawRoadsidePole(g, w, x, p.y + 8, 0.24 + p.scale * 0.95);
    }

    const trees = 3;
    for (let i = 0; i < trees; i += 1) {
      const z = (i / trees + this.poleScroll * 0.82 + 0.4) % 1;
      if (z < 0.05) continue;
      const p = this.project(z);
      const roadW = roadTopW + (roadBottomW - roadTopW) * z * z;
      const side = i % 2 === 0 ? 1 : -1;
      const x = cx + side * (roadW / 2 + 74 * p.scale + 20);
      if (x < -80 || x > w + 80) continue;
      drawBareTree(g, x, p.y + 6, 0.3 + p.scale * 1.1, time);
    }
  }

  renderObjects(g) {
    const cx = this.w / 2;
    const sorted = this.objects.slice().sort((a, b) => a.z - b.z);

    for (let i = 0; i < sorted.length; i += 1) {
      const o = sorted[i];
      const p = this.project(o.z);
      const x = cx + o.x * (p.roadW / 2);
      const s = p.scale;

      if (o.type === 'noodle') {
        const flick = 0.8 + Math.sin(this.time * 3 + o.spin) * 0.2;
        glow(g, x, p.y - 26 * s, 90 * s * flick, C.lamp, 0.55);
        ellipse(g, x, p.y - 20 * s, 26 * s, 12 * s, '#F6E7D2');
        ellipse(g, x, p.y - 24 * s, 22 * s, 9 * s, '#FFF4DE');
        for (let k = 0; k < 3; k += 1) {
          glow(g, x + (k - 1) * 8 * s, p.y - 42 * s - k * 6 * s, 16 * s, C.snowSoft, 0.3);
        }
      } else if (o.type === 'car') {
        // 前车尾灯
        softShadow(g, rgba('#1F1A17', 0.3), 16 * s, 6 * s);
        fillRound(g, x - 62 * s, p.y - 92 * s, 124 * s, 96 * s, 18 * s, o.tint);
        clearShadow(g);
        fillRound(g, x - 46 * s, p.y - 84 * s, 92 * s, 46 * s, 10 * s, rgba('#28323B', 0.85));
        glow(g, x - 40 * s, p.y - 12 * s, 26 * s, '#E8664A', 0.7);
        glow(g, x + 40 * s, p.y - 12 * s, 26 * s, '#E8664A', 0.7);
        ellipse(g, x - 40 * s, p.y - 12 * s, 9 * s, 6 * s, '#F08060');
        ellipse(g, x + 40 * s, p.y - 12 * s, 9 * s, 6 * s, '#F08060');
      } else {
        // 雪堆路障
        softShadow(g, rgba('#6B5A50', 0.18), 12 * s, 4 * s);
        fillRound(g, x - 54 * s, p.y - 46 * s, 108 * s, 52 * s, 22 * s, '#EDF3F7');
        clearShadow(g);
        fillRound(g, x - 40 * s, p.y - 58 * s, 80 * s, 26 * s, 13 * s, '#FFFFFF');
      }
    }
  }

  renderPlayerCar(g, time) {
    const { w, h } = this;
    const cx = w / 2 + this.player.x * (this.roadBottomW / 2) * 0.82;
    const baseY = h * 0.94;
    const bob = Math.sin(this.player.bob) * 2.4;

    // 车下的雪地反光
    glow(g, cx, baseY + 10, 190, C.lamp, 0.14);

    // 车身
    softShadow(g, rgba('#1F1A17', 0.34), 26, 10);
    fillRound(g, cx - 132, baseY - 152 + bob, 264, 156, 34, C.brick);
    clearShadow(g);

    // 车顶高光
    g.save();
    roundRect(g, cx - 132, baseY - 152 + bob, 264, 156, 34);
    g.clip();
    fillRound(g, cx - 100, baseY - 150 + bob, 200, 56, 26, rgba('#FFFFFF', 0.13));
    g.restore();

    // 后窗
    fillRound(g, cx - 96, baseY - 138 + bob, 192, 74, 20, rgba('#2A3540', 0.9));
    fillRound(g, cx - 88, baseY - 132 + bob, 176, 62, 16, rgba('#465A6B', 0.7));

    // 尾灯
    const brake = this.speedBoost && this.speedBoost < 0.95 ? 1 : 0.72;
    glow(g, cx - 96, baseY - 44 + bob, 46 * brake, '#E8664A', 0.75);
    glow(g, cx + 96, baseY - 44 + bob, 46 * brake, '#E8664A', 0.75);
    fillRound(g, cx - 112, baseY - 54 + bob, 34, 18, 9, '#F08060');
    fillRound(g, cx + 78, baseY - 54 + bob, 34, 18, 9, '#F08060');

    // 车牌
    fillRound(g, cx - 34, baseY - 28 + bob, 68, 22, 6, rgba('#F6E7D2', 0.5));
  }

  renderHud(g) {
    const { w, h } = this;
    const remain = Math.max(0, Math.round(TOTAL_KM * (1 - Math.min(1, this.progress))));

    // 进度条
    const barW = w * 0.6;
    const barX = (w - barW) / 2;
    const barY = h * 0.075;
    fillRound(g, barX, barY, barW, 8, 4, rgba('#FFF4DE', 0.18));
    fillRound(g, barX, barY, barW * clamp(this.progress, 0, 1), 8, 4, rgba(C.lamp, 0.85));
    glow(g, barX + barW * clamp(this.progress, 0, 1), barY + 4, 40, C.lamp, 0.5);

    text(g, `还有 ${remain} 公里`, w / 2, barY + 44, {
      size: 26, color: rgba('#FFF4DE', 0.85), weight: '500',
    });

    // 疲惫值
    const level = fatigueLevel();
    const fx = 34;
    const fy = h * 0.075 + 2;
    fillRound(g, fx, fy, 148, 7, 3.5, rgba('#FFF4DE', 0.16));
    fillRound(g, fx, fy, 148 * (state.fatigue / 100), 7, 3.5, rgba(level.color, 0.95));
    text(g, level.label, fx + 74, fy + 34, {
      size: 20, color: rgba('#FFF4DE', 0.6),
    });
  }

  renderPhone(g) {
    const { w, h } = this;

    g.fillStyle = rgba('#1F1A17', 0.34);
    g.fillRect(0, 0, w, h);

    const pulse = 0.5 + Math.sin(this.time * 5) * 0.5;
    glow(g, w / 2, h * 0.4, 200 + pulse * 40, C.lamp, 0.22);

    text(g, '电话响了', w / 2, h * 0.38, {
      size: 30, color: rgba('#FFF4DE', 0.75),
    });
    text(g, '妈', w / 2, h * 0.44, {
      size: 62, color: '#FFF8EC', weight: '600',
    });

    this.btnAnswer.render(g);
    this.btnIgnore.render(g);
  }

  renderPhoneMsg(g) {
    const { w, h } = this;
    const a = clamp(Math.min(this.phoneMsgT / 0.3, (3.4 - this.phoneMsgT) / 0.6), 0, 1);
    g.save();
    g.globalAlpha = a * 0.95;
    const bw = 560;
    softShadow(g, rgba('#1F1A17', 0.3), 26, 8);
    fillRound(g, (w - bw) / 2, h * 0.14, bw, 78, 24, rgba('#2B3742', 0.82));
    clearShadow(g);
    text(g, this.phoneMsg, w / 2, h * 0.14 + 40, {
      size: 24, color: rgba('#FFF4DE', 0.92),
    });
    g.restore();
  }
}
