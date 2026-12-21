import Link from 'next/link';
import { PublicSiteShell } from '@/components/marketing/PublicSiteShell';
import { RevealSection, StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { WORKFLOW_STEPS } from '@/lib/marketingData';

export const metadata = {
  title: 'How It Works — ExportMate AI',
  description: 'Follow the complete 10-step ExportMate AI workflow from buyer onboarding to shipment tracking and ExportAI insights.',
};

export default function HowItWorksPage() {
  return (
    <PublicSiteShell>
      <section className="border-b border-surface-border bg-white px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#078F85]">End-to-End Trade Workflow</p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#082B4C] sm:text-4xl">From First Enquiry to Delivered Consignment</h1>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <StaggerGrid inView className="space-y-4" stagger={0.05}>
          {WORKFLOW_STEPS.map((item) => (
            <StaggerItem key={item.step}>
              <div className="hover-lift flex gap-4 rounded-2xl border border-surface-border bg-white p-5 shadow-card hover:border-[#08B6A5]/60 hover:shadow-elevated">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#082B4C] text-xs font-extrabold text-[#5CE8D5]">
                  {item.step}
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#082B4C]">{item.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{item.desc}</p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
        <RevealSection className="pt-8 text-center">
          <Link href="/register" className="inline-block rounded-lg bg-[#08B6A5] px-6 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#078F85] hover:shadow-md">
            Get Started
          </Link>
        </RevealSection>
      </section>
    </PublicSiteShell>
  );
}
