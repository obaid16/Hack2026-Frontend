import Link from 'next/link';
import { ArrowRight, CheckCircle2, Globe2, ShieldCheck, Target } from 'lucide-react';
import { PublicSiteShell } from '@/components/marketing/PublicSiteShell';
import { HoverCard, RevealSection, StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';

export const metadata = {
  title: 'About Us — ExportMate AI',
  description: 'Learn why ExportMate AI was built to unify international trade operations with practical, responsible AI assistance.',
};

export default function AboutPage() {
  return (
    <PublicSiteShell>
      <section className="relative overflow-hidden bg-[#082B4C] px-4 py-16 text-white sm:px-6 lg:px-8">
        <div className="animate-float-slow pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#08B6A5]/20 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-5xl space-y-4 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#5CE8D5]">About ExportMate AI</p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Built for Real-World Import &amp; Export Operations</h1>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-300">
            Global trade teams juggle buyers, suppliers, quotations, orders, invoices, packing lists, HS classifications, and compliance checks across disconnected spreadsheets and email threads. ExportMate AI brings those workflows together in one structured, tenant-isolated workspace.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <StaggerGrid inView className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            { icon: Globe2, title: 'The Challenge', body: 'Manual re-entry between enquiries, quotations, invoices, and packing lists introduces costly discrepancies and delays before shipment.' },
            { icon: Target, title: 'Our Mission', body: 'Give exporters, importers, and operations teams clear workflows, deterministic validation, and conversational Gemini-powered guidance.' },
            { icon: ShieldCheck, title: 'Our Philosophy', body: 'AI should explain, assist, and surface risks — never invent customs rulings, perform unverified math, or silently alter approved business records.' },
          ].map(({ icon: Icon, title, body }) => (
            <StaggerItem key={title}>
              <HoverCard className="h-full">
                <div className="h-full rounded-2xl border border-surface-border bg-white p-6 shadow-card transition-shadow hover:border-[#08B6A5]/60 hover:shadow-elevated">
                  <div className="mb-3 inline-flex rounded-xl bg-[#DDF7F2] p-2.5 text-[#078F85]"><Icon className="h-5 w-5" /></div>
                  <h2 className="text-base font-bold text-[#082B4C]">{title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{body}</p>
                </div>
              </HoverCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
        <RevealSection className="rounded-2xl border border-surface-border bg-white p-8 shadow-card">
          <h2 className="text-xl font-bold text-[#082B4C]">How ExportMate AI Helps Trade Teams</h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 text-sm text-ink-primary sm:grid-cols-2">
            {[
              'Tenant-isolated multi-company workspaces',
              'Role-based permissions for sales, ops, docs & reviewers',
              'Human-in-the-loop review on AI & OCR suggestions',
              'Currency-safe financial summaries & CSV analytics',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#08B6A5]" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/features" className="group inline-flex items-center gap-1.5 rounded-lg bg-[#08B6A5] px-5 py-2.5 text-xs font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#078F85] hover:shadow-md">
              Explore Features <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href="/contact" className="rounded-lg border border-surface-border px-5 py-2.5 text-xs font-semibold text-[#082B4C] transition-colors hover:border-[#08B6A5] hover:bg-surface-canvas">
              Contact Our Team
            </Link>
          </div>
        </RevealSection>
      </section>
    </PublicSiteShell>
  );
}
