/**
 * 物品图标
 * 全部圆角几何绘制，风格与人物一致。
 */

import { C, SKIN } from '../art/palette.js';
import {
  fillRound, ellipse, rgba, glow, outlined,
} from '../core/draw.js';

export function drawItemIcon(g, type, cx, cy, s = 48) {
  const ink = rgba('#6B5A50', 0.55);
  const w = s;
  const h = s;

  switch (type) {
    case 'scarf': {
      g.beginPath();
      g.moveTo(cx - w * 0.42, cy - h * 0.26);
      g.quadraticCurveTo(cx, cy - h * 0.5, cx + w * 0.42, cy - h * 0.22);
      g.quadraticCurveTo(cx + w * 0.2, cy + h * 0.08, cx - w * 0.1, cy + h * 0.02);
      g.quadraticCurveTo(cx - w * 0.36, cy - h * 0.02, cx - w * 0.42, cy - h * 0.26);
      g.closePath();
      g.fillStyle = C.brick;
      g.fill();
      g.strokeStyle = ink;
      g.lineWidth = 2;
      g.stroke();
      fillRound(g, cx + w * 0.08, cy + h * 0.02, w * 0.18, h * 0.42, 4, C.brickDeep);
      break;
    }
    case 'wine': {
      fillRound(g, cx - w * 0.3, cy - h * 0.12, w * 0.2, h * 0.5, 6, '#5E7A62');
      fillRound(g, cx - w * 0.27, cy - h * 0.32, w * 0.14, h * 0.24, 4, '#4A5D50');
      fillRound(g, cx + w * 0.08, cy - h * 0.04, w * 0.2, h * 0.44, 6, '#6E8A72');
      fillRound(g, cx + w * 0.11, cy - h * 0.24, w * 0.14, h * 0.24, 4, '#4A5D50');
      fillRound(g, cx - w * 0.28, cy + h * 0.02, w * 0.16, h * 0.12, 2, rgba('#F3E4CE', 0.85));
      break;
    }
    case 'brush': {
      fillRound(g, cx - w * 0.06, cy - h * 0.34, w * 0.12, h * 0.5, 3, '#E8DCCB');
      fillRound(g, cx - w * 0.1, cy - h * 0.44, w * 0.2, h * 0.12, 4, '#7FB2C4');
      fillRound(g, cx - w * 0.05, cy + h * 0.14, w * 0.1, h * 0.2, 2, rgba('#CFE0E8', 0.9));
      break;
    }
    case 'candy': {
      ellipse(g, cx, cy, w * 0.26, h * 0.24, '#E9A05C');
      g.beginPath();
      g.moveTo(cx - w * 0.26, cy);
      g.lineTo(cx - w * 0.46, cy - h * 0.16);
      g.lineTo(cx - w * 0.46, cy + h * 0.16);
      g.closePath();
      g.fillStyle = '#D97E4A';
      g.fill();
      g.beginPath();
      g.moveTo(cx + w * 0.26, cy);
      g.lineTo(cx + w * 0.46, cy - h * 0.16);
      g.lineTo(cx + w * 0.46, cy + h * 0.16);
      g.closePath();
      g.fillStyle = '#D97E4A';
      g.fill();
      break;
    }
    case 'redpacket': {
      fillRound(g, cx - w * 0.28, cy - h * 0.36, w * 0.56, h * 0.72, 7, C.brick);
      fillRound(g, cx - w * 0.28, cy - h * 0.36, w * 0.56, h * 0.2, 7, C.brickDeep);
      ellipse(g, cx, cy + h * 0.02, w * 0.11, w * 0.11, '#E9C87A');
      break;
    }
    case 'jar': {
      fillRound(g, cx - w * 0.28, cy - h * 0.18, w * 0.56, h * 0.5, 8, '#C9D8D2');
      fillRound(g, cx - w * 0.31, cy - h * 0.34, w * 0.62, h * 0.18, 6, '#B08F6E');
      fillRound(g, cx - w * 0.22, cy - h * 0.02, w * 0.44, h * 0.24, 5, rgba('#8FA86A', 0.55));
      break;
    }
    case 'laptop': {
      fillRound(g, cx - w * 0.36, cy - h * 0.34, w * 0.72, h * 0.46, 5, '#8C8F94');
      fillRound(g, cx - w * 0.31, cy - h * 0.29, w * 0.62, h * 0.36, 3, '#DDE6EC');
      fillRound(g, cx - w * 0.46, cy + h * 0.12, w * 0.92, h * 0.1, 4, '#B9BEC4');
      break;
    }
    case 'paper': {
      fillRound(g, cx - w * 0.28, cy - h * 0.36, w * 0.56, h * 0.72, 4, '#FDFAF3');
      for (let i = 0; i < 4; i += 1) {
        fillRound(g, cx - w * 0.18, cy - h * 0.22 + i * h * 0.15, w * 0.36, 3, 1.5, rgba('#8A7055', 0.35));
      }
      break;
    }
    case 'camera': {
      fillRound(g, cx - w * 0.36, cy - h * 0.2, w * 0.72, h * 0.46, 8, '#5A5F66');
      fillRound(g, cx - w * 0.1, cy - h * 0.32, w * 0.24, h * 0.14, 4, '#4A4F56');
      ellipse(g, cx, cy + h * 0.02, w * 0.19, w * 0.19, '#3D4249');
      ellipse(g, cx, cy + h * 0.02, w * 0.12, w * 0.12, '#7E93A3');
      ellipse(g, cx - w * 0.05, cy - h * 0.04, w * 0.04, w * 0.04, rgba('#FFFFFF', 0.6));
      break;
    }
    case 'glasses': {
      g.beginPath();
      g.arc(cx - w * 0.19, cy, w * 0.19, 0, Math.PI * 2);
      g.strokeStyle = '#8A6F58';
      g.lineWidth = 4;
      g.stroke();
      g.beginPath();
      g.arc(cx + w * 0.19, cy, w * 0.19, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(cx - w * 0.02, cy);
      g.lineTo(cx + w * 0.02, cy);
      g.stroke();
      break;
    }
    default: {
      fillRound(g, cx - w * 0.25, cy - h * 0.25, w * 0.5, h * 0.5, 8, '#D8C1A4');
    }
  }
}

/** 暖光灯泡图标，用在提示里 */
export function drawDot(g, cx, cy, r, color) {
  glow(g, cx, cy, r * 3, color, 0.5);
  ellipse(g, cx, cy, r, r, color);
}
