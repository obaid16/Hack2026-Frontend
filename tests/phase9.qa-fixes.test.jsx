import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import PrivacyPolicyPage, { metadata as privacyMeta } from '@/app/privacy/page';
import TermsPage, { metadata as termsMeta } from '@/app/terms/page';
import LandingView from '@/components/landing/LandingView';
import CompanyManagementPage from '@/app/company/page';
import { middleware } from '@/middleware';
import LoginClient from '@/components/auth/LoginClient';
import { populateSampleWorkspace } from '@/lib/demoWorkspace';
import { StaggerGrid } from '@/components/motion/MotionPrimitives';
import { metadata as loginMeta } from '@/app/login/page';
import { metadata as registerMeta } from '@/app/register/layout';

const mockGet = vi.fn();
const mockPost = vi.fn();
const mockPatch = vi.fn();
const mockPut = vi.fn();
vi.mock('@/lib/apiClient', () => ({
  apiClient: {
    get: (...args) => mockGet(...args),
    post: (...args) => mockPost(...args),
    patch: (...args) => mockPatch(...args),
    put: (...args) => mockPut(...args),
    delete: vi.fn(),
  },
  setApiCompanyHeader: vi.fn(),
}));

const stableCan = () => true;
const noop = () => {};
const mockAuthState = {
  loading: false,
  authenticated: true,
  user: { name: 'QA Tester', email: 'qa@exportmate.test' },
  memberships: [
    {
      status: 'ACTIVE',
      companyId: { _id: 'c1', companyName: 'QA Exports Ltd', country: 'India' },
      role: 'COMPANY_OWNER',
    },
  ],
  activeCompanyId: 'c1',
  activeCompany: { _id: 'c1', companyName: 'QA Exports Ltd', country: 'India' },
  activeRole: 'COMPANY_OWNER',
  permissions: ['company:read', 'company:write', 'members:read', 'members:manage'],
  can: stableCan,
  refreshSession: noop,
  switchCompany: noop,
  logout: noop,
  logoutAll: noop,
};

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => mockAuthState,
}));

const mockToast = { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() };
vi.mock('@/context/ToastContext', () => ({
  useToast: () => mockToast,
}));

