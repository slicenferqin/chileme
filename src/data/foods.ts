import type { Food } from '../types';

export const foods: Food[] = [
  // 主食类
  { id: '1', name: '米饭', category: '主食', emoji: '🍚', tags: ['清淡'] },
  { id: '2', name: '炒饭', category: '主食', emoji: '🍛', tags: ['快餐'] },
  { id: '3', name: '盖浇饭', category: '主食', emoji: '🍱', tags: ['快餐'] },
  { id: '4', name: '黄焖鸡米饭', category: '主食', emoji: '🐔', tags: ['快餐', '肉'] },
  { id: '5', name: '煲仔饭', category: '主食', emoji: '🍲', tags: ['粤菜'] },

  // 面食类
  { id: '10', name: '兰州拉面', category: '面食', emoji: '🍜', tags: ['清真'] },
  { id: '11', name: '刀削面', category: '面食', emoji: '🍝', tags: ['山西'] },
  { id: '12', name: '炸酱面', category: '面食', emoji: '🍝', tags: ['北京'] },
  { id: '13', name: '重庆小面', category: '面食', emoji: '🌶️', tags: ['辣'] },
  { id: '14', name: '热干面', category: '面食', emoji: '🥢', tags: ['武汉'] },
  { id: '15', name: '螺蛳粉', category: '面食', emoji: '🐌', tags: ['柳州', '臭'] },
  { id: '16', name: '米线', category: '面食', emoji: '🍜', tags: ['云南'] },
  { id: '17', name: '饺子', category: '面食', emoji: '🥟', tags: ['传统'] },
  { id: '18', name: '馄饨', category: '面食', emoji: '🥟', tags: ['传统'] },
  { id: '19', name: '包子', category: '面食', emoji: '🥮', tags: ['早餐'] },

  // 快餐类
  { id: '20', name: '汉堡', category: '快餐', emoji: '🍔', tags: ['西式'] },
  { id: '21', name: '炸鸡', category: '快餐', emoji: '🍗', tags: ['西式'] },
  { id: '22', name: '披萨', category: '快餐', emoji: '🍕', tags: ['西式'] },
  { id: '23', name: '三明治', category: '快餐', emoji: '🥪', tags: ['西式', '轻食'] },
  { id: '24', name: '寿司', category: '快餐', emoji: '🍣', tags: ['日式'] },
  { id: '25', name: '便当', category: '快餐', emoji: '🍱', tags: ['日式'] },

  // 小吃类
  { id: '30', name: '煎饼果子', category: '小吃', emoji: '🥞', tags: ['早餐', '天津'] },
  { id: '31', name: '肉夹馍', category: '小吃', emoji: '🥙', tags: ['西安'] },
  { id: '32', name: '烤冷面', category: '小吃', emoji: '🫓', tags: ['东北'] },
  { id: '33', name: '臭豆腐', category: '小吃', emoji: '🧈', tags: ['长沙'] },
  { id: '34', name: '生煎', category: '小吃', emoji: '🥟', tags: ['上海'] },
  { id: '35', name: '鸡蛋灌饼', category: '小吃', emoji: '🥚', tags: ['早餐'] },

  // 火锅烧烤
  { id: '40', name: '火锅', category: '火锅烧烤', emoji: '🍲', tags: ['川渝', '聚餐'] },
  { id: '41', name: '烤肉', category: '火锅烧烤', emoji: '🥩', tags: ['韩式', '聚餐'] },
  { id: '42', name: '烧烤', category: '火锅烧烤', emoji: '🍢', tags: ['夜宵'] },
  { id: '43', name: '麻辣烫', category: '火锅烧烤', emoji: '🌶️', tags: ['辣'] },
  { id: '44', name: '冒菜', category: '火锅烧烤', emoji: '🥬', tags: ['川菜'] },
  { id: '45', name: '串串香', category: '火锅烧烤', emoji: '🍡', tags: ['川渝'] },

  // 甜点饮品
  { id: '50', name: '奶茶', category: '饮品', emoji: '🧋', tags: ['饮品'] },
  { id: '51', name: '咖啡', category: '饮品', emoji: '☕', tags: ['饮品'] },
  { id: '52', name: '蛋糕', category: '甜点', emoji: '🍰', tags: ['甜食'] },
  { id: '53', name: '冰淇淋', category: '甜点', emoji: '🍦', tags: ['甜食'] },

  // 其他
  { id: '60', name: '沙拉', category: '其他', emoji: '🥗', tags: ['轻食', '减脂'] },
  { id: '61', name: '粥', category: '其他', emoji: '🥣', tags: ['清淡', '养生'] },
  { id: '62', name: '汤面', category: '面食', emoji: '🍜', tags: ['清淡'] },
  { id: '63', name: '炒菜', category: '其他', emoji: '🥘', tags: ['家常'] },
];

// 按分类获取
export const getFoodsByCategory = (category: string) =>
  foods.filter(f => f.category === category);

// 随机获取一个
export const getRandomFood = () =>
  foods[Math.floor(Math.random() * foods.length)];

// 随机获取多个（用于转盘）
export const getRandomFoods = (count: number = 8) => {
  const shuffled = [...foods].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};
