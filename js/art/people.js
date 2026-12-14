/**
 * 人物绘制
 * 全部由圆形与圆角矩形组合，无尖角；描边用暖褐，不用纯黑。
 */

import { SKIN, C } from './palette.js';
import { fillRound, ellipse, rgba, glow } from '../core/draw.js';

const HAIR = '#4A3A33';
const HAIR_SOFT = '#5C4940';

function drawHead(g, x, headCY, headR, hairStyle, opts = {}) {
  const skin = opts.skin || SKIN.warm;

  // 头发（先画，让脸盖住下半）
  g.save();
  g.beginPath();
  g.arc(x, headCY, headR * 1.06, Math.PI * 1.0, Math.PI * 2.0);
  g.closePath();
  g.fillStyle = opts.hair || HAIR;
  g.fill();
  g.restore();

  // 两侧鬓角
  if (hairStyle !== 'bald') {
    ellipse(g, x - headR * 0.98, headCY - headR * 0.05, headR * 0.2, headR * 0.4, opts.hair || HAIR);
    ellipse(g, x + headR * 0.98, headCY - headR * 0.05, headR * 0.2, headR * 0.4, opts.hair || HAIR);
  }

  // 脸
  ellipse(g, x, headCY, headR, headR * 1.02, skin);

  // 刘海
  g.beginPath();
  g.arc(x, headCY - headR * 0.04, headR * 0.98, Math.PI * 1.12, Math.PI * 1.88);
  g.fillStyle = opts.hair || HAIR_SOFT;
  g.fill();

  if (hairStyle === 'bun') {
    ellipse(g, x, headCY - headR * 1.12, headR * 0.42, headR * 0.38, opts.hair || HAIR);
  }

  // 眼睛
  const eyeY = headCY + headR * 0.12;
  const eyeDX = headR * 0.36;
  const eyeR = headR * 0.075;
  const eyeColor = opts.eyesClosed ? rgba('#4A3A33', 0.9) : '#4A3A33';
  if (opts.eyesClosed) {
    g.beginPath();
    g.strokeStyle = eyeColor;
    g.lineWidth = headR * 0.07;
    g.lineCap = 'round';
    g.moveTo(x - eyeDX - eyeR * 1.6, eyeY);
    g.quadraticCurveTo(x - eyeDX, eyeY + eyeR * 1.4, x - eyeDX + eyeR * 1.6, eyeY);
    g.moveTo(x + eyeDX - eyeR * 1.6, eyeY);
    g.quadraticCurveTo(x + eyeDX, eyeY + eyeR * 1.4, x + eyeDX + eyeR * 1.6, eyeY);
    g.stroke();
  } else {
    ellipse(g, x - eyeDX, eyeY, eyeR, eyeR * 1.25, eyeColor);
    ellipse(g, x + eyeDX, eyeY, eyeR, eyeR * 1.25, eyeColor);
  }

  // 腮红
  if (opts.blush !== false) {
    ellipse(g, x - headR * 0.62, eyeY + headR * 0.3, headR * 0.21, headR * 0.13, rgba(SKIN.blush, 0.4));
    ellipse(g, x + headR * 0.62, eyeY + headR * 0.3, headR * 0.21, headR * 0.13, rgba(SKIN.blush, 0.4));
  }

  // 嘴
  g.beginPath();
  g.strokeStyle = rgba('#8E5F4C', 0.75);
  g.lineWidth = headR * 0.06;
  g.lineCap = 'round';
  const mouthY = eyeY + headR * 0.42;
  g.moveTo(x - headR * 0.12, mouthY);
  g.quadraticCurveTo(x, mouthY + headR * 0.11, x + headR * 0.12, mouthY);
  g.stroke();
}

/** 正面站姿 */
export function drawSelf(g, x, feetY, h, t = 0, opts = {}) {
  const breathe = Math.sin(t * 1.6) * h * 0.006;
  const y = feetY + breathe;

  const headR = h * 0.128;
  const headCY = y - h + headR;
  const bodyTop = headCY + headR * 0.88;
  const hipY = y - h * 0.31;
  const bodyW = h * 0.325;
  const coat = opts.coat || C.brick;
  const pants = opts.pants || C.nightMid;

  // 地面接触阴影
  ellipse(g, x, y + h * 0.012, h * 0.17, h * 0.022, rgba('#6B5A50', 0.16));

  // 腿
  const legW = h * 0.105;
  fillRound(g, x - legW * 1.55, hipY - h * 0.015, legW, y - hipY + h * 0.015, legW * 0.5, pants);
  fillRound(g, x + legW * 0.55, hipY - h * 0.015, legW, y - hipY + h * 0.015, legW * 0.5, pants);

  // 身体
  fillRound(g, x - bodyW / 2, bodyTop, bodyW, hipY - bodyTop + h * 0.04, bodyW * 0.34, coat);

  // 手臂
  const armW = h * 0.078;
  fillRound(g, x - bodyW / 2 - armW * 0.35, bodyTop + h * 0.035, armW, h * 0.25, armW * 0.5, coat);
  fillRound(g, x + bodyW / 2 - armW * 0.65, bodyTop + h * 0.035, armW, h * 0.25, armW * 0.5, coat);

  // 脖子
  fillRound(g, x - h * 0.033, headCY + headR * 0.5, h * 0.066, h * 0.09, h * 0.03, SKIN.warm);

  drawHead(g, x, headCY, headR, opts.hairStyle || 'short', opts);

  // 围巾
  if (opts.scarf !== false) {
    const scarfY = bodyTop - h * 0.012;
    fillRound(g, x - bodyW * 0.44, scarfY, bodyW * 0.88, h * 0.048, h * 0.024, opts.scarfColor || C.amber);
  }
}

