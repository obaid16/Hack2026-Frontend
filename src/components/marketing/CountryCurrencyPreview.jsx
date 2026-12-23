'use client';

import { useState } from 'react';
import { Banknote, Globe2 } from 'lucide-react';
import { COUNTRIES, formatCurrencyLabel, getCurrencyForCountry, getCurrencyMeta } from '@/lib/countries';
import { formatCurrency } from '@/lib/format';

export function CountryCurrencyPreview() {
  const [country, setCountry] = useState('India');
  const currencyCode = getCurrencyForCountry(country);
  const meta = getCurrencyMeta(currencyCode);

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-surface-border bg-white p-6 shadow-card">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#078F85]">
            <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
            Country &amp; Currency Support
          </p>
          <p className="text-xs text-ink-secondary">
            Select your country to see the default currency used across new workspaces, quotations, orders, and invoices.
          </p>
        </div>

        <div className="sm:w-64">
          <label htmlFor="pricing-country-select" className="sr-only">
            Select your country
          </label>
          <select
            id="pricing-country-select"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full rounded-lg border border-surface-border bg-white px-3 py-2 text-sm font-medium text-[#082B4C] focus:border-[#08B6A5] focus:outline-none"
          >
            {COUNTRIES.map((countryName) => (
              <option key={countryName} value={countryName}>
                {countryName} ({getCurrencyForCountry(countryName)})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#8CE2D6]/60 bg-[#DDF7F2]/35 px-4 py-3 text-xs">
        <div className="inline-flex items-center gap-2 font-semibold text-[#082B4C]">
          <Banknote className="h-4 w-4 text-[#078F85]" aria-hidden="true" />
          <span>{country}: {formatCurrencyLabel(currencyCode)}</span>
        </div>
        <span className="rounded-full bg-white px-3 py-1 font-mono text-xs font-bold text-[#078F85] shadow-xs">
          Example: {formatCurrency(1000, currencyCode, meta.locale)}
        </span>
      </div>
    </div>
  );
}
