/**
 * 场景积木
 * 所有场景背景都由这些部件拼出来，保证四幕视觉统一。
 */

import { C } from './palette.js';
import {
  rgba, fillRound, roundRect, ellipse, glow, vGrad, vignette, softShadow, clearShadow,
} from '../core/draw.js';

/* ---------- 天空与远景 ---------- */

export function drawNightSky(g, w, h, baseY, t = 0) {
  g.fillStyle = vGrad(g, 0, 0, w, baseY, [
    [0, C.nightDeep],
    [0.5, C.night],
    [1, '#5E6E7C'],
  ]);
  g.fillRect(0, 0, w, baseY + 2);

  for (let i = 0; i < 32; i += 1) {
    const x = (((i * 137) % 997) / 997) * w;
    const y = ((((i * 211) % 991) / 991) * baseY) * 0.68;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.6 + i * 1.7));
    ellipse(g, x, y, 1.7, 1.7, rgba('#FFF4DE', 0.22 * tw));
  }

  glow(g, w * 0.5, baseY, w * 0.8, C.amber, 0.16);
}

export function drawFarHills(g, w, baseY, t = 0) {
  g.save();
  g.beginPath();
  g.moveTo(-20, baseY + 4);
  g.quadraticCurveTo(w * 0.16, baseY - 128, w * 0.36, baseY - 26);
  g.quadraticCurveTo(w * 0.52, baseY - 96, w * 0.72, baseY - 8);
  g.quadraticCurveTo(w * 0.88, baseY - 74, w + 20, baseY - 14);
  g.lineTo(w + 20, baseY + 40);
  g.lineTo(-20, baseY + 40);
  g.closePath();
  g.fillStyle = rgba('#3A4752', 0.85);
  g.fill();
  g.restore();
}

function drawHouse(g, cx, baseY, w, h, opts = {}) {
  const lit = opts.lit;
  const wall = opts.wall || '#4C5866';
  const roof = opts.roof || '#3A4551';

  fillRound(g, cx - w / 2, baseY - h, w, h, Math.min(w, h) * 0.14, wall);

  g.beginPath();
  g.moveTo(cx - w * 0.6, baseY - h + 3);
  g.quadraticCurveTo(cx, baseY - h - h * 0.52, cx + w * 0.6, baseY - h + 3);
  g.closePath();
  g.fillStyle = roof;
  g.fill();

  // 屋顶积雪
  g.beginPath();
  g.moveTo(cx - w * 0.42, baseY - h - h * 0.16);
  g.quadraticCurveTo(cx, baseY - h - h * 0.48, cx + w * 0.42, baseY - h - h * 0.16);
  g.strokeStyle = rgba(C.snowSoft, 0.75);
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.stroke();

  if (lit) {
    const wx = cx - w * 0.14;
    const wy = baseY - h * 0.62;
    glow(g, wx + w * 0.14, wy + h * 0.1, w * 0.62, C.lamp, 0.5);
    fillRound(g, wx, wy, w * 0.3, h * 0.26, 2, C.lampCore);
  }
}

export function drawVillageFar(g, w, baseY, t = 0) {
  const list = [
    { x: 0.06, w: 108, h: 96, lit: true },
    { x: 0.22, w: 84, h: 76, lit: false },
    { x: 0.36, w: 126, h: 112, lit: true },
    { x: 0.54, w: 92, h: 82, lit: false },
    { x: 0.68, w: 118, h: 100, lit: true },
    { x: 0.86, w: 96, h: 88, lit: true },
  ];
  for (let i = 0; i < list.length; i += 1) {
    const it = list[i];
    drawHouse(g, w * it.x + it.w * 0.5, baseY, it.w, it.h, { lit: it.lit });
  }
  // 村口的红灯笼
  for (let i = 0; i < 2; i += 1) {
    const lx = w * (i === 0 ? 0.3 : 0.62);
    const ly = baseY - 34;
    const flick = 0.8 + Math.sin(t * 2.2 + i * 2) * 0.1;
    glow(g, lx, ly, 46 * flick, '#E8664A', 0.4);
    ellipse(g, lx, ly, 9, 11, '#D25540');
  }
}

export function drawSnowGround(g, w, h, topY) {
  g.fillStyle = vGrad(g, 0, topY, w, h - topY, [
    [0, C.snowSoft],
    [0.35, '#F3F7FA'],
    [1, C.snow],
  ]);
  g.beginPath();
  g.moveTo(-10, topY + 16);
  g.quadraticCurveTo(w * 0.3, topY - 12, w * 0.55, topY + 6);
  g.quadraticCurveTo(w * 0.8, topY + 20, w + 10, topY + 2);
  g.lineTo(w + 10, h + 10);
  g.lineTo(-10, h + 10);
  g.closePath();
  g.fill();
}

/* ---------- 公路 ---------- */

