import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Food, CheckIn, User, MealType } from '../types';

interface AppState {
  // 用户信息
  user: User;
  setUser: (user: Partial<User>) => void;

  // 打卡记录
  checkIns: CheckIn[];
  addCheckIn: (checkIn: Omit<CheckIn, 'id' | 'createdAt' | 'userId' | 'userName' | 'userAvatar'>) => void;

  // 当前选中的食物（用于打卡流程）
  selectedFood: Food | null;
  setSelectedFood: (food: Food | null) => void;

  // 收藏的食物
  favorites: string[];
  toggleFavorite: (foodId: string) => void;

  // 排除的食物（不想吃的）
  excludedFoods: string[];
  toggleExcluded: (foodId: string) => void;
}

// 生成随机用户名
const generateUserName = () => {
  const adjectives = ['快乐的', '饥饿的', '认真的', '可爱的', '神秘的'];
  const nouns = ['吃货', '美食家', '干饭人', '小馋猫', '觅食者'];
  return adjectives[Math.floor(Math.random() * adjectives.length)] +
         nouns[Math.floor(Math.random() * nouns.length)];
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // 用户信息（自动生成）
      user: {
        id: Math.random().toString(36).slice(2),
        name: generateUserName(),
      },
      setUser: (updates) => set((state) => ({
        user: { ...state.user, ...updates }
      })),

      // 打卡记录
      checkIns: [],
      addCheckIn: (checkInData) => {
        const { user } = get();
        const newCheckIn: CheckIn = {
          ...checkInData,
          id: Math.random().toString(36).slice(2),
          createdAt: Date.now(),
          userId: user.id,
          userName: user.name,
          userAvatar: user.avatar,
        };
        set((state) => ({
          checkIns: [newCheckIn, ...state.checkIns]
        }));
      },

      // 当前选中的食物
      selectedFood: null,
      setSelectedFood: (food) => set({ selectedFood: food }),

      // 收藏
      favorites: [],
      toggleFavorite: (foodId) => set((state) => ({
        favorites: state.favorites.includes(foodId)
          ? state.favorites.filter(id => id !== foodId)
          : [...state.favorites, foodId]
      })),

      // 排除
      excludedFoods: [],
      toggleExcluded: (foodId) => set((state) => ({
        excludedFoods: state.excludedFoods.includes(foodId)
          ? state.excludedFoods.filter(id => id !== foodId)
          : [...state.excludedFoods, foodId]
      })),
    }),
    {
      name: 'chileme-storage',
    }
  )
);

// 获取当前餐次
export const getCurrentMealType = (): MealType => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 10) return '早餐';
  if (hour >= 10 && hour < 14) return '午餐';
  if (hour >= 14 && hour < 17) return '下午茶';
  if (hour >= 17 && hour < 21) return '晚餐';
  return '夜宵';
};