/** 背影，看窗外用 */
export function drawSelfBack(g, x, feetY, h, t = 0, opts = {}) {
  const breathe = Math.sin(t * 1.5) * h * 0.006;
  const y = feetY + breathe;
  const headR = h * 0.128;
  const headCY = y - h + headR;
  const bodyTop = headCY + headR * 0.9;
  const hipY = y - h * 0.31;
  const bodyW = h * 0.325;
  const coat = opts.coat || C.brick;

  ellipse(g, x, y + h * 0.012, h * 0.16, h * 0.02, rgba('#6B5A50', 0.14));

  const legW = h * 0.105;
  fillRound(g, x - legW * 1.55, hipY, legW, y - hipY, legW * 0.5, opts.pants || C.nightMid);
  fillRound(g, x + legW * 0.55, hipY, legW, y - hipY, legW * 0.5, opts.pants || C.nightMid);

  fillRound(g, x - bodyW / 2, bodyTop, bodyW, hipY - bodyTop + h * 0.04, bodyW * 0.34, coat);
  const armW = h * 0.078;
  fillRound(g, x - bodyW / 2 - armW * 0.35, bodyTop + h * 0.035, armW, h * 0.25, armW * 0.5, coat);
  fillRound(g, x + bodyW / 2 - armW * 0.65, bodyTop + h * 0.035, armW, h * 0.25, armW * 0.5, coat);

  fillRound(g, x - h * 0.033, headCY + headR * 0.5, h * 0.066, h * 0.09, h * 0.03, SKIN.warm);

  // 后脑勺：整圆头发，看不到五官
  ellipse(g, x, headCY, headR, headR * 1.02, opts.hair || HAIR);
  fillRound(g, x - bodyW * 0.44, bodyTop - h * 0.012, bodyW * 0.88, h * 0.048, h * 0.024, opts.scarfColor || C.amber);
}

/** 侧面，开车用 */
export function drawSelfSide(g, x, baseY, h, t = 0, opts = {}) {
  const headR = h * 0.15;
  const headCY = baseY - h * 0.62;
  const bodyW = h * 0.42;

  // 上半身（座椅上的坐姿）
  fillRound(g, x - bodyW * 0.4, headCY + headR * 0.7, bodyW, h * 0.42, h * 0.12, opts.coat || C.brick);

  // 手臂前伸握方向盘
  fillRound(g, x + bodyW * 0.1, headCY + headR * 0.95, h * 0.26, h * 0.075, h * 0.037, opts.coat || C.brick);

  // 脖子
  fillRound(g, x - headR * 0.14, headCY + headR * 0.45, headR * 0.5, headR * 0.5, headR * 0.2, SKIN.warm);

  // 头
  ellipse(g, x, headCY, headR, headR * 1.05, SKIN.warm);
  // 头发
  g.beginPath();
  g.arc(x, headCY, headR * 1.03, Math.PI * 0.92, Math.PI * 1.98);
  g.fillStyle = opts.hair || HAIR;
  g.fill();
  ellipse(g, x - headR * 0.72, headCY + headR * 0.12, headR * 0.26, headR * 0.42, opts.hair || HAIR);
  // 眼睛（侧面只露一只）
  ellipse(g, x + headR * 0.48, headCY + headR * 0.08, headR * 0.085, headR * 0.13, '#4A3A33');
  // 腮红
  ellipse(g, x + headR * 0.26, headCY + headR * 0.42, headR * 0.18, headR * 0.11, rgba(SKIN.blush, 0.35));
}

/** 妈妈：圆一点，丸子头 */
export function drawMom(g, x, feetY, h, t = 0, opts = {}) {
  drawSelf(g, x, feetY, h, t, {
    coat: opts.coat || '#C97B6B',
    pants: opts.pants || '#8A6E62',
    hair: opts.hair || '#54443C',
    hairStyle: 'bun',
    scarf: false,
    ...opts,
  });
}

/** 爸爸：宽一点，头发偏白 */
export function drawDad(g, x, feetY, h, t = 0, opts = {}) {
  drawSelf(g, x, feetY, h, t, {
    coat: opts.coat || C.pine,
    pants: opts.pants || '#5A5048',
    hair: opts.hair || '#6E6058',
    hairStyle: 'short',
    scarf: false,
    ...opts,
  });
}

/** 灯泡，第四幕和标题页的暖光源 */
export function drawHangingLamp(g, x, topY, len, t = 0) {
  const flicker = 0.86 + Math.sin(t * 2.1) * 0.05 + Math.sin(t * 5.3) * 0.03;
  const bulbY = topY + len;

  g.beginPath();
  g.strokeStyle = rgba('#6B5A50', 0.5);
  g.lineWidth = 2;
  g.moveTo(x, topY);
  g.lineTo(x, bulbY - 12);
  g.stroke();

  glow(g, x, bulbY, 190 * flicker, C.lamp, 0.5);
  ellipse(g, x, bulbY, 13, 16, C.lampCore);
  ellipse(g, x, bulbY, 20, 9, rgba(C.lampCore, 0.5));
}
