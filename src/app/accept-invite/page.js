'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, ShieldAlert } from 'lucide-react';
import { ExportMateLogo } from '@/components/brand/ExportMateLogo';
import { apiClient } from '@/lib/apiClient';

function AcceptInviteContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [verifying, setVerifying] = useState(true);
  const [invite, setInvite] = useState(null);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Missing invitation token.');
      setVerifying(false);
      return;
    }
    apiClient
      .get('/invitations/verify', { params: { token } })
      .then((res) => {
        setInvite(res?.data || null);
        setName(res?.data?.name || '');
      })
      .catch((err) => setError(err.message || 'Invalid or expired invitation'))
      .finally(() => setVerifying(false));
  }, [token]);

  const handleAccept = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await apiClient.post('/invitations/accept', { token, name, password });
      setActivated(true);
    } catch (err) {
      setError(err.message || 'Unable to activate account');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F8FA] p-6">
      <div className="w-full max-w-md rounded-2xl border border-surface-border bg-white p-7 shadow-card">
        <div className="mb-5 flex justify-center">
          <ExportMateLogo />
        </div>
        {verifying ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-ink-secondary">
            <Loader2 className="h-5 w-5 animate-spin text-[#08B6A5]" /> Verifying invitation...
          </div>
        ) : activated ? (
          <div className="space-y-3 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
            <h1 className="text-lg font-bold text-[#082B4C]">Account Activated</h1>
            <p className="text-xs text-ink-secondary">Your password has been saved securely. Sign in to access your company workspace.</p>
            <Link href="/login" className="inline-block rounded-lg bg-[#08B6A5] px-5 py-2.5 text-xs font-semibold text-white">
              Go to Sign In
            </Link>
          </div>
        ) : error && !invite ? (
          <div className="space-y-3 text-center">
            <ShieldAlert className="mx-auto h-10 w-10 text-rose-500" />
            <h1 className="text-lg font-bold text-[#082B4C]">Invitation Unavailable</h1>
            <p className="text-xs text-rose-700">{error}</p>
            <Link href="/login" className="inline-block rounded-lg border border-surface-border px-4 py-2 text-xs font-semibold text-[#082B4C]">
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleAccept} className="space-y-3.5 text-xs">
            <div className="text-center">
              <h1 className="text-lg font-bold text-[#082B4C]">Activate Your Account</h1>
              <p className="mt-1 text-ink-secondary">
                Join <strong>{invite?.companyName}</strong> ({invite?.role})
              </p>
            </div>
            {error && <p role="alert" className="rounded-lg bg-rose-50 p-2.5 text-rose-700">{error}</p>}
            <input value={invite?.email || ''} disabled className="w-full rounded-lg border border-surface-border bg-surface-canvas px-3 py-2 text-ink-secondary" />
            <input required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-surface-border px-3 py-2" />
            <input required type="password" placeholder="Set Password (min 8 chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-surface-border px-3 py-2" />
            <input required type="password" placeholder="Confirm Password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="w-full rounded-lg border border-surface-border px-3 py-2" />
            <button type="submit" disabled={submitting} className="w-full rounded-lg bg-[#08B6A5] py-2.5 font-semibold text-white hover:bg-[#078F85] disabled:opacity-60">
              {submitting ? 'Activating...' : 'Set Password & Activate'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F8FA]" />}>
      <AcceptInviteContent />
    </Suspense>
  );
}
