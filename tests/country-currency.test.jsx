import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import AccountPage from '@/app/account/page';
import { CountryCurrencyPreview } from '@/components/marketing/CountryCurrencyPreview';
import { LanguageProvider } from '@/context/LanguageContext';
import {
  COUNTRIES,
  formatCurrencyLabel,
  getCurrencyForCountry,
  getCurrencyMeta,
} from '@/lib/countries';
import { formatCurrency } from '@/lib/format';
import { PERMISSIONS } from '@/constants/permissions';

vi.mock('@/lib/apiClient', () => ({
  apiClient: {
    get: vi.fn().mockResolvedValue({ data: { items: [] } }),
    post: vi.fn().mockResolvedValue({ data: {} }),
    patch: vi.fn().mockResolvedValue({ data: {} }),
  },
  setApiCompanyHeader: vi.fn(),
}));

const MOCK_USER = {
  _id: 'u1',
  name: 'Global User',
  email: 'global@exportmate.test',
  country: 'India',
  preferredLanguage: 'en',
  platformRole: 'USER',
};

const MOCK_AUTH = {
  loading: false,
  authenticated: true,
  user: MOCK_USER,
  memberships: [],
  activeCompanyId: 'c1',
  activeCompany: { _id: 'c1', companyName: 'Test Co', country: 'India', settings: { defaultCurrency: 'INR' } },
  activeRole: 'COMPANY_OWNER',
  permissions: Object.values(PERMISSIONS),
  can: () => true,
  refreshSession: vi.fn(),
  switchCompany: vi.fn(),
  logout: vi.fn(),
  logoutAll: vi.fn(),
};

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => MOCK_AUTH,
}));

vi.mock('@/context/ToastContext', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() }),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/account',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

describe('Country-to-Currency Mapping & UI', () => {
  it('maps major countries and aliases to official ISO-4217 currency codes', () => {
    expect(getCurrencyForCountry('India')).toBe('INR');
    expect(getCurrencyForCountry('United States')).toBe('USD');
    expect(getCurrencyForCountry('USA')).toBe('USD');
    expect(getCurrencyForCountry('United Kingdom')).toBe('GBP');
    expect(getCurrencyForCountry('UK')).toBe('GBP');
    expect(getCurrencyForCountry('Germany')).toBe('EUR');
    expect(getCurrencyForCountry('France')).toBe('EUR');
    expect(getCurrencyForCountry('United Arab Emirates')).toBe('AED');
    expect(getCurrencyForCountry('UAE')).toBe('AED');
    expect(getCurrencyForCountry('Japan')).toBe('JPY');
    expect(getCurrencyForCountry('China')).toBe('CNY');
    expect(getCurrencyForCountry('Saudi Arabia')).toBe('SAR');
    expect(getCurrencyForCountry('Canada')).toBe('CAD');
    expect(getCurrencyForCountry('Australia')).toBe('AUD');
    expect(getCurrencyForCountry('Singapore')).toBe('SGD');
  });

  it('assigns a valid 3-letter ISO currency code to every country in COUNTRIES', () => {
    for (const country of COUNTRIES) {
      const code = getCurrencyForCountry(country, '');
      expect(code, `Missing currency for ${country}`).toMatch(/^[A-Z]{3}$/);
    }
  });

  it('returns proper symbols, names, and locale-formatted money strings', () => {
    expect(getCurrencyMeta('India').symbol).toBe('₹');
    expect(getCurrencyMeta('United States').symbol).toBe('$');
    expect(formatCurrencyLabel('India')).toContain('Indian Rupee');
    expect(formatCurrencyLabel('United States')).toContain('US Dollar');
    expect(formatCurrency(1000, 'INR')).toContain('₹');
    expect(formatCurrency(1000, 'USD')).toContain('$');
    expect(formatCurrency(1000, 'GBP')).toContain('£');
    expect(formatCurrency(1000, 'EUR')).toContain('€');
  });

  it('updates currency live in CountryCurrencyPreview when switching countries', () => {
    render(<CountryCurrencyPreview />);
    expect(screen.getByText(/India: ₹ Indian Rupee \(INR\)/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Select your country/i), {
      target: { value: 'United States' },
    });
    expect(screen.getByText(/United States: \$ US Dollar \(USD\)/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Select your country/i), {
      target: { value: 'Germany' },
    });
    expect(screen.getByText(/Germany: € Euro \(EUR\)/i)).toBeInTheDocument();
  });

  it('shows derived currency live on AccountPage when changing country', async () => {
    render(
      <LanguageProvider>
        <AccountPage />
      </LanguageProvider>
    );

    const countrySelect = await screen.findByLabelText(/Country/i);
    expect(screen.getByText(/Currency: ₹ Indian Rupee \(INR\)/i)).toBeInTheDocument();

    fireEvent.change(countrySelect, { target: { value: 'United States' } });
    expect(screen.getByText(/Currency: \$ US Dollar \(USD\)/i)).toBeInTheDocument();
  });
});
