'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Building2, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { ErrorAlert } from '@/components/ui/States';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useToast } from '@/context/ToastContext';

function LoginForm({ demoEnabled = false }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const { t } = useLanguage();
  const { authenticated, user, login, logout, demoLogin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState('');

  const explicitNext = searchParams.get('next');

  const resolveDestination = (targetUser) => {
    const isSuper = targetUser?.platformRole === 'PLATFORM_SUPER_ADMIN';
    if (isSuper) {
      if (explicitNext && explicitNext.startsWith('/super-admin')) return explicitNext;
      return '/super-admin/dashboard';
    }
    if (explicitNext && !explicitNext.startsWith('/super-admin')) return explicitNext;
    return '/dashboard';
  };

  useEffect(() => {
    if (authenticated && explicitNext) {
      router.replace(resolveDestination(user));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated, explicitNext, router, user?.platformRole]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError(t('auth.emailPasswordRequired'));
      return;
    }

    setSubmitting(true);
    try {
      const data = await login({ email: email.trim(), password, rememberMe });
      toast.success(t('auth.signedInSuccess'));
      router.replace(resolveDestination(data?.user));
    } catch (err) {
      setError(err.message || t('common.error'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleServerDemoLogin = async () => {
    if (!demoEnabled || !demoLogin) return;
    setError('');
    setDemoLoading(true);
    try {
      const data = await demoLogin();
      toast.success('Signed into isolated demo workspace');
      router.replace(resolveDestination(data?.user));
    } catch (err) {
      setError(err.message || 'Demo access is unavailable');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <AuthShell
      title={`${t('auth.welcomeBack')} 👋`}
      subtitle={t('auth.signInSubtitle')}
      footer={
        <span>
          {t('auth.noAccount')}{' '}
          <Link href="/register" className="font-semibold text-[#08B6A5] hover:text-[#078F85]">
            {t('auth.createAccount')}
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {authenticated && (
          <div className="rounded-xl border border-[#8CE2D6] bg-[#DDF7F2]/55 p-3 text-xs text-[#082B4C]">
            <p className="font-semibold">
              {t('auth.signedInAs')} {user?.email || 'your account'}.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Link
                href={user?.platformRole === 'PLATFORM_SUPER_ADMIN' ? '/super-admin/dashboard' : '/dashboard'}
                className="rounded-lg bg-[#08B6A5] px-3 py-1.5 font-semibold text-white hover:bg-[#078F85]"
              >
                {user?.platformRole === 'PLATFORM_SUPER_ADMIN' ? t('auth.openSuperAdmin') : t('auth.continueDashboard')}
              </Link>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                }}
                className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 font-semibold text-[#082B4C] hover:bg-[#F5F8FA]"
              >
                {t('auth.switchAccount')}
              </button>
            </div>
          </div>
        )}
        <ErrorAlert message={error} />

        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold text-[#172B43]"
          >
            {t('account.email')}
          </label>
          <div className="relative mt-1.5">
            <Mail
              className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096]"
              aria-hidden="true"
            />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('auth.emailPlaceholder')}
              className="w-full rounded-lg border border-[#E5EDF2] bg-white py-2.5 ps-10 pe-3.5 text-sm text-[#172B43] placeholder:text-[#718096]/75 focus:border-[#08B6A5] focus:outline-none focus:ring-2 focus:ring-[#08B6A5]/20"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-xs font-semibold text-[#172B43]"
          >
            {t('auth.password')}
          </label>
          <div className="relative mt-1.5">
            <Lock
              className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096]"
              aria-hidden="true"
            />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('auth.passwordPlaceholder')}
              className="w-full rounded-lg border border-[#E5EDF2] bg-white py-2.5 ps-10 pe-10 text-sm text-[#172B43] placeholder:text-[#718096]/75 focus:border-[#08B6A5] focus:outline-none focus:ring-2 focus:ring-[#08B6A5]/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#718096] hover:text-[#172B43]"
              aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-0.5 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#172B43]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-[#CBD5E1] text-[#08B6A5] focus:ring-[#08B6A5]"
            />
            {t('auth.rememberMe')}
          </label>

          <Link
            href="/forgot-password"
            className="font-semibold text-[#08B6A5] hover:text-[#078F85]"
          >
            {t('auth.forgotPassword')}
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting || demoLoading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#08B6A5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#078F85] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t('auth.signingIn')}
            </>
          ) : (
            <>
              {t('action.signIn')}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </>
          )}
        </button>

        {demoEnabled && (
          <div className="pt-1">
            <button
              type="button"
              disabled={submitting || demoLoading}
              onClick={handleServerDemoLogin}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#082B4C]/15 bg-[#082B4C] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#102B50] disabled:opacity-60"
            >
              {demoLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Building2 className="h-4 w-4 text-[#08B6A5]" />
              )}
              {demoLoading ? 'Opening Sandbox Workspace...' : 'Explore Sandbox Workspace'}
            </button>
          </div>
        )}
      </form>
    </AuthShell>
  );
}

export default function LoginClient({ demoEnabled = false }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F8FA]" />}>
      <LoginForm demoEnabled={demoEnabled} />
    </Suspense>
  );
}
