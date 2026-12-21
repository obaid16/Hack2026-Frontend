'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';
import { ExportMateLogo } from '@/components/brand/ExportMateLogo';
import {
  EXPORTMATE_EASE,
  PageTransition,
  RevealSection,
  ScrollProgressBar,
} from '@/components/motion/MotionPrimitives';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useLanguage } from '@/context/LanguageContext';
import { PUBLIC_MODULES } from '@/lib/marketingData';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/features', label: 'Features' },
  { href: '/ai-capabilities', label: 'AI Capabilities' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/industries', label: 'Industries' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/contact', label: 'Contact' },
];

export function PublicHeader() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modulesOpen, setModulesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setModulesOpen(false);
  }, [pathname]);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled
          ? 'border-surface-border bg-white/95 shadow-sm backdrop-blur-md'
          : 'border-surface-border/70 bg-white/90 backdrop-blur'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0 transition-transform duration-200 hover:scale-[1.02]">
          <ExportMateLogo />
        </Link>

        <nav aria-label="Public navigation" className="hidden items-center gap-5 text-xs font-semibold text-[#172B43] lg:flex">
          <Link href="/" className="transition-colors hover:text-[#078F85]">{t('nav.home')}</Link>
          <Link href="/about" className="transition-colors hover:text-[#078F85]">{t('nav.about')}</Link>
          <Link href="/features" className="transition-colors hover:text-[#078F85]">{t('nav.features')}</Link>
          <Link href="/ai-capabilities" className="transition-colors hover:text-[#078F85]">{t('nav.aiCapabilities')}</Link>

          <div
            className="relative"
            onMouseEnter={() => setModulesOpen(true)}
            onMouseLeave={() => setModulesOpen(false)}
          >
            <Link
              href="/modules"
              className="inline-flex items-center gap-1 py-2 transition-colors hover:text-[#078F85]"
              aria-expanded={modulesOpen}
            >
              Modules{' '}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${modulesOpen ? 'rotate-180 text-[#078F85]' : ''}`}
              />
            </Link>
            <AnimatePresence>
              {modulesOpen && (
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: EXPORTMATE_EASE }}
                  className="absolute left-0 top-full w-72 rounded-xl border border-surface-border bg-white p-2 shadow-elevated"
                >
                  {PUBLIC_MODULES.map((m) => (
                    <Link
                      key={m.slug}
                      href={`/modules/${m.slug}`}
                      className="block rounded-lg px-3 py-2 text-xs transition-colors hover:bg-[#DDF7F2]/50"
                    >
                      <p className="font-bold text-[#082B4C]">{m.title}</p>
                      <p className="line-clamp-1 text-[11px] font-normal text-ink-secondary">{m.shortDesc}</p>
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link href="/how-it-works" className="transition-colors hover:text-[#078F85]">How It Works</Link>
          <Link href="/industries" className="transition-colors hover:text-[#078F85]">Industries</Link>
          <Link href="/pricing" className="transition-colors hover:text-[#078F85]">Pricing</Link>
          <Link href="/contact" className="transition-colors hover:text-[#078F85]">Contact</Link>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSwitcher />
          <Link
            href="/login"
            className="rounded-lg border border-surface-border px-3.5 py-2 text-xs font-semibold text-[#082B4C] transition-all duration-200 hover:border-[#08B6A5] hover:bg-surface-canvas active:scale-[0.98]"
          >
            {t('action.signIn')}
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-[#08B6A5] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#078F85] hover:shadow-md active:scale-[0.98]"
          >
            {t('action.getStarted')}
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg border border-surface-border p-2 text-[#082B4C] transition-colors hover:bg-surface-canvas lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            key="public-mobile-nav"
            initial={prefersReduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: EXPORTMATE_EASE }}
            className="overflow-hidden border-t border-surface-border bg-white lg:hidden"
          >
            <div className="px-4 py-4">
              <nav className="flex flex-col space-y-2 text-sm font-medium text-[#172B43]">
                {NAV_LINKS.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-2 py-1.5 transition-colors hover:bg-surface-canvas hover:text-[#078F85]"
                  >
                    {l.label}
                  </Link>
                ))}
                <Link
                  href="/modules"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-2 py-1.5 transition-colors hover:bg-surface-canvas hover:text-[#078F85]"
                >
                  Modules
                </Link>
                <Link
                  href="/faq"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-2 py-1.5 transition-colors hover:bg-surface-canvas hover:text-[#078F85]"
                >
                  FAQ
                </Link>
              </nav>
              <div className="mt-4 flex gap-2 border-t border-surface-border pt-4">
                <Link href="/login" className="flex-1 rounded-lg border border-surface-border py-2 text-center text-xs font-semibold text-[#082B4C] transition-colors hover:bg-surface-canvas">
                  Sign In
                </Link>
                <Link href="/register" className="flex-1 rounded-lg bg-[#08B6A5] py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-[#078F85]">
                  Get Started
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-surface-border bg-[#061D35] text-slate-300">
      <RevealSection className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <ExportMateLogo variant="dark" />
          <p className="text-xs leading-relaxed text-slate-400">
            AI-powered export operations platform bringing buyers, suppliers, documents, compliance checks, and Gemini-powered ExportAI into one secure multi-tenant workspace.
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">Platform</h3>
          <ul className="space-y-2 text-xs">
            <li><Link href="/features" className="transition-colors hover:text-[#5CE8D5]">Features</Link></li>
            <li><Link href="/ai-capabilities" className="transition-colors hover:text-[#5CE8D5]">AI Capabilities</Link></li>
            <li><Link href="/modules" className="transition-colors hover:text-[#5CE8D5]">Modules</Link></li>
            <li><Link href="/how-it-works" className="transition-colors hover:text-[#5CE8D5]">How It Works</Link></li>
            <li><Link href="/industries" className="transition-colors hover:text-[#5CE8D5]">Industries</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">Company</h3>
          <ul className="space-y-2 text-xs">
            <li><Link href="/about" className="transition-colors hover:text-[#5CE8D5]">About Us</Link></li>
            <li><Link href="/pricing" className="transition-colors hover:text-[#5CE8D5]">Pricing</Link></li>
            <li><Link href="/faq" className="transition-colors hover:text-[#5CE8D5]">FAQ</Link></li>
            <li><Link href="/contact" className="transition-colors hover:text-[#5CE8D5]">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">Legal & Access</h3>
          <ul className="space-y-2 text-xs">
            <li><Link href="/privacy" className="transition-colors hover:text-[#5CE8D5]">Privacy Policy</Link></li>
            <li><Link href="/terms" className="transition-colors hover:text-[#5CE8D5]">Terms & Conditions</Link></li>
            <li><Link href="/login" className="transition-colors hover:text-[#5CE8D5]">Sign In</Link></li>
            <li><Link href="/register" className="transition-colors hover:text-[#5CE8D5]">Get Started</Link></li>
          </ul>
        </div>
      </RevealSection>
      <div className="border-t border-white/10 px-4 py-4 text-center text-[11px] text-slate-400">
        © {new Date().getFullYear()} ExportMate AI. AI outputs provide trade guidance only and are not guaranteed legal or customs rulings.
      </div>
    </footer>
  );
}

export function PublicSiteShell({ children }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F8FA] text-[#172B43]">
      <ScrollProgressBar />
      <PublicHeader />
      <main className="flex-1">
        <PageTransition routeKey={pathname}>{children}</PageTransition>
      </main>
      <PublicFooter />
    </div>
  );
}
