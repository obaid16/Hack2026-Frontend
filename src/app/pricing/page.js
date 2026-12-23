import Link from 'next/link';
import { Check } from 'lucide-react';
import { PublicSiteShell } from '@/components/marketing/PublicSiteShell';
import { CountryCurrencyPreview } from '@/components/marketing/CountryCurrencyPreview';
import { HoverCard, StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { PRICING_PLANS } from '@/lib/marketingData';

export const metadata = {
  title: 'Pricing — ExportMate AI',
  description: 'Illustrative ExportMate AI plan structures for exporters, growing trade teams, and enterprise multi-company operations.',
};

export default function PricingPage() {
  return (
    <PublicSiteShell>
      <section className="border-b border-surface-border bg-white px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#078F85]">Plans &amp; Packaging</p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#082B4C] sm:text-4xl">Flexible Plans for Trade Teams</h1>
          <p className="mx-auto mt-3 max-w-2xl text-xs text-ink-secondary">
            Commercial pricing is finalized per deployment. The tiers below are illustrative capability packages — online billing is not enabled on this deployment.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-6 pt-10 sm:px-6 lg:px-8">
        <CountryCurrencyPreview />
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-6 sm:px-6 lg:px-8">
        <StaggerGrid inView className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PRICING_PLANS.map((plan) => (
            <StaggerItem key={plan.name}>
              <HoverCard className="h-full" lift={5}>
                <div className={`flex h-full flex-col rounded-2xl border bg-white p-6 shadow-card transition-shadow hover:shadow-elevated ${plan.highlight ? 'border-[#08B6A5] ring-2 ring-[#08B6A5]/20' : 'border-surface-border hover:border-[#08B6A5]/60'}`}>
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#082B4C]">{plan.name}</h2>
                    <span className="rounded-full bg-[#DDF7F2] px-2 py-0.5 text-[10px] font-bold text-[#078F85]">{plan.badge}</span>
                  </div>
                  <p className="mt-3 text-xl font-extrabold text-[#082B4C]">{plan.priceLabel}</p>
                  <p className="mt-2 text-xs text-ink-secondary">{plan.desc}</p>
                  <ul className="mt-5 flex-1 space-y-2 text-xs text-ink-primary">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#08B6A5]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href="/contact" className={`mt-6 rounded-lg py-2.5 text-center text-xs font-semibold transition-all active:scale-[0.98] ${plan.highlight ? 'bg-[#08B6A5] text-white hover:bg-[#078F85] hover:shadow-md' : 'border border-surface-border text-[#082B4C] hover:bg-surface-canvas'}`}>
                    Contact Sales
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
