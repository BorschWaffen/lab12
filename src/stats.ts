import type { MediaItem } from './types/media-item.js';
import { calculateStats, countByCategory } from './collection.js';
import { categoryLabel, formatNumber, formatPrice, pluralize } from './format.js';
import { CATEGORIES } from './types/media-item.js';

function createStatRow(termText: string, valueText: string): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'stats__row';

  const dt = document.createElement('dt');
  dt.className = 'stats__term';
  dt.textContent = termText;

  const dd = document.createElement('dd');
  dd.className = 'stats__value';
  dd.textContent = valueText;

  row.append(dt, dd);
  return row;
}

export function renderStats(items: readonly MediaItem[], container: HTMLElement): void {
  const stats = calculateStats(items);
  const categoryCounts = countByCategory(items);

  const list = document.createElement('dl');
  list.className = 'stats__list';

  const countWord = pluralize(stats.count, {
    one: 'позиція',
    few: 'позиції',
    many: 'позицій',
    other: 'позиції'
  });
  list.append(createStatRow('Усього позицій', `${formatNumber(stats.count)} ${countWord}`));

  list.append(
    createStatRow(
      'Середня вартість',
      stats.averagePrice === null ? '—' : formatPrice(stats.averagePrice)
    )
  );
  list.append(
    createStatRow(
      'Мінімальна вартість',
      stats.minPrice === null ? '—' : formatPrice(stats.minPrice)
    )
  );
  list.append(
    createStatRow(
      'Максимальна вартість',
      stats.maxPrice === null ? '—' : formatPrice(stats.maxPrice)
    )
  );
  list.append(
    createStatRow(
      'Загальна тривалість',
      `${formatNumber(stats.totalDurationMinutes)} хв`
    )
  );
  list.append(
    createStatRow(
      'Середня тривалість',
      stats.averageDurationMinutes === null
        ? '—'
        : `${formatNumber(stats.averageDurationMinutes)} хв`
    )
  );
  list.append(
    createStatRow('Доступно зараз', formatNumber(stats.availableCount))
  );

  for (const category of CATEGORIES) {
    const qty = categoryCounts[category];
    list.append(createStatRow(categoryLabel(category), formatNumber(qty)));
  }

  container.replaceChildren(list);
}