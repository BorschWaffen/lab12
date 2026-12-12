import type { Category, MediaItem } from './types/media-item.js';
import { createCard } from './card.js';

export interface RenderCatalogOptions {
  hasSourceItems?: boolean;
  query?: string;
  category?: Category | 'all';
}

export function createEmptyState(options: RenderCatalogOptions = {}): HTMLElement {
  const { hasSourceItems = true, query = '', category = 'all' } = options;

  const box = document.createElement('div');
  box.className = 'empty-state';

  const title = document.createElement('h2');
  title.className = 'empty-state__title';

  const text = document.createElement('p');
  text.className = 'empty-state__text';

  if (!hasSourceItems) {
    title.textContent = 'Каталог порожній';
    text.textContent = 'Наразі в каталозі немає доданих позицій.';
  } else {
    title.textContent = 'Нічого не знайдено';
    const trimmed = query.trim();
    if (trimmed !== '' && category !== 'all') {
      text.textContent = `За запитом «${trimmed}» у категорії «${category}» позицій не знайдено.`;
    } else if (trimmed !== '') {
      text.textContent = `За запитом «${trimmed}» позицій не знайдено.`;
    } else if (category !== 'all') {
      text.textContent = `У категорії «${category}» позицій не знайдено.`;
    } else {
      text.textContent = 'Спробуйте змінити параметри фільтрації.';
    }
  }

  box.append(title, text);
  return box;
}

export function renderCatalog(
  items: readonly MediaItem[],
  container: HTMLElement,
  template: HTMLTemplateElement,
  options: RenderCatalogOptions = {}
): void {
  if (items.length === 0) {
    container.replaceChildren(createEmptyState(options));
    return;
  }

  const fragment = document.createDocumentFragment();
  const query = options.query ?? '';

  for (const item of items) {
    fragment.append(createCard(item, template, query));
  }

  container.replaceChildren(fragment);
}