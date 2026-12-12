import { requireElement } from './dom.js';
import { getFields, isFormField } from './form-fields.js';
import { clearFieldError, FEEDBACK_RULES_MAP, renderErrorSummary, showFieldError, validateField, validateForm } from './form-validation.js';
import { readText } from './form-values.js';
const formEl = document.querySelector('#feedback-form');
if (formEl instanceof HTMLFormElement) {
    const form = formEl;
    const summaryContainer = requireElement('#feedback-error-summary', HTMLElement, form);
    const statusContainer = requireElement('#feedback-status', HTMLElement, form);
    form.noValidate = true;
    const shownErrors = new Set();
    function buildFeedbackContext() {
        const consentControl = form.elements.namedItem('consent');
        const consentChecked = consentControl instanceof HTMLInputElement && consentControl.checked;
        return {
            consentChecked
        };
    }
    function handleFieldCheck(target, { onlyIfAlreadyShown = false } = {}) {
        if (!(target instanceof Element) || !isFormField(target) || target.name === '') {
            return;
        }
        if (onlyIfAlreadyShown && !shownErrors.has(target.name)) {
            return;
        }
        const message = validateField(target, FEEDBACK_RULES_MAP, buildFeedbackContext());
        if (message !== '') {
            shownErrors.add(target.name);
            showFieldError(form, target.name, message);
        }
        else {
            shownErrors.delete(target.name);
            clearFieldError(form, target.name);
        }
    }
    form.addEventListener('focusout', (event) => {
        handleFieldCheck(event.target, { onlyIfAlreadyShown: false });
    });
    form.addEventListener('input', (event) => {
        handleFieldCheck(event.target, { onlyIfAlreadyShown: true });
    });
    form.addEventListener('change', (event) => {
        handleFieldCheck(event.target, { onlyIfAlreadyShown: false });
    });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = validateForm(form, FEEDBACK_RULES_MAP, buildFeedbackContext());
        shownErrors.clear();
        for (const err of errors) {
            shownErrors.add(err.name);
        }
        if (errors.length > 0) {
            renderErrorSummary(summaryContainer, errors);
            statusContainer.hidden = true;
            statusContainer.textContent = '';
            return;
        }
        renderErrorSummary(summaryContainer, []);
        const formData = new FormData(form);
        const rating = readText(formData, 'rating');
        const comment = readText(formData, 'comment').trim();
        statusContainer.textContent = `Відгук прийнято (оцінка: ${rating}/5). Коментар: «${comment}».`;
        statusContainer.hidden = false;
    });
    form.addEventListener('reset', () => {
        shownErrors.clear();
        renderErrorSummary(summaryContainer, []);
        for (const field of getFields(form)) {
            if (field.name !== '') {
                clearFieldError(form, field.name);
            }
        }
        statusContainer.textContent = '';
        statusContainer.hidden = true;
    });
}
//# sourceMappingURL=feedback.js.map