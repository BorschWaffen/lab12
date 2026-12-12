import type { MediaItem } from './types/media-item.js';
import { buildDetailsUrl, formatNumber, formatPrice } from './format.js';
import { requireElement } from './dom.js';
import { createHighlightedText } from './highlight.js';

export function createCard(
  item: MediaItem,
  template: HTMLTemplateElement,
  query = ''
): HTMLLIElement {
  const fragment = document.importNode(template.content, true);
  const listItem = requireElement('.catalog-list__item', HTMLLIElement, fragment);
  const card = requireElement('.movie-card', HTMLElement, listItem);

  card.dataset.id = item.id;

  const titleLinkEl = requireElement('.movie-card__link', HTMLAnchorElement, card);
  titleLinkEl.href = buildDetailsUrl(item.id);
  titleLinkEl.replaceChildren(createHighlightedText(item.title, query));

  const imageEl = requireElement('.movie-card__poster', HTMLImageElement, card);
  imageEl.src = item.image;
  imageEl.alt = item.imageAlt;

  const dateEl = requireElement('.movie-card__date', HTMLTimeElement, card);
  dateEl.dateTime = item.addedAt;
  dateEl.textContent = item.addedAt;

  const summaryEl = requireElement('.movie-card__summary', HTMLParagraphElement, card);
  summaryEl.replaceChildren(createHighlightedText(item.summary, query));

  const fullDescEl = requireElement('.movie-card__full-desc', HTMLParagraphElement, card);
  fullDescEl.textContent = item.description;

  const categoryEl = requireElement('.badge--genre', HTMLElement, card);
  categoryEl.textContent = item.category;

  const statusEl = requireElement('.status-badge', HTMLDataElement, card);
  statusEl.value = String(Boolean(item.inStock));
  statusEl.textContent = item.inStock ? 'Доступно' : 'Недоступно';

  const priceEl = requireElement('.movie-card__price', HTMLDataElement, card);
  priceEl.value = String(item.price);
  priceEl.textContent = formatPrice(item.price);

  const durationEl = requireElement('.movie-card__duration', HTMLDataElement, card);
  durationEl.value = String(item.durationMinutes);
  durationEl.textContent = `${formatNumber(item.durationMinutes)} хв`;

  const detailsLinkEl = requireElement('.movie-card__details-link', HTMLAnchorElement, card);
  detailsLinkEl.href = buildDetailsUrl(item.id);

  return listItem;
}