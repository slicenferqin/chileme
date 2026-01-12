# 吃了么 - 技术设计文档

## 1. 技术架构概览

### 1.1 整体架构

```
┌─────────────────────────────────────────────────────────────┐
│                        前端应用                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                   React + TypeScript                 │   │
│  │  ┌───────────┐ ┌───────────┐ ┌───────────────────┐  │   │
│  │  │   Pages   │ │Components │ │      Hooks        │  │   │
│  │  └───────────┘ └───────────┘ └───────────────────┘  │   │
│  │  ┌───────────────────────────────────────────────┐  │   │
│  │  │              Zustand Store                    │  │   │
│  │  └───────────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────┘   │
│                            │                                │
│                            ▼                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                   LocalStorage                      │   │
│  │  (MVP阶段数据持久化，后续可替换为后端API)             │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 技术栈

| 层级 | 技术选型 | 说明 |
|-----|---------|------|
| 框架 | React 18 | 组件化开发 |
| 语言 | TypeScript | 类型安全 |
| 构建 | Vite | 快速开发体验 |
| 样式 | Tailwind CSS | 原子化 CSS |
| 状态管理 | Zustand | 轻量、简洁 |
| 路由 | React Router v6 | SPA 路由 |
| 图标 | Lucide React | 轻量图标库 |
| 动画 | CSS Animations | 转盘动画等 |

### 1.3 为什么选择这些技术？

- **Zustand vs Redux**：MVP 阶段状态简单，Zustand 更轻量、学习成本低
- **Tailwind vs CSS Modules**：快速原型开发，样式直观
- **Vite vs CRA**：开发体验更好，构建更快
- **LocalStorage vs IndexedDB**：MVP 数据量小，LocalStorage 足够且更简单

---

## 2. 目录结构

```
src/
├── components/           # 可复用组件
│   ├── common/          # 通用组件
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   └── Modal.tsx
│   ├── SpinWheel/       # 转盘组件
│   │   ├── SpinWheel.tsx
│   │   └── SpinWheel.css
│   ├── CheckInCard/     # 打卡卡片
│   │   └── CheckInCard.tsx
│   ├── FoodPicker/      # 餐食选择器
│   │   └── FoodPicker.tsx
│   └── BottomNav/       # 底部导航
│       └── BottomNav.tsx
│
├── pages/               # 页面组件
│   ├── Home/           # 首页（随机推荐）
│   │   └── index.tsx
│   ├── Discover/       # 发现（信息流）
│   │   └── index.tsx
│   ├── CheckIn/        # 打卡页
│   │   └── index.tsx
│   └── Profile/        # 个人中心
│       └── index.tsx
│
├── store/              # 状态管理
│   └── useStore.ts
│
├── data/               # 静态数据
│   └── foods.ts        # 餐食列表
│
├── types/              # TypeScript 类型
│   └── index.ts
│
├── hooks/              # 自定义 Hooks
│   ├── useGeolocation.ts
│   └── useImageUpload.ts
│
├── utils/              # 工具函数
│   └── helpers.ts
│
├── App.tsx             # 根组件
├── main.tsx            # 入口文件
└── index.css           # 全局样式
```

---

## 3. 数据模型设计

### 3.1 TypeScript 类型定义

```typescript
// src/types/index.ts

// 餐食分类
export type FoodCategory =
  | '主食'
  | '面食'
  | '快餐'
  | '小吃'
  | '火锅烧烤'
  | '甜点'
  | '饮品'
  | '其他';

// 餐食
export interface Food {
  id: string;
  name: string;
  category: FoodCategory;
  emoji: string;
  tags?: string[];
  isCustom?: boolean;  // 是否用户自定义
}

// 餐次
export type MealType = '早餐' | '午餐' | '晚餐' | '下午茶' | '夜宵';

// 位置信息
export interface Location {
  name: string;
  lat?: number;
  lng?: number;
}

// 打卡记录
export interface CheckIn {
  id: string;
  food: Food;
  imageUrl?: string;      // base64 或 URL
  note?: string;
  mealType: MealType;
  location?: Location;
  createdAt: number;      // timestamp
  userId: string;
  userName: string;
  userAvatar?: string;
}

// 用户
export interface User {
  id: string;
  name: string;
  avatar?: string;
  createdAt: number;
}

// 排行榜项
export interface RankingItem {
  food: Food;
  count: number;        // 打卡次数
  rank: number;         // 排名
  trend?: 'up' | 'down' | 'same';  // 趋势（可选）
}

