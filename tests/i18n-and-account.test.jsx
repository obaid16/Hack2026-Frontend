import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import AccountPage from '@/app/account/page';
import LoginClient from '@/components/auth/LoginClient';
import LandingView from '@/components/landing/LandingView';
import { LanguageProvider } from '@/context/LanguageContext';
import { LanguageSwitcher } from '@/components/language/LanguageSwitcher';
import { SUPPORTED_LOCALES } from '@/i18n/config';
import { formatCurrency, formatDate, formatPercent } from '@/lib/format';
import { PERMISSIONS } from '@/constants/permissions';

const mockPatch = vi.fn();
const mockRefresh = vi.fn();

vi.mock('@/lib/apiClient', () => ({
  apiClient: {
    get: vi.fn().mockResolvedValue({ data: { items: [] } }),
    post: vi.fn().mockResolvedValue({ data: {} }),
    patch: (...args) => mockPatch(...args),
    delete: vi.fn().mockResolvedValue({ data: {} }),
  },
  setApiCompanyHeader: vi.fn(),
}));

const mockAuthState = {
  loading: false,
  authenticated: true,
  user: {
    _id: 'u1',
    name: 'Global Exporter',
    email: 'global@exportmate.test',
    phone: '+91 99999 00000',
    country: 'India',
    preferredLanguage: 'en',
    platformRole: 'USER',
  },
  memberships: [
    { status: 'ACTIVE', companyId: { _id: 'c1', companyName: 'Global Trade Ltd', country: 'India' }, role: 'COMPANY_OWNER' },
  ],
  activeCompanyId: 'c1',
  activeCompany: { _id: 'c1', companyName: 'Global Trade Ltd', country: 'India' },
  activeRole: 'COMPANY_OWNER',
  permissions: Object.values(PERMISSIONS),
  can: () => true,
  refreshSession: mockRefresh,
  switchCompany: vi.fn(),
  logout: vi.fn(),
  logoutAll: vi.fn(),
};

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => mockAuthState,
}));

vi.mock('@/context/ToastContext', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() }),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/account',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

function chooseLanguage(nativeRegex) {
  fireEvent.click(screen.getByRole('button', { name: /Language|भाषा|Idioma|Langue|Sprache|اللغة|语言|言語|언어|Язык|Lingua|Taal|Dil|భాష|மொழி|ભાષા|زبان/i }));
  fireEvent.click(screen.getByRole('option', { name: nativeRegex }));
}

