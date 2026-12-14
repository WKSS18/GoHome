/**
 * 第四幕：到家
 * 不是关卡。推门、暖光、包饺子的父母，然后根据前三幕的选择播不同的对话。
 */

import { Scene } from '../core/scene.js';
import { view } from '../platform.js';
import { state, fatigueLevel } from '../data/state.js';
import { itemById } from '../data/items.js';
import { C } from '../art/palette.js';
import { SnowField, LightDust } from '../art/weather.js';
import {
  drawRoomWalls, drawWindow, drawTable, drawStove, finishFrame,
} from '../art/scenery.js';
import { drawMom, drawDad, drawHangingLamp } from '../art/people.js';
import {
  fillRound, roundRect, rgba, glow, text, ellipse, softShadow, clearShadow,
} from '../core/draw.js';
import { clamp, easeOutCubic } from '../core/ease.js';
import { SoftButton } from '../ui/button.js';

export default class HomeScene extends Scene {
  constructor(game) {
    super(game);
    const w = view.width;
    const h = view.height;
    this.w = w;
    this.h = h;

    this.dust = new LightDust(w, h, 22);
    this.snowOutside = new SnowField(w * 0.34, h * 0.3, 26, { speed: 0.5, size: 0.8 });

    this.lines = this.buildLines();
    this.index = 0;
    this.lineT = 0;
    this.reveal = 0;
    this.closing = false;

    this.button = new SoftButton({
      x: w / 2,
      y: Math.round(h * 0.94),
      w: 260,
      h: 80,
      label: '嗯',
      tone: C.brick,
      onTap: () => this.advance(),
    });
    this.button.appear = 0;
  }

  buildLines() {
    const out = [];
    const lv = fatigueLevel();

    if (state.fatigue < 26) {
      out.push({ who: '旁白', text: '你在门口喊了一声：我回来了。' });
    } else if (state.fatigue < 62) {
      out.push({ who: '旁白', text: '你在门口站了一会儿，才把鞋脱掉。' });
    } else {
      out.push({ who: '旁白', text: '你在门槛上坐了一下，才站起来。' });
    }

    out.push({ who: '妈', text: '路上冷不冷？先喝口热水。' });

    const has = (id) => state.luggage.indexOf(id) >= 0;

    if (has('scarf')) out.push({ who: '妈', text: '这围巾……你还记得我怕冷。' });
    if (has('wine')) out.push({ who: '爸', text: '放柜子上吧。过年喝。' });
    if (has('glasses')) out.push({ who: '旁白', text: '奶奶戴上新镜子，终于看清了你的脸。' });
    if (has('redpacket')) out.push({ who: '旁白', text: '侄子从门后探出头，被红包哄了出来。' });
    if (has('candy')) out.push({ who: '妈', text: '橘子糖啊。你小时候能吃一整盒。' });
    if (has('jar')) out.push({ who: '妈', text: '罐子拿回来啦？下回再给你装满。' });
    if (has('toothbrush')) out.push({ who: '旁白', text: '卫生间里，牙杯还是你走时那个位置。' });
    if (has('camera')) out.push({ who: '旁白', text: '全家福拍了三张，只有一张没人闭眼。' });

    if (state.leftBehind.length >= 5) {
      out.push({ who: '旁白', text: `箱子里空出好几格。有些东西，只能下次带。` });
    }

    if (state.choices.answered === true) {
      out.push({ who: '妈', text: '路上打你电话，你接了，我就放心了。' });
    } else if (state.choices.answered === false) {
      out.push({ who: '妈', text: '打你电话没接，我一直在窗口看着。' });
    }

    if (has('proposal') || has('laptop')) {
      out.push({ who: '旁白', text: '电脑塞在包里，一直没打开。' });
    }

    if (lv.label === '撑着') {
      out.push({ who: '爸', text: '先睡吧。饺子给你留着。' });
    } else {
      out.push({ who: '爸', text: '洗手，一起包。' });
    }

    out.push({ who: '旁白', text: '窗外的雪还在下。屋里很暖和。' });
    return out;
  }

  enter() {
    this.reveal = 0;
    this.index = 0;
    this.lineT = 0;
  }

  advance() {
    if (this.lineT < 0.35) return;
    if (this.index >= this.lines.length - 1) {
      this.closing = true;
      this.game.goTo('card');
      return;
    }
    this.index += 1;
    this.lineT = 0;
  }

  pointer(type, points) {
    if (type !== 'end') return;
    if (this.reveal < 0.85) return;
    this.advance();
  }

