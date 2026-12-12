import { isCategory } from './guards.js';
import { parseOptionalNumber, readText } from './form-values.js';
import { cleanText } from './validators.js';
function buildSeasonsFromForm(isSeries, seasonsRaw, addedAt) {
    const yearMatch = /^(\d{4})/.exec(addedAt);
    const year = yearMatch !== null ? Number(yearMatch[1]) : 2026;
    if (isSeries) {
        const count = Math.max(1, Math.trunc(Number(seasonsRaw.trim()) || 1));
        const seasons = [];
        for (let i = 1; i <= count; i += 1) {
            seasons.push({
                season: `Сезон ${i}`,
                year,
                episodes: 1
            });
        }
        return seasons;
    }
    return [
        {
            season: 'Основний випуск',
            year,
            episodes: 1
        }
    ];
}
export function formDataToItem(data) {
    const title = cleanText(readText(data, 'title'));
    if (title === '') {
        return { ok: false, field: 'title' };
    }
    const categoryRaw = readText(data, 'category').trim();
    if (!isCategory(categoryRaw)) {
        return { ok: false, field: 'category' };
    }
    const price = parseOptionalNumber(readText(data, 'price'));
    if (price === null) {
        return { ok: false, field: 'price' };
    }
    const durationMinutes = parseOptionalNumber(readText(data, 'durationMinutes'));
    if (durationMinutes === null) {
        return { ok: false, field: 'durationMinutes' };
    }
    const addedAt = readText(data, 'addedAt').trim();
    const summary = cleanText(readText(data, 'summary'));
    const description = cleanText(readText(data, 'description'));
    const image = readText(data, 'image').trim() || 'images/dune2.jpg';
    const imageAlt = cleanText(readText(data, 'imageAlt'));
    const inStock = data.has('inStock');
    const kindValue = readText(data, 'kind').trim();
    const isSeries = kindValue === 'series' || data.has('isSeries');
    const seasonsRaw = readText(data, 'seasonsCount');
    return {
        ok: true,
        item: {
            title,
            category: categoryRaw,
            price,
            durationMinutes,
            addedAt,
            summary,
            description,
            inStock,
            image,
            imageAlt,
            seasons: buildSeasonsFromForm(isSeries, seasonsRaw, addedAt)
        }
    };
}
export function fillForm(form, item) {
    const setTextValue = (name, value) => {
        const control = form.elements.namedItem(name);
        if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement) {
            control.value = value;
        }
        else if (control instanceof HTMLSelectElement) {
            control.value = value;
        }
        else if (control instanceof RadioNodeList) {
            control.value = value;
        }
    };
    setTextValue('id', item.id);
    setTextValue('title', item.title);
    setTextValue('category', item.category);
    setTextValue('price', String(item.price));
    setTextValue('durationMinutes', String(item.durationMinutes));
    setTextValue('addedAt', item.addedAt);
    setTextValue('summary', item.summary);
    setTextValue('description', item.description);
    setTextValue('image', item.image);
    setTextValue('imageAlt', item.imageAlt);
    const inStockControl = form.elements.namedItem('inStock');
    if (inStockControl instanceof HTMLInputElement) {
        inStockControl.checked = item.inStock;
    }
    const totalEpisodes = item.seasons.reduce((acc, s) => acc + s.episodes, 0);
    const isSeries = item.seasons.length > 1 || totalEpisodes > 1;
    const isSeriesControl = form.elements.namedItem('isSeries');
    if (isSeriesControl instanceof HTMLInputElement) {
        isSeriesControl.checked = isSeries;
    }
    const kindControl = form.elements.namedItem('kind');
    if (kindControl instanceof RadioNodeList) {
        kindControl.value = isSeries ? 'series' : 'film';
    }
    const seasonsControl = form.elements.namedItem('seasonsCount');
    if (seasonsControl instanceof HTMLInputElement) {
        seasonsControl.value = isSeries ? String(item.seasons.length) : '';
    }
}
//# sourceMappingURL=form-data.js.map