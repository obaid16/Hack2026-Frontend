'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Eye, Loader2 } from 'lucide-react';
import { SuperAdminShell } from '@/components/super-admin/SuperAdminConsole';
import { ErrorAlert } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/lib/apiClient';
import { formatDate } from '@/lib/format';

export default function CompanyInspectClient({ companyId }) {
  const { user, loading: authLoading } = useAuth();
  const isSuperAdmin = user?.platformRole === 'PLATFORM_SUPER_ADMIN';
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    if (authLoading || !isSuperAdmin || !companyId) return;
    setLoading(true);
    setError('');
    apiClient
      .get(`/platform/companies/${companyId}`, { params: { inspect: 'true' } })
      .then((res) => setDetail(res?.data || null))
      .catch((err) => setError(err.message || 'Failed to load company details'))
      .finally(() => setLoading(false));
  }, [authLoading, isSuperAdmin, companyId]);

  const company = detail?.company;

  return (
    <SuperAdminShell
      title={company?.companyName || 'Company Details'}
      subtitle="Platform-level company inspection · Logged in AuditLog · No company membership required"
      actions={
        <Link href="/super-admin/companies" className="inline-flex items-center gap-1.5 rounded-lg border border-surface-border bg-white px-3 py-2 text-xs font-semibold text-[#082B4C] hover:bg-surface-canvas">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Companies
        </Link>
      }
    >
      <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
        <Eye className="h-4 w-4 shrink-0" />
        READ-ONLY PLATFORM INSPECTION MODE — Viewing tenant metadata without impersonating a company Admin.
      </div>

      <ErrorAlert message={error} />

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-ink-secondary">
          <Loader2 className="h-5 w-5 animate-spin text-[#08B6A5]" /> Loading company profile...
        </div>
      ) : company ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="rounded-xl border border-surface-border bg-white p-4 shadow-card text-xs">
              <p className="text-ink-secondary">Status</p>
              <div className="mt-1"><StatusBadge value={company.status} /></div>
            </div>
            <div className="rounded-xl border border-surface-border bg-white p-4 shadow-card text-xs">
              <p className="text-ink-secondary">Country</p>
              <p className="mt-1 font-bold text-[#082B4C]">{company.country}</p>
            </div>
            <div className="rounded-xl border border-surface-border bg-white p-4 shadow-card text-xs">
              <p className="text-ink-secondary">Registered</p>
              <p className="mt-1 font-bold text-[#082B4C]">{formatDate(company.createdAt)}</p>
            </div>
            <div className="rounded-xl border border-surface-border bg-white p-4 shadow-card text-xs">
              <p className="text-ink-secondary">Admins / Members</p>
              <p className="mt-1 font-bold text-[#082B4C]">{(detail.admins || []).length} / {(detail.members || []).length}</p>
            </div>
          </div>

          <div className="rounded-xl border border-surface-border bg-white p-5 shadow-card text-xs">
            <h2 className="mb-3 text-sm font-bold text-[#082B4C]">Role Distribution</h2>
            <div className="flex flex-wrap gap-2">
              {Object.entries(detail.roleDistribution || {}).map(([role, count]) => (
                <span key={role} className="rounded-full border border-surface-border bg-[#F5F8FA] px-3 py-1 font-semibold text-[#082B4C]">
                  {role}: {count}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-surface-border bg-white p-5 shadow-card text-xs">
            <h2 className="mb-3 text-sm font-bold text-[#082B4C]">Team Members &amp; Admins</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-surface-border text-left">
                <thead>
                  <tr className="text-[#082B4C]">
                    <th className="py-2 font-semibold">Name</th>
                    <th className="py-2 font-semibold">Email</th>
                    <th className="py-2 font-semibold">Role</th>
                    <th className="py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border">
                  {(detail.members || []).map((m) => (
                    <tr key={m._id}>
                      <td className="py-2 font-semibold">{m.userId?.name || '—'}</td>
                      <td className="py-2 text-ink-secondary">{m.userId?.email || '—'}</td>
                      <td className="py-2">{m.roleId?.name || m.role}</td>
                      <td className="py-2"><StatusBadge value={m.userId?.status || m.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-surface-border bg-white p-5 shadow-card text-xs">
            <h2 className="mb-3 text-sm font-bold text-[#082B4C]">Company Audit History</h2>
            <div className="divide-y divide-surface-border">
              {(detail.activity || []).map((log) => (
                <div key={log._id} className="flex flex-wrap justify-between gap-2 py-2">
                  <span><strong className="text-[#082B4C]">{log.action}</strong> · {log.userId?.email || 'System'}</span>
                  <span className="text-ink-secondary">{formatDate(log.timestamp || log.createdAt, true)}</span>
                </div>
              ))}
              {!(detail.activity || []).length && <p className="py-3 text-ink-secondary">No company audit records yet.</p>}
            </div>
          </div>
        </div>
      ) : null}
    </SuperAdminShell>
  );
}
