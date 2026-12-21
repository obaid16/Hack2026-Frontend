import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PublicSiteShell } from '@/components/marketing/PublicSiteShell';
import { HoverCard, StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { PUBLIC_MODULES } from '@/lib/marketingData';

export const metadata = {
  title: 'Features — ExportMate AI',
  description: 'Explore ExportMate AI trade operations, document intelligence, cross-document validation, CSV analysis, and Gemini-powered ExportAI features.',
};

export default function FeaturesPage() {
  return (
    <PublicSiteShell>
      <section className="bg-white border-b border-surface-border px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#078F85]">Platform Capabilities</p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#082B4C] sm:text-4xl">Everything You Need for Export Operations</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-ink-secondary">
            Only implemented capabilities are listed as available below — combining structured trade workflows, deterministic validation, and Google Gemini AI assistance.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <StaggerGrid inView className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PUBLIC_MODULES.map((mod) => (
            <StaggerItem key={mod.slug}>
              <HoverCard className="h-full">
                <div className="group flex h-full flex-col rounded-2xl border border-surface-border bg-white p-6 shadow-card transition-all hover:border-[#08B6A5] hover:shadow-elevated">
                  <span className="w-fit rounded-full bg-[#DDF7F2] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#078F85]">
                    Available
                  </span>
                  <h2 className="mt-3 text-base font-bold text-[#082B4C]">{mod.title}</h2>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-ink-secondary">{mod.overview}</p>
                  <ul className="mt-3 space-y-1 text-xs text-ink-primary">
                    {mod.features.slice(0, 3).map((f) => (
                      <li key={f}>• {f}</li>
                    ))}
                  </ul>
                  <Link href={`/modules/${mod.slug}`} className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#078F85] hover:underline">
                    View Module Details <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </HoverCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>
    </PublicSiteShell>
  );
}
