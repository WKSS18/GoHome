/**
 * 行李物品表
 * 行李箱 4×3 共 12 格，装不下全部，带走什么会改变第四幕的对话。
 */

export const LUGGAGE_COLS = 4;
export const LUGGAGE_ROWS = 3;

export const ITEMS = [
  {
    id: 'scarf',
    name: '围巾',
    cells: 1,
    icon: 'scarf',
    hint: '妈上次说脖子怕风',
    line: '妈摸着围巾说：你还记得我怕冷。',
  },
  {
    id: 'wine',
    name: '给爸的酒',
    cells: 2,
    icon: 'wine',
    hint: '给爸的，他嘴上会说不喝',
    line: '爸把酒放上柜子，说留着过年喝。',
  },
  {
    id: 'toothbrush',
    name: '牙刷',
    cells: 1,
    icon: 'brush',
    hint: '自己的，家里早就没你的了',
    line: '卫生间里，妈给你留了一个杯子。',
  },
  {
    id: 'candy',
    name: '橘子糖',
    cells: 1,
    icon: 'candy',
    hint: '小时候那种橘子味的',
    line: '妈说这糖你小时候能吃一整盒。',
  },
  {
    id: 'redpacket',
    name: '红包',
    cells: 1,
    icon: 'redpacket',
    hint: '给侄子的',
    line: '侄子躲在门后，被红包哄了出来。',
  },
  {
    id: 'jar',
    name: '咸菜罐',
    cells: 2,
    icon: 'jar',
    hint: '上次妈寄来的，罐子得还回去',
    line: '妈接过空罐子，说下次再给你装。',
  },
  {
    id: 'laptop',
    name: '电脑',
    cells: 2,
    icon: 'laptop',
    hint: '说是回家，活还是带回来了',
    line: '电脑在包里一直没打开。',
  },
  {
    id: 'proposal',
    name: '方案',
    cells: 2,
    icon: 'paper',
    hint: '老板说初五前给',
    line: '你把方案塞到枕头底下，决定初五再说。',
  },
  {
    id: 'camera',
    name: '相机',
    cells: 2,
    icon: 'camera',
    hint: '想拍一张全家福',
    line: '全家福拍了三张，只有一张没人闭眼。',
  },
  {
    id: 'glasses',
    name: '老花镜',
    cells: 1,
    icon: 'glasses',
    hint: '奶奶那副腿断了，配了新的',
    line: '奶奶戴上新镜子，看清了你的脸。',
  },
];

export function itemById(id) {
  return ITEMS.find((it) => it.id === id) || null;
}

export function luggageCapacityUsed(ids) {
  return ids.reduce((sum, id) => {
    const it = itemById(id);
    return sum + (it ? it.cells : 0);
  }, 0);
}
