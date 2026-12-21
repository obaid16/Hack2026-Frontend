/**
 * Legacy compatibility re-export — single source of truth lives in `src/i18n/` + `messages/*.json`.
 */
export { DEFAULT_LOCALE as DEFAULT_LANGUAGE, SUPPORTED_LOCALES as LANGUAGES, translate, getLocaleMeta as getLanguageMeta } from '@/i18n';
