import Link from 'next/link';
import { PublicSiteShell } from '@/components/marketing/PublicSiteShell';
import { StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { FAQ_ITEMS } from '@/lib/marketingData';

export const metadata = {
  title: 'FAQ — ExportMate AI',
  description: 'Frequently asked questions about ExportMate AI, ExportAI, CSV analytics, RBAC permissions, and data isolation.',
};

export default function FaqPage() {
  return (
    <PublicSiteShell>
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#078F85]">Frequently Asked Questions</p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#082B4C]">Answers About ExportMate AI</h1>
        </div>
        <StaggerGrid inView className="space-y-3" stagger={0.045}>
          {FAQ_ITEMS.map((item) => (
            <StaggerItem key={item.q}>
              <details className="group rounded-2xl border border-surface-border bg-white p-5 shadow-card transition-all hover:border-[#08B6A5]/60">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold text-[#082B4C]">
                  <span>{item.q}</span>
                  <span className="ml-3 text-[#08B6A5] transition-transform duration-200 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-xs leading-relaxed text-ink-secondary">{item.a}</p>
              </details>
            </StaggerItem>
          ))}
        </StaggerGrid>
        <div className="mt-8 text-center text-xs text-ink-secondary">
          Still have questions? <Link href="/contact" className="font-semibold text-[#078F85] hover:underline">Contact us</Link>.
        </div>
      </section>
    </PublicSiteShell>
  );
}
