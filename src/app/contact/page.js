import { ContactFormClient } from '@/components/marketing/ContactFormClient';
import { PublicSiteShell } from '@/components/marketing/PublicSiteShell';
import { RevealSection } from '@/components/motion/MotionPrimitives';

export const metadata = {
  title: 'Contact Us — ExportMate AI',
  description: 'Reach out to ExportMate AI for platform onboarding, enterprise setup, or general trade automation questions.',
};

export default function ContactPage() {
  return (
    <PublicSiteShell>
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#078F85]">Contact</p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#082B4C]">Get in Touch with ExportMate AI</h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Submit your inquiry below. Messages are stored securely in the platform database for review by a Platform Super Admin.
          </p>
        </div>
        <RevealSection>
          <ContactFormClient />
        </RevealSection>
      </section>
    </PublicSiteShell>
  );
}
