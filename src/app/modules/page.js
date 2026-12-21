import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PublicSiteShell } from '@/components/marketing/PublicSiteShell';
import { HoverCard, StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { PUBLIC_MODULES } from '@/lib/marketingData';

export const metadata = {
  title: 'Platform Modules — ExportMate AI',
  description: 'Explore all 10 interconnected ExportMate AI modules from Buyers & Suppliers to Shipment Tracking and Export Intelligence.',
};

export default function ModulesOverviewPage() {
  return (
    <PublicSiteShell>
      <section className="bg-white border-b border-surface-border px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#078F85]">Modular Architecture</p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#082B4C] sm:text-4xl">Explore Every ExportMate Module</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-ink-secondary">
            Each module enforces backend RBAC permissions and strict tenant isolation while sharing clean data across your export lifecycle.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <StaggerGrid inView className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PUBLIC_MODULES.map((m) => (
            <StaggerItem key={m.slug}>
              <HoverCard className="h-full">
                <Link
                  href={`/modules/${m.slug}`}
                  className="group block h-full rounded-2xl border border-surface-border bg-white p-6 shadow-card transition-all hover:border-[#08B6A5] hover:shadow-elevated"
                >
                  <h2 className="text-base font-bold text-[#082B4C] group-hover:text-[#078F85]">{m.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{m.shortDesc}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#078F85]">
                    Learn more <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </HoverCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>
    </PublicSiteShell>
  );
}
