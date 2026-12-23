'use client';

import { useEffect, useState } from 'react';
import { Globe, Loader2, Save, UserCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SuperAdminShell } from '@/components/super-admin/SuperAdminConsole';
import { ErrorAlert } from '@/components/ui/States';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useToast } from '@/context/ToastContext';
import { apiClient } from '@/lib/apiClient';
import { COUNTRIES, formatCurrencyLabel, getCurrencyForCountry } from '@/lib/countries';

export default function AccountPage() {
  const toast = useToast();
  const { user, activeCompany, refreshSession } = useAuth();
  const { language, languages, setLanguage, t } = useLanguage();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    country: '',
    preferredLanguage: language || 'en',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      phone: user.phone || '',
      country: user.country || '',
      preferredLanguage: user.preferredLanguage || 'en',
    });
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || form.name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!form.country) {
      setError('Please select your country.');
      return;
    }

    setSaving(true);
    try {
      await apiClient.patch('/users/me', {
        name: form.name.trim(),
        phone: form.phone.trim(),
        country: form.country,
        preferredLanguage: form.preferredLanguage,
      });
      setLanguage(form.preferredLanguage);
      await refreshSession();
      toast.success(t('account.saved'));
    } catch (err) {
      setError(err.message || 'Failed to update account profile');
    } finally {
      setSaving(false);
    }
  };

  const content = (
    <div className="mx-auto max-w-2xl space-y-5">
      <ErrorAlert message={error} />

      <form onSubmit={handleSave} className="space-y-5 rounded-2xl border border-surface-border bg-white p-6 shadow-card">
        <div className="flex items-center gap-3 border-b border-surface-border pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DDF7F2] text-[#078F85]">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#082B4C]">{user?.name || 'Your Account'}</h2>
            <p className="text-xs text-ink-secondary">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="account-name" className="block text-xs font-semibold text-[#082B4C]">
              {t('account.fullName')} *
            </label>
            <input
              id="account-name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-surface-border px-3 py-2 text-sm text-[#172B43] focus:border-[#08B6A5] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="account-phone" className="block text-xs font-semibold text-[#082B4C]">
              {t('account.phone')}
            </label>
            <input
              id="account-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="mt-1.5 w-full rounded-lg border border-surface-border px-3 py-2 text-sm text-[#172B43] focus:border-[#08B6A5] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="account-email" className="block text-xs font-semibold text-[#082B4C]">
            {t('account.email')}
          </label>
          <input
            id="account-email"
            disabled
            value={user?.email || ''}
            className="mt-1.5 w-full cursor-not-allowed rounded-lg border border-surface-border bg-surface-canvas px-3 py-2 text-sm text-ink-secondary"
          />
          <p className="mt-1 text-[11px] text-ink-secondary">{t('account.emailNote')}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="account-country" className="block text-xs font-semibold text-[#082B4C]">
              {t('account.country')} *
            </label>
            <select
              id="account-country"
              required
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-surface-border bg-white px-3 py-2 text-sm text-[#172B43] focus:border-[#08B6A5] focus:outline-none"
            >
              <option value="">{t('account.selectCountry')}</option>
              {COUNTRIES.map((countryName) => (
                <option key={countryName} value={countryName}>
                  {countryName} ({getCurrencyForCountry(countryName)})
                </option>
              ))}
            </select>
            {form.country && (
              <p className="mt-1 text-[11px] font-medium text-[#078F85]">
                Currency: {formatCurrencyLabel(getCurrencyForCountry(form.country))}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="account-language" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#082B4C]">
              <Globe className="h-3.5 w-3.5 text-[#08B6A5]" />
              {t('account.language')}
            </label>
            <select
              id="account-language"
              value={form.preferredLanguage}
              onChange={(e) => {
                const nextLang = e.target.value;
                setForm({ ...form, preferredLanguage: nextLang });
                setLanguage(nextLang);
              }}
              className="mt-1.5 w-full rounded-lg border border-surface-border bg-white px-3 py-2 text-sm text-[#172B43] focus:border-[#08B6A5] focus:outline-none"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeLabel} ({lang.label})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-xl border border-surface-border bg-[#F5F8FA] p-4 text-xs sm:grid-cols-3">
          <div>
            <p className="text-ink-secondary">{t('account.role')}</p>
            <p className="mt-0.5 font-bold text-[#082B4C]">{user?.platformRole || 'USER'}</p>
          </div>
          <div>
            <p className="text-ink-secondary">Default Currency</p>
            <p className="mt-0.5 font-bold text-[#078F85]">
              {form.country
                ? formatCurrencyLabel(getCurrencyForCountry(form.country))
                : formatCurrencyLabel(activeCompany?.settings?.defaultCurrency || getCurrencyForCountry(activeCompany?.country))}
            </p>
          </div>
          <div>
            <p className="text-ink-secondary">{t('account.workspace')}</p>
            <p className="mt-0.5 font-bold text-[#082B4C]">
              {activeCompany?.companyName || (user?.platformRole === 'PLATFORM_SUPER_ADMIN' ? 'Global Platform Console' : 'No workspace selected')}
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#08B6A5] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#078F85] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? t('action.saving') : t('action.save')}
          </button>
        </div>
      </form>
    </div>
  );

  if (user?.platformRole === 'PLATFORM_SUPER_ADMIN') {
    return (
      <SuperAdminShell title={t('account.title')} subtitle={t('account.subtitle')}>
        {content}
      </SuperAdminShell>
    );
  }

  return (
    <AppShell title={t('account.title')} subtitle={t('account.subtitle')}>
      {content}
    </AppShell>
  );
}
