/**
 * 主界面
 * 一个人站在雪地里，看着远处的村子。标题只做一次柔光呼吸。
 */

import { Scene } from '../core/scene.js';
import { view } from '../platform.js';
import { resetState } from '../data/state.js';
import { C } from '../art/palette.js';
import { SnowField } from '../art/weather.js';
import {
  drawNightSky, drawFarHills, drawVillageFar, drawSnowGround, finishFrame,
} from '../art/scenery.js';
import { drawSelfBack } from '../art/people.js';
import { glow, rgba, text, fillRound } from '../core/draw.js';
import { SoftButton } from '../ui/button.js';
import { easeOutCubic, breathe } from '../core/ease.js';

export default class TitleScene extends Scene {
  constructor(game) {
    super(game);
    const w = view.width;
    const h = view.height;
    this.w = w;
    this.h = h;
    this.horizon = Math.round(h * 0.6);
    this.snowFar = new SnowField(w, h, 58, { speed: 0.7 });
    this.snowNear = new SnowField(w, h, 22, { speed: 1.6, size: 1.9 });
    this.button = new SoftButton({
      x: w / 2,
      y: Math.round(h * 0.865),
      w: 320,
      h: 100,
      label: '启程',
      onTap: () => this.game.goTo('ticket'),
    });
  }

  enter() {
    resetState();
  }

  update(dt) {
    super.update(dt);
    this.snowFar.update(dt);
    this.snowNear.update(dt);
    this.button.update(dt, this.time);
  }

  pointer(type, points) {
    this.button.pointer(type, points);
  }

  render(g) {
    const { w, h, horizon, time } = this;

    drawNightSky(g, w, h, horizon, time);
    drawFarHills(g, w, horizon, time);
    drawVillageFar(g, w, horizon - 4, time);
    drawSnowGround(g, w, h, horizon);

    // 人物：站在雪地中央，背对镜头看村子
    drawSelfBack(g, w / 2, Math.round(h * 0.775), 286, time, { coat: C.brick });

    this.snowFar.render(g);
    this.snowNear.render(g);

    // 标题
    const intro = easeOutCubic(Math.min(1, Math.max(0, (time - 0.15) / 1.1)));
    const titleY = Math.round(h * 0.245);
    const size = 132;

    g.save();
    g.globalAlpha = intro;
    const lampBreath = 0.18 + breathe(time, 0.22) * 0.1;
    glow(g, w / 2, titleY, 300, C.lamp, lampBreath);

    text(g, '回', w / 2 - 76, titleY, {
      size, color: '#FFF8EC', weight: '600',
    });
    text(g, '家', w / 2 + 76, titleY, {
      size, color: '#FFF8EC', weight: '600',
    });

    fillRound(g, w / 2 - 62, titleY + 92, 124, 3, 1.5, rgba('#FFF4DE', 0.42));

    g.globalAlpha = intro * 0.85;
    text(g, '腊月廿八，从一座城市回到另一座', w / 2, titleY + 138, {
      size: 26, color: rgba('#FFF4DE', 0.86),
    });
    g.restore();

    this.button.render(g);

    g.save();
    g.globalAlpha = easeOutCubic(Math.min(1, Math.max(0, (time - 1.4) / 1.4))) * 0.5;
    text(g, '轻点启程', w / 2, h * 0.945, { size: 22, color: rgba('#FFF4DE', 0.8) });
    g.restore();

    finishFrame(g, w, h, 0.28);
  }
}
