import { catalogItems } from './data.js';
import { lookupItem } from './collection.js';
import { requireElement } from './dom.js';
import { createCard } from './card.js';
import { getFields, isFormField } from './form-fields.js';
import { ADMIN_RULES_MAP, clearFieldError, renderErrorSummary, showFieldError, validateField, validateForm } from './form-validation.js';
import { fillForm, formDataToItem } from './form-data.js';
const editContainer = requireElement('#edit-page-container', HTMLElement);
const cardTemplate = requireElement('#movie-card-template', HTMLTemplateElement);
function findItemByUrlId() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const result = lookupItem(catalogItems, id);
    return result.status === 'found' ? result.item : null;
}
function renderNotFoundState() {
    editContainer.replaceChildren();
    const section = document.createElement('section');
    section.className = 'content-section';
    const heading = document.createElement('h1');
    heading.textContent = 'Позицію не знайдено';
    const message = document.createElement('p');
    message.textContent =
        'Позицію з указаним ідентифікатором не знайдено в каталозі або параметр id не передано в адресному рядку.';
    const backLink = document.createElement('a');
    backLink.className = 'button button--primary';
    backLink.href = 'admin.html';
    backLink.textContent = 'Повернутися до адміністрування';
    section.append(heading, message, backLink);
    editContainer.append(section);
}
const currentItem = findItemByUrlId();
if (currentItem === null) {
    renderNotFoundState();
}
else {
    const item = currentItem;
    const form = requireElement('#admin-edit-form', HTMLFormElement);
    const summaryContainer = requireElement('#error-summary', HTMLElement);
    const previewSection = requireElement('#preview-section', HTMLElement);
    const cardPreviewContainer = requireElement('#card-preview-container', HTMLElement);
    const jsonPreviewEl = requireElement('#json-preview', HTMLElement);
    form.noValidate = true;
    fillForm(form, item);
    const shownErrors = new Set();
    function getTodayDateString() {
        return new Date().toISOString().slice(0, 10);
    }
    function readIsSeriesFlag() {
        const kindControl = form.elements.namedItem('kind');
        if (kindControl instanceof RadioNodeList) {
            return kindControl.value === 'series';
        }
        const isSeriesField = form.elements.namedItem('isSeries');
        return isSeriesField instanceof HTMLInputElement && isSeriesField.checked;
    }
    function syncFormatFields() {
        const isSeries = readIsSeriesFlag();
        const seasonsField = form.elements.namedItem('seasonsCount');
        if (seasonsField instanceof HTMLInputElement) {
            seasonsField.disabled = !isSeries;
            if (!isSeries) {
                seasonsField.value = '';
            }
        }
    }
    function buildValidationContext() {
        return {
            items: catalogItems,
            currentId: item.id,
            today: getTodayDateString(),
            isSeries: readIsSeriesFlag()
        };
    }
    function recheckDependentSeasons(context) {
        if (!shownErrors.has('seasonsCount')) {
            return;
        }
        const seasonsField = form.elements.namedItem('seasonsCount');
        if (!(seasonsField instanceof HTMLInputElement)) {
            return;
        }
        const message = validateField(seasonsField, ADMIN_RULES_MAP, context);
        if (message !== '') {
            showFieldError(form, 'seasonsCount', message);
        }
        else {
            shownErrors.delete('seasonsCount');
            clearFieldError(form, 'seasonsCount');
        }
    }
    function handleFieldCheck(target, { onlyIfAlreadyShown = false } = {}) {
        if (!(target instanceof Element) || !isFormField(target) || target.name === '') {
            return;
        }
        const context = buildValidationContext();
        if (onlyIfAlreadyShown && !shownErrors.has(target.name)) {
            if (target.name === 'isSeries' || target.name === 'kind') {
                recheckDependentSeasons(context);
            }
            return;
        }
        const message = validateField(target, ADMIN_RULES_MAP, context);
        if (message !== '') {
            shownErrors.add(target.name);
            showFieldError(form, target.name, message);
        }
        else {
            shownErrors.delete(target.name);
            clearFieldError(form, target.name);
        }
        if (target.name === 'isSeries' || target.name === 'kind') {
            recheckDependentSeasons(context);
        }
    }
    form.addEventListener('focusout', (event) => {
        handleFieldCheck(event.target, { onlyIfAlreadyShown: false });
    });
    form.addEventListener('input', (event) => {
        handleFieldCheck(event.target, { onlyIfAlreadyShown: true });
    });
    form.addEventListener('change', (event) => {
        if (event.target instanceof Element && (event.target.getAttribute('name') === 'kind' || event.target.getAttribute('name') === 'isSeries')) {
            syncFormatFields();
        }
        handleFieldCheck(event.target, { onlyIfAlreadyShown: false });
    });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const context = buildValidationContext();
        const errors = validateForm(form, ADMIN_RULES_MAP, context);
        shownErrors.clear();
        for (const err of errors) {
            shownErrors.add(err.name);
        }
        if (errors.length > 0) {
            renderErrorSummary(summaryContainer, errors);
            previewSection.hidden = true;
            return;
        }
        const parsed = formDataToItem(new FormData(form));
        if (!parsed.ok) {
            showFieldError(form, parsed.field, 'Некоректне значення поля форми.');
            previewSection.hidden = true;
            return;
        }
        renderErrorSummary(summaryContainer, []);
        const updatedItem = {
            id: item.id,
            ...parsed.item
        };
        const cardElement = createCard(updatedItem, cardTemplate, '');
        cardPreviewContainer.replaceChildren(cardElement);
        jsonPreviewEl.textContent = JSON.stringify(updatedItem, null, 2);
        previewSection.hidden = false;
    });
    form.addEventListener('reset', (event) => {
        event.preventDefault();
        shownErrors.clear();
        renderErrorSummary(summaryContainer, []);
        for (const field of getFields(form)) {
            if (field.name !== '') {
                clearFieldError(form, field.name);
            }
        }
        fillForm(form, item);
        syncFormatFields();
        cardPreviewContainer.replaceChildren();
        jsonPreviewEl.textContent = '';
        previewSection.hidden = true;
    });
    syncFormatFields();
}
//# sourceMappingURL=admin-edit-page.js.map