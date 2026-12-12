import { CATEGORIES } from './types/media-item.js';
const titleCollator = new Intl.Collator('uk-UA', {
    sensitivity: 'variant'
});
export function normalize(text) {
    return text.trim().toLocaleLowerCase('uk-UA');
}
export function matchesQuery(item, query) {
    const needle = normalize(query);
    if (needle === '') {
        return true;
    }
    const titleMatch = normalize(item.title).includes(needle);
    const summaryMatch = normalize(item.summary).includes(needle);
    const descriptionMatch = normalize(item.description).includes(needle);
    return titleMatch || summaryMatch || descriptionMatch;
}
export function filterByQuery(items, query) {
    return items.filter((item) => matchesQuery(item, query));
}
export function filterByCategory(items, category) {
    if (category === 'all') {
        return [...items];
    }
    return items.filter((item) => item.category === category);
}
export function compareByTitle(a, b) {
    return titleCollator.compare(a.title, b.title);
}
export function compareByPriceAsc(a, b) {
    return a.price - b.price;
}
export function compareByPriceDesc(a, b) {
    return b.price - a.price;
}
export function compareByDurationAsc(a, b) {
    return a.durationMinutes - b.durationMinutes;
}
export function compareByDateDesc(a, b) {
    return b.addedAt.localeCompare(a.addedAt);
}
const COMPARATORS = {
    'title-asc': compareByTitle,
    'price-asc': compareByPriceAsc,
    'price-desc': compareByPriceDesc,
    'duration-asc': compareByDurationAsc,
    'date-desc': compareByDateDesc
};
export function getComparator(sortKey) {
    return COMPARATORS[sortKey];
}
export function applyFilters(items, state) {
    const filtered = filterByCategory(filterByQuery(items, state.query), state.category);
    return filtered.toSorted(getComparator(state.sort));
}
export function calculateStats(items) {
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
function createEmptyCategoryCounts() {
    return {
        'Наукова фантастика': 0,
        'Драма': 0,
        'Трилер': 0,
        'Комедія': 0,
        'Документальне': 0
    };
}
export function countByCategory(items) {
    const counts = createEmptyCategoryCounts();
    for (const category of CATEGORIES) {
        counts[category] = 0;
    }
    for (const item of items) {
        counts[item.category] += 1;
    }
    return counts;
}
export function findById(items, id) {
    return items.find((entry) => entry.id === id);
}
export function lookupItem(items, id) {
    const found = id === null ? undefined : findById(items, id);
    if (found === undefined) {
        return { status: 'not-found', id };
    }
    return { status: 'found', item: found };
}
//# sourceMappingURL=collection.js.map