/**
 * 平台抽象层
 * 同一套绘制逻辑同时跑在微信小游戏与浏览器预览中。
 */

export const IS_MINIGAME =
  typeof wx !== 'undefined' && typeof wx.createCanvas === 'function';

// 设计稿宽度，所有场景坐标都基于这个宽度书写
export const DESIGN_WIDTH = 750;

export const view = {
  width: DESIGN_WIDTH,
  height: 1334,
  cssWidth: 375,
  cssHeight: 667,
  dpr: 1,
  scale: 1,
};

let canvas = null;
let ctx = null;

export function initCanvas() {
  let cssW;
  let cssH;
  let dpr;

  if (IS_MINIGAME) {
    canvas = wx.createCanvas();
    const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
    cssW = info.screenWidth;
    cssH = info.screenHeight;
    dpr = Math.min(info.pixelRatio || 1, 3);
  } else {
    const stage = document.getElementById('stage') || document.body;
    cssW = stage.clientWidth;
    cssH = stage.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas = document.createElement('canvas');
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.style.display = 'block';
    stage.appendChild(canvas);
  }

  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);

  view.cssWidth = cssW;
  view.cssHeight = cssH;
  view.dpr = dpr;
  view.scale = (cssW * dpr) / DESIGN_WIDTH;
  view.width = DESIGN_WIDTH;
  view.height = Math.round((cssH * dpr) / view.scale);

  ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  return canvas;
}

export function getCanvas() {
  return canvas;
}

export function getCtx() {
  return ctx;
}

/** 每帧开始前重置变换，保证逻辑坐标系恒定 */
export function beginFrame(g) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.scale(view.scale, view.scale);
}

function toLogicX(clientX) {
  return (clientX * DESIGN_WIDTH) / view.cssWidth;
}

function toLogicY(clientY) {
  return (clientY * view.height) / view.cssHeight;
}

function normalize(touches) {
  const list = [];
  if (!touches) return list;
  for (let i = 0; i < touches.length; i += 1) {
    const t = touches[i];
    list.push({
      id: t.identifier === undefined ? i : t.identifier,
      x: toLogicX(t.clientX),
      y: toLogicY(t.clientY),
    });
  }
  return list;
}

/**
 * 绑定指针事件
 * @param{(type:'start'|'move'|'end', points:Array<{id:number,x:number,y:number}>)=>void} handler
 */
export function bindPointer(handler) {
  if (IS_MINIGAME) {
    wx.onTouchStart((e) => handler('start', normalize(e.touches)));
    wx.onTouchMove((e) => handler('move', normalize(e.touches)));
    wx.onTouchEnd((e) => handler('end', normalize(e.changedTouches)));
    wx.onTouchCancel((e) => handler('end', normalize(e.changedTouches)));
    return;
  }

  canvas.style.touchAction = 'none';
  const point = (e) => [{ id: 0, x: toLogicX(e.offsetX), y: toLogicY(e.offsetY) }];

  canvas.addEventListener('pointerdown', (e) => handler('start', point(e)));
  canvas.addEventListener('pointermove', (e) => handler('move', point(e)));
  canvas.addEventListener('pointerup', (e) => handler('end', point(e)));
  canvas.addEventListener('pointercancel', (e) => handler('end', point(e)));
}

export function saveData(key, value) {
  try {
    if (IS_MINIGAME) {
      wx.setStorageSync(key, value);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch (err) {
    // 存储失败不应打断游戏
  }
}

export function loadData(key, fallback) {
  try {
    if (IS_MINIGAME) {
      const v = wx.getStorageSync(key);
      return v === '' || v === undefined || v === null ? fallback : v;
    }
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (err) {
    return fallback;
  }
}

export function vibrate() {
  if (IS_MINIGAME && wx.vibrateShort) {
    wx.vibrateShort({ type: 'light' });
  }
}

/** 注册右上角分享，让用户可以把《回家》分享给好友 */
export function setupShare() {
  if (!IS_MINIGAME) return;
  try {
    if (wx.showShareMenu) {
      wx.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage'] });
    }
    if (wx.onShareAppMessage) {
      wx.onShareAppMessage(() => ({ title: '回家｜这个春节，一起回家' }));
    }
  } catch (err) {
    // 分享能力不可用时静默
  }
}
