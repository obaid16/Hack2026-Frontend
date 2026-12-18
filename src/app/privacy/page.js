import Link from 'next/link';
import { ArrowLeft, AlertTriangle, Lock, ShieldCheck } from 'lucide-react';
import { ExportMateLogo } from '@/components/brand/ExportMateLogo';

export const metadata = {
  title: 'Privacy Policy — ExportMate AI',
  description:
    'ExportMate AI privacy policy explaining workspace data isolation, HttpOnly session cookies, private document handling, and AI processing boundaries.',
};

const SECTIONS = [
  { id: 'scope', title: '1. Scope & Draft Status' },
  { id: 'data-collected', title: '2. Information Processed in the Platform' },
  { id: 'tenant-isolation', title: '3. Company Workspace & Tenant Isolation' },
  { id: 'cookies-sessions', title: '4. Cookies & Authentication Sessions' },
  { id: 'documents-ai', title: '5. Private Document Storage & AI Processing' },
  { id: 'retention-rights', title: '6. Access Controls, Audit Trails & Account Requests' },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#F5F8FA] text-[#172B43]">
      <header className="border-b border-[#E5EDF2] bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="shrink-0" aria-label="ExportMate AI home">
            <ExportMateLogo variant="light" />
          </Link>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link href="/terms" className="text-[#718096] hover:text-[#082B4C]">
              Terms &amp; Conditions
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
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Operational Privacy Policy</span>
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#082B4C]">
            Privacy Policy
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
              <p className="font-semibold">Requires Formal Legal Review Prior to Commercial Reliance</p>
              <p className="mt-1">
                This document accurately describes the technical data-handling architecture implemented in ExportMate AI. It is not tailored legal counsel and must be reviewed by qualified privacy/legal counsel for your operating jurisdiction (e.g., India DPDP Act, GDPR, UK GDPR, CCPA) before commercial deployment.
              </p>
            </div>
          </div>

          <nav aria-label="Privacy policy sections" className="mt-6 rounded-xl border border-[#E5EDF2] bg-[#F5F8FA] p-4">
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
            <section id="scope" aria-labelledby="scope-heading">
              <h2 id="scope-heading" className="text-lg font-bold text-[#082B4C]">
                1. Scope &amp; Draft Status
              </h2>
              <p className="mt-2 text-[#475569]">
                This Privacy Policy explains how ExportMate AI handles account credentials, company trade workspaces, uploaded export documents, and AI-assisted analyses when users register or operate workspaces on the platform.
              </p>
            </section>

            <section id="data-collected" aria-labelledby="data-collected-heading">
              <h2 id="data-collected-heading" className="text-lg font-bold text-[#082B4C]">
                2. Information Processed in the Platform
              </h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[#475569]">
                <li>
                  <strong>Account &amp; Profile Data:</strong> Full name, work email address, password hash (stored server-side, never returned in API responses or browser bundles), and session/IP audit metadata.
                </li>
                <li>
                  <strong>Export Operations Records:</strong> Company profiles, tax/IEC/EORI identifiers provided by company administrators, buyers, suppliers, products, enquiries, quotations, orders, shipments, milestones, and reminder workflows.
                </li>
                <li>
                  <strong>Uploaded &amp; Generated Trade Documents:</strong> Commercial files uploaded into the Document Vault and generated PDF drafts with SHA-256 verification metadata.
                </li>
                <li>
                  <strong>Operational Audit Logs:</strong> User actions, timestamps, target entity IDs, and company context recorded for compliance traceability.
                </li>
              </ul>
            </section>

            <section id="tenant-isolation" aria-labelledby="tenant-isolation-heading">
              <h2 id="tenant-isolation-heading" className="text-lg font-bold text-[#082B4C]">
                3. Company Workspace &amp; Tenant Isolation
              </h2>
              <p className="mt-2 text-[#475569]">
                Operational records in ExportMate AI are scoped to an active <code>companyId</code> and governed by role-based access control (RBAC). Users only access records belonging to companies where they hold an active membership with the required permission scope.
              </p>
            </section>

            <section id="cookies-sessions" aria-labelledby="cookies-sessions-heading">
              <h2 id="cookies-sessions-heading" className="text-lg font-bold text-[#082B4C]">
                4. Cookies &amp; Authentication Sessions
              </h2>
              <p className="mt-2 text-[#475569]">
                Authentication uses <code>HttpOnly</code> cookies (<code>em_access</code>, <code>em_refresh</code>, and workspace selection cookie) transmitted over HTTPS through a Next.js Backend-for-Frontend (BFF) proxy with <code>SameSite=Lax</code> and <code>Secure</code> attributes in production. Access and refresh tokens are never stored in browser <code>localStorage</code> or exposed to client-side JavaScript. Choosing &ldquo;Remember me&rdquo; persists session cookies for the configured refresh window; omitting it keeps cookies session-scoped.
              </p>
            </section>

            <section id="documents-ai" aria-labelledby="documents-ai-heading">
              <h2 id="documents-ai-heading" className="text-lg font-bold text-[#082B4C]">
                5. Private Document Storage &amp; AI Processing
              </h2>
              <p className="mt-2 text-[#475569]">
                Uploaded files are held privately and accessed exclusively via authenticated downloads or short-lived server-authorized URLs rather than public links. When document extraction, validation, HS code assistance, compliance checking, or AI Copilot queries are triggered, only authorized records from the active company context are transmitted over authenticated internal channels. Extracted outputs preserve evidence snippets separately from master records until explicitly reviewed and approved by an authorized user.
              </p>
            </section>

            <section id="retention-rights" aria-labelledby="retention-rights-heading">
              <h2 id="retention-rights-heading" className="text-lg font-bold text-[#082B4C]">
                6. Access Controls, Audit Trails &amp; Account Requests
              </h2>
              <p className="mt-2 text-[#475569]">
                Company owners can manage team memberships, role permissions, and active sessions (including revoking individual sessions or signing out across all devices) from the Company Governance workspace. Retention windows, sub-processor disclosures, and formal data-subject request contact points should be finalized by legal/compliance owners prior to production onboarding.
              </p>
            </section>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5EDF2] pt-6 text-xs text-[#718096]">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[#08B6A5]" aria-hidden="true" />
              Tenant-isolated architecture · HttpOnly BFF cookies
            </span>
            <div className="flex flex-wrap gap-4 font-semibold">
              <Link href="/terms" className="text-[#078F85] hover:underline">
                Read Terms &amp; Conditions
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