  update(dt) {
    super.update(dt);
    this.dust.update(dt, this.h);
    this.snowOutside.update(dt);
    this.reveal = Math.min(1, this.reveal + dt * 0.9);
    this.lineT += dt;
    this.button.update(dt, this.time);
    if (this.reveal > 0.9) this.button.appear = Math.min(1, this.button.appear + dt * 2);
  }

  render(g) {
    const { w, h, time } = this;
    const warm = 0.55 + 0.45 * easeOutCubic(this.reveal);

    drawRoomWalls(g, w, h, { floorY: h * 0.66 });

    // 窗户与雪
    drawWindow(g, w * 0.06, h * 0.09, 190, 240, time);
    g.save();
    roundRect(g, w * 0.06, h * 0.09, 190, 240, 10);
    g.clip();
    g.translate(w * 0.06, h * 0.09);
    this.snowOutside.render(g);
    g.restore();

    // 灯
    drawHangingLamp(g, w * 0.54, 0, h * 0.14, time);
    glow(g, w * 0.5, h * 0.42, w * 0.9, C.lamp, 0.16 * warm);

    // 灶台与蒸汽
    drawStove(g, w * 0.84, h * 0.66, 210, time);

    // 桌子
    drawTable(g, w * 0.5, h * 0.66, 470);

    // 父母
    const groundY = h * 0.72;
    drawMom(g, w * 0.31, groundY, 300, time, { coat: '#C97B6B' });
    drawDad(g, w * 0.69, groundY, 300, time, { coat: C.pine });

    // 桌上的饺子
    this.renderDumplings(g, w * 0.5, h * 0.635, time);

    this.dust.render(g);

    // 对话
    if (this.reveal > 0.6) this.renderDialogue(g);

    // 门口涌入的暖光
    if (this.reveal < 1) {
      const a = (1 - easeOutCubic(this.reveal)) * 0.95;
      const grad = g.createRadialGradient(w / 2, h * 0.6, 0, w / 2, h * 0.6, w * 0.9);
      grad.addColorStop(0, rgba(C.lampCore, a));
      grad.addColorStop(1, rgba(C.lamp, a * 0.85));
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
    }

    finishFrame(g, w, h, 0.2);
  }

  renderDumplings(g, cx, cy, time) {
    // 盘子
    ellipse(g, cx, cy + 16, 132, 34, rgba('#F6E7D2', 0.95));
    ellipse(g, cx, cy + 12, 118, 28, '#FFFCF4');

    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2;
      const r = i === 0 ? 0 : 68;
      const x = cx + Math.cos(a) * r;
      const y = cy + 10 + Math.sin(a) * r * 0.28;
      ellipse(g, x, y, 24, 15, '#F7EDDD');
      g.beginPath();
      g.strokeStyle = rgba('#C9A98A', 0.5);
      g.lineWidth = 2;
      g.arc(x, y - 2, 20, Math.PI * 1.12, Math.PI * 1.88);
      g.stroke();
    }

    glow(g, cx, cy - 18, 120, C.snowSoft, 0.2 + Math.sin(time * 1.1) * 0.06);
  }

  renderDialogue(g) {
    const { w, h } = this;
    const line = this.lines[this.index];
    const appear = clamp(this.lineT / 0.35, 0, 1);

    const boxH = 200;
    const boxY = h * 0.775;

    g.save();
    g.globalAlpha = appear;

    softShadow(g, rgba('#6B5A50', 0.18), 30, 10);
    fillRound(g, w * 0.06, boxY, w * 0.88, boxH, 28, rgba('#FFFDF8', 0.95));
    clearShadow(g);

    const whoColors = {
      旁白: C.textLight,
      妈: C.brick,
      爸: C.pineDeep,
      你: C.amber,
    };
    const who = line.who;
    text(g, who === '旁白' ? '' : who, w * 0.12, boxY + 44, {
      size: 24, color: whoColors[who] || C.textLight, weight: '500', align: 'left',
    });

    const isNarration = who === '旁白';
    text(g, line.text, isNarration ? w * 0.12 : w * 0.12, boxY + (isNarration ? 54 : 90), {
      size: isNarration ? 28 : 30,
      color: isNarration ? C.textLight : C.text,
      align: 'left',
      weight: '400',
    });

    g.globalAlpha = appear * 0.55;
    text(g, `${this.index + 1} / ${this.lines.length}`, w * 0.88, boxY + boxH - 26, {
      size: 20, color: C.textLight, align: 'right',
    });

    g.restore();

    this.button.render(g);
  }
}
