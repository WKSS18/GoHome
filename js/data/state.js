/**
 * 全局游戏状态
 * 四幕共用一条"疲惫值"：所有失败都只是更累一点，不存在 Game Over。
 */

export const FATIGUE_LEVELS = [
  { max: 18, label: '轻快', color: '#7FA88A' },
  { max: 40, label: '有点累', color: '#C8B06B' },
  { max: 64, label: '疲惫', color: '#D99A5C' },
  { max: 84, label: '很累', color: '#C97B55' },
  { max: 100, label: '撑着', color: '#B05E4A' },
];

export const state = {
  fatigue: 0,
  ticket: null,
  luggage: [],
  leftBehind: [],
  choices: {},
  arrivedHappy: true,
};

export function resetState() {
  state.fatigue = 0;
  state.ticket = null;
  state.luggage = [];
  state.leftBehind = [];
  state.choices = {};
  state.arrivedHappy = true;
}

export function addFatigue(n) {
  state.fatigue = Math.max(0, Math.min(100, state.fatigue + n));
}

export function fatigueLevel() {
  for (let i = 0; i < FATIGUE_LEVELS.length; i += 1) {
    if (state.fatigue <= FATIGUE_LEVELS[i].max) return FATIGUE_LEVELS[i];
  }
  return FATIGUE_LEVELS[FATIGUE_LEVELS.length - 1];
}

/** 疲惫值对画面温度的影响：越累，暖光越弱、画面越偏冷 */
export function warmthFactor() {
  return 1 - state.fatigue / 100;
}
