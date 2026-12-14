/**
 * 缓动与插值
 * 全局策略：只用 ease-out 系，不用回弹与抖动，这是"柔和"的技术来源之一。
 */

export const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);

export const lerp = (a, b, t) => a + (b - a) * t;

export const easeOutSine = (t) => Math.sin((t * Math.PI) / 2);

export const easeOutQuad = (t) => 1 - (1 - t) * (1 - t);

export const easeOutCubic = (t) => 1 - (1 - t) ** 3;

export const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

export const easeOutBack = (t) => {
  // 仅用于极小的"出现"动效，幅度收得很紧
  const c = 1.2;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};

/** 与帧率无关的平滑跟随 */
export const damp = (current, target, lambda, dt) =>
  lerp(current, target, 1 - Math.exp(-lambda * dt));

export const mapRange = (v, inMin, inMax, outMin, outMax) => {
  const t = clamp((v - inMin) / (inMax - inMin), 0, 1);
  return outMin + (outMax - outMin) * t;
};

/** 0→1→0 的呼吸曲线，用于光晕与提示 */
export const breathe = (time, speed = 1) => (Math.sin(time * speed * Math.PI * 2 - Math.PI / 2) + 1) / 2;
