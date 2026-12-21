'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Search } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export function LanguageSwitcher({ className = '', align = 'end' }) {
  const { language, languages, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const searchRef = useRef(null);

  const current = useMemo(
    () => languages.find((l) => l.code === language) || languages[0],
    [language, languages]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return languages;
    return languages.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        l.nativeLabel.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q)
    );
  }, [languages, query]);

  const intlGroup = useMemo(() => filtered.filter((l) => l.region === 'International'), [filtered]);
  const indianGroup = useMemo(() => filtered.filter((l) => l.region === 'Indian'), [filtered]);

  useEffect(() => {
    if (!open) return undefined;
    const timer = window.setTimeout(() => searchRef.current?.focus(), 20);
    const onPointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleSelect = (code) => {
    setLanguage(code);
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        aria-label={t('lang.label')}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex max-w-[160px] items-center gap-1.5 rounded-lg border border-surface-border bg-white px-2.5 py-1.5 text-xs font-semibold text-[#082B4C] transition-colors hover:border-[#08B6A5] hover:bg-surface-canvas"
      >
        <Globe className="h-3.5 w-3.5 shrink-0 text-[#08B6A5]" aria-hidden="true" />
        <span className="truncate">{current.nativeLabel}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-ink-secondary" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t('lang.label')}
          className={`absolute top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-surface-border bg-white shadow-elevated ${
            align === 'start' ? 'start-0' : 'end-0'
          }`}
        >
          <div className="border-b border-surface-border p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-secondary" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('common.searchLanguage')}
                aria-label={t('common.searchLanguage')}
                className="w-full rounded-lg border border-surface-border bg-surface-canvas py-1.5 ps-8 pe-2.5 text-xs text-ink-primary focus:border-[#08B6A5] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto p-1.5 text-xs">
            {intlGroup.length > 0 && (
              <div className="mb-2">
                <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-secondary">
                  {t('common.international')} ({intlGroup.length})
                </p>
                {intlGroup.map((lang) => {
                  const selected = lang.code === language;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => handleSelect(lang.code)}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-start transition-colors ${
                        selected ? 'bg-[#DDF7F2] font-bold text-[#078F85]' : 'text-[#172B43] hover:bg-surface-canvas'
                      }`}
                    >
                      <span className="truncate">
                        <span>{lang.nativeLabel}</span>
                        {lang.nativeLabel !== lang.label && (
                          <span className="ms-1.5 text-[11px] font-normal text-ink-secondary">{lang.label}</span>
                        )}
                      </span>
                      <span className="flex items-center gap-1.5">
                        {lang.dir === 'rtl' && (
                          <span className="rounded bg-slate-100 px-1 py-0.5 text-[9px] font-bold text-slate-500">RTL</span>
                        )}
                        {selected && <Check className="h-3.5 w-3.5 text-[#078F85]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {indianGroup.length > 0 && (
              <div>
                <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-secondary">
                  {t('common.indian')} ({indianGroup.length})
                </p>
                {indianGroup.map((lang) => {
                  const selected = lang.code === language;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => handleSelect(lang.code)}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-start transition-colors ${
                        selected ? 'bg-[#DDF7F2] font-bold text-[#078F85]' : 'text-[#172B43] hover:bg-surface-canvas'
                      }`}
                    >
                      <span className="truncate">
                        <span>{lang.nativeLabel}</span>
                        <span className="ms-1.5 text-[11px] font-normal text-ink-secondary">{lang.label}</span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        {lang.dir === 'rtl' && (
                          <span className="rounded bg-slate-100 px-1 py-0.5 text-[9px] font-bold text-slate-500">RTL</span>
                        )}
                        {selected && <Check className="h-3.5 w-3.5 text-[#078F85]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {intlGroup.length === 0 && indianGroup.length === 0 && (
              <p className="px-3 py-4 text-center text-ink-secondary">{t('common.empty')}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