// 排行榜时间维度
export type RankingPeriod = 'today' | 'week' | 'month';
```

### 3.2 Zustand Store 设计

```typescript
// src/store/useStore.ts

interface AppState {
  // 用户
  user: User;
  setUser: (user: Partial<User>) => void;

  // 打卡记录（本地 + 模拟的他人数据）
  checkIns: CheckIn[];
  addCheckIn: (checkIn: Omit<CheckIn, 'id' | 'createdAt' | 'userId' | 'userName'>) => void;

  // 当前选中的食物（打卡流程）
  selectedFood: Food | null;
  setSelectedFood: (food: Food | null) => void;

  // 用户自定义餐食
  customFoods: Food[];
  addCustomFood: (food: Omit<Food, 'id' | 'isCustom'>) => void;

  // 收藏
  favorites: string[];
  toggleFavorite: (foodId: string) => void;

  // 排除（不想吃）
  excludedFoods: string[];
  toggleExcluded: (foodId: string) => void;
}
```

### 3.3 LocalStorage 结构

```javascript
{
  "chileme-storage": {
    "state": {
      "user": { "id": "xxx", "name": "快乐的吃货" },
      "checkIns": [...],
      "customFoods": [...],
      "favorites": ["1", "5", "10"],
      "excludedFoods": ["15"]
    },
    "version": 0
  }
}
```

---

## 4. 核心组件设计

### 4.1 转盘组件 (SpinWheel)

**功能**：
- 显示 8 个餐食选项的转盘
- 点击开始旋转
- 旋转动画（CSS transform + transition）
- 停止后返回选中结果

**Props**：
```typescript
interface SpinWheelProps {
  foods: Food[];           // 转盘上的餐食（8个）
  onResult: (food: Food) => void;  // 结果回调
}
```

**实现要点**：
```
转盘实现方案：
1. 使用 CSS conic-gradient 绘制扇形
2. 使用 CSS transform: rotate() 控制旋转
3. 使用 CSS transition 实现缓动动画
4. 随机计算最终停止角度
```

**动画参数**：
- 旋转时长：3-4 秒
- 缓动函数：`cubic-bezier(0.17, 0.67, 0.12, 0.99)` （先快后慢）
- 至少旋转 5 圈 + 随机角度

### 4.2 打卡卡片 (CheckInCard)

**功能**：
- 展示单条打卡记录
- 显示用户头像、昵称、时间
- 显示餐食信息、照片、备注
- 显示位置信息

**Props**：
```typescript
interface CheckInCardProps {
  checkIn: CheckIn;
  onLike?: () => void;
  onShare?: () => void;
}
```

### 4.3 餐食选择器 (FoodPicker)

**功能**：
- 搜索餐食
- 按分类筛选
- 显示最近使用
- 添加自定义餐食

**Props**：
```typescript
interface FoodPickerProps {
  onSelect: (food: Food) => void;
  onClose: () => void;
}
```

### 4.4 热门排行榜 (HotRanking)

**功能**：
- 展示热门餐食排行列表
- 支持切换时间维度（今日/本周/本月）
- 显示排名、餐食信息、打卡次数
- 点击可查看该餐食的打卡动态或直接去打卡

**Props**：
```typescript
interface HotRankingProps {
  period: RankingPeriod;          // 时间维度
  onPeriodChange: (period: RankingPeriod) => void;
  onFoodClick: (food: Food) => void;
  onCheckIn: (food: Food) => void;
}
```

**排行榜计算逻辑**：
```typescript
// 根据时间范围统计打卡数
const getRanking = (checkIns: CheckIn[], period: RankingPeriod): RankingItem[] => {
  const now = Date.now();
  const periodMs = {
    today: 24 * 60 * 60 * 1000,
    week: 7 * 24 * 60 * 60 * 1000,
    month: 30 * 24 * 60 * 60 * 1000,
  };

  // 筛选时间范围内的打卡
  const filtered = checkIns.filter(c => now - c.createdAt < periodMs[period]);

  // 按餐食分组统计
  const countMap = new Map<string, { food: Food; count: number }>();
  filtered.forEach(c => {
    const key = c.food.id;
    if (countMap.has(key)) {
      countMap.get(key)!.count++;
    } else {
      countMap.set(key, { food: c.food, count: 1 });
    }
  });

  // 排序并返回
  return Array.from(countMap.values())
    .sort((a, b) => b.count - a.count)
    .map((item, index) => ({ ...item, rank: index + 1 }));
};
```

**UI 布局**：
```
┌─────────────────────────────────┐
│  [今日] [本周] [本月]   ← Tab切换 │
├─────────────────────────────────┤
│  🥇 🍜 兰州拉面          32人    │
│     ────────────────────────    │
│  🥈 🍔 汉堡              28人    │
│     ────────────────────────    │
│  🥉 🥟 饺子              25人    │
│     ────────────────────────    │
│  4  🍛 黄焖鸡米饭        22人    │
│  5  🌶️ 麻辣烫           18人    │
│  ...                            │
└─────────────────────────────────┘
```

### 4.5 底部导航 (BottomNav)

**功能**：
- 4 个 Tab：今天吃啥、发现、打卡、我的
- 打卡按钮突出显示（中间大按钮）
- 当前 Tab 高亮

---

## 5. 页面设计

### 5.1 首页 - 随机推荐

**路由**：`/`

**布局**：
```
┌─────────────────────────────┐
│         今天吃啥？           │  ← 标题
├─────────────────────────────┤
│                             │
│     ┌───────────────┐       │
│     │               │       │
│     │    转盘区域    │       │  ← 转盘组件
│     │               │       │
│     └───────────────┘       │
│                             │
│     [ 开始 / 再来一次 ]      │  ← 操作按钮
│                             │
├─────────────────────────────┤
│  💡 不知道吃什么？转一转！    │  ← 提示文案
└─────────────────────────────┘
│      底部导航栏              │
└─────────────────────────────┘
```

**交互流程**：
1. 进入页面，转盘静止
2. 点击"开始"，转盘旋转
3. 停止后弹出结果弹窗
4. 用户选择：去打卡 / 换一个 / 不想吃

### 5.2 发现页 - 信息流 + 排行榜

**路由**：`/discover`

**布局**：
```
┌─────────────────────────────┐
│  发现          📍 附近       │  ← 标题 + 位置
├─────────────────────────────┤
│  [动态]  [排行榜]            │  ← Tab 切换
├─────────────────────────────┤
│                             │
│  === 动态 Tab ===           │
│  ┌─────────────────────┐    │
│  │    打卡卡片 1        │    │
│  └─────────────────────┘    │
│  ┌─────────────────────┐    │
│  │    打卡卡片 2        │    │  ← 信息流列表
│  └─────────────────────┘    │
│           ...               │
│                             │
│  === 排行榜 Tab ===         │
│  [今日] [本周] [本月]        │  ← 时间维度切换
│  ┌─────────────────────┐    │
│  │ 🥇 兰州拉面    32人   │    │
│  │ 🥈 汉堡        28人   │    │  ← 排行榜列表
│  │ 🥉 饺子        25人   │    │
│  └─────────────────────┘    │
│                             │
└─────────────────────────────┘
```

**Tab 切换**：
- 动态：显示打卡信息流
- 排行榜：显示热门餐食排行

### 5.3 打卡页

**路由**：`/checkin`

**布局**：
```
┌─────────────────────────────┐
│  ←  打卡                    │  ← 顶部导航
├─────────────────────────────┤
│                             │
│  今天吃了什么？              │
│  ┌─────────────────────┐    │
│  │  🍜 选择餐食 >       │    │  ← 点击打开选择器
│  └─────────────────────┘    │
│                             │
│  拍张照片吧（可选）          │
│  ┌─────────────────────┐    │
│  │      📷             │    │  ← 拍照/选择图片
│  │    点击添加照片      │    │
│  └─────────────────────┘    │
│                             │
│  说点什么（可选）            │
│  ┌─────────────────────┐    │
│  │  输入备注...         │    │
│  └─────────────────────┘    │
│                             │
│  📍 获取位置中...           │  ← 自动获取位置
│                             │
│  ┌─────────────────────┐    │
│  │      发布打卡        │    │  ← 提交按钮
│  └─────────────────────┘    │
└─────────────────────────────┘
```

### 5.4 个人中心

**路由**：`/profile`

**布局**：
```
┌─────────────────────────────┐
│           我的               │
├─────────────────────────────┤
│      👤                     │
│   快乐的吃货                 │  ← 用户信息（可编辑昵称）
│   已打卡 15 次               │
├─────────────────────────────┤
│  📋 我的打卡记录             │  ← 个人打卡列表
│  ⭐ 我的收藏                 │
│  🚫 不想吃列表               │
│  ⚙️ 设置                    │
└─────────────────────────────┘
```

---

## 6. 路由设计

```typescript
// src/App.tsx

