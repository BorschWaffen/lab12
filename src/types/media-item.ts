export const CATEGORIES = [
  'Наукова фантастика',
  'Драма',
  'Трилер',
  'Комедія',
  'Документальне'
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface SeasonItem {
  readonly season: string;
  readonly year: number;
  readonly episodes: number;
}

export interface MediaItem {
  readonly id: string;
  title: string;
  category: Category;
  price: number;
  durationMinutes: number;
  addedAt: string;
  summary: string;
  description: string;
  inStock: boolean;
  image: string;
  imageAlt: string;
  seasons: readonly SeasonItem[];
}

export type NewMediaItem = Omit<MediaItem, 'id'>;