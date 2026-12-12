const NATIVE_MESSAGES = new Map([
    ['valueMissing', (_field) => 'Заповніть це обов’язкове поле.'],
    [
        'typeMismatch',
        (field) => {
            if (field instanceof HTMLInputElement && field.type === 'url') {
                return 'Введіть коректну адресу посилання.';
            }
            return 'Введіть коректне значення відповідно до типу поля.';
        }
    ],
    [
        'patternMismatch',
        (field) => {
            const titleAttr = field instanceof HTMLInputElement ? field.title.trim() : '';
            return titleAttr !== '' ? titleAttr : 'Значення не відповідає очікуваному формату.';
        }
    ],
    [
        'tooShort',
        (field) => {
            if (field instanceof HTMLSelectElement) {
                return 'Оберіть коректне значення зі списку.';
            }
            const minLen = field.minLength > 0 ? field.minLength : 2;
            return `Введіть щонайменше ${minLen} символи (зараз ${field.value.length}).`;
        }
    ],
    [
        'tooLong',
        (field) => {
            if (field instanceof HTMLSelectElement) {
                return 'Обране значення перевищує допустиму довжину.';
            }
            return `Перевищено максимальну довжину (${field.maxLength} символів).`;
        }
    ],
    [
        'rangeUnderflow',
        (field) => {
            const minAttr = field instanceof HTMLInputElement ? field.min : '';
            return minAttr !== ''
                ? `Значення не може бути меншим за ${minAttr}.`
                : 'Значення менше за допустимий мінімум.';
        }
    ],
    [
        'rangeOverflow',
        (field) => {
            const maxAttr = field instanceof HTMLInputElement ? field.max : '';
            return maxAttr !== ''
                ? `Значення не може перевищувати ${maxAttr}.`
                : 'Значення перевищує допустимий максимум.';
        }
    ],
    ['stepMismatch', (_field) => 'Введіть коректний крок значення.'],
    ['badInput', (_field) => 'Введено некоректне значення.'],
    [
        'customError',
        (field) => field.validationMessage || 'Значення не пройшло перевірку.'
    ],
    ['valid', (_field) => '']
]);
const VALIDITY_KEYS = [
    'badInput',
    'patternMismatch',
    'rangeUnderflow',
    'rangeOverflow',
    'stepMismatch',
    'tooShort',
    'tooLong',
    'typeMismatch',
    'valueMissing',
    'customError'
];
export function getNativeMessage(field) {
    for (const key of VALIDITY_KEYS) {
        if (field.validity[key]) {
            const formatter = NATIVE_MESSAGES.get(key);
            return formatter ? formatter(field) : 'Некоректне значення поля.';
        }
    }
    return '';
}
//# sourceMappingURL=messages.js.map