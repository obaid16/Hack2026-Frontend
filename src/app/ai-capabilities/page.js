import Link from 'next/link';
import { Bot, FileSearch, FileSpreadsheet, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react';
import { PublicSiteShell } from '@/components/marketing/PublicSiteShell';
import { HoverCard, RevealSection, StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';

export const metadata = {
  title: 'AI Capabilities — ExportMate AI',
  description: 'Discover Gemini-powered ExportAI, CSV business data analysis, AI Document Analyzer, HS Code Assistant, and Export Compliance Checker.',
};

const AI_ITEMS = [
  { icon: Bot, title: 'ExportAI Floating Assistant', body: 'Chat naturally across any module in English, Hindi, or Hinglish. ExportAI remembers trade context within a thread, streams answers, and pulls only records your role can access.' },
  { icon: FileSpreadsheet, title: 'CSV Data Intelligence', body: 'Upload import/export CSV files directly inside chat. Deterministic backend calculations compute SUM, COUNT, AVG, MIN, MAX, duplicates, anomalies, and Recharts visualizations.' },
  { icon: FileSearch, title: 'AI Document Analyzer', body: 'Extract text from digital PDFs/CSVs (or optional cloud OCR), detect missing fields, compare up to 6 documents, and review every suggested correction before saving.' },
  { icon: Sparkles, title: 'HS Code Assistant', body: 'Evaluate saved catalog SKUs or ad-hoc descriptions against WCO HS 2022 headings, compare competing candidates, and spot missing specs without inventing codes.' },
  { icon: ShieldCheck, title: 'Export Compliance Checker', body: 'Combine document checks, product classifications, and destination CountryProfile checklists with clear VERIFICATION_REQUIRED indicators.' },
  { icon: ShieldAlert, title: 'Deterministic Validation & Insights', body: 'Catch mismatches between PO, PI, Invoice, and Packing List with deterministic rules, plus currency-safe anomaly insights on actual company records.' },
];

export default function AiCapabilitiesPage() {
  return (
    <PublicSiteShell>
      <section className="relative overflow-hidden bg-[#082B4C] px-4 py-16 text-white sm:px-6 lg:px-8">
        <div className="animate-float-slow-alt pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[#08B6A5]/20 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#5CE8D5]">Powered by Google Gemini</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Responsible AI Designed for Global Trade</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300">
            ExportMate AI pairs conversational Gemini intelligence with strict backend calculations, human-in-the-loop review, and company-level data isolation.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <StaggerGrid inView className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {AI_ITEMS.map(({ icon: Icon, title, body }) => (
            <StaggerItem key={title}>
              <HoverCard className="h-full">
                <div className="h-full rounded-2xl border border-surface-border bg-white p-6 shadow-card transition-all hover:border-[#08B6A5]/60 hover:shadow-elevated">
                  <div className="mb-3 inline-flex rounded-xl bg-[#DDF7F2] p-2.5 text-[#078F85]"><Icon className="h-5 w-5" /></div>
                  <h2 className="text-base font-bold text-[#082B4C]">{title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{body}</p>
                </div>
              </HoverCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <RevealSection>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-xs leading-relaxed text-amber-900">
            <strong>Compliance Disclaimer:</strong> ExportMate AI provides trade guidance, preliminary classification hypotheses, and document comparison suggestions only. It does not provide legal guarantees, binding tariff rulings, or guaranteed customs clearance. Always confirm official duties and regulations with authorities such as DGFT, ICEGATE, CBIC, BIS, or a licensed customs broker.
          </div>
          <div className="mt-6 text-center">
            <Link href="/register" className="inline-block rounded-lg bg-[#08B6A5] px-6 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#078F85] hover:shadow-md">
              Try ExportAI in Your Workspace
            </Link>
          </div>
        </RevealSection>
      </section>
    </PublicSiteShell>
  );
}
