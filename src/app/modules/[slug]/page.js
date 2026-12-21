import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { PublicSiteShell } from '@/components/marketing/PublicSiteShell';
import { HoverCard, RevealSection, StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { PUBLIC_MODULES } from '@/lib/marketingData';

export function generateStaticParams() {
  return PUBLIC_MODULES.map((m) => ({ slug: m.slug }));
}

export function generateMetadata({ params }) {
  const mod = PUBLIC_MODULES.find((m) => m.slug === params.slug);
  if (!mod) return { title: 'Module — ExportMate AI' };
  return {
    title: `${mod.title} — ExportMate AI`,
    description: mod.shortDesc,
  };
}

export default function ModuleDetailPage({ params }) {
  const mod = PUBLIC_MODULES.find((m) => m.slug === params.slug);
  if (!mod) notFound();

  const relatedMods = PUBLIC_MODULES.filter((m) => mod.related.includes(m.slug));

  return (
    <PublicSiteShell>
      <section className="border-b border-surface-border bg-white px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <Link href="/modules" className="inline-flex items-center gap-1 text-xs font-semibold text-[#078F85] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> All Modules
          </Link>
          <h1 className="mt-3 text-3xl font-extrabold text-[#082B4C]">{mod.title}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-secondary">{mod.overview}</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-12 sm:px-6 md:grid-cols-2 lg:px-8">
        <RevealSection className="rounded-2xl border border-surface-border bg-white p-6 shadow-card">
          <h2 className="text-sm font-bold text-[#082B4C]">Key Features</h2>
          <ul className="mt-3 space-y-2 text-xs text-ink-primary">
            {mod.features.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#08B6A5]" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </RevealSection>
        <RevealSection delay={0.08} className="space-y-4">
          <div className="rounded-2xl border border-surface-border bg-white p-6 shadow-card">
            <h2 className="text-sm font-bold text-[#082B4C]">How It Fits the Trade Workflow</h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{mod.workflowFit}</p>
          </div>
          <div className="rounded-2xl border border-surface-border bg-white p-6 shadow-card">
            <h2 className="text-sm font-bold text-[#082B4C]">Business Benefits</h2>
            <ul className="mt-2 space-y-1.5 text-xs text-ink-primary">
              {mod.benefits.map((b) => <li key={b}>• {b}</li>)}
            </ul>
          </div>
        </RevealSection>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="mb-4 text-sm font-bold text-[#082B4C]">Related Modules</h2>
        <StaggerGrid inView className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {relatedMods.map((rm) => (
            <StaggerItem key={rm.slug}>
              <HoverCard className="h-full">
                <Link href={`/modules/${rm.slug}`} className="group block h-full rounded-xl border border-surface-border bg-white p-4 text-xs shadow-card transition-all hover:border-[#08B6A5] hover:shadow-elevated">
                  <p className="font-bold text-[#082B4C]">{rm.title}</p>
                  <span className="mt-2 inline-flex items-center gap-1 font-semibold text-[#078F85]">Open <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" /></span>
                </Link>
              </HoverCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>
    </PublicSiteShell>
  );
}