export function drawRoad(g, w, h, topY, scroll, t = 0) {
  // 路面
  g.fillStyle = vGrad(g, 0, topY, w, h - topY, [
    [0, '#3B434D'],
    [1, '#2A3138'],
  ]);
  g.fillRect(0, topY, w, h - topY);

  // 中线
  const dashW = 62;
  const gap = 54;
  const period = dashW + gap;
  const offset = ((scroll * 1.0) % period + period) % period;
  g.fillStyle = rgba('#F0E2C4', 0.5);
  for (let x = -offset; x < w + period; x += period) {
    fillRound(g, x, topY + (h - topY) * 0.4, dashW, 7, 3.5, rgba('#F0E2C4', 0.45));
  }

  // 两侧雪堆
  g.fillStyle = rgba(C.snowSoft, 0.95);
  g.beginPath();
  g.moveTo(-10, topY + 2);
  g.lineTo(w + 10, topY + 2);
  g.lineTo(w + 10, topY + 26);
  g.quadraticCurveTo(w * 0.6, topY + 12, w * 0.3, topY + 24);
  g.quadraticCurveTo(w * 0.12, topY + 30, -10, topY + 18);
  g.closePath();
  g.fill();
}

export function drawRoadsidePole(g, w, x, baseY, scale) {
  const poleH = 230 * scale;
  g.fillStyle = rgba('#4A4340', 0.85);
  fillRound(g, x - 3 * scale, baseY - poleH, 6 * scale, poleH, 3 * scale, rgba('#4A4340', 0.85));
  // 横担
  fillRound(g, x - 26 * scale, baseY - poleH + 16 * scale, 52 * scale, 5 * scale, 2.5 * scale, rgba('#4A4340', 0.75));
  // 灯
  if (scale > 0.55) {
    glow(g, x, baseY - poleH + 4 * scale, 96 * scale, C.lamp, 0.32);
    fillRound(g, x - 9 * scale, baseY - poleH + 2 * scale, 18 * scale, 9 * scale, 4 * scale, rgba(C.lampCore, 0.9));
  }
}

export function drawBareTree(g, x, baseY, scale, t = 0) {
  const sway = Math.sin(t * 0.8 + x) * 3 * scale;
  g.save();
  g.strokeStyle = rgba('#3F3833', 0.8);
  g.lineCap = 'round';
  g.lineWidth = 8 * scale;
  g.beginPath();
  g.moveTo(x, baseY);
  g.quadraticCurveTo(x + sway * 0.4, baseY - 90 * scale, x + sway, baseY - 175 * scale);
  g.stroke();

  g.lineWidth = 4.5 * scale;
  const branches = [
    [0.55, -1, 62], [0.62, 1, 54], [0.75, -1, 48], [0.82, 1, 40],
  ];
  for (let i = 0; i < branches.length; i += 1) {
    const [ratio, dir, len] = branches[i];
    const by = baseY - 175 * scale * ratio;
    g.beginPath();
    g.moveTo(x + sway * ratio, by);
    g.quadraticCurveTo(
      x + dir * len * 0.55 * scale + sway * ratio,
      by - len * 0.28 * scale,
      x + dir * len * scale + sway * ratio,
      by - len * 0.55 * scale,
    );
    g.stroke();
  }
  // 枝头积雪
  g.fillStyle = rgba(C.snowSoft, 0.8);
  ellipse(g, x + sway, baseY - 178 * scale, 13 * scale, 5 * scale, rgba(C.snowSoft, 0.8));
  g.restore();
}

/* ---------- 室内 ---------- */

export function drawRoomWalls(g, w, h, opts = {}) {
  const floorY = opts.floorY || h * 0.72;

  g.fillStyle = vGrad(g, 0, 0, w, floorY, [
    [0, opts.wallTop || C.paperWarm],
    [1, opts.wallBottom || C.wall],
  ]);
  g.fillRect(0, 0, w, floorY);

  // 地板
  g.fillStyle = vGrad(g, 0, floorY, w, h - floorY, [
    [0, C.floor],
    [1, '#C4A98A'],
  ]);
  g.fillRect(0, floorY, w, h - floorY);

  // 踢脚线
  fillRound(g, 0, floorY - 8, w, 10, 4, rgba('#B08F6E', 0.55));

  // 墙角暖光
  glow(g, w * 0.5, floorY - 30, w * 0.72, C.lamp, 0.12);
}

