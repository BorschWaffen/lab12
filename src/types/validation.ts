import type { MediaItem } from './media-item.js';

export interface ValidationContext {
  items?: readonly MediaItem[];
  currentId?: string | null;
  today?: string;
  isSeries?: boolean;
  consentChecked?: boolean;
}

export type Validator = (value: string, context?: ValidationContext) => string;