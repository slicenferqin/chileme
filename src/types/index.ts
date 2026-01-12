// 餐食类型
export interface Food {
  id: string;
  name: string;
  category: FoodCategory;
  emoji: string;
  tags?: string[];
}

// 餐食分类
export type FoodCategory =
  | '主食'
  | '面食'
  | '快餐'
  | '小吃'
  | '饮品'
  | '甜点'
  | '火锅烧烤'
  | '其他';

// 打卡记录
export interface CheckIn {
  id: string;
  food: Food;
  imageUrl?: string;
  location?: string;
  note?: string;
  mealType: MealType;
  createdAt: number;
  userId: string;
  userName: string;
  userAvatar?: string;
}

// 餐次类型
export type MealType = '早餐' | '午餐' | '晚餐' | '夜宵' | '下午茶';

// 用户信息（简化版，后续可扩展）
export interface User {
  id: string;
  name: string;
  avatar?: string;
}
