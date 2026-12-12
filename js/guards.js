import { CATEGORIES } from './types/media-item.js';
import { SORT_KEYS } from './types/filter-state.js';
export function isCategory(value) {
    return CATEGORIES.some((entry) => entry === value);
}
export function isCategoryFilter(value) {
    return value === 'all' || isCategory(value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((entry) => entry === value);
}
//# sourceMappingURL=guards.js.map