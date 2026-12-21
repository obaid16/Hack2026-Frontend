/**
 * Downloads an ExportAI assistant Markdown response as a real formatted A4 PDF
 * via the authenticated ExportMate BFF proxy -> Playwright Chromium PDF engine.
 */
export async function downloadAssistantPdf({
  title = 'ExportAI Report',
  content = '',
  language = 'en',
  companyId = null,
}) {
  if (!content || !String(content).trim()) {
    throw new Error('No content available to export as PDF');
  }

  const headers = { 'Content-Type': 'application/json' };
  if (companyId) headers['x-company-id'] = String(companyId);

  const response = await fetch('/api/proxy/intelligence/assistant/export-pdf', {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify({
      title: String(title || 'ExportAI Report').slice(0, 160),
      content: String(content),
      language: language || 'en',
      includeDisclaimer: true,
    }),
  });

  if (!response.ok) {
    let errMsg = `PDF export failed (${response.status})`;
    try {
      const json = await response.json();
      errMsg = json?.error?.message || json?.message || errMsg;
    } catch {
      // Non-JSON error response
    }
    throw new Error(errMsg);
  }

  const blob = await response.blob();
  const safeName =
    String(title || 'exportai-report')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 50) || 'exportai-report';

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeName}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}