<BrowserRouter>
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/discover" element={<Discover />} />
    <Route path="/checkin" element={<CheckIn />} />
    <Route path="/profile" element={<Profile />} />
  </Routes>
  <BottomNav />
</BrowserRouter>
```

---

## 7. 关键实现细节

### 7.1 转盘动画实现

```css
/* 转盘容器 */
.wheel {
  width: 300px;
  height: 300px;
  border-radius: 50%;
  position: relative;
  transition: transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99);
}

/* 旋转状态 */
.wheel.spinning {
  transform: rotate(var(--final-rotation));
}
```

```typescript
// 计算最终旋转角度
const spin = () => {
  const extraRotations = 5 * 360; // 至少转5圈
  const randomAngle = Math.random() * 360;
  const finalRotation = extraRotations + randomAngle;
  // 根据 finalRotation 计算停在哪个扇区
};
```

### 7.2 图片处理

```typescript
// MVP 方案：转为 base64 存储
const handleImageUpload = (file: File) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    const base64 = e.target?.result as string;
    // 压缩处理（限制大小）
    compressImage(base64, 800, 0.7).then(compressed => {
      setImageUrl(compressed);
    });
  };
  reader.readAsDataURL(file);
};
```

### 7.3 位置获取

```typescript
// src/hooks/useGeolocation.ts
const useGeolocation = () => {
  const [location, setLocation] = useState<Location | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('浏览器不支持定位');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          name: '获取中...'  // 后续可接入逆地理编码
        });
      },
      (err) => setError(err.message)
    );
  }, []);

  return { location, error };
};
```

### 7.4 模拟数据生成

MVP 阶段为了展示信息流效果，生成一些模拟打卡数据：

```typescript
// src/data/mockCheckIns.ts
export const generateMockCheckIns = (count: number): CheckIn[] => {
  const names = ['美食探索家', '今天也要好好吃饭', '干饭小能手', ...];
  const notes = ['好吃！', '一般般', '下次还来', '分量很足', ...];

  return Array.from({ length: count }, (_, i) => ({
    id: `mock-${i}`,
    food: getRandomFood(),
    userName: names[Math.floor(Math.random() * names.length)],
    note: Math.random() > 0.5 ? notes[...] : undefined,
    mealType: getCurrentMealType(),
    createdAt: Date.now() - Math.random() * 86400000 * 7,  // 最近7天
    // ...
  }));
};
```

---

## 8. 性能考虑

### 8.1 LocalStorage 限制
- 大小限制：约 5MB
- 图片压缩：限制在 100KB 以内
- 定期清理：超过 100 条打卡记录时提示

### 8.2 图片懒加载
信息流图片使用 `loading="lazy"` 或 Intersection Observer

### 8.3 转盘性能
- 使用 CSS transform 而非 JS 动画
- 避免重绘，只改变 transform 属性

---

## 9. 后续扩展预留

### 9.1 后端接入点
```typescript
// 预留 API 接口，MVP 阶段用 mock
const api = {
  getCheckIns: () => Promise.resolve(localCheckIns),
  postCheckIn: (data) => Promise.resolve(addToLocal(data)),
  // 后续替换为真实 API 调用
};
```

### 9.2 小程序迁移
- 组件设计保持简单，便于用 Taro 重写
- 避免使用浏览器特定 API，或提供降级方案

---

## 10. 开发计划

### Phase 1：基础框架
- [x] 项目初始化
- [ ] 目录结构搭建
- [ ] 基础组件（Button、Card、Modal）
- [ ] 底部导航
- [ ] 路由配置

### Phase 2：核心功能
- [ ] 转盘组件
- [ ] 随机推荐页面
- [ ] 餐食选择器
- [ ] 打卡表单
- [ ] 打卡记录存储

### Phase 3：信息流 + 排行榜
- [ ] 打卡卡片组件
- [ ] 信息流页面
- [ ] 热门排行榜组件
- [ ] 排行榜计算逻辑
- [ ] 发现页 Tab 切换
- [ ] 模拟数据生成
- [ ] 个人打卡历史

### Phase 4：优化完善
- [ ] 动画效果优化
- [ ] 样式细节调整
- [ ] 错误处理
- [ ] 体验优化

---

## 更新记录

| 日期 | 版本 | 更新内容 |
|-----|-----|---------|
| 2026-01-12 | v0.1 | 初始技术设计 |
| 2026-01-12 | v0.2 | 添加热门排行榜功能设计 |
