import { DEFAULT_STATE } from './types/filter-state.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { readText } from './form-values.js';
export function readFilterState(data) {
    const category = readText(data, 'category');
    const sort = readText(data, 'sort');
    return {
        query: readText(data, 'query'),
        category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
        sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort
    };
}
export function syncFormWithState(form, state) {
    const queryEl = form.elements.namedItem('query');
    if (queryEl instanceof HTMLInputElement) {
        queryEl.value = state.query;
    }
    const sortEl = form.elements.namedItem('sort');
    if (sortEl instanceof HTMLSelectElement) {
        sortEl.value = state.sort;
    }
    const categoryControls = form.elements.namedItem('category');
    if (categoryControls instanceof RadioNodeList) {
        categoryControls.value = state.category;
    }
    else if (categoryControls instanceof HTMLInputElement) {
        categoryControls.checked = categoryControls.value === state.category;
    }
}
//# sourceMappingURL=filters.js.map