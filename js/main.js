/**
 * 游戏主入口
 * 负责初始化画布、管理场景切换和主循环。场景之间不互相引用，统一走 goTo。
 */

import {
  initCanvas, getCtx, view, beginFrame, bindPointer, setupShare,
} from './platform.js';
import { SceneManager } from './core/scene.js';
import TitleScene from './scenes/title.js';
import TicketScene from './scenes/ticket.js';
import PackingScene from './scenes/packing.js';
import DriveScene from './scenes/drive.js';
import HomeScene from './scenes/home.js';
import CardScene from './scenes/card.js';

const FACTORIES = {
  title: (g) => new TitleScene(g),
  ticket: (g) => new TicketScene(g),
  packing: (g) => new PackingScene(g),
  drive: (g) => new DriveScene(g),
  home: (g) => new HomeScene(g),
  card: (g) => new CardScene(g),
};

export default class Main {
  constructor() {
    initCanvas();
    setupShare();
    this.ctx = getCtx();
    this.scenes = new SceneManager();
    this.lastTs = 0;
    this.started = false;

    bindPointer((type, points) => this.scenes.pointer(type, points));

    this.goTo('title');

    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  goTo(name) {
    const make = FACTORIES[name];
    if (!make) return;
    if (this.started) {
      this.scenes.transition(() => make(this));
    } else {
      this.started = true;
      this.scenes.set(make(this));
    }
  }

  loop(ts) {
    if (!this.lastTs) this.lastTs = ts;
    let dt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    if (!(dt > 0)) dt = 0.016;
    if (dt > 0.05) dt = 0.05;

    this.scenes.update(dt);

    const g = this.ctx;
    beginFrame(g);
    g.clearRect(0, 0, view.width, view.height);
    this.scenes.render(g, view.width, view.height);

    requestAnimationFrame(this.loop);
  }
}
