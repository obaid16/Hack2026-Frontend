import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import SuperAdminDashboardPage from '@/app/super-admin/dashboard/page';
import CompanyInspectClient from '@/components/super-admin/CompanyInspectClient';
import LoginClient from '@/components/auth/LoginClient';
import { fireEvent } from '@testing-library/react';
import TeamManagementPage from '@/app/team/page';
import AcceptInvitePage from '@/app/accept-invite/page';
import AboutPage from '@/app/about/page';
import FeaturesPage from '@/app/features/page';
import AiCapabilitiesPage from '@/app/ai-capabilities/page';
import ModulesPage from '@/app/modules/page';
import ModuleDetailPage from '@/app/modules/[slug]/page';
import HowItWorksPage from '@/app/how-it-works/page';
import IndustriesPage from '@/app/industries/page';
import PricingPage from '@/app/pricing/page';
import ContactPage from '@/app/contact/page';
import FaqPage from '@/app/faq/page';
import { PERMISSIONS } from '@/constants/permissions';

const mockGet = vi.fn();
const mockPost = vi.fn();
const mockPatch = vi.fn();
const mockDelete = vi.fn();

vi.mock('@/lib/apiClient', () => ({
  apiClient: {
    get: (...args) => mockGet(...args),
    post: (...args) => mockPost(...args),
    patch: (...args) => mockPatch(...args),
    delete: (...args) => mockDelete(...args),
  },
  setApiCompanyHeader: vi.fn(),
}));

let mockAuthState = {};
vi.mock('@/context/AuthContext', () => ({
  useAuth: () => mockAuthState,
}));

const mockToast = { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() };
vi.mock('@/context/ToastContext', () => ({
  useToast: () => mockToast,
}));

