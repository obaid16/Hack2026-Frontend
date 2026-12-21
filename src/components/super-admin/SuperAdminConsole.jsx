'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  Building2,
  CreditCard,
  Eye,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  ShieldAlert,
  UserCog,
  Users,
} from 'lucide-react';
import { ExportMateLogo } from '@/components/brand/ExportMateLogo';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { ErrorAlert } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useToast } from '@/context/ToastContext';
import { apiClient } from '@/lib/apiClient';
import { COUNTRIES } from '@/lib/countries';
import { formatDate } from '@/lib/format';

export const SUPER_ADMIN_NAV = [
  { id: 'overview', href: '/super-admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'companies', href: '/super-admin/companies', label: 'All Companies', icon: Building2 },
  { id: 'admins', href: '/super-admin/admins', label: 'Admin Management', icon: UserCog },
  { id: 'users', href: '/super-admin/users', label: 'All Users', icon: Users },
  { id: 'roles', href: '/super-admin/roles', label: 'Roles & Permissions', icon: Shield },
  { id: 'activity', href: '/super-admin/activity', label: 'Platform Activity', icon: Activity },
  { id: 'audit', href: '/super-admin/audit-logs', label: 'Audit Logs', icon: ShieldAlert },
  { id: 'subscriptions', href: '/super-admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { id: 'inquiries', href: '/super-admin/inquiries', label: 'Contact Inquiries', icon: Inbox },
  { id: 'settings', href: '/super-admin/settings', label: 'Platform Settings', icon: Settings },
];

export function SuperAdminShell({ title, subtitle, actions, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading: authLoading, authenticated, logout } = useAuth();
  const { t } = useLanguage();
  const isSuperAdmin = user?.platformRole === 'PLATFORM_SUPER_ADMIN';

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F8FA]">
        <Loader2 className="h-6 w-6 animate-spin text-[#08B6A5]" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F8FA] p-6">
        <div className="max-w-md rounded-2xl border border-surface-border bg-white p-8 text-center shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#082B4C]" />
          <h1 className="mt-3 text-lg font-bold text-[#082B4C]">Sign In Required</h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Please sign in with a Platform Super Admin account to access the global console.
          </p>
          <Link href="/login?next=/super-admin/dashboard" className="mt-5 inline-block rounded-lg bg-[#08B6A5] px-5 py-2.5 text-xs font-semibold text-white">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (!isSuperAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F8FA] p-6">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" />
          <h1 className="mt-3 text-lg font-bold text-[#082B4C]">Super Admin Access Required</h1>
          <p className="mt-2 text-sm text-ink-secondary">
            This platform control panel is strictly restricted to provisioned Platform Super Admin accounts. Company accounts remain isolated in their own workspace.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Link href="/dashboard" className="rounded-lg bg-[#082B4C] px-4 py-2 text-xs font-semibold text-white">
              Return to Company Dashboard
            </Link>
            <Link href="/login" className="rounded-lg border border-surface-border px-4 py-2 text-xs font-semibold text-[#082B4C]">
              Switch Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F5F8FA] text-[#172B43]">
      <aside className="hidden w-64 shrink-0 flex-col bg-[#061D35] text-slate-200 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="border-b border-white/10 px-5 py-4">
          <Link href="/super-admin/dashboard">
            <ExportMateLogo variant="dark" />
          </Link>
          <p className="mt-2.5 inline-flex items-center gap-1.5 rounded bg-[#08B6A5]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5CE8D5]">
            <Shield className="h-3 w-3" /> {t('sa.console')}
          </p>
        </div>
        <nav aria-label="Super Admin navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
          {SUPER_ADMIN_NAV.map(({ id, href, label, icon: Icon }) => {
            const active = pathname === href || (href === '/super-admin/companies' && pathname?.startsWith('/super-admin/companies/'));
            return (
              <Link
                key={id}
                href={href}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  active ? 'bg-[#08B6A5] text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {t(`sa.nav.${id}`) || label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-3 text-xs">
          <Link href="/account" className="mb-1.5 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-slate-300 hover:bg-white/10 hover:text-white">
            <Settings className="h-4 w-4" /> {t('sa.accountCountry')}
          </Link>
          <p className="truncate px-3 pb-2 text-[11px] text-slate-400">{user?.email}</p>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.replace('/login');
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-rose-300 hover:bg-rose-500/15"
          >
            <LogOut className="h-4 w-4" /> {t('action.signOut')}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-border bg-white px-6 py-4">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold text-[#082B4C]">{title}</h1>
            <p className="text-xs text-ink-secondary">{subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select Super Admin section"
              value={
                SUPER_ADMIN_NAV.find(
                  (n) => pathname === n.href || (n.href === '/super-admin/companies' && pathname?.startsWith('/super-admin/companies/'))
                )?.href || '/super-admin/dashboard'
              }
              onChange={(e) => router.push(e.target.value)}
              className="rounded-lg border border-surface-border bg-white px-2.5 py-1.5 text-xs lg:hidden"
            >
              {SUPER_ADMIN_NAV.map((t) => (
                <option key={t.id} value={t.href}>{t.label}</option>
              ))}
            </select>
            <LanguageSwitcher />
            {actions}
          </div>
        </header>

        <main className="flex-1 space-y-5 p-6">{children}</main>
      </div>
    </div>
  );
}

export function SuperAdminConsole({ section = 'overview' }) {
  const toast = useToast();
  const { t } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const isSuperAdmin = user?.platformRole === 'PLATFORM_SUPER_ADMIN';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [overview, setOverview] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [companyFilter, setCompanyFilter] = useState('ALL');
  const [admins, setAdmins] = useState([]);
  const [users, setUsers] = useState([]);
  const [rolesCatalog, setRolesCatalog] = useState({ roles: [], matrix: [] });
  const [auditLogs, setAuditLogs] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [settings, setSettings] = useState(null);

  const [createCompanyOpen, setCreateCompanyOpen] = useState(false);
  const [creatingCompany, setCreatingCompany] = useState(false);
  const [companyForm, setCompanyForm] = useState({
    companyName: '',
    country: 'India',
    city: 'Mumbai',
    planName: 'Starter',
    primaryAdminName: '',
    primaryAdminEmail: '',
    primaryAdminUserId: '',
  });
  const [editCompany, setEditCompany] = useState(null);

  const [createAdminOpen, setCreateAdminOpen] = useState(false);
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [adminMode, setAdminMode] = useState('new'); // 'new' | 'existing'
  const [adminForm, setAdminForm] = useState({
    existingUserId: '',
    name: '',
    email: '',
    phone: '',
    companyId: '',
    companyName: '',
    country: 'India',
    city: 'Mumbai',
    planName: 'Starter',
    initialRole: 'COMPANY_ADMIN',
  });

  const [activationResult, setActivationResult] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [acting, setActing] = useState(false);

  const loadData = useCallback(async () => {
    if (!isSuperAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [ov, co, ad, us, rc, al, iq, st] = await Promise.allSettled([
        apiClient.get('/platform/overview'),
        apiClient.get('/platform/companies'),
        apiClient.get('/platform/admins'),
        apiClient.get('/platform/users'),
        apiClient.get('/platform/roles-catalog'),
        apiClient.get('/platform/audit-logs'),
        apiClient.get('/platform/contact-inquiries'),
        apiClient.get('/platform/settings'),
      ]);
      if (ov.status === 'fulfilled') setOverview(ov.value?.data || null);
      if (co.status === 'fulfilled') setCompanies(co.value?.data?.companies || []);
      if (ad.status === 'fulfilled') setAdmins(ad.value?.data?.admins || []);
      if (us.status === 'fulfilled') setUsers(us.value?.data?.users || []);
      if (rc.status === 'fulfilled') setRolesCatalog(rc.value?.data || { roles: [], matrix: [] });
      if (al.status === 'fulfilled') setAuditLogs(al.value?.data?.logs || []);
      if (iq.status === 'fulfilled') setInquiries(iq.value?.data?.inquiries || []);
      if (st.status === 'fulfilled') setSettings(st.value?.data?.settings || null);
    } catch (err) {
      setError(err.message || 'Failed to load platform data');
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    if (!authLoading) loadData();
  }, [authLoading, loadData]);

  const filteredCompanies = useMemo(() => {
    if (companyFilter === 'ACTIVE') return companies.filter((c) => c.status === 'ACTIVE');
    if (companyFilter === 'SUSPENDED') return companies.filter((c) => c.status !== 'ACTIVE');
    return companies;
  }, [companies, companyFilter]);

  const nonSuperUsers = useMemo(
    () => users.filter((u) => u.platformRole !== 'PLATFORM_SUPER_ADMIN'),
    [users]
  );

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setCreatingCompany(true);
    try {
      const payload = {
        companyName: companyForm.companyName,
        country: companyForm.country,
        city: companyForm.city,
        planName: companyForm.planName,
        ...(companyForm.primaryAdminUserId ? { primaryAdminUserId: companyForm.primaryAdminUserId } : {}),
        ...(!companyForm.primaryAdminUserId && companyForm.primaryAdminEmail
          ? { primaryAdminName: companyForm.primaryAdminName, primaryAdminEmail: companyForm.primaryAdminEmail }
          : {}),
      };
      const res = await apiClient.post('/platform/companies', payload);
      setCreateCompanyOpen(false);
      setCompanyForm({ companyName: '', country: 'India', city: 'Mumbai', planName: 'Starter', primaryAdminName: '', primaryAdminEmail: '', primaryAdminUserId: '' });
      if (res?.data?.activationPath) {
        setActivationResult({ admin: res.data.primaryAdmin, company: res.data.company, activationPath: res.data.activationPath });
      }
      toast.success('Company created globally');
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to create company');
    } finally {
      setCreatingCompany(false);
    }
  };

  const handleSaveCompanyEdit = async (e) => {
    e.preventDefault();
    if (!editCompany) return;
    try {
      await apiClient.patch(`/platform/companies/${editCompany._id}`, {
        companyName: editCompany.companyName,
        country: editCompany.country,
        businessEmail: editCompany.businessEmail || '',
        phone: editCompany.phone || '',
        subscription: {
          planName: editCompany.subscription?.planName || 'Starter',
          status: editCompany.subscription?.status || 'ACTIVE',
        },
      });
      toast.success('Company updated');
      setEditCompany(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to update company');
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setCreatingAdmin(true);
    try {
      const payload = {
        initialRole: adminForm.initialRole,
        ...(adminForm.companyId
          ? { companyId: adminForm.companyId }
          : {
              companyName: adminForm.companyName,
              country: adminForm.country,
              city: adminForm.city,
              planName: adminForm.planName,
            }),
        ...(adminMode === 'existing'
          ? { existingUserId: adminForm.existingUserId }
          : { name: adminForm.name, email: adminForm.email, phone: adminForm.phone }),
      };
      const res = await apiClient.post('/platform/admins', payload);
      setActivationResult(res?.data || null);
      toast.success(adminMode === 'existing' ? 'Admin associated with company' : 'Admin account created');
      setAdminForm({ existingUserId: '', name: '', email: '', phone: '', companyId: '', companyName: '', country: 'India', city: 'Mumbai', planName: 'Starter', initialRole: 'COMPANY_ADMIN' });
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Unable to create/associate admin');
    } finally {
      setCreatingAdmin(false);
    }
  };

  const runConfirmedAction = async () => {
    if (!confirmAction || acting) return;
    setActing(true);
    try {
      if (confirmAction.method === 'PATCH') {
        await apiClient.patch(confirmAction.endpoint, confirmAction.body || {});
      } else {
        await apiClient.post(confirmAction.endpoint, confirmAction.body || {});
      }
      toast.success(confirmAction.successMsg);
      setConfirmAction(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Action failed');
    } finally {
      setActing(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await apiClient.patch('/platform/settings', {
        platformName: settings.platformName,
        allowPublicRegistration: settings.allowPublicRegistration,
        defaultPlanName: settings.defaultPlanName,
        defaultMaxMembers: Number(settings.defaultMaxMembers),
        defaultAiMonthlyLimit: Number(settings.defaultAiMonthlyLimit),
        invitationExpiryDays: Number(settings.invitationExpiryDays),
        maintenanceBanner: settings.maintenanceBanner,
      });
      toast.success('Platform settings saved');
    } catch (err) {
      toast.error(err.message || 'Failed to save settings');
    }
  };

  const handleResendInvite = async (userId) => {
    try {
      const res = await apiClient.post(`/platform/admins/${userId}/resend-invite`);
      if (res?.data?.activationPath) {
        setActivationResult({ activationPath: res.data.activationPath });
      }
      toast.success('Activation invitation reissued');
    } catch (err) {
      toast.error(err.message || 'Failed to resend invitation');
    }
  };

  const currentNav = SUPER_ADMIN_NAV.find((n) => n.id === section) || SUPER_ADMIN_NAV[0];
  const m = overview?.metrics || {};

  const renderCompaniesTable = (rows) => (
    <div className="overflow-x-auto rounded-xl border border-surface-border bg-white shadow-card">
      <table className="min-w-full divide-y divide-surface-border text-left text-xs">
        <thead className="bg-[#F5F8FA] text-[#082B4C]">
          <tr>
            <th className="px-4 py-3 font-semibold">Company Name</th>
            <th className="px-4 py-3 font-semibold">Company ID</th>
            <th className="px-4 py-3 font-semibold">Primary Admin</th>
            <th className="px-4 py-3 font-semibold">Admins</th>
            <th className="px-4 py-3 font-semibold">Team</th>
            <th className="px-4 py-3 font-semibold">Country</th>
            <th className="px-4 py-3 font-semibold">Registered</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-border">
          {rows.map((c) => (
            <tr key={c._id} className="hover:bg-[#F5F8FA]/60">
              <td className="px-4 py-3 font-semibold text-[#082B4C]">
                <Link href={`/super-admin/companies/${c._id}`} className="hover:text-[#078F85] hover:underline">
                  {c.companyName}
                </Link>
              </td>
              <td className="px-4 py-3 font-mono text-[10px] text-ink-secondary">{String(c._id).slice(-8)}</td>
              <td className="px-4 py-3 text-ink-secondary">
                {c.primaryAdmin ? (
                  <div>
                    <p>{c.primaryAdmin.email}</p>
                    {c.primaryAdmin.country && (
                      <p className="text-[10px] text-[#078F85]">Account country: {c.primaryAdmin.country}</p>
                    )}
                  </div>
                ) : '—'}
              </td>
              <td className="px-4 py-3">{c.totalAdmins ?? 0}</td>
              <td className="px-4 py-3">{c.teamMemberCount ?? 0}</td>
              <td className="px-4 py-3 font-medium text-[#082B4C]">{c.country || c.primaryAdmin?.country || '—'}</td>
              <td className="px-4 py-3 text-ink-secondary">{c.createdAt ? formatDate(c.createdAt) : '—'}</td>
              <td className="px-4 py-3"><StatusBadge value={c.status} /></td>
              <td className="px-4 py-3 text-right">
                <div className="inline-flex flex-wrap justify-end gap-1.5">
                  <Link href={`/super-admin/companies/${c._id}`} className="inline-flex items-center gap-1 rounded border border-surface-border px-2 py-1 text-[11px] font-semibold text-[#082B4C] hover:bg-surface-canvas">
                    <Eye className="h-3 w-3" /> View
                  </Link>
                  <button type="button" onClick={() => setEditCompany({ ...c })} className="rounded border border-surface-border px-2 py-1 text-[11px] font-semibold text-[#082B4C] hover:bg-surface-canvas">
                    Edit
                  </button>
                  {c.status === 'ACTIVE' ? (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmAction({
                          endpoint: `/platform/companies/${c._id}/suspend`,
                          title: `Suspend ${c.companyName}?`,
                          message: 'Suspending pauses company workspace access while preserving all data.',
                          successMsg: 'Company suspended',
                        })
                      }
                      className="rounded border border-rose-200 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      Suspend
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmAction({
                          endpoint: `/platform/companies/${c._id}/activate`,
                          title: `Activate ${c.companyName}?`,
                          message: 'Restores full workspace access for this company.',
                          successMsg: 'Company activated',
                        })
                      }
                      className="rounded border border-emerald-200 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                    >
                      Activate
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td colSpan={9} className="px-4 py-8 text-center text-ink-secondary">
                No companies match this filter yet. You can create a company directly from this console without a personal workspace.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <SuperAdminShell
      title={t(`sa.nav.${currentNav.id}`) || currentNav.label}
      subtitle={t('sa.subtitle')}
      actions={
        <>
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-surface-border bg-white px-3 py-2 text-xs font-semibold text-[#082B4C] hover:bg-surface-canvas"
          >
            <RefreshCw className="h-3.5 w-3.5" /> {t('action.refresh')}
          </button>
          <button
            type="button"
            onClick={() => setCreateCompanyOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#082B4C] bg-white px-3 py-2 text-xs font-semibold text-[#082B4C] hover:bg-surface-canvas"
          >
            <Plus className="h-3.5 w-3.5" /> {t('sa.createCompany')}
          </button>
          <button
            type="button"
            onClick={() => {
              setActivationResult(null);
              setCreateAdminOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#08B6A5] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#078F85]"
          >
            <Plus className="h-4 w-4" /> {t('sa.createAssignAdmin')}
          </button>
        </>
      }
    >
      <ErrorAlert message={error} onRetry={loadData} />
      {activationResult?.activationPath && (
        <div className="rounded-xl border border-[#8CE2D6] bg-[#DDF7F2]/50 p-4 text-xs text-[#082B4C]">
          <p className="font-bold">Secure Activation Link Ready</p>
          <p className="mt-1">Share this one-time link so the Admin can set their own password:</p>
          <code className="mt-2 block break-all rounded bg-white p-2 text-[11px]">{activationResult.activationPath}</code>
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-ink-secondary">
          <Loader2 className="h-5 w-5 animate-spin text-[#08B6A5]" /> Loading global platform data...
        </div>
      ) : section === 'overview' ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: t('sa.kpi.totalCompanies'), value: m.totalCompanies ?? 0, sub: 'All registered tenants' },
              { label: t('sa.kpi.activeCompanies'), value: m.activeCompanies ?? 0, sub: 'Operational workspaces' },
              { label: t('sa.kpi.suspendedCompanies'), value: m.suspendedCompanies ?? 0, sub: 'Paused access' },
              { label: t('sa.kpi.totalAdmins'), value: m.totalAdmins ?? 0, sub: 'Owners & Admins' },
              { label: t('sa.kpi.totalUsers'), value: m.totalUsers ?? 0, sub: 'Across entire platform' },
              { label: t('sa.kpi.activeUsers'), value: m.activeUsers ?? 0, sub: `${m.suspendedAccounts ?? 0} suspended accounts` },
              { label: t('sa.kpi.pendingInvitations'), value: m.pendingInvitations ?? 0, sub: 'Unexpired invites' },
              { label: t('sa.kpi.totalActivity'), value: m.totalPlatformActivity ?? 0, sub: 'Audit events logged' },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-xl border border-surface-border bg-white p-4 shadow-card">
                <p className="text-xs font-semibold text-ink-secondary">{kpi.label}</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-[#082B4C]">{kpi.value}</p>
                <p className="mt-0.5 text-[11px] text-[#078F85]">{kpi.sub}</p>
              </div>
            ))}
          </div>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#082B4C]">All Registered Companies ({companies.length})</h2>
              <Link href="/super-admin/companies" className="text-xs font-semibold text-[#078F85] hover:underline">
                Manage All Companies →
              </Link>
            </div>
            {renderCompaniesTable(companies)}
          </section>
        </>
      ) : section === 'companies' || section === 'subscriptions' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {['ALL', 'ACTIVE', 'SUSPENDED'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setCompanyFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  companyFilter === f ? 'bg-[#082B4C] text-white' : 'border border-surface-border bg-white text-[#082B4C]'
                }`}
              >
                {f === 'ALL' ? `All (${companies.length})` : f === 'ACTIVE' ? `Active (${companies.filter((c) => c.status === 'ACTIVE').length})` : `Suspended (${companies.filter((c) => c.status !== 'ACTIVE').length})`}
              </button>
            ))}
          </div>
          {renderCompaniesTable(filteredCompanies)}
        </div>
      ) : section === 'admins' ? (
        <div className="overflow-x-auto rounded-xl border border-surface-border bg-white shadow-card">
          <table className="min-w-full divide-y divide-surface-border text-left text-xs">
            <thead className="bg-[#F5F8FA] text-[#082B4C]">
              <tr>
                <th className="px-4 py-3 font-semibold">Admin Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Country</th>
                <th className="px-4 py-3 font-semibold">Associated Company</th>
                <th className="px-4 py-3 font-semibold">Company ID</th>
                <th className="px-4 py-3 font-semibold">Team Size</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Last Login</th>
                <th className="px-4 py-3 font-semibold">Created</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {admins.map((a) => (
                <tr key={a.membershipId} className="hover:bg-[#F5F8FA]/60">
                  <td className="px-4 py-3 font-semibold text-[#082B4C]">{a.name}</td>
                  <td className="px-4 py-3 text-ink-secondary">{a.email}</td>
                  <td className="px-4 py-3 font-medium text-[#082B4C]">{a.country || a.company?.country || '—'}</td>
                  <td className="px-4 py-3">
                    {a.company?._id ? (
                      <Link href={`/super-admin/companies/${a.company._id}`} className="font-semibold text-[#078F85] hover:underline">
                        {a.company.companyName}
                      </Link>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3 font-mono text-[10px] text-ink-secondary">{a.company?._id ? String(a.company._id).slice(-8) : '—'}</td>
                  <td className="px-4 py-3">{a.teamMemberCount ?? 1}</td>
                  <td className="px-4 py-3"><StatusBadge value={a.status} /></td>
                  <td className="px-4 py-3 text-ink-secondary">{a.lastLogin ? formatDate(a.lastLogin, true) : 'Never'}</td>
                  <td className="px-4 py-3 text-ink-secondary">{a.createdAt ? formatDate(a.createdAt) : '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      <button type="button" onClick={() => handleResendInvite(a.userId)} className="rounded border border-surface-border px-2 py-1 text-[11px] font-semibold text-[#082B4C] hover:bg-surface-canvas">
                        Resend Invite
                      </button>
                      {a.status === 'ACTIVE' ? (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              endpoint: `/platform/admins/${a.userId}/suspend`,
                              title: `Suspend ${a.name}?`,
                              message: 'All active sessions will be revoked immediately. Company records are preserved.',
                              successMsg: 'Admin suspended and sessions revoked',
                            })
                          }
                          className="rounded border border-rose-200 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              endpoint: `/platform/admins/${a.userId}/restore`,
                              title: `Restore ${a.name}?`,
                              message: 'Restores login access for this Admin account.',
                              successMsg: 'Admin account restored',
                            })
                          }
                          className="rounded border border-emerald-200 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                        >
                          Restore
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!admins.length && (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-ink-secondary">No company Admin accounts found yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      ) : section === 'users' ? (
        <div className="overflow-x-auto rounded-xl border border-surface-border bg-white shadow-card">
          <table className="min-w-full divide-y divide-surface-border text-left text-xs">
            <thead className="bg-[#F5F8FA] text-[#082B4C]">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Country</th>
                <th className="px-4 py-3 font-semibold">Platform Role</th>
                <th className="px-4 py-3 font-semibold">Companies</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-[#F5F8FA]/60">
                  <td className="px-4 py-3 font-semibold text-[#082B4C]">{u.name}</td>
                  <td className="px-4 py-3 text-ink-secondary">{u.email}</td>
                  <td className="px-4 py-3 font-medium text-[#082B4C]">{u.country || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge value={u.platformRole} /></td>
                  <td className="px-4 py-3 text-ink-secondary">
                    {(u.memberships || []).length
                      ? u.memberships.map((mm) => `${mm.companyName} (${mm.role})`).join(', ')
                      : u.platformRole === 'PLATFORM_SUPER_ADMIN'
                        ? 'Global Platform (no company required)'
                        : 'No company yet'}
                  </td>
                  <td className="px-4 py-3"><StatusBadge value={u.status} /></td>
                  <td className="px-4 py-3 text-right">
                    {u.platformRole !== 'PLATFORM_SUPER_ADMIN' && (
                      u.status === 'ACTIVE' ? (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              method: 'PATCH',
                              endpoint: `/platform/users/${u._id}/status`,
                              body: { status: 'SUSPENDED', reason: 'Suspended by Super Admin' },
                              title: `Suspend ${u.email}?`,
                              message: 'Revokes all active sessions immediately.',
                              successMsg: 'User suspended',
                            })
                          }
                          className="rounded border border-rose-200 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              method: 'PATCH',
                              endpoint: `/platform/users/${u._id}/status`,
                              body: { status: 'ACTIVE' },
                              title: `Activate ${u.email}?`,
                              message: 'Allows this user to sign in again.',
                              successMsg: 'User activated',
                            })
                          }
                          className="rounded border border-emerald-200 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                        >
                          Activate
                        </button>
                      )
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : section === 'roles' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(rolesCatalog.roles || []).map((r) => (
            <div key={r.key} className="rounded-xl border border-surface-border bg-white p-4 shadow-card">
              <p className="font-bold text-[#082B4C]">{r.label}</p>
              <p className="text-[11px] text-ink-secondary">{r.key}</p>
              <p className="mt-2 text-xs font-semibold text-[#078F85]">{r.permissionCount} permissions</p>
            </div>
          ))}
        </div>
      ) : section === 'activity' || section === 'audit' ? (
        <div className="rounded-xl border border-surface-border bg-white p-5 shadow-card">
          <div className="divide-y divide-surface-border text-xs">
            {(section === 'activity' ? overview?.recentActivity || auditLogs : auditLogs).map((log) => (
              <div key={log._id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-semibold text-[#082B4C]">{log.action}</span>{' '}
                  <span className="text-ink-secondary">
                    · {log.userId?.email || 'System'}
                    {log.companyId?.companyName ? ` · ${log.companyId.companyName}` : ''}
                  </span>
                </div>
                <span className="text-[11px] text-ink-secondary">{formatDate(log.timestamp || log.createdAt, true)}</span>
              </div>
            ))}
            {!(section === 'activity' ? overview?.recentActivity || auditLogs : auditLogs).length && (
              <p className="py-6 text-center text-ink-secondary">No platform activity recorded yet.</p>
            )}
          </div>
        </div>
      ) : section === 'inquiries' ? (
        <div className="space-y-3">
          {inquiries.map((inq) => (
            <div key={inq._id} className="rounded-xl border border-surface-border bg-white p-4 shadow-card text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-[#082B4C]">{inq.subject} <span className="font-normal text-ink-secondary">— {inq.name} ({inq.email})</span></p>
                <StatusBadge value={inq.status} />
              </div>
              {inq.company && <p className="mt-1 text-[11px] text-[#078F85]">Company: {inq.company}</p>}
              <p className="mt-2 whitespace-pre-wrap text-ink-secondary">{inq.message}</p>
            </div>
          ))}
          {!inquiries.length && <p className="rounded-xl border border-surface-border bg-white p-6 text-center text-xs text-ink-secondary">No contact inquiries yet.</p>}
        </div>
      ) : section === 'settings' && settings ? (
        <form onSubmit={handleSaveSettings} className="max-w-xl space-y-4 rounded-xl border border-surface-border bg-white p-6 shadow-card text-xs">
          <div>
            <label className="block font-semibold text-[#082B4C]">Platform Name</label>
            <input value={settings.platformName || ''} onChange={(e) => setSettings({ ...settings, platformName: e.target.value })} className="mt-1 w-full rounded-lg border border-surface-border px-3 py-2" />
          </div>
          <label className="flex items-center gap-2 font-semibold text-[#082B4C]">
            <input type="checkbox" checked={Boolean(settings.allowPublicRegistration)} onChange={(e) => setSettings({ ...settings, allowPublicRegistration: e.target.checked })} />
            Allow Public Self-Registration
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#082B4C]">Default Plan</label>
              <input value={settings.defaultPlanName || ''} onChange={(e) => setSettings({ ...settings, defaultPlanName: e.target.value })} className="mt-1 w-full rounded-lg border border-surface-border px-3 py-2" />
            </div>
            <div>
              <label className="block font-semibold text-[#082B4C]">Invite Expiry (Days)</label>
              <input type="number" min={1} max={30} value={settings.invitationExpiryDays || 7} onChange={(e) => setSettings({ ...settings, invitationExpiryDays: e.target.value })} className="mt-1 w-full rounded-lg border border-surface-border px-3 py-2" />
            </div>
          </div>
          <button type="submit" className="rounded-lg bg-[#08B6A5] px-4 py-2 font-semibold text-white hover:bg-[#078F85]">Save Settings</button>
        </form>
      ) : null}

      {/* Create Company Modal */}
      <Modal open={createCompanyOpen} onClose={() => setCreateCompanyOpen(false)} title="Create Company Globally">
        <form onSubmit={handleCreateCompany} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input required placeholder="Company Name" value={companyForm.companyName} onChange={(e) => setCompanyForm({ ...companyForm, companyName: e.target.value })} className="rounded-lg border border-surface-border px-3 py-2" />
            <select required value={companyForm.country} onChange={(e) => setCompanyForm({ ...companyForm, country: e.target.value })} className="rounded-lg border border-surface-border bg-white px-3 py-2">
              {COUNTRIES.map((cName) => (
                <option key={cName} value={cName}>{cName}</option>
              ))}
            </select>
            <input placeholder="City" value={companyForm.city} onChange={(e) => setCompanyForm({ ...companyForm, city: e.target.value })} className="rounded-lg border border-surface-border px-3 py-2" />
            <select value={companyForm.planName} onChange={(e) => setCompanyForm({ ...companyForm, planName: e.target.value })} className="rounded-lg border border-surface-border px-3 py-2">
              <option value="Starter">Starter</option>
              <option value="Growth">Growth</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>
          <p className="pt-1 font-semibold text-[#082B4C]">Optional: Associate Primary Admin</p>
          <select value={companyForm.primaryAdminUserId} onChange={(e) => setCompanyForm({ ...companyForm, primaryAdminUserId: e.target.value })} className="w-full rounded-lg border border-surface-border px-3 py-2">
            <option value="">Create new Admin via email below (or leave unassigned)</option>
            {nonSuperUsers.map((u) => (
              <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
            ))}
          </select>
          {!companyForm.primaryAdminUserId && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input placeholder="New Admin Name" value={companyForm.primaryAdminName} onChange={(e) => setCompanyForm({ ...companyForm, primaryAdminName: e.target.value })} className="rounded-lg border border-surface-border px-3 py-2" />
              <input type="email" placeholder="New Admin Email" value={companyForm.primaryAdminEmail} onChange={(e) => setCompanyForm({ ...companyForm, primaryAdminEmail: e.target.value })} className="rounded-lg border border-surface-border px-3 py-2" />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateCompanyOpen(false)} className="rounded-lg border border-surface-border px-4 py-2 font-semibold">Cancel</button>
            <button type="submit" disabled={creatingCompany} className="rounded-lg bg-[#08B6A5] px-4 py-2 font-semibold text-white disabled:opacity-60">
              {creatingCompany ? 'Creating...' : 'Create Company'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Company Modal */}
      <Modal open={Boolean(editCompany)} onClose={() => setEditCompany(null)} title="Edit Company">
        {editCompany && (
          <form onSubmit={handleSaveCompanyEdit} className="space-y-3 text-xs">
            <input required value={editCompany.companyName} onChange={(e) => setEditCompany({ ...editCompany, companyName: e.target.value })} className="w-full rounded-lg border border-surface-border px-3 py-2" />
            <select required value={editCompany.country} onChange={(e) => setEditCompany({ ...editCompany, country: e.target.value })} className="w-full rounded-lg border border-surface-border bg-white px-3 py-2">
              {COUNTRIES.map((cName) => (
                <option key={cName} value={cName}>{cName}</option>
              ))}
            </select>
            <select
              value={editCompany.subscription?.planName || 'Starter'}
              onChange={(e) => setEditCompany({ ...editCompany, subscription: { ...(editCompany.subscription || {}), planName: e.target.value } })}
              className="w-full rounded-lg border border-surface-border px-3 py-2"
            >
              <option value="Starter">Starter</option>
              <option value="Growth">Growth</option>
              <option value="Enterprise">Enterprise</option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditCompany(null)} className="rounded-lg border border-surface-border px-4 py-2 font-semibold">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#08B6A5] px-4 py-2 font-semibold text-white">Save Changes</button>
            </div>
          </form>
        )}
      </Modal>

      {/* Create / Associate Admin Modal */}
      <Modal open={createAdminOpen} onClose={() => setCreateAdminOpen(false)} title="Create or Associate Company Admin">
        <form onSubmit={handleCreateAdmin} className="space-y-3 text-xs">
          <div className="flex gap-2">
            <button type="button" onClick={() => setAdminMode('new')} className={`flex-1 rounded-lg py-1.5 font-semibold ${adminMode === 'new' ? 'bg-[#082B4C] text-white' : 'border border-surface-border'}`}>
              New Admin Account
            </button>
            <button type="button" onClick={() => setAdminMode('existing')} className={`flex-1 rounded-lg py-1.5 font-semibold ${adminMode === 'existing' ? 'bg-[#082B4C] text-white' : 'border border-surface-border'}`}>
              Associate Existing User
            </button>
          </div>
          {adminMode === 'existing' ? (
            <select required value={adminForm.existingUserId} onChange={(e) => setAdminForm({ ...adminForm, existingUserId: e.target.value })} className="w-full rounded-lg border border-surface-border px-3 py-2">
              <option value="">Select user...</option>
              {nonSuperUsers.map((u) => (
                <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
              ))}
            </select>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input required placeholder="Admin Full Name" value={adminForm.name} onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })} className="rounded-lg border border-surface-border px-3 py-2" />
              <input required type="email" placeholder="Business Email" value={adminForm.email} onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })} className="rounded-lg border border-surface-border px-3 py-2" />
              <input placeholder="Phone" value={adminForm.phone} onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })} className="rounded-lg border border-surface-border px-3 py-2" />
              <select value={adminForm.initialRole} onChange={(e) => setAdminForm({ ...adminForm, initialRole: e.target.value })} className="rounded-lg border border-surface-border px-3 py-2">
                <option value="COMPANY_ADMIN">Company Admin</option>
                <option value="COMPANY_OWNER">Company Owner</option>
              </select>
            </div>
          )}
          <select value={adminForm.companyId} onChange={(e) => setAdminForm({ ...adminForm, companyId: e.target.value })} className="w-full rounded-lg border border-surface-border px-3 py-2">
            <option value="">Create a new company below</option>
            {companies.map((c) => (
              <option key={c._id} value={c._id} disabled={(c.totalAdmins ?? 0) >= 1}>
                {c.companyName} ({c.country}){(c.totalAdmins ?? 0) >= 1 ? ' — Admin already assigned' : ''}
              </option>
            ))}
          </select>
          {!adminForm.companyId && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input required placeholder="New Company Name" value={adminForm.companyName} onChange={(e) => setAdminForm({ ...adminForm, companyName: e.target.value })} className="rounded-lg border border-surface-border px-3 py-2" />
              <input required placeholder="Country" value={adminForm.country} onChange={(e) => setAdminForm({ ...adminForm, country: e.target.value })} className="rounded-lg border border-surface-border px-3 py-2" />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateAdminOpen(false)} className="rounded-lg border border-surface-border px-4 py-2 font-semibold">Cancel</button>
            <button type="submit" disabled={creatingAdmin} className="rounded-lg bg-[#08B6A5] px-4 py-2 font-semibold text-white disabled:opacity-60">
              {creatingAdmin ? 'Saving...' : 'Save Admin'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={runConfirmedAction}
        loading={acting}
        title={confirmAction?.title || 'Confirm Action'}
        message={confirmAction?.message || ''}
        confirmLabel="Confirm"
      />
    </SuperAdminShell>
  );
}