export function drawWindow(g, x, y, w, h, t = 0, opts = {}) {
  const frame = rgba('#8A6F58', 0.9);

  // 窗外的夜
  g.save();
  roundRect(g, x, y, w, h, 10);
  g.clip();
  g.fillStyle = vGrad(g, x, y, w, h, [[0, '#33404D'], [1, '#4E5F6E']]);
  g.fillRect(x, y, w, h);
  // 窗外远处的灯
  for (let i = 0; i < 5; i += 1) {
    const px = x + w * (0.12 + i * 0.19);
    const py = y + h * (0.55 + ((i * 37) % 30) / 100);
    glow(g, px, py, 22, '#FFD9A0', 0.45);
    ellipse(g, px, py, 2.6, 2.6, rgba('#FFF4DE', 0.9));
  }
  // 玻璃上的雪与霜
  for (let i = 0; i < 16; i += 1) {
    const px = x + ((i * 71) % 100) / 100 * w;
    const py = (y + ((i * 53 + t * 22) % 100) / 100 * h) % (y + h);
    ellipse(g, px, py + y * 0, 1.6 + (i % 3), 1.6 + (i % 3), rgba(C.snow, 0.55));
  }
  g.fillStyle = rgba(C.snow, 0.12);
  g.fillRect(x, y, w, h);
  g.restore();

  // 窗框
  roundRect(g, x, y, w, h, 10);
  g.strokeStyle = frame;
  g.lineWidth = 9;
  g.stroke();
  // 中挺
  fillRound(g, x + w / 2 - 3.5, y, 7, h, 3, frame);
  fillRound(g, x, y + h / 2 - 3.5, w, 7, 3, frame);

  // 窗台
  fillRound(g, x - 14, y + h, w + 28, 14, 6, rgba('#D8BC9C', 0.95));

  // 窗光晕
  glow(g, x + w / 2, y + h * 0.5, w * 0.9, '#A8C4D6', 0.14);
}

export function drawTable(g, cx, topY, w) {
  const h = 12;
  fillRound(g, cx - w / 2, topY, w, h, 6, '#C29A72');
  fillRound(g, cx - w / 2 + 16, topY + h, 10, 92, 5, '#B08F6E');
  fillRound(g, cx + w / 2 - 26, topY + h, 10, 92, 5, '#B08F6E');
}

export function drawDeskLamp(g, x, y, t = 0) {
  const flick = 0.9 + Math.sin(t * 1.7) * 0.06;
  glow(g, x, y - 10, 150 * flick, C.lamp, 0.42);
  // 灯罩
  g.beginPath();
  g.moveTo(x - 32, y);
  g.lineTo(x - 18, y - 34);
  g.quadraticCurveTo(x, y - 44, x + 18, y - 34);
  g.lineTo(x + 32, y);
  g.closePath();
  g.fillStyle = '#E8C79A';
  g.fill();
  // 灯杆
  fillRound(g, x - 3.5, y, 7, 44, 3.5, '#B08F6E');
  fillRound(g, x - 22, y + 42, 44, 9, 4.5, '#B08F6E');
}

export function drawLuggage(g, cx, baseY, w, h, opts = {}) {
  const open = opts.open !== false;
  const body = '#B98A5E';
  const bodyDark = '#A2774F';

  // 箱体
  softShadow(g, rgba('#6B5A50', 0.18), 24, 10);
  fillRound(g, cx - w / 2, baseY - h, w, h, h * 0.18, body);
  clearShadow(g);

  // 内衬
  fillRound(g, cx - w / 2 + 14, baseY - h + 14, w - 28, h - 28, h * 0.12, '#E8D9C4');

  // 盖子（打开时向上翻）
  if (open) {
    const lidH = h * 0.86;
    g.save();
    g.translate(cx - w / 2, baseY - h);
    g.rotate(-0.34);
    fillRound(g, 0, -lidH, w, lidH, h * 0.18, bodyDark);
    fillRound(g, 14, -lidH + 14, w - 28, lidH - 28, h * 0.1, '#E0CDB4');
    g.restore();
  }

  // 提手
  fillRound(g, cx - 26, baseY - h - 10, 52, 10, 5, '#8E6A47');
  // 拉链边
  fillRound(g, cx - w / 2, baseY - h * 0.52, w, 5, 2.5, rgba('#8E6A47', 0.4));
}

export function drawStove(g, cx, baseY, w, t = 0) {
  // 灶台
  fillRound(g, cx - w / 2, baseY - 96, w, 96, 14, '#C9705A');
  fillRound(g, cx - w / 2 + 10, baseY - 88, w - 20, 18, 9, rgba('#F1E3D0', 0.35));
  // 锅
  fillRound(g, cx - w * 0.26, baseY - 132, w * 0.52, 40, 20, '#8E8079');
  const steam = 0.5 + Math.sin(t * 1.2) * 0.2;
  glow(g, cx, baseY - 176, 76, C.snowSoft, 0.22 * steam);
  glow(g, cx - 16, baseY - 200, 54, C.snowSoft, 0.16 * steam);
  // 灶火
  glow(g, cx + w * 0.22, baseY - 40, 66, C.ember, 0.35 + Math.sin(t * 3) * 0.06);
}

export function drawDoorFrame(g, x, y, w, h) {
  fillRound(g, x, y, w, h, 16, rgba('#7A6149', 0.9));
  fillRound(g, x + 12, y + 12, w - 24, h - 12, 10, rgba('#5B4636', 0.9));
  // 春联
  fillRound(g, x - 44, y + 26, 30, h * 0.6, 6, C.brick);
  fillRound(g, x + w + 14, y + 26, 30, h * 0.6, 6, C.brick);
}

/** 全屏暗角，统一收尾 */
export function finishFrame(g, w, h, strength = 0.22) {
  vignette(g, w, h, '#2B221C', strength);
}