describe('Complete Global Multilingual (20 Languages), RTL, Formatting & Account Country', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    document.cookie = 'em_lang=; max-age=0; path=/';
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
  });

  it('supports all 20 locales grouped by International (13) and Indian (7)', () => {
    expect(SUPPORTED_LOCALES).toHaveLength(20);
    expect(SUPPORTED_LOCALES.filter((l) => l.region === 'International')).toHaveLength(13);
    expect(SUPPORTED_LOCALES.filter((l) => l.region === 'Indian')).toHaveLength(7);
  });

  it('searches languages, switches to Arabic & Urdu RTL, and restores LTR for Hindi', () => {
    render(
      <LanguageProvider>
        <LanguageSwitcher />
      </LanguageProvider>
    );
    chooseLanguage(/العربية/);
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(window.localStorage.getItem('em_lang')).toBe('ar');

    // Open again, search Urdu
    fireEvent.click(screen.getByRole('button', { name: /اللغة/i }));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'urdu' } });
    fireEvent.click(screen.getByRole('option', { name: /اردو/ }));
    expect(document.documentElement.lang).toBe('ur');
    expect(document.documentElement.dir).toBe('rtl');

    // Restore LTR with Hindi
    chooseLanguage(/हिन्दी/);
    expect(document.documentElement.lang).toBe('hi');
    expect(document.documentElement.dir).toBe('ltr');
  });

  it('renders global country selector on /account and saves country + preferredLanguage via PATCH /users/me', async () => {
    mockPatch.mockResolvedValueOnce({ data: { user: { ...mockAuthState.user, country: 'Germany', preferredLanguage: 'es' } } });
    render(
      <LanguageProvider>
        <AccountPage />
      </LanguageProvider>
    );

    const countrySelect = await screen.findByLabelText(/Country/i);
    fireEvent.change(countrySelect, { target: { value: 'Germany' } });

    const langSelect = screen.getByLabelText(/Preferred Language/i);
    fireEvent.change(langSelect, { target: { value: 'es' } });

    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios|Save Changes/i }));
    await waitFor(() => {
      expect(mockPatch).toHaveBeenCalledWith('/users/me', {
        name: 'Global Exporter',
        phone: '+91 99999 00000',
        country: 'Germany',
        preferredLanguage: 'es',
      });
    });
    expect(mockRefresh).toHaveBeenCalled();
  });

  it('visibly translates LandingView hero title across Hindi, Marathi, Spanish, Japanese, and Arabic', () => {
    render(
      <LanguageProvider>
        <LandingView />
      </LanguageProvider>
    );
    expect(screen.getByRole('heading', { name: /Your Entire Export Business/i })).toBeInTheDocument();

    chooseLanguage(/हिन्दी/);
    expect(screen.getByRole('heading', { name: /आपका पूरा निर्यात व्यवसाय/i })).toBeInTheDocument();

    chooseLanguage(/मराठी/);
    expect(screen.getByRole('heading', { name: /तुमचा संपूर्ण निर्यात व्यवसाय/i })).toBeInTheDocument();

    chooseLanguage(/Español/);
    expect(screen.getByRole('heading', { name: /Todo tu Negocio de Exportación/i })).toBeInTheDocument();

    chooseLanguage(/日本語/);
    expect(screen.getByRole('heading', { name: /輸出業務すべてを/i })).toBeInTheDocument();

    chooseLanguage(/العربية/);
    expect(document.documentElement.dir).toBe('rtl');
    expect(screen.getByRole('heading', { name: /كامل أعمال التصدير/i })).toBeInTheDocument();
  });

  it('translates the entire LoginClient form and AuthShell when switching language', () => {
    render(
      <LanguageProvider>
        <LoginClient />
      </LanguageProvider>
    );

    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument();

    chooseLanguage(/हिन्दी/);
    expect(screen.getByRole('heading', { name: /वापसी पर स्वागत है/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/ईमेल पता/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^पासवर्ड$/i)).toBeInTheDocument();
    expect(screen.getByText(/मुझे याद रखें/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /पासवर्ड भूल गए\?/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /साइन इन/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /खाता बनाएँ/i })).toBeInTheDocument();
    expect(screen.getByText(/AI-संचालित निर्यात संचालन प्लेटफ़ॉर्म/i)).toBeInTheDocument();

    chooseLanguage(/Español/);
    expect(screen.getByLabelText(/Correo Electrónico/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Contraseña$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Iniciar Sesión/i })).toBeInTheDocument();
    expect(screen.getByText(/Recordarme/i)).toBeInTheDocument();

    chooseLanguage(/العربية/);
    expect(document.documentElement.dir).toBe('rtl');
    expect(screen.getByLabelText(/البريد الإلكتروني/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^كلمة المرور$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /تسجيل الدخول/i })).toBeInTheDocument();
  });

  it('formats currency, percent, and date with locale awareness without changing stored currency codes', () => {
    expect(formatCurrency(1234.5, 'USD', 'en-US')).toContain('1,234.50');
    expect(formatCurrency(1234.5, 'AED')).toMatch(/AED|د\.إ/);
    expect(formatCurrency(5000, 'JPY')).toMatch(/¥|￥/);
    expect(formatPercent(12.5, 1, 'en-US')).toBe('12.5%');
    expect(formatDate('2026-12-21T00:00:00Z', false, 'de-DE')).toMatch(/2026/);
  });
});
