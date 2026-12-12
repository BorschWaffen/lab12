import { CATEGORIES, type Category, type MediaItem } from './types/media-item.js';
import type { FilterState, SortKey } from './types/filter-state.js';

export type Comparator<T> = (a: T, b: T) => number;

export interface CatalogStats {
  count: number;
  averagePrice: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  totalDurationMinutes: number;
  averageDurationMinutes: number | null;
  availableCount: number;
}

export type LookupResult =
  | { status: 'found'; item: MediaItem }
  | { status: 'not-found'; id: string | null };

const titleCollator = new Intl.Collator('uk-UA', {
  sensitivity: 'variant'
});

export function normalize(text: string): string {
  return text.trim().toLocaleLowerCase('uk-UA');
}

export function matchesQuery(item: MediaItem, query: string): boolean {
  const needle = normalize(query);
  if (needle === '') {
    return true;
  }
  const titleMatch = normalize(item.title).includes(needle);
  const summaryMatch = normalize(item.summary).includes(needle);
  const descriptionMatch = normalize(item.description).includes(needle);
  return titleMatch || summaryMatch || descriptionMatch;
}

export function filterByQuery(
  items: readonly MediaItem[],
  query: string
): readonly MediaItem[] {
  return items.filter((item) => matchesQuery(item, query));
}

export function filterByCategory(
  items: readonly MediaItem[],
  category: Category | 'all'
): readonly MediaItem[] {
  if (category === 'all') {
    return [...items];
  }
  return items.filter((item) => item.category === category);
}

export function compareByTitle(a: MediaItem, b: MediaItem): number {
  return titleCollator.compare(a.title, b.title);
}

export function compareByPriceAsc(a: MediaItem, b: MediaItem): number {
  return a.price - b.price;
}

export function compareByPriceDesc(a: MediaItem, b: MediaItem): number {
  return b.price - a.price;
}

export function compareByDurationAsc(a: MediaItem, b: MediaItem): number {
  return a.durationMinutes - b.durationMinutes;
}

export function compareByDateDesc(a: MediaItem, b: MediaItem): number {
  return b.addedAt.localeCompare(a.addedAt);
}

const COMPARATORS = {
  'title-asc': compareByTitle,
  'price-asc': compareByPriceAsc,
  'price-desc': compareByPriceDesc,
  'duration-asc': compareByDurationAsc,
  'date-desc': compareByDateDesc
} satisfies Record<SortKey, Comparator<MediaItem>>;

export function getComparator(sortKey: SortKey): Comparator<MediaItem> {
  return COMPARATORS[sortKey];
}

export function applyFilters(
  items: readonly MediaItem[],
  state: FilterState
): readonly MediaItem[] {
  const filtered = filterByCategory(
    filterByQuery(items, state.query),
    state.category
  );
  return filtered.toSorted(getComparator(state.sort));
}

export function calculateStats(items: readonly MediaItem[]): CatalogStats {
  if (items.length === 0) {
    return {
      count: 0,
      averagePrice: null,
      minPrice: null,
      maxPrice: null,
      totalDurationMinutes: 0,
      averageDurationMinutes: null,
      availableCount: 0
    };
  }

  let totalPrice = 0;
  let minPrice = Infinity;
  let maxPrice = -Infinity;
  let totalDurationMinutes = 0;
  let availableCount = 0;

  for (const item of items) {
    totalPrice += item.price;
    if (item.price < minPrice) {
      minPrice = item.price;
    }
    if (item.price > maxPrice) {
      maxPrice = item.price;
    }
    totalDurationMinutes += item.durationMinutes;
    if (item.inStock) {
      availableCount += 1;
    }
  }

  return {
    count: items.length,
    averagePrice: Math.round(totalPrice / items.length),
    minPrice,
    maxPrice,
    totalDurationMinutes,
    averageDurationMinutes: Math.round(totalDurationMinutes / items.length),
    availableCount
  };
}

function createEmptyCategoryCounts(): Record<Category, number> {
  return {
    'Наукова фантастика': 0,
    'Драма': 0,
    'Трилер': 0,
    'Комедія': 0,
    'Документальне': 0
  };
}

export function countByCategory(
  items: readonly MediaItem[]
): Record<Category, number> {
  const counts = createEmptyCategoryCounts();
  for (const category of CATEGORIES) {
    counts[category] = 0;
  }
  for (const item of items) {
    counts[item.category] += 1;
  }
  return counts;
}

export function findById<T extends { readonly id: string }>(
  items: readonly T[],
  id: string
): T | undefined {
  return items.find((entry) => entry.id === id);
}

export function lookupItem(
  items: readonly MediaItem[],
  id: string | null
): LookupResult {
  const found = id === null ? undefined : findById(items, id);
  if (found === undefined) {
    return { status: 'not-found', id };
  }
  return { status: 'found', item: found };
}