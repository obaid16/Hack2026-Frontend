import en from '../../messages/en.json';
import es from '../../messages/es.json';
import fr from '../../messages/fr.json';
import de from '../../messages/de.json';
import pt from '../../messages/pt.json';
import ar from '../../messages/ar.json';
import zh from '../../messages/zh.json';
import ja from '../../messages/ja.json';
import ko from '../../messages/ko.json';
import ru from '../../messages/ru.json';
import it from '../../messages/it.json';
import nl from '../../messages/nl.json';
import tr from '../../messages/tr.json';
import hi from '../../messages/hi.json';
import mr from '../../messages/mr.json';
import bn from '../../messages/bn.json';
import ta from '../../messages/ta.json';
import te from '../../messages/te.json';
import gu from '../../messages/gu.json';
import ur from '../../messages/ur.json';
import { DEFAULT_LOCALE, getLocaleMeta, normalizeLocale, SUPPORTED_LOCALES } from './config';

export const MESSAGES = {
  en, es, fr, de, pt, ar, zh, ja, ko, ru, it, nl, tr, hi, mr, bn, ta, te, gu, ur,
};

function lookupNested(obj, dotKey) {
  if (!obj || typeof dotKey !== 'string') return undefined;
  const parts = dotKey.split('.');
  let cur = obj;
  for (const part of parts) {
    if (cur && typeof cur === 'object' && part in cur) {
      cur = cur[part];
    } else {
      return undefined;
    }
  }
  return typeof cur === 'string' ? cur : undefined;
}

export function interpolate(template, vars) {
  if (typeof template !== 'string' || !vars || typeof vars !== 'object') return template;
  return template.replace(/\{(\w+)\}/g, (_m, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
}

/**
 * Resolves a translation key from `frontend/messages/<locale>.json` with English fallback.
 * Also supports legacy `nav.section.*` keys cleanly mapped to `section.*`.
 */
export function translate(key, locale = DEFAULT_LOCALE, vars = null) {
  const code = normalizeLocale(locale);
  const dict = MESSAGES[code] || MESSAGES[DEFAULT_LOCALE];
  const normalizedKey = key.startsWith('nav.section.') ? `section.${key.slice('nav.section.'.length)}` : key;

  let candidate = lookupNested(dict, normalizedKey);
  if (candidate === undefined && vars && typeof vars.count === 'number') {
    const suffix = vars.count === 1 ? '_one' : '_other';
    candidate = lookupNested(dict, `${normalizedKey}${suffix}`);
  }
  if (candidate === undefined) {
    candidate = lookupNested(MESSAGES[DEFAULT_LOCALE], normalizedKey);
  }
  if (candidate === undefined) return key;
  return interpolate(candidate, vars);
}

export { DEFAULT_LOCALE, getLocaleMeta, normalizeLocale, SUPPORTED_LOCALES };
