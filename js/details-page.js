import { catalogItems } from './data.js';
import { lookupItem } from './collection.js';
import { requireElement } from './dom.js';
import { renderDetailsResult } from './details.js';
function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
const detailsContainer = requireElement('#details-container', HTMLElement);
const breadcrumbCurrent = document.querySelector('.breadcrumbs__item[aria-current="page"]');
const itemId = readItemId(window.location.search);
const lookup = lookupItem(catalogItems, itemId);
renderDetailsResult(lookup, detailsContainer, breadcrumbCurrent);
//# sourceMappingURL=details-page.js.map