describe('Live QA Audit Fixes Regression Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGet.mockResolvedValue({ data: { members: [], sessions: [] } });
    window.history.replaceState(null, '', '/');
  });

  it('provides full accessible /privacy and /terms pages with legal review disclosures and unique metadata', () => {
    expect(privacyMeta.title).toContain('Privacy Policy');
    expect(termsMeta.title).toContain('Terms & Conditions');
    expect(loginMeta.title).toContain('Sign In');
    expect(registerMeta.title).toContain('Create Account');

    const { unmount } = render(<PrivacyPolicyPage />);
    expect(screen.getByRole('heading', { name: /^Privacy Policy$/i })).toBeInTheDocument();
    expect(screen.getByText(/Requires Formal Legal Review/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Read Terms & Conditions/i })).toHaveAttribute('href', '/terms');
    unmount();

    render(<TermsPage />);
    expect(screen.getByRole('heading', { name: /^Terms & Conditions$/i })).toBeInTheDocument();
    expect(screen.getByText(/Requires Formal Legal Review/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Certificate of Origin Draft/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('link', { name: /Read Privacy Policy/i })).toHaveAttribute('href', '/privacy');
  });

  it('adds accessible drawer semantics, Escape close, and full legal links to LandingView', () => {
    render(<LandingView />);

    const privacyLink = screen.getByRole('link', { name: /Full Privacy Policy/i });
    const termsLink = screen.getByRole('link', { name: /Full Terms & Conditions/i });
    expect(privacyLink).toHaveAttribute('href', '/privacy');
    expect(termsLink).toHaveAttribute('href', '/terms');

    const menuBtn = screen.getByRole('button', { name: /Open navigation menu/i });
    expect(menuBtn).toHaveAttribute('aria-expanded', 'false');
    expect(menuBtn).toHaveAttribute('aria-controls', 'landing-mobile-drawer');

    fireEvent.click(menuBtn);
    expect(menuBtn).toHaveAttribute('aria-expanded', 'true');
    const drawer = screen.getByRole('dialog', { name: /Navigation menu/i });
    expect(drawer).toHaveAttribute('aria-modal', 'true');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(menuBtn).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders StaggerGrid children without trapping dashboard cards in viewport-dependent hidden state', () => {
    render(
      <StaggerGrid>
        <div>Active Orders KPI</div>
      </StaggerGrid>
    );
    expect(screen.getByText('Active Orders KPI')).toBeInTheDocument();
  });

  it('synchronizes /company tabs with the ?tab= URL query parameter via useQueryTab', () => {
    const pushSpy = vi.spyOn(window.history, 'pushState');
    window.history.replaceState(null, '', '/company');
    render(<CompanyManagementPage />);

    fireEvent.click(screen.getByRole('tab', { name: /My Permissions/i }));
    expect(pushSpy).toHaveBeenCalledWith(null, '', '/company?tab=permissions');
    pushSpy.mockRestore();
  });

  it('populates full sample workspace across trade, document vault, validation, and intelligence endpoints', async () => {
    let seq = 0;
    mockPost.mockImplementation(async (url) => {
      seq += 1;
      const id = `id_${seq}`;
      if (url === '/buyers') return { data: { buyer: { _id: id } } };
      if (url === '/suppliers') return { data: { supplier: { _id: id } } };
      if (url === '/products') {
        return { data: { product: { _id: id, productName: 'Sample Prod', SKU: `SKU-${seq}`, unitOfMeasurement: 'PCS' } } };
      }
      if (url === '/enquiries') return { data: { enquiry: { _id: id } } };
      if (url === '/quotations') return { data: { quotation: { _id: id } } };
      if (url === '/orders') return { data: { order: { _id: id } } };
      if (url === '/shipments') return { data: { shipment: { _id: id } } };
      if (url === '/documents/upload-intent') {
        return { data: { document: { _id: id, versionNumber: 1 }, upload: { uploadMode: 'fallback' } } };
      }
      return { data: {} };
    });
    mockPatch.mockResolvedValue({ data: {} });
    mockPut.mockResolvedValue({ data: {} });

    const companyId = await populateSampleWorkspace({
      activeCompanyId: 'comp_1',
      switchCompany: noop,
      refreshSession: noop,
    });

    expect(companyId).toBe('comp_1');
    const calledUrls = mockPost.mock.calls.map(([u]) => u);
    expect(calledUrls).toContain('/buyers');
    expect(calledUrls).toContain('/suppliers');
    expect(calledUrls).toContain('/products');
    expect(calledUrls).toContain('/orders');
    expect(calledUrls).toContain('/shipments');
    expect(calledUrls).toContain('/documents/upload-intent');
    expect(calledUrls).toContain('/validations/runs');
    expect(calledUrls).toContain('/intelligence/cost-estimates');
    expect(calledUrls).toContain('/intelligence/market-research');
    expect(calledUrls).toContain('/intelligence/compliance/check');
    expect(calledUrls).toContain('/intelligence/risk-assessments');
  });

  it('redirects unauthenticated requests on protected routes to /login via middleware and keeps /login interactive', () => {
    const unauthReq = {
      url: 'http://localhost:3000/dashboard?tab=overview',
      nextUrl: new URL('http://localhost:3000/dashboard?tab=overview'),
      cookies: { get: () => undefined },
    };
    const redirectRes = middleware(unauthReq);
    expect(redirectRes.status).toBe(307);
    expect(redirectRes.headers.get('location')).toBe(
      'http://localhost:3000/login?next=%2Fdashboard%3Ftab%3Doverview'
    );

    const authReq = {
      url: 'http://localhost:3000/dashboard',
      nextUrl: new URL('http://localhost:3000/dashboard'),
      cookies: { get: (name) => (name === 'em_access' ? { value: 'tok' } : undefined) },
    };
    const passRes = middleware(authReq);
    expect(passRes.status).toBe(200);

    // Visiting /login directly even when authenticated should not silently auto-redirect without ?next=
    window.history.replaceState(null, '', '/login');
    render(<LoginClient demoEnabled={false} />);
    expect(screen.getByText(/Signed in as qa@exportmate\.test/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign Out & Switch Account/i })).toBeInTheDocument();
  });
});
