import { PublicSiteShell } from '@/components/marketing/PublicSiteShell';
import { HoverCard, StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { PUBLIC_INDUSTRIES } from '@/lib/marketingData';

export const metadata = {
  title: 'Industries & Use Cases — ExportMate AI',
  description: 'See how manufacturing, textiles, engineering, agriculture, electronics, chemicals, and trading firms use ExportMate AI.',
};

export default function IndustriesPage() {
  return (
    <PublicSiteShell>
      <section className="relative overflow-hidden bg-[#082B4C] px-4 py-14 text-white sm:px-6 lg:px-8">
        <div className="animate-float-slow pointer-events-none absolute -right-20 -bottom-20 h-64 w-64 rounded-full bg-[#08B6A5]/20 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#5CE8D5]">Industries</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Flexible Workflows for Diverse Exporters &amp; Importers</h1>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <StaggerGrid inView className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PUBLIC_INDUSTRIES.map((ind) => (
            <StaggerItem key={ind.name}>
              <HoverCard className="h-full">
                <div className="h-full rounded-2xl border border-surface-border bg-white p-5 shadow-card transition-all hover:border-[#08B6A5]/60 hover:shadow-elevated">
                  <h2 className="text-sm font-bold text-[#082B4C]">{ind.name}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{ind.desc}</p>
                </div>
              </HoverCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>
    </PublicSiteShell>
  );
}
