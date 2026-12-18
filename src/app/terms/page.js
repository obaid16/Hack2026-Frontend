import Link from 'next/link';
import { ArrowLeft, AlertTriangle, FileCheck2, Scale } from 'lucide-react';
import { ExportMateLogo } from '@/components/brand/ExportMateLogo';

export const metadata = {
  title: 'Terms & Conditions — ExportMate AI',
  description:
    'ExportMate AI terms and conditions covering workspace responsibilities, advisory AI limitations, draft export documents, and authorized human review.',
};

const SECTIONS = [
  { id: 'overview', title: '1. Platform Scope & Draft Disclaimer' },
  { id: 'workspace-accounts', title: '2. Accounts, Company Workspaces & RBAC' },
  { id: 'draft-documents', title: '3. Generated Export Documents & Certificate of Origin Drafts' },
  { id: 'ai-limitations', title: '4. AI Advisory Outputs & Human Verification' },
  { id: 'acceptable-use', title: '5. Acceptable Use & Security Boundaries' },
  { id: 'legal-notice', title: '6. Jurisdiction & Legal Review Notice' },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F5F8FA] text-[#172B43]">
      <header className="border-b border-[#E5EDF2] bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="shrink-0" aria-label="ExportMate AI home">
            <ExportMateLogo variant="light" />
          </Link>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link href="/privacy" className="text-[#718096] hover:text-[#082B4C]">
              Privacy Policy
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EDF2] bg-white px-3 py-1.5 text-[#082B4C] hover:border-[#08B6A5] hover:text-[#078F85]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-[#E5EDF2] bg-white p-6 shadow-sm sm:p-10">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#078F85]">
            <Scale className="h-4 w-4" aria-hidden="true" />
            <span>Operational Terms of Service</span>
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#082B4C]">
            Terms &amp; Conditions
          </h1>
          <p className="mt-2 text-sm text-[#718096]">
            Effective Reference Version · ExportMate AI Export Operations Platform
          </p>

          <div
            role="note"
            aria-label="Legal review notice"
            className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
            <div>
              <p className="font-semibold">Requires Formal Legal Review Prior to Commercial Launch</p>
              <p className="mt-1">
                These operational terms reflect how ExportMate AI works technically and identify human-review safeguards. Commercial liability limits, governing law, SLA terms, and subscription clauses are placeholders requiring review by qualified legal counsel before executing customer contracts.
              </p>
            </div>
          </div>

          <nav aria-label="Terms sections" className="mt-6 rounded-xl border border-[#E5EDF2] bg-[#F5F8FA] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#082B4C]">Contents</p>
            <ul className="mt-2 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="font-medium text-[#078F85] hover:underline">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-8 space-y-8 text-sm leading-relaxed text-[#172B43]">
            <section id="overview" aria-labelledby="overview-heading">
              <h2 id="overview-heading" className="text-lg font-bold text-[#082B4C]">
                1. Platform Scope &amp; Draft Disclaimer
              </h2>
              <p className="mt-2 text-[#475569]">
                ExportMate AI provides software workflows for export pipeline tracking, private document management, draft commercial PDF generation, cross-document discrepancy checks, and advisory AI assistance. ExportMate AI is an operational support tool and does not act as a customs broker, legal advisor, freight forwarder, or government certifying authority.
              </p>
            </section>

            <section id="workspace-accounts" aria-labelledby="workspace-accounts-heading">
              <h2 id="workspace-accounts-heading" className="text-lg font-bold text-[#082B4C]">
                2. Accounts, Company Workspaces &amp; RBAC
              </h2>
              <p className="mt-2 text-[#475569]">
                Each company workspace administrator is responsible for inviting authorized team members, assigning appropriate RBAC roles (such as Owner, Admin, Operator, Reviewer, Finance, or Viewer), and revoking access when personnel leave. Users must maintain credential confidentiality and refrain from attempting unauthorized cross-company access.
              </p>
            </section>

            <section id="draft-documents" aria-labelledby="draft-documents-heading">
              <h2 id="draft-documents-heading" className="text-lg font-bold text-[#082B4C]">
                3. Generated Export Documents &amp; Certificate of Origin Drafts
              </h2>
              <p className="mt-2 text-[#475569]">
                Export documents generated by the platform (including Proforma Invoices, Commercial Invoices, Packing Lists, and Certificate of Origin Drafts) rely on company-entered records and snapshot values at generation time. A Certificate of Origin Draft is explicitly designated as a preparation draft only and is not an official chamber-of-commerce or government-issued Certificate of Origin. Authorized staff must inspect, verify, and obtain required institutional endorsements prior to filing or dispatch.
              </p>
            </section>

            <section id="ai-limitations" aria-labelledby="ai-limitations-heading">
              <h2 id="ai-limitations-heading" className="text-lg font-bold text-[#082B4C]">
                4. AI Advisory Outputs &amp; Human Verification
              </h2>
              <p className="mt-2 text-[#475569]">
                OCR extraction results, HS code candidates, export costing assumptions, market research summaries, compliance alerts, and AI Copilot responses are advisory aids only. AI outputs never automatically alter master business records without explicit authorized human review and never constitute binding customs tariff rulings or official regulatory clearance. Users must independently verify HS classifications, duty rates, sanctions rules, and destination requirements against official customs authorities.
              </p>
            </section>

            <section id="acceptable-use" aria-labelledby="acceptable-use-heading">
              <h2 id="acceptable-use-heading" className="text-lg font-bold text-[#082B4C]">
                5. Acceptable Use &amp; Security Boundaries
              </h2>
              <p className="mt-2 text-[#475569]">
                Users may not upload malicious payloads, probe internal service tokens, circumvent tenant isolation or malware quarantine protections, or use automation/webhooks to target internal network infrastructure. Files failing integrity or security checks may be quarantined and restricted from download or processing.
              </p>
            </section>

            <section id="legal-notice" aria-labelledby="legal-notice-heading">
              <h2 id="legal-notice-heading" className="text-lg font-bold text-[#082B4C]">
                6. Jurisdiction &amp; Legal Review Notice
              </h2>
              <p className="mt-2 text-[#475569]">
                Before commercial customer agreements take effect, governing law, dispute resolution, indemnification, intellectual property ownership, and warranty disclaimers must be completed and approved by company legal counsel.
              </p>
            </section>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5EDF2] pt-6 text-xs text-[#718096]">
            <span className="inline-flex items-center gap-1.5">
              <FileCheck2 className="h-3.5 w-3.5 text-[#08B6A5]" aria-hidden="true" />
              Human-in-the-loop compliance · Advisory AI disclosures
            </span>
            <div className="flex flex-wrap gap-4 font-semibold">
              <Link href="/privacy" className="text-[#078F85] hover:underline">
                Read Privacy Policy
              </Link>
              <Link href="/login" className="text-[#082B4C] hover:underline">
                Sign In
              </Link>
              <Link href="/register" className="text-[#082B4C] hover:underline">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
