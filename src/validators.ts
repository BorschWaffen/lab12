import type { NewMediaItem } from './types/media-item.js';
import type { ValidationContext, Validator } from './types/validation.js';
import { normalize } from './collection.js';

export function cleanText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function validateUniqueTitle(
  value: string,
  context: ValidationContext = {}
): string {
  const target = normalize(value);
  if (target === '') {
    return '';
  }

  const items = context.items ?? [];
  const currentId = context.currentId ?? null;

  const hasDuplicate = items.some(
    (item) => item.id !== currentId && normalize(item.title) === target
  );

  return hasDuplicate ? 'Позиція з такою назвою вже є в каталозі.' : '';
}

export function validateDateNotFuture(
  value: string,
  context: ValidationContext = {}
): string {
  const dateVal = value.trim();
  const todayVal = context.today ?? '';

  if (dateVal === '' || todayVal === '') {
    return '';
  }

  return dateVal > todayVal
    ? `Дата не може бути пізнішою за поточну (${todayVal}).`
    : '';
}

export function validateMinTrimmedLength(
  minChars: number,
  label = 'Поле'
): Validator {
  return (value: string): string => {
    const normalized = cleanText(value);
    return normalized.length < minChars
      ? `${label} має містити щонайменше ${minChars} символи після видалення пробілів.`
      : '';
  };
}

export function validateSeasonsByFormat(
  value: string,
  context: ValidationContext = {}
): string {
  const isSeries = Boolean(context.isSeries);
  const raw = value.trim();

  if (isSeries) {
    if (raw === '') {
      return 'Для серіалу вкажіть кількість сезонів (від 1).';
    }
    const num = Number(raw);
    if (!Number.isInteger(num) || num < 1) {
      return 'Кількість сезонів має бути цілим числом не менше 1.';
    }
    return '';
  }

  if (raw !== '') {
    return 'Для фільму поле кількості сезонів має бути порожнім.';
  }

  return '';
}

export function validateRatingRequired(value: string): string {
  return value.trim() === '' ? 'Оберіть оцінку від 1 до 5.' : '';
}

export function validateConsentRequired(
  value: string,
  context: ValidationContext = {}
): string {
  const checked =
    typeof context.consentChecked === 'boolean'
      ? context.consentChecked
      : value.trim().length > 0;

  return checked
    ? ''
    : 'Потрібна згода на обробку даних і публікацію відгуку.';
}

export const MODEL_RULES = {
  title: [validateMinTrimmedLength(2, 'Назва'), validateUniqueTitle],
  addedAt: [validateDateNotFuture],
  imageAlt: [validateMinTrimmedLength(5, 'Альтернативний текст')],
  summary: [validateMinTrimmedLength(10, 'Короткий опис')],
  description: [validateMinTrimmedLength(15, 'Повний опис')]
} satisfies Partial<Record<keyof NewMediaItem, readonly Validator[]>>;

export const ADMIN_RULES = {
  ...MODEL_RULES,
  seasonsCount: [validateSeasonsByFormat]
};

export const FEEDBACK_RULES = {
  rating: [validateRatingRequired],
  comment: [validateMinTrimmedLength(10, 'Коментар')],
  consent: [validateConsentRequired]
};