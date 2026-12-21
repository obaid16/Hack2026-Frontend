/**
 * Centralized ExportMate AI global localization registry (20 languages).
 * Extensible: add a new locale entry here + frontend/messages/<code>.json.
 * Pure JS (no TypeScript).
 */

export const DEFAULT_LOCALE = 'en';

export const SUPPORTED_LOCALES = [
  // Major international languages (13)
  { code: 'en', bcp47: 'en-US', label: 'English', nativeLabel: 'English', region: 'International', dir: 'ltr', reviewStatus: 'verified' },
  { code: 'es', bcp47: 'es-ES', label: 'Spanish', nativeLabel: 'Español', region: 'International', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'fr', bcp47: 'fr-FR', label: 'French', nativeLabel: 'Français', region: 'International', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'de', bcp47: 'de-DE', label: 'German', nativeLabel: 'Deutsch', region: 'International', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'pt', bcp47: 'pt-BR', label: 'Portuguese', nativeLabel: 'Português', region: 'International', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'ar', bcp47: 'ar-AE', label: 'Arabic', nativeLabel: 'العربية', region: 'International', dir: 'rtl', reviewStatus: 'needs_review' },
  { code: 'zh', bcp47: 'zh-CN', label: 'Chinese (Simplified)', nativeLabel: '中文 (简体)', region: 'International', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'ja', bcp47: 'ja-JP', label: 'Japanese', nativeLabel: '日本語', region: 'International', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'ko', bcp47: 'ko-KR', label: 'Korean', nativeLabel: '한국어', region: 'International', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'ru', bcp47: 'ru-RU', label: 'Russian', nativeLabel: 'Русский', region: 'International', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'it', bcp47: 'it-IT', label: 'Italian', nativeLabel: 'Italiano', region: 'International', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'nl', bcp47: 'nl-NL', label: 'Dutch', nativeLabel: 'Nederlands', region: 'International', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'tr', bcp47: 'tr-TR', label: 'Turkish', nativeLabel: 'Türkçe', region: 'International', dir: 'ltr', reviewStatus: 'needs_review' },

  // Indian languages (7)
  { code: 'hi', bcp47: 'hi-IN', label: 'Hindi', nativeLabel: 'हिन्दी', region: 'Indian', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'mr', bcp47: 'mr-IN', label: 'Marathi', nativeLabel: 'मराठी', region: 'Indian', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'bn', bcp47: 'bn-IN', label: 'Bengali', nativeLabel: 'বাংলা', region: 'Indian', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'ta', bcp47: 'ta-IN', label: 'Tamil', nativeLabel: 'தமிழ்', region: 'Indian', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'te', bcp47: 'te-IN', label: 'Telugu', nativeLabel: 'తెలుగు', region: 'Indian', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'gu', bcp47: 'gu-IN', label: 'Gujarati', nativeLabel: 'ગુજરાતી', region: 'Indian', dir: 'ltr', reviewStatus: 'needs_review' },
  { code: 'ur', bcp47: 'ur-PK', label: 'Urdu', nativeLabel: 'اردو', region: 'Indian', dir: 'rtl', reviewStatus: 'needs_review' },
];

export const LOCALE_CODES = SUPPORTED_LOCALES.map((l) => l.code);
export const RTL_LOCALE_CODES = SUPPORTED_LOCALES.filter((l) => l.dir === 'rtl').map((l) => l.code);

export const SUPPORTED_CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'AED', 'JPY', 'CNY', 'CAD', 'AUD'];

export function isSupportedLocale(code) {
  return typeof code === 'string' && LOCALE_CODES.includes(code.trim().toLowerCase());
}

export function normalizeLocale(code) {
  if (typeof code !== 'string') return DEFAULT_LOCALE;
  const clean = code.trim().toLowerCase();
  if (LOCALE_CODES.includes(clean)) return clean;
  const base = clean.split(/[-_]/)[0];
  if (LOCALE_CODES.includes(base)) return base;
  return DEFAULT_LOCALE;
}

export function getLocaleMeta(code) {
  const normalized = normalizeLocale(code);
  return SUPPORTED_LOCALES.find((l) => l.code === normalized) || SUPPORTED_LOCALES[0];
}

export function detectBrowserLocale(fallback = DEFAULT_LOCALE) {
  if (typeof navigator === 'undefined') return fallback;
  const list = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language];
  for (const tag of list) {
    if (!tag) continue;
    const base = String(tag).toLowerCase().split(/[-_]/)[0];
    if (LOCALE_CODES.includes(base)) return base;
  }
  return fallback;
}
