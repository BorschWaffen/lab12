import { catalogItems } from './data.js';
import { requireElement } from './dom.js';
import { createCard } from './card.js';
import { getFields, isFormField } from './form-fields.js';
import { ADMIN_RULES_MAP, clearFieldError, renderErrorSummary, showFieldError, validateField, validateForm } from './form-validation.js';
import { formDataToItem } from './form-data.js';
const form = requireElement('#admin-create-form', HTMLFormElement);
const summaryContainer = requireElement('#error-summary', HTMLElement);
const previewSection = requireElement('#preview-section', HTMLElement);
const cardPreviewContainer = requireElement('#card-preview-container', HTMLElement);
const jsonPreviewEl = requireElement('#json-preview', HTMLElement);
const cardTemplate = requireElement('#movie-card-template', HTMLTemplateElement);
form.noValidate = true;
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
        currentId: null,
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
    const previewItem = {
        id: 'draft-preview',
        ...parsed.item
    };
    const cardElement = createCard(previewItem, cardTemplate, '');
    cardPreviewContainer.replaceChildren(cardElement);
    jsonPreviewEl.textContent = JSON.stringify(previewItem, null, 2);
    previewSection.hidden = false;
});
form.addEventListener('reset', () => {
    shownErrors.clear();
    renderErrorSummary(summaryContainer, []);
    for (const field of getFields(form)) {
        if (field.name !== '') {
            clearFieldError(form, field.name);
        }
    }
    window.setTimeout(() => {
        syncFormatFields();
    }, 0);
    cardPreviewContainer.replaceChildren();
    jsonPreviewEl.textContent = '';
    previewSection.hidden = true;
});
syncFormatFields();
//# sourceMappingURL=admin-page.js.map