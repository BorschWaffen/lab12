import { ADMIN_RULES, FEEDBACK_RULES } from './validators.js';
import { getFields, isFormField } from './form-fields.js';
import { getNativeMessage } from './messages.js';
export const ADMIN_RULES_MAP = new Map(Object.entries(ADMIN_RULES));
export const FEEDBACK_RULES_MAP = new Map(Object.entries(FEEDBACK_RULES));
export function getRules(name, rulesMap = ADMIN_RULES_MAP) {
    return rulesMap.get(name) ?? [];
}
function getFieldLabel(form, field) {
    if (field.id !== '') {
        const labelEl = form.querySelector(`label[for="${CSS.escape(field.id)}"]`);
        if (labelEl instanceof HTMLLabelElement && labelEl.textContent !== null) {
            const clean = labelEl.textContent.replace('*', '').trim();
            if (clean !== '') {
                return clean;
            }
        }
    }
    const parentLabel = field.closest('label');
    if (parentLabel instanceof HTMLLabelElement && parentLabel.textContent !== null) {
        const clean = parentLabel.textContent.replace('*', '').trim();
        if (clean !== '') {
            return clean;
        }
    }
    return field.name;
}
function findErrorTarget(form, fieldName) {
    const el = form.querySelector(`[data-error-for="${CSS.escape(fieldName)}"]`);
    return el instanceof HTMLElement ? el : null;
}
function findControlsByName(form, fieldName) {
    return getFields(form).filter((field) => field.name === fieldName);
}
export function showFieldError(form, fieldName, message) {
    const errorEl = findErrorTarget(form, fieldName);
    if (errorEl !== null) {
        errorEl.textContent = message;
    }
    for (const control of findControlsByName(form, fieldName)) {
        control.setAttribute('aria-invalid', 'true');
        if (errorEl !== null && errorEl.id !== '') {
            control.setAttribute('aria-describedby', errorEl.id);
        }
    }
}
export function clearFieldError(form, fieldName) {
    const errorEl = findErrorTarget(form, fieldName);
    if (errorEl !== null) {
        errorEl.textContent = '';
    }
    for (const control of findControlsByName(form, fieldName)) {
        control.removeAttribute('aria-invalid');
        control.removeAttribute('aria-describedby');
    }
}
export function validateField(field, rulesMap = ADMIN_RULES_MAP, context = {}) {
    const fieldContext = {
        ...context,
        consentChecked: field instanceof HTMLInputElement && field.type === 'checkbox'
            ? field.checked
            : context.consentChecked
    };
    if (field.validity.valueMissing) {
        return getNativeMessage(field);
    }
    const rules = getRules(field.name, rulesMap);
    for (const rule of rules) {
        const customError = rule(field.value, fieldContext);
        if (customError !== '') {
            return customError;
        }
    }
    if (!field.validity.valid) {
        return getNativeMessage(field);
    }
    return '';
}
export function validateForm(form, rulesMap = ADMIN_RULES_MAP, context = {}) {
    const fields = getFields(form);
    const errors = [];
    const seenNames = new Set();
    for (const field of fields) {
        if (field.disabled || field.type === 'hidden' || field.name === '') {
            continue;
        }
        if (seenNames.has(field.name)) {
            continue;
        }
        const message = validateField(field, rulesMap, context);
        if (message !== '') {
            seenNames.add(field.name);
            showFieldError(form, field.name, message);
            errors.push({
                name: field.name,
                label: getFieldLabel(form, field),
                message,
                element: field
            });
        }
        else {
            clearFieldError(form, field.name);
        }
    }
    return errors;
}
export function renderErrorSummary(container, errors) {
    if (errors.length === 0) {
        container.replaceChildren();
        container.hidden = true;
        return;
    }
    const heading = document.createElement('h2');
    heading.className = 'error-summary__title';
    heading.textContent = 'Перевірте заповнення полів:';
    const list = document.createElement('ul');
    list.className = 'error-summary__list';
    for (const err of errors) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${err.element.id}`;
        link.textContent = `${err.label}: ${err.message}`;
        link.addEventListener('click', (event) => {
            event.preventDefault();
            if (isFormField(err.element)) {
                err.element.focus();
            }
        });
        li.append(link);
        list.append(li);
    }
    container.replaceChildren(heading, list);
    container.hidden = false;
    const firstError = errors[0];
    if (firstError !== undefined) {
        firstError.element.focus();
    }
}
//# sourceMappingURL=form-validation.js.map