export type SkinType = 'Normal' | 'Kering' | 'Berminyak' | 'Kombinasi' | 'Sensitif';

export type ProductSkinType = 'Semua Jenis Kulit' | SkinType;

export type ProductCategory =
  | 'Pembersih'
  | 'Toner'
  | 'Serum'
  | 'Pelembap'
  | 'Sunscreen'
  | 'Eksfoliasi'
  | 'Masker'
  | 'Lainnya';

export type BottleShape = 'dropper' | 'jar' | 'pump' | 'tube';

export type RoutinePeriod = 'morning' | 'night';

export type ScheduleType = 'morning' | 'night' | 'exfoliation' | 'mask' | 'product';

export type RepeatRule = 'Sekali' | 'Harian' | '2x Seminggu' | 'Mingguan';

export type ConditionLabel =
  | 'Sangat Baik'
  | 'Membaik'
  | 'Stabil'
  | 'Sensitif'
  | 'Breakout Ringan';

export interface NotificationSettings {
  morning: boolean;
  night: boolean;
  exfoliation: boolean;
  mask: boolean;
}

export interface UserProfile {
  userId: string;
  displayName: string;
  email: string;
  photoDataUrl: string;
  skinType: SkinType;
  preferences: string[];
  notifications: NotificationSettings;
  darkMode: boolean;
  hasSeededDemo: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SkincareProduct {
  id: string;
  userId: string;
  name: string;
  brand: string;
  category: ProductCategory;
  skinType: ProductSkinType;
  purchaseDate: string;
  expiryDate: string;
  stockPercent: number;
  notes: string;
  imageDataUrl: string;
  bottleShape: BottleShape;
  accentHex: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RoutineStep {
  id: string;
  userId: string;
  period: RoutinePeriod;
  stepOrder: number;
  productId: string;
  productName: string;
  productCategory: string;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RoutineLog {
  id: string;
  userId: string;
  dateKey: string;
  period: RoutinePeriod;
  completedStepIds: string[];
  updatedAt?: unknown;
}

export interface ScheduleItem {
  id: string;
  userId: string;
  title: string;
  type: ScheduleType;
  dateKey: string;
  time: string;
  productId: string;
  repeatRule: RepeatRule;
  completed: boolean;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SkinProgressEntry {
  id: string;
  userId: string;
  dateKey: string;
  skinScore: number;
  hydrationScore: number;
  clarityScore: number;
  conditionLabel: ConditionLabel;
  journalNotes: string;
  photoDataUrl: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Pembersih',
  'Toner',
  'Serum',
  'Pelembap',
  'Sunscreen',
  'Eksfoliasi',
  'Masker',
  'Lainnya',
];

export const SKIN_TYPES: SkinType[] = [
  'Normal',
  'Kering',
  'Berminyak',
  'Kombinasi',
  'Sensitif',
];

export const PRODUCT_SKIN_TYPES: ProductSkinType[] = [
  'Semua Jenis Kulit',
  ...SKIN_TYPES,
];

export const SKINCARE_PREFERENCE_OPTIONS = [
  'Hidrasi & Skin Barrier',
  'Mencerahkan Noda Hitam',
  'Perawatan Jerawat & Pori',
  'Anti-Aging & Peptida',
  'Bebas Pewangi (Fragrance-Free)',
  'Minimalis (3–4 Langkah)',
  'Perlindungan UV Harian',
  'Eksfoliasi Lembut (PHA/BHA)',
];

export const CONDITION_LABELS: ConditionLabel[] = [
  'Sangat Baik',
  'Membaik',
  'Stabil',
  'Sensitif',
  'Breakout Ringan',
];

export const SCHEDULE_TYPES: { value: ScheduleType; label: string }[] = [
  { value: 'morning', label: 'Rutinitas Pagi' },
  { value: 'night', label: 'Rutinitas Malam' },
  { value: 'exfoliation', label: 'Eksfoliasi' },
  { value: 'mask', label: 'Masker Wajah' },
  { value: 'product', label: 'Penggunaan Produk' },
];

export const REPEAT_RULES: RepeatRule[] = [
  'Sekali',
  'Harian',
  '2x Seminggu',
  'Mingguan',
];

export const ANIMATED_STYLE_OPTIONS: { hex: string; label: string }[] = [
  { hex: '#BAE6FD', label: 'Baby Blue' },
  { hex: '#93C5FD', label: 'Sky Blue' },
  { hex: '#FBCFE8', label: 'Soft Pink' },
  { hex: '#F9A8D4', label: 'Blush Pink' },
];

export function getDefaultProductAppearance(category: ProductCategory): {
  bottleShape: BottleShape;
  accentHex: string;
} {
  switch (category) {
    case 'Pembersih':
      return { bottleShape: 'pump', accentHex: '#FBCFE8' };
    case 'Toner':
      return { bottleShape: 'pump', accentHex: '#BAE6FD' };
    case 'Serum':
      return { bottleShape: 'dropper', accentHex: '#93C5FD' };
    case 'Pelembap':
      return { bottleShape: 'jar', accentHex: '#FBCFE8' };
    case 'Sunscreen':
      return { bottleShape: 'tube', accentHex: '#BAE6FD' };
    case 'Eksfoliasi':
      return { bottleShape: 'dropper', accentHex: '#F9A8D4' };
    case 'Masker':
      return { bottleShape: 'jar', accentHex: '#FBCFE8' };
    default:
      return { bottleShape: 'pump', accentHex: '#BAE6FD' };
  }
}
