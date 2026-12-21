'use client';

import { useCallback, useEffect, useState } from 'react';
import { MailPlus, Pencil, Plus, Shield, Trash2, Users } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { ErrorAlert } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { COMPANY_ROLES, PERMISSIONS, ROLE_LABELS } from '@/constants/permissions';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useToast } from '@/context/ToastContext';
import { apiClient } from '@/lib/apiClient';
import { formatDate } from '@/lib/format';

const ADMIN_ROLE_KEYS = ['COMPANY_OWNER', 'COMPANY_ADMIN'];
const ASSIGNABLE_TEAM_ROLES = Object.values(COMPANY_ROLES).filter((r) => !ADMIN_ROLE_KEYS.includes(r));

export default function TeamAndRolesPage() {
  const toast = useToast();
  const { t } = useLanguage();
  const { activeCompanyId, activeCompany, can } = useAuth();

  const [tab, setTab] = useState('members');
  const [members, setMembers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [rolesData, setRolesData] = useState({ defaultRoles: [], customRoles: [] });
  const [matrix, setMatrix] = useState([]);
  const [error, setError] = useState('');

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', role: 'SALES_TEAM', roleId: '' });
  const [inviteLink, setInviteLink] = useState('');

  const [roleOpen, setRoleOpen] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState(null);
  const [roleForm, setRoleForm] = useState({ name: '', description: '', permissions: [] });
  const [deleteRoleTarget, setDeleteRoleTarget] = useState(null);
  const [deletingRole, setDeletingRole] = useState(false);

  const loadAll = useCallback(async () => {
    if (!activeCompanyId) return;
    setError('');
    try {
      const [mRes, iRes, rRes, mxRes] = await Promise.allSettled([
        apiClient.get(`/companies/${activeCompanyId}/members`),
        apiClient.get('/invitations'),
        apiClient.get('/roles'),
        apiClient.get('/roles/matrix'),
      ]);
      if (mRes.status === 'fulfilled') setMembers(mRes.value?.data?.members || []);
      if (iRes.status === 'fulfilled') setInvitations(iRes.value?.data?.invitations || []);
      if (rRes.status === 'fulfilled') setRolesData(rRes.value?.data || { defaultRoles: [], customRoles: [] });
      if (mxRes.status === 'fulfilled') setMatrix(mxRes.value?.data?.matrix || []);
    } catch (err) {
      setError(err.message || 'Unable to load team management data');
    }
  }, [activeCompanyId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      const res = await apiClient.post('/invitations', {
        name: inviteForm.name,
        email: inviteForm.email,
        role: inviteForm.role,
        ...(inviteForm.roleId ? { roleId: inviteForm.roleId } : {}),
      });
      setInviteLink(res?.data?.activationPath || '');
      toast.success('Invitation created');
      setInviteForm({ name: '', email: '', role: 'SALES_TEAM', roleId: '' });
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed to invite member');
    }
  };

  const openCreateRole = () => {
    setEditingRoleId(null);
    setRoleForm({ name: '', description: '', permissions: [] });
    setRoleOpen(true);
  };

  const openEditRole = (role) => {
    setEditingRoleId(role._id);
    setRoleForm({
      name: role.name || '',
      description: role.description || '',
      permissions: [...(role.permissions || [])],
    });
    setRoleOpen(true);
  };

  const toggleMatrixPerms = (perms) => {
    if (!perms?.length) return;
    setRoleForm((prev) => {
      const set = new Set(prev.permissions);
      const allSelected = perms.every((p) => set.has(p));
      if (allSelected) perms.forEach((p) => set.delete(p));
      else perms.forEach((p) => set.add(p));
      return { ...prev, permissions: Array.from(set) };
    });
  };

  const handleSaveRole = async (e) => {
    e.preventDefault();
    if (roleForm.permissions.length === 0) {
      toast.error('Select at least one permission');
      return;
    }
    try {
      if (editingRoleId) {
        await apiClient.patch(`/roles/${editingRoleId}`, roleForm);
        toast.success('Custom role updated; active members inherit changes immediately');
      } else {
        await apiClient.post('/roles', roleForm);
        toast.success('Custom role created for this workspace');
      }
      setRoleOpen(false);
      setEditingRoleId(null);
      setRoleForm({ name: '', description: '', permissions: [] });
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed to save role');
    }
  };

  const handleDeleteRole = async () => {
    if (!deleteRoleTarget || deletingRole) return;
    setDeletingRole(true);
    try {
      await apiClient.delete(`/roles/${deleteRoleTarget._id}`);
      toast.success('Custom role deleted');
      setDeleteRoleTarget(null);
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Unable to delete role');
    } finally {
      setDeletingRole(false);
    }
  };

  const handleAssignCustomRole = async (membershipId, nextRoleId) => {
    try {
      if (!nextRoleId) {
        await apiClient.post('/roles/unassign', { membershipId });
        toast.success('Member reverted to preset role');
      } else {
        await apiClient.post(`/roles/${nextRoleId}/assign`, { membershipId });
        toast.success('Custom role assigned for this workspace');
      }
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed to update role assignment');
    }
  };

  const canManage = can(PERMISSIONS.MEMBERS_MANAGE);

  return (
    <AppShell
      title={t('team.title')}
      subtitle={t('team.subtitle')}
      actions={
        canManage && (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={openCreateRole} className="inline-flex items-center gap-1.5 rounded-lg border border-surface-border bg-white px-3 py-2 text-xs font-semibold text-[#082B4C] hover:bg-surface-canvas">
              <Plus className="h-3.5 w-3.5" /> Create Role
            </button>
            <button type="button" onClick={() => { setInviteLink(''); setInviteOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-[#08B6A5] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#078F85]">
              <MailPlus className="h-3.5 w-3.5" /> Invite Member
            </button>
          </div>
        )
      }
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-[#8CE2D6] bg-[#DDF7F2]/40 px-4 py-2.5 text-xs text-[#082B4C]">
          Workspace Policy for <strong>{activeCompany?.companyName || 'this workspace'}</strong>: Each workspace has <strong>one designated Admin</strong>. Custom roles and assignments apply strictly within this workspace.
        </div>

        <ErrorAlert message={error} onRetry={loadAll} />

        <div className="inline-flex rounded-xl border border-surface-border bg-white p-1 text-xs">
          {[
            { id: 'members', label: `Team Members (${members.length})`, icon: Users },
            { id: 'invitations', label: `Invitations (${invitations.length})`, icon: MailPlus },
            { id: 'roles', label: 'Roles & Permission Matrix', icon: Shield },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold ${
                tab === id ? 'bg-[#082B4C] text-white' : 'text-ink-secondary hover:text-[#082B4C]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        {tab === 'members' && (
          <div className="overflow-x-auto rounded-xl border border-surface-border bg-white shadow-card">
            <table className="min-w-full divide-y divide-surface-border text-left text-xs">
              <thead className="bg-[#F5F8FA] text-[#082B4C]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Member</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Custom Role Assignment</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {members.map((m) => {
                  const isWorkspaceAdmin = ADMIN_ROLE_KEYS.includes(m.role);
                  return (
                    <tr key={m._id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#082B4C]">{m.userId?.name || 'Member'}</p>
                        <p className="text-[11px] text-ink-secondary">{m.userId?.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={isWorkspaceAdmin ? 'font-bold text-[#082B4C]' : ''}>
                          {ROLE_LABELS[m.role] || m.role}
                        </span>
                        {isWorkspaceAdmin && (
                          <span className="ml-1.5 rounded bg-[#082B4C]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#082B4C]">
                            Single Admin
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {isWorkspaceAdmin ? (
                          <span className="text-[11px] text-ink-secondary">Locked (Workspace Admin)</span>
                        ) : canManage ? (
                          <select
                            aria-label={`Assign custom role to ${m.userId?.email || 'member'}`}
                            value={m.roleId?._id || m.roleId || ''}
                            onChange={(e) => handleAssignCustomRole(m._id, e.target.value)}
                            className="rounded-lg border border-surface-border bg-white px-2.5 py-1 text-[11px]"
                          >
                            <option value="">Use preset ({ROLE_LABELS[m.role] || m.role})</option>
                            {rolesData.customRoles.map((cr) => (
                              <option key={cr._id} value={cr._id}>{cr.name}</option>
                            ))}
                          </select>
                        ) : (
                          <span>{rolesData.customRoles.find((cr) => cr._id === (m.roleId?._id || m.roleId))?.name || 'Preset'}</span>
                        )}
                      </td>
                      <td className="px-4 py-3"><StatusBadge value={m.status} /></td>
                      <td className="px-4 py-3 text-ink-secondary">{formatDate(m.joinedAt || m.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'invitations' && (
          <div className="overflow-x-auto rounded-xl border border-surface-border bg-white shadow-card">
            <table className="min-w-full divide-y divide-surface-border text-left text-xs">
              <thead className="bg-[#F5F8FA] text-[#082B4C]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Expires</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {invitations.map((inv) => (
                  <tr key={inv._id}>
                    <td className="px-4 py-3 font-medium text-[#082B4C]">{inv.email}</td>
                    <td className="px-4 py-3">{inv.roleId?.name || ROLE_LABELS[inv.role] || inv.role}</td>
                    <td className="px-4 py-3"><StatusBadge value={inv.status} /></td>
                    <td className="px-4 py-3 text-ink-secondary">{formatDate(inv.expiresAt)}</td>
                    <td className="px-4 py-3 text-right">
                      {canManage && inv.status === 'PENDING' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await apiClient.delete(`/invitations/${inv._id}`);
                            toast.success('Invitation revoked');
                            loadAll();
                          }}
                          className="inline-flex items-center gap-1 rounded border border-rose-200 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3 w-3" /> Revoke
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {invitations.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-ink-secondary">No invitations sent yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'roles' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {[...rolesData.defaultRoles, ...rolesData.customRoles].map((r) => (
                <div key={r._id || r.key} className="flex flex-col justify-between rounded-xl border border-surface-border bg-white p-4 text-xs shadow-card">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-[#082B4C]">{r.name}</p>
                      <span className="rounded-full bg-[#DDF7F2] px-2 py-0.5 text-[10px] font-semibold text-[#078F85]">
                        {r.isSystemDefault ? 'Default' : 'Custom'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-ink-secondary">{r.description}</p>
                    <p className="mt-2 font-medium text-[#082B4C]">{r.memberCount || 0} member(s) · {(r.permissions || []).length} permissions</p>
                  </div>
                  {canManage && !r.isSystemDefault && (
                    <div className="mt-3 flex gap-2 border-t border-surface-border pt-2.5">
                      <button
                        type="button"
                        onClick={() => openEditRole(r)}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-surface-border px-2.5 py-1.5 text-[11px] font-semibold text-[#082B4C] hover:bg-surface-canvas"
                      >
                        <Pencil className="h-3 w-3" /> Edit Permissions
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteRoleTarget(r)}
                        disabled={(r.memberCount || 0) > 0}
                        title={(r.memberCount || 0) > 0 ? 'Unassign members before deleting this role' : 'Delete custom role'}
                        className="inline-flex items-center justify-center gap-1 rounded border border-rose-200 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Invite Member Modal (non-Admin workspace roles only) */}
      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite Team Member">
        {inviteLink ? (
          <div className="space-y-3 text-xs">
            <p className="font-semibold text-emerald-700">Invitation created successfully.</p>
            <code className="block break-all rounded-lg bg-[#F8FAFC] p-2.5 text-[11px] text-[#078F85]">{inviteLink}</code>
            <button type="button" onClick={() => setInviteOpen(false)} className="rounded-lg bg-[#082B4C] px-4 py-2 font-semibold text-white">Done</button>
          </div>
        ) : (
          <form onSubmit={handleInvite} className="space-y-3 text-xs">
            <p className="text-[11px] text-ink-secondary">
              Each workspace has only one Admin. Invite team members with operational or custom roles scoped strictly to this workspace.
            </p>
            <input placeholder="Member Name" value={inviteForm.name} onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })} className="w-full rounded-lg border border-surface-border px-3 py-2" />
            <input required type="email" placeholder="Work Email" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} className="w-full rounded-lg border border-surface-border px-3 py-2" />
            <select value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })} className="w-full rounded-lg border border-surface-border px-3 py-2">
              {ASSIGNABLE_TEAM_ROLES.map((r) => (
                <option key={r} value={r}>{ROLE_LABELS[r] || r}</option>
              ))}
            </select>
            {rolesData.customRoles.length > 0 && (
              <select value={inviteForm.roleId} onChange={(e) => setInviteForm({ ...inviteForm, roleId: e.target.value })} className="w-full rounded-lg border border-surface-border px-3 py-2">
                <option value="">Use default role preset</option>
                {rolesData.customRoles.map((cr) => (
                  <option key={cr._id} value={cr._id}>Custom: {cr.name}</option>
                ))}
              </select>
            )}
            <button type="submit" className="w-full rounded-lg bg-[#08B6A5] py-2 font-semibold text-white">Send Invitation</button>
          </form>
        )}
      </Modal>

      {/* Create / Edit Custom Role Permission Matrix Modal */}
      <Modal
        open={roleOpen}
        onClose={() => { setRoleOpen(false); setEditingRoleId(null); }}
        title={editingRoleId ? 'Edit Custom Role & Permissions' : 'Create Custom Role & Permission Matrix'}
        size="lg"
      >
        <form onSubmit={handleSaveRole} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input required placeholder="Role Name (e.g. Export Coordinator)" value={roleForm.name} onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })} className="rounded-lg border border-surface-border px-3 py-2" />
            <input placeholder="Description" value={roleForm.description} onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })} className="rounded-lg border border-surface-border px-3 py-2" />
          </div>
          <div className="max-h-72 overflow-auto rounded-lg border border-surface-border">
            <table className="min-w-full divide-y divide-surface-border text-left text-[11px]">
              <thead className="sticky top-0 bg-[#F5F8FA] text-[#082B4C]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Module</th>
                  {['view', 'create', 'edit', 'delete', 'approve'].map((col) => (
                    <th key={col} className="px-2 py-2 text-center font-semibold capitalize">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {matrix.map((row) => (
                  <tr key={row.module}>
                    <td className="px-3 py-2 font-semibold text-[#082B4C]">{row.module}</td>
                    {['view', 'create', 'edit', 'delete', 'approve'].map((col) => {
                      const perms = row[col] || [];
                      if (!perms.length) return <td key={col} className="px-2 py-2 text-center text-slate-300">—</td>;
                      const checked = perms.every((p) => roleForm.permissions.includes(p));
                      return (
                        <td key={col} className="px-2 py-2 text-center">
                          <input type="checkbox" checked={checked} onChange={() => toggleMatrixPerms(perms)} aria-label={`${row.module} ${col}`} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-ink-secondary">Scoped strictly to this workspace. Platform Super Admin permissions are blocked.</span>
            <button type="submit" className="rounded-lg bg-[#08B6A5] px-4 py-2 font-semibold text-white">
              {editingRoleId ? 'Save Changes' : 'Save Custom Role'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteRoleTarget)}
        onClose={() => setDeleteRoleTarget(null)}
        onConfirm={handleDeleteRole}
        loading={deletingRole}
        title={`Delete custom role "${deleteRoleTarget?.name || ''}"?`}
        message="This permanently removes the custom role from your workspace."
        confirmLabel="Delete Role"
      />
    </AppShell>
  );
}
