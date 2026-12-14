/**
 * 绘制工具集
 * 所有柔光、圆角、渐变都收在这里，保证全游戏视觉一致。
 */

export function rgba(hex, a) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = parseInt(full.substring(0, 2), 16);
  const g = parseInt(full.substring(2, 4), 16);
  const b = parseInt(full.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

/** 圆角矩形路径（用二次贝塞尔，兼容性最好） */
export function roundRect(g, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + rr, y);
  g.lineTo(x + w - rr, y);
  g.quadraticCurveTo(x + w, y, x + w, y + rr);
  g.lineTo(x + w, y + h - rr);
  g.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  g.lineTo(x + rr, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - rr);
  g.lineTo(x, y + rr);
  g.quadraticCurveTo(x, y, x + rr, y);
  g.closePath();
}

export function fillRound(g, x, y, w, h, r, color) {
  roundRect(g, x, y, w, h, r);
  g.fillStyle = color;
  g.fill();
}

export function strokeRound(g, x, y, w, h, r, color, width = 2) {
  roundRect(g, x, y, w, h, r);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}

export function ellipse(g, cx, cy, rx, ry, color) {
  g.beginPath();
  g.ellipse(cx, cy, Math.max(rx, 0.1), Math.max(ry, 0.1), 0, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
}

/** 柔和光晕：整个"温馨"氛围的基础单元 */
export function glow(g, cx, cy, radius, color, alpha = 1) {
  if (radius <= 0) return;
  const grad = g.createRadialGradient(cx, cy, 0, cx, cy, radius);
  grad.addColorStop(0, rgba(color, alpha));
  grad.addColorStop(0.35, rgba(color, alpha * 0.55));
  grad.addColorStop(0.7, rgba(color, alpha * 0.16));
  grad.addColorStop(1, rgba(color, 0));
  g.fillStyle = grad;
  g.beginPath();
  g.arc(cx, cy, radius, 0, Math.PI * 2);
  g.fill();
}

/** 垂直渐变 */
export function vGrad(g, x, y, w, h, stops) {
  const grad = g.createLinearGradient(x, y, x, y + h);
  stops.forEach(([p, color]) => grad.addColorStop(p, color));
  return grad;
}

/** 水平渐变 */
export function hGrad(g, x, y, w, h, stops) {
  const grad = g.createLinearGradient(x, y, x + w, y);
  stops.forEach(([p, color]) => grad.addColorStop(p, color));
  return grad;
}

export function softShadow(g, color, blur, offsetY = 0) {
  g.shadowColor = color;
  g.shadowBlur = blur;
  g.shadowOffsetY = offsetY;
}

export function clearShadow(g) {
  g.shadowColor = 'rgba(0,0,0,0)';
  g.shadowBlur = 0;
  g.shadowOffsetY = 0;
}

/** 暗角，把注意力收回画面中心 */
export function vignette(g, w, h, color, strength) {
  const grad = g.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.22, w / 2, h * 0.48, Math.max(w, h) * 0.78);
  grad.addColorStop(0, rgba(color, 0));
  grad.addColorStop(1, rgba(color, strength));
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
}

/** 无描边的柔和色块，用于远端景物 */
export function blob(g, cx, cy, rx, ry, color) {
  g.beginPath();
  g.ellipse(cx, cy, Math.max(rx, 0.1), Math.max(ry, 0.1), 0, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
}

/** 带暖褐描边的圆润形状，全游戏统一的"手绘感" */
export function outlined(g, pathFn, fill, stroke = rgba('#6B5A50', 0.55), width = 3) {
  pathFn();
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.stroke();
  }
}

export function text(g, str, x, y, { size = 32, color = '#5A4A42', align = 'center', weight = '400', baseline = 'middle', font = 'sans-serif' } = {}) {
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = baseline;
  g.fillStyle = color;
  g.fillText(str, x, y);
}
