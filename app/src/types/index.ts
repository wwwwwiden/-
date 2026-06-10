// ===== 核心类型定义 =====

export type FoodCategory = '中餐' | '西餐' | '日料' | '韩料' | '东南亚' | '火锅' | '烧烤' | '快餐' | '甜品' | '饮品' | '小吃' | '自助餐' | '其他';
export type RestaurantType = '快餐' | '漂亮饭' | '美食饭' | '外卖';
export type TrafficMode = '步行' | '骑行' | '公交' | '地铁' | '驾车' | '打车';
export type PriceRange = 'budget' | 'moderate' | 'expensive' | 'luxury';
export type Taste = '辣' | '酸' | '甜' | '咸' | '鲜' | '麻' | '清淡' | '重口' | '酸甜' | '酸辣';
export type Mood = '开心' | '一般' | '不满意';

export interface GeoLocation {
  lat: number;
  lng: number;
  address: string;
}

export interface Review {
  id: string;
  date: string;
  rating: number; // 1-5
  comment: string;
  price: number; // 实际消费
  photos: string[];
  mood: Mood;
  companions?: number;
  actualFood?: string; // 如果实际吃了其他东西
}

export interface Restaurant {
  id: string;
  name: string;
  location: GeoLocation;
  photos: string[];
  priceRange: PriceRange;
  avgPrice: number; // 人均消费
  cuisineType: FoodCategory;
  restaurantType: RestaurantType;
  tastes: Taste[];
  signatureDishes: string[]; // 特色菜
  checkInGift?: string; // 打卡赠品
  groupBuyLink?: string; // 团购链接
  platform: '美团' | '大众点评' | '抖音' | '饿了么' | '其他';
  platformLink?: string;
  rating: number; // 综合评分 1-5
  visitCount: number;
  isFavorite: boolean;
  isCollected: boolean; // 收藏但未去过
  description?: string;
  phone?: string;
  businessHours?: string;
  notes?: string;
  tags: string[];
  reviews: Review[];
  createdAt: string;
  updatedAt: string;
  distance?: number; // 计算出的距离
}

export interface TakeoutShop {
  id: string;
  name: string;
  platform: '美团' | '饿了么' | '抖音' | '其他';
  platformLink?: string;
  deliveryTime: number; // 预计送达时间（分钟）
  minDeliveryPrice: number; // 起送价
  deliveryFee: number; // 配送费
  rating: number;
  priceRange: PriceRange;
  avgPrice: number;
  cuisineType: FoodCategory;
  tastes: Taste[];
  signatureDishes: string[];
  photos: string[];
  isFavorite: boolean;
  tags: string[];
  orderCount: number;
  location?: GeoLocation; // 外卖店地址
  userLocation?: GeoLocation; // 用户地址
  deliveryRange?: number; // 配送范围（km）
  reviews: Review[];
  createdAt: string;
  description?: string;
  notes?: string;
  distance?: number; // 计算出的距离（km）
}

export interface UserProfile {
  id: string;
  name: string;
  avatar?: string;
  location?: GeoLocation;
  favoriteTastes: Taste[];
  budgetPreference: PriceRange;
  favoriteTraffic: TrafficMode;
  hungerLevel: number; // 1-10
  isHungry: boolean;
}

export interface FootprintEntry {
  id: string;
  restaurantId?: string;
  takeoutId?: string;
  type: 'dine-in' | 'takeout' | 'changed';
  restaurantName: string;
  date: string;
  price: number;
  rating: number;
  comment: string;
  photos: string[];
  location?: GeoLocation;
  dishes: string[];
  companions: number;
  mood: Mood;
  actualFood?: string;
  createdAt: string;
}

export interface BillEntry {
  id: string;
  date: string;
  restaurantName: string;
  amount: number;
  category: 'dine-in' | 'takeout' | 'snack' | 'drink' | 'other';
  dishes: string[];
  isTakeout: boolean;
  note?: string;
  createdAt: string;
}

export interface SchedulePlan {
  id: string;
  title: string;
  date: string;
  activity: string;
  location: string;
  people: number;
  foodType: FoodCategory;
  budget: PriceRange;
  status: 'planned' | 'completed' | 'cancelled';
  recommendedRestaurant?: string;
  createdAt: string;
}

export interface RecommendationFilters {
  priceRange?: PriceRange;
  maxPrice?: number;
  tastes?: Taste[];
  cuisineType?: FoodCategory;
  restaurantType?: RestaurantType;
  maxDistance?: number; // km
  trafficMode?: TrafficMode;
  hungerLevel?: number;
  useLocation: boolean;
  userLocation?: GeoLocation;
  companionLocation?: GeoLocation;
  isMultiPerson: boolean;
}

export interface SpinWheelItem {
  id: string;
  name: string;
  color: string;
}

export type TabName = 'home' | 'restaurants' | 'takeout' | 'map' | 'footprint';

// 本地存储键名
export const STORAGE_KEYS = {
  RESTAURANTS: 'foodie_restaurants',
  TAKEOUTS: 'foodie_takeouts',
  USER_PROFILE: 'foodie_user',
  FOOTPRINTS: 'foodie_footprints',
  BILLS: 'foodie_bills',
  SCHEDULES: 'foodie_schedules',
  FRIENDS: 'foodie_friends',
  FEEDBACK_QUEUE: 'foodie_feedback_queue',
} as const;
