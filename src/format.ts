import type { Category } from './types/media-item.js';

export interface PluralForms {
  one: string;
  few: string;
  many: string;
  other: string;
}

const currencyFormatter = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
  maximumFractionDigits: 0
});

const numberFormatter = new Intl.NumberFormat('uk-UA');

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'long',
  timeZone: 'UTC'
});

const pluralRules = new Intl.PluralRules('uk-UA');

function assertNever(value: never): never {
  throw new Error(`Необроблене значення: ${String(value)}`);
}

export function formatPrice(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatDate(isoDate: string): string {
  const [yearStr, monthStr, dayStr] = isoDate.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    return isoDate;
  }

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return dateFormatter.format(utcDate);
}

export function pluralize(count: number, forms: PluralForms): string {
  const rule = pluralRules.select(count);
  switch (rule) {
    case 'one':
      return forms.one;
    case 'few':
      return forms.few;
    case 'many':
      return forms.many;
    case 'zero':
    case 'two':
    case 'other':
      return forms.other;
    default:
      return assertNever(rule);
  }
}

export function formatFavoritesLabel(count: number): string {
  const word = pluralize(count, {
    one: 'фільм',
    few: 'фільми',
    many: 'фільмів',
    other: 'фільми'
  });
  return `У вибраному ${formatNumber(count)} ${word}`;
}

export function categoryLabel(category: Category): string {
  switch (category) {
    case 'Наукова фантастика':
      return 'Наукова фантастика';
    case 'Драма':
      return 'Драма';
    case 'Трилер':
      return 'Трилер';
    case 'Комедія':
      return 'Комедія';
    case 'Документальне':
      return 'Документальне';
    default:
      return assertNever(category);
  }
}

export function buildDetailsUrl(id: string, baseHref?: string): string {
  if (baseHref) {
    const url = new URL('details.html', baseHref);
    url.searchParams.set('id', id);
    return url.toString();
  }
  return `details.html?id=${encodeURIComponent(id)}`;
}