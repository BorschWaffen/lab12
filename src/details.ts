import type { MediaItem, SeasonItem } from './types/media-item.js';
import type { LookupResult } from './collection.js';
import { formatDate, formatNumber, formatPrice, pluralize } from './format.js';

function createSpecRow(termText: string, valueNodeOrText: Node | string): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'spec-list__row';

  const dt = document.createElement('dt');
  dt.className = 'spec-list__term';
  dt.textContent = termText;

  const dd = document.createElement('dd');
  dd.className = 'spec-list__value';

  if (valueNodeOrText instanceof Node) {
    dd.append(valueNodeOrText);
  } else {
    dd.textContent = valueNodeOrText;
  }

  row.append(dt, dd);
  return row;
}

function buildSeasonsTable(seasons: readonly SeasonItem[]): HTMLTableElement {
  const table = document.createElement('table');
  table.className = 'data-table';

  const caption = document.createElement('caption');
  caption.className = 'data-table__caption';
  caption.textContent = 'Сезони, релізи та кількість епізодів';
  table.append(caption);

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  headRow.className = 'data-table__row';

  const headers: ReadonlyArray<{ text: string; isNum: boolean }> = [
    { text: 'Сезон / реліз', isNum: false },
    { text: 'Рік', isNum: true },
    { text: 'Кількість епізодів', isNum: true }
  ];

  for (const h of headers) {
    const th = document.createElement('th');
    th.className = h.isNum
      ? 'data-table__header data-table__header--num'
      : 'data-table__header';
    th.scope = 'col';
    th.textContent = h.text;
    headRow.append(th);
  }
  thead.append(headRow);
  table.append(thead);

  const tbody = document.createElement('tbody');
  for (const entry of seasons) {
    const tr = document.createElement('tr');
    tr.className = 'data-table__row';

    const rowHeader = document.createElement('th');
    rowHeader.className = 'data-table__header';
    rowHeader.scope = 'row';
    rowHeader.textContent = entry.season;

    const yearCell = document.createElement('td');
    yearCell.className = 'data-table__cell data-table__cell--num';
    const timeEl = document.createElement('time');
    timeEl.dateTime = String(entry.year);
    timeEl.textContent = String(entry.year);
    yearCell.append(timeEl);

    const episodesCell = document.createElement('td');
    episodesCell.className = 'data-table__cell data-table__cell--num';
    const dataEl = document.createElement('data');
    dataEl.value = String(entry.episodes);
    const epWord = pluralize(entry.episodes, {
      one: 'епізод',
      few: 'епізоди',
      many: 'епізодів',
      other: 'епізоди'
    });
    dataEl.textContent = `${formatNumber(entry.episodes)} ${epWord}`;
    episodesCell.append(dataEl);

    tr.append(rowHeader, yearCell, episodesCell);
    tbody.append(tr);
  }
  table.append(tbody);

  return table;
}

export function renderNotFound(
  container: HTMLElement,
  breadcrumbCurrent: Element | null,
  pageTitlePrefix = 'Каталог фільмів та серіалів'
): void {
  const notFoundMessage = 'Позицію не знайдено';
  document.title = `${notFoundMessage} — ${pageTitlePrefix}`;
  if (breadcrumbCurrent !== null) {
    breadcrumbCurrent.textContent = notFoundMessage;
  }

  const section = document.createElement('section');
  section.className = 'content-section';

  const heading = document.createElement('h1');
  heading.textContent = notFoundMessage;

  const text = document.createElement('p');
  text.textContent =
    'Запитана позиція відсутня або параметр ідентифікатора у рядку запиту не вказано.';

  const backLink = document.createElement('a');
  backLink.href = 'index.html';
  backLink.className = 'button button--primary';
  backLink.textContent = 'Повернутися до каталогу';

  section.append(heading, text, backLink);
  container.replaceChildren(section);
}

export function renderDetails(
  item: MediaItem,
  container: HTMLElement,
  breadcrumbCurrent: Element | null,
  pageTitlePrefix = 'Каталог фільмів та серіалів'
): void {
  document.title = `${item.title} — ${pageTitlePrefix}`;
  if (breadcrumbCurrent !== null) {
    breadcrumbCurrent.textContent = item.title;
  }

  const heading = document.createElement('h1');
  heading.textContent = item.title;

  const layout = document.createElement('div');
  layout.className = 'details-layout';

  const figure = document.createElement('figure');
  figure.className = 'media-figure details-layout__media';

  const img = document.createElement('img');
  img.className = 'details-layout__poster';
  img.src = item.image;
  img.alt = item.imageAlt;

  const caption = document.createElement('figcaption');
  caption.className = 'media-figure__caption';
  caption.textContent = item.imageAlt;

  figure.append(img, caption);

  const specsSection = document.createElement('section');
  specsSection.className = 'content-section details-layout__specs';

  const specsHeading = document.createElement('h2');
  specsHeading.textContent = 'Характеристики';

  const dl = document.createElement('dl');
  dl.className = 'spec-list';

  const genreBadge = document.createElement('span');
  genreBadge.className = 'badge badge--genre';
  genreBadge.textContent = item.category;

  const priceData = document.createElement('data');
  priceData.value = String(item.price);
  priceData.textContent = formatPrice(item.price);

  const durationData = document.createElement('data');
  durationData.className = 'badge badge--duration';
  durationData.value = String(item.durationMinutes);
  durationData.textContent = `${formatNumber(item.durationMinutes)} хв`;

  const dateTimeEl = document.createElement('time');
  dateTimeEl.dateTime = item.addedAt;
  dateTimeEl.textContent = formatDate(item.addedAt);

  const statusData = document.createElement('data');
  statusData.className = item.inStock
    ? 'status-badge'
    : 'status-badge status-badge--unwatched';
  statusData.value = String(Boolean(item.inStock));
  statusData.textContent = item.inStock ? 'Доступно' : 'Недоступно';

  dl.append(
    createSpecRow('Назва', item.title),
    createSpecRow('Категорія', genreBadge),
    createSpecRow('Вартість', priceData),
    createSpecRow('Тривалість', durationData),
    createSpecRow('Дата додавання', dateTimeEl),
    createSpecRow('Статус', statusData)
  );

  specsSection.append(specsHeading, dl);

  const descSection = document.createElement('section');
  descSection.className = 'content-section details-layout__full';

  const descHeading = document.createElement('h2');
  descHeading.textContent = 'Опис';

  const descSummary = document.createElement('p');
  descSummary.textContent = item.summary;

  const descFull = document.createElement('p');
  descFull.textContent = item.description;

  descSection.append(descHeading, descSummary, descFull);

  const seasonsSection = document.createElement('section');
  seasonsSection.className = 'content-section details-layout__full';

  const seasonsHeading = document.createElement('h2');
  seasonsHeading.textContent = 'Сезони та епізоди';

  seasonsSection.append(seasonsHeading, buildSeasonsTable(item.seasons));

  layout.append(figure, specsSection, descSection, seasonsSection);

  const fragment = document.createDocumentFragment();
  fragment.append(heading, layout);
  container.replaceChildren(fragment);
}

export function renderDetailsResult(
  result: LookupResult,
  container: HTMLElement,
  breadcrumbCurrent: Element | null,
  pageTitlePrefix = 'Каталог фільмів та серіалів'
): void {
  switch (result.status) {
    case 'not-found':
      renderNotFound(container, breadcrumbCurrent, pageTitlePrefix);
      break;
    case 'found':
      renderDetails(result.item, container, breadcrumbCurrent, pageTitlePrefix);
      break;
  }
}