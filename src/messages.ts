import type { FormField } from './form-fields.js';

type MessageFormatter = (field: FormField) => string;

const NATIVE_MESSAGES: ReadonlyMap<keyof ValidityState, MessageFormatter> = new Map<
  keyof ValidityState,
  MessageFormatter
>([
  ['valueMissing', (_field: FormField): string => 'Заповніть це обов’язкове поле.'],
  [
    'typeMismatch',
    (field: FormField): string => {
      if (field instanceof HTMLInputElement && field.type === 'url') {
        return 'Введіть коректну адресу посилання.';
      }
      return 'Введіть коректне значення відповідно до типу поля.';
    }
  ],
  [
    'patternMismatch',
    (field: FormField): string => {
      const titleAttr = field instanceof HTMLInputElement ? field.title.trim() : '';
      return titleAttr !== '' ? titleAttr : 'Значення не відповідає очікуваному формату.';
    }
  ],
  [
    'tooShort',
    (field: FormField): string => {
      if (field instanceof HTMLSelectElement) {
        return 'Оберіть коректне значення зі списку.';
      }
      const minLen = field.minLength > 0 ? field.minLength : 2;
      return `Введіть щонайменше ${minLen} символи (зараз ${field.value.length}).`;
    }
  ],
  [
    'tooLong',
    (field: FormField): string => {
      if (field instanceof HTMLSelectElement) {
        return 'Обране значення перевищує допустиму довжину.';
      }
      return `Перевищено максимальну довжину (${field.maxLength} символів).`;
    }
  ],
  [
    'rangeUnderflow',
    (field: FormField): string => {
      const minAttr = field instanceof HTMLInputElement ? field.min : '';
      return minAttr !== ''
        ? `Значення не може бути меншим за ${minAttr}.`
        : 'Значення менше за допустимий мінімум.';
    }
  ],
  [
    'rangeOverflow',
    (field: FormField): string => {
      const maxAttr = field instanceof HTMLInputElement ? field.max : '';
      return maxAttr !== ''
        ? `Значення не може перевищувати ${maxAttr}.`
        : 'Значення перевищує допустимий максимум.';
    }
  ],
  ['stepMismatch', (_field: FormField): string => 'Введіть коректний крок значення.'],
  ['badInput', (_field: FormField): string => 'Введено некоректне значення.'],
  [
    'customError',
    (field: FormField): string => field.validationMessage || 'Значення не пройшло перевірку.'
  ],
  ['valid', (_field: FormField): string => '']
]);

const VALIDITY_KEYS: ReadonlyArray<keyof ValidityState> = [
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

export function getNativeMessage(field: FormField): string {
  for (const key of VALIDITY_KEYS) {
    if (field.validity[key]) {
      const formatter = NATIVE_MESSAGES.get(key);
      return formatter ? formatter(field) : 'Некоректне значення поля.';
    }
  }
  return '';
}