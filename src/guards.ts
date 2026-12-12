import { CATEGORIES, type Category } from './types/media-item.js';
import { SORT_KEYS, type SortKey } from './types/filter-state.js';

export function isCategory(value: string): value is Category {
  return CATEGORIES.some((entry) => entry === value);
}

export function isCategoryFilter(value: string): value is Category | 'all' {
  return value === 'all' || isCategory(value);
}

export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((entry) => entry === value);
}