const mockReplace = vi.fn();
vi.mock('next/navigation', () => ({
  usePathname: () => '/super-admin/dashboard',
  useRouter: () => ({ push: vi.fn(), replace: mockReplace, back: vi.fn() }),
  useSearchParams: () => new URLSearchParams('token=abcdefghijklmnopqrstuvwxyz123456'),
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));

describe('Super Admin, Team RBAC, Accept Invite & Multi-Page Public Website', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState = {
      loading: false,
      authenticated: true,
      user: { _id: 'u1', name: 'Normal Admin', email: 'admin@test.com', platformRole: 'USER' },
      memberships: [
        { status: 'ACTIVE', companyId: { _id: 'c1', companyName: 'Alpha Exports', country: 'India' }, role: 'COMPANY_OWNER' },
      ],
      activeCompanyId: 'c1',
      activeCompany: { _id: 'c1', companyName: 'Alpha Exports', country: 'India' },
      activeRole: 'COMPANY_OWNER',
      permissions: Object.values(PERMISSIONS),
      can: () => true,
      switchCompany: vi.fn(),
      logout: vi.fn(),
      logoutAll: vi.fn(),
    };
  });

  it('blocks non-Super-Admin users from /super-admin/dashboard without calling platform endpoints', async () => {
    render(<SuperAdminDashboardPage />);
    expect(await screen.findByText(/Super Admin Access Required/i)).toBeInTheDocument();
    expect(mockGet).not.toHaveBeenCalled();
  });

  it('renders global overview metrics with zero companies on /super-admin/dashboard for PLATFORM_SUPER_ADMIN without any membership', async () => {
    mockAuthState = {
      ...mockAuthState,
      memberships: [],
      activeCompanyId: null,
      activeCompany: null,
      user: { _id: 'sa1', name: 'Root Super Admin', email: 'root@exportmate.test', platformRole: 'PLATFORM_SUPER_ADMIN' },
    };
    mockGet.mockImplementation((url) => {
      if (url === '/platform/overview') {
        return Promise.resolve({
          data: {
            metrics: {
              totalCompanies: 0,
              activeCompanies: 0,
              suspendedCompanies: 0,
              totalAdmins: 0,
              totalTeamMembers: 0,
              totalUsers: 1,
              activeUsers: 1,
              suspendedAccounts: 0,
              pendingInvitations: 0,
              totalPlatformActivity: 0,
            },
            recentActivity: [],
          },
        });
      }
      if (url === '/platform/companies') return Promise.resolve({ data: { companies: [] } });
      if (url === '/platform/admins') return Promise.resolve({ data: { admins: [] } });
      if (url === '/platform/users') return Promise.resolve({ data: { users: [] } });
      if (url === '/platform/roles-catalog') return Promise.resolve({ data: { roles: [], matrix: [] } });
      if (url === '/platform/audit-logs') return Promise.resolve({ data: { logs: [] } });
      if (url === '/platform/contact-inquiries') return Promise.resolve({ data: { inquiries: [] } });
      if (url === '/platform/settings') {
        return Promise.resolve({
          data: {
            settings: {
              allowPublicRegistration: true,
              defaultPlanName: 'Starter',
              defaultMaxMembers: 10,
              defaultAiMonthlyLimit: 500,
              invitationExpiryDays: 7,
              maintenanceBanner: '',
            },
          },
        });
      }
      return Promise.resolve({ data: {} });
    });

    render(<SuperAdminDashboardPage />);
    expect(await screen.findByText(/Super Admin Console/i)).toBeInTheDocument();
    expect(await screen.findByText('Total Companies')).toBeInTheDocument();
    expect(await screen.findByText('Pending Invitations')).toBeInTheDocument();
    expect(await screen.findByText('Total Platform Activity')).toBeInTheDocument();
    expect(screen.queryByText(/Create Workspace/i)).not.toBeInTheDocument();
    await waitFor(() => expect(mockGet).toHaveBeenCalledWith('/platform/overview'));
  });

  it('redirects PLATFORM_SUPER_ADMIN directly to /super-admin/dashboard on login and COMPANY_ADMIN to /dashboard', async () => {
    const mockLoginFn = vi.fn().mockResolvedValueOnce({
      user: { _id: 'sa1', email: 'superadmin@example.com', platformRole: 'PLATFORM_SUPER_ADMIN' },
    });
    mockAuthState = {
      ...mockAuthState,
      authenticated: false,
      user: null,
      login: mockLoginFn,
      demoLogin: vi.fn(),
    };
    const { unmount } = render(<LoginClient />);
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'superadmin@example.com' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'TestSuperPass123!' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/super-admin/dashboard'));
    unmount();

    mockReplace.mockClear();
    mockLoginFn.mockResolvedValueOnce({
      user: { _id: 'u1', email: 'admin@alpha.com', platformRole: 'USER' },
    });
    render(<LoginClient />);
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'admin@alpha.com' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'SecretPass123' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/dashboard'));
  });

  it('renders read-only platform company inspection banner on CompanyInspectClient', async () => {
    mockAuthState = {
      ...mockAuthState,
      memberships: [],
      activeCompanyId: null,
      user: { _id: 'sa1', email: 'root@exportmate.test', platformRole: 'PLATFORM_SUPER_ADMIN' },
    };
    mockGet.mockResolvedValueOnce({
      data: {
        inspectionMode: 'READ_ONLY',
        company: { _id: 'co1', companyName: 'Sunrise Maritime', country: 'India', status: 'ACTIVE', createdAt: '2026-12-01T00:00:00Z' },
        admins: [{ _id: 'm1' }],
        members: [{ _id: 'm1', role: 'COMPANY_ADMIN', status: 'ACTIVE', userId: { name: 'Priya', email: 'priya@sunrise.test', status: 'ACTIVE' } }],
        roleDistribution: { COMPANY_ADMIN: 1 },
        activity: [],
      },
    });
    render(<CompanyInspectClient companyId="co1" />);
    expect(await screen.findByText(/READ-ONLY PLATFORM INSPECTION MODE/i)).toBeInTheDocument();
    expect(await screen.findByText('Sunrise Maritime')).toBeInTheDocument();
  });

  it('renders /team workspace and loads invitations & roles', async () => {
    mockGet.mockImplementation((url) => {
      if (url.includes('/members')) return Promise.resolve({ data: { members: [] } });
      if (url === '/invitations') return Promise.resolve({ data: { invitations: [] } });
      if (url === '/roles') return Promise.resolve({ data: { defaultRoles: [], customRoles: [] } });
      if (url === '/roles/matrix') return Promise.resolve({ data: { matrix: [] } });
      return Promise.resolve({ data: {} });
    });

    render(<TeamManagementPage />);
    expect(await screen.findByRole('heading', { name: /Team, Invitations & Roles/i })).toBeInTheDocument();
  });

  it('verifies invitation token on /accept-invite and renders password setup form', async () => {
    mockGet.mockResolvedValueOnce({
      data: {
        email: 'newadmin@example.com',
        name: 'New Admin',
        role: 'COMPANY_ADMIN',
        companyName: 'New Trade Co',
        expiresAt: '2030-01-01T00:00:00Z',
      },
    });
    render(<AcceptInvitePage />);
    expect(await screen.findByText(/Activate Your Account/i)).toBeInTheDocument();
    expect(screen.getByText(/New Trade Co/i)).toBeInTheDocument();
  });

  it('renders all 10 multi-page public marketing pages without errors', () => {
    const pages = [
      { label: 'about', el: <AboutPage /> },
      { label: 'features', el: <FeaturesPage /> },
      { label: 'ai-capabilities', el: <AiCapabilitiesPage /> },
      { label: 'modules', el: <ModulesPage /> },
      { label: 'modules/shipments', el: <ModuleDetailPage params={{ slug: 'shipments' }} /> },
      { label: 'how-it-works', el: <HowItWorksPage /> },
      { label: 'industries', el: <IndustriesPage /> },
      { label: 'pricing', el: <PricingPage /> },
      { label: 'contact', el: <ContactPage /> },
      { label: 'faq', el: <FaqPage /> },
    ];
    for (const p of pages) {
      const { unmount } = render(p.el);
      expect(screen.getAllByRole('heading').length, `Heading missing on /${p.label}`).toBeGreaterThanOrEqual(1);
      unmount();
    }
  });
});
