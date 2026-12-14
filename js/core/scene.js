/**
 * 场景基类与场景管理器
 * 用淡入淡出串联各幕，遮罩色是暖褐而不是纯黑，避免生硬。
 */

export class Scene {
  constructor(game) {
    this.game = game;
    this.time = 0;
    this.touchId = null;
  }

  enter() {}

  exit() {}

  update(dt) {
    this.time += dt;
  }

  render() {}

  pointer() {}
}

const FADE_OUT_SPEED = 2.4;
const FADE_IN_SPEED = 1.8;

export class SceneManager {
  constructor() {
    this.current = null;
    this.pending = null;
    this.fade = 1;
    this.mode = 'in';
  }

  set(scene) {
    this.current = scene;
    if (this.current && this.current.enter) this.current.enter();
    this.fade = 1;
    this.mode = 'in';
  }

  transition(factory) {
    if (this.mode === 'out') return;
    this.pending = factory;
    this.mode = 'out';
  }

  update(dt) {
    if (this.mode === 'out') {
      this.fade = Math.min(1, this.fade + dt * FADE_OUT_SPEED);
      if (this.fade >= 1 && this.pending) {
        if (this.current && this.current.exit) this.current.exit();
        this.current = this.pending();
        this.pending = null;
        if (this.current && this.current.enter) this.current.enter();
        this.mode = 'in';
      }
    } else if (this.mode === 'in') {
      this.fade = Math.max(0, this.fade - dt * FADE_IN_SPEED);
      if (this.fade <= 0) this.mode = 'none';
    }

    if (this.current && this.current.update) this.current.update(dt);
  }

  render(g, w, h) {
    if (this.current && this.current.render) this.current.render(g);
    if (this.fade > 0.002) {
      g.fillStyle = `rgba(43, 34, 28, ${this.fade})`;
      g.fillRect(0, 0, w, h);
    }
  }

  pointer(type, points) {
    if (this.mode === 'none' && this.current && this.current.pointer) {
      this.current.pointer(type, points);
    }
  }
}
