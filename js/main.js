import { catalogItems } from './data.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import { applyFilters } from './collection.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { readFilterState, syncFormWithState } from './filters.js';
import { renderCatalog } from './catalog.js';
import { renderStats } from './stats.js';
import { handleCatalogClick, updateFavoritesCounter } from './actions.js';
import { formatNumber, pluralize } from './format.js';
const filterForm = requireElement('#filter-form', HTMLFormElement);
const catalogList = requireElement('.catalog-list', HTMLUListElement);
const cardTemplate = requireElement('#movie-card-template', HTMLTemplateElement);
const statsContainer = requireElement('#stats-container', HTMLElement);
const resultsStatusEl = document.querySelector('#results-status');
const favoritesCounterEl = document.querySelector('#favorites-counter');
let currentState = { ...DEFAULT_STATE };
function formatResultsStatus(count, state) {
    const word = pluralize(count, {
        one: 'позицію',
        few: 'позиції',
        many: 'позицій',
        other: 'позиції'
    });
    const parts = [`Показано ${formatNumber(count)} ${word}`];
    if (state.category !== 'all') {
        parts.push(`у категорії «${state.category}»`);
    }
    if (state.query.trim() !== '') {
        parts.push(`за запитом «${state.query.trim()}»`);
    }
    return parts.join(' ');
}
function updateView() {
    const visibleItems = applyFilters(catalogItems, currentState);
    renderCatalog(visibleItems, catalogList, cardTemplate, {
        hasSourceItems: catalogItems.length > 0,
        query: currentState.query,
        category: currentState.category
    });
    renderStats(visibleItems, statsContainer);
    if (resultsStatusEl instanceof HTMLElement) {
        resultsStatusEl.textContent = formatResultsStatus(visibleItems.length, currentState);
    }
    if (favoritesCounterEl instanceof HTMLElement) {
        updateFavoritesCounter(catalogList, favoritesCounterEl);
    }
}
const applySearchFromForm = debounce(() => {
    currentState = readFilterState(new FormData(filterForm));
    updateView();
}, 200);
filterForm.addEventListener('input', (event) => {
    if (event.target instanceof HTMLInputElement && event.target.name === 'query') {
        applySearchFromForm();
    }
});
filterForm.addEventListener('change', (event) => {
    if (event.target instanceof Element && event.target.getAttribute('name') !== 'query') {
        currentState = readFilterState(new FormData(filterForm));
        updateView();
    }
});
filterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    currentState = readFilterState(new FormData(filterForm));
    updateView();
});
filterForm.addEventListener('reset', () => {
    window.setTimeout(() => {
        currentState = { ...DEFAULT_STATE };
        syncFormWithState(filterForm, currentState);
        updateView();
    }, 0);
});
document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }
    const resetBtn = event.target.closest('[data-reset-filters="true"]');
    if (resetBtn instanceof HTMLElement) {
        currentState = { ...DEFAULT_STATE };
        syncFormWithState(filterForm, currentState);
        updateView();
    }
});
catalogList.addEventListener('click', (event) => {
    const counter = favoritesCounterEl instanceof HTMLElement ? favoritesCounterEl : null;
    handleCatalogClick(event, catalogList, counter);
});
syncFormWithState(filterForm, currentState);
updateView();
//# sourceMappingURL=main.js.map