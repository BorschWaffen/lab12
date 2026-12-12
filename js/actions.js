import { formatFavoritesLabel } from './format.js';
export const CARD_ACTIONS = [
    'favorite',
    'toggle-description'
];
export function isCardAction(value) {
    return value !== undefined && CARD_ACTIONS.some((action) => action === value);
}
function assertNeverAction(action) {
    throw new Error(`Невідома дія картки: ${String(action)}`);
}
export function updateFavoritesCounter(container, counterElement) {
    if (!counterElement) {
        return;
    }
    const activeCount = container.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
    counterElement.textContent = formatFavoritesLabel(activeCount);
}
function toggleFavorite(button, container, counterElement) {
    const isPressed = button.getAttribute('aria-pressed') === 'true';
    const nextPressed = !isPressed;
    button.setAttribute('aria-pressed', String(nextPressed));
    button.classList.toggle('is-active', nextPressed);
    updateFavoritesCounter(container, counterElement);
}
function toggleDescription(button, card) {
    const panel = card.querySelector('.movie-card__full-desc');
    if (!(panel instanceof HTMLElement)) {
        return;
    }
    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    const nextExpanded = !isExpanded;
    button.setAttribute('aria-expanded', String(nextExpanded));
    panel.hidden = !nextExpanded;
}
function runAction(action, button, card, container, counterElement) {
    switch (action) {
        case 'favorite':
            toggleFavorite(button, container, counterElement);
            break;
        case 'toggle-description':
            toggleDescription(button, card);
            break;
        default:
            assertNeverAction(action);
    }
}
export function handleCatalogClick(event, container, counterElement = null) {
    if (!(event.target instanceof Element)) {
        return;
    }
    const button = event.target.closest('[data-action]');
    if (!(button instanceof HTMLButtonElement)) {
        return;
    }
    if (!container.contains(button)) {
        return;
    }
    const card = button.closest('.movie-card');
    const action = button.dataset.action;
    if (card === null || !isCardAction(action)) {
        return;
    }
    runAction(action, button, card, container, counterElement);
}
//# sourceMappingURL=actions.js.map