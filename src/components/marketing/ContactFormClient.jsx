'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { apiClient } from '@/lib/apiClient';

export function ContactFormClient() {
  const [form, setForm] = useState({ name: '', email: '', company: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiClient.post('/contact', form);
      setSubmitted(true);
      setForm({ name: '', email: '', company: '', subject: '', message: '' });
    } catch (err) {
      setError(err.message || 'Unable to submit your message. Please check all fields.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h2 className="mt-3 text-lg font-bold text-[#082B4C]">Message Received</h2>
        <p className="mt-1 text-sm text-emerald-900">Thank you for contacting ExportMate AI. Our platform team can review your inquiry in the Super Admin console.</p>
        <button type="button" onClick={() => setSubmitted(false)} className="mt-4 rounded-lg bg-[#082B4C] px-4 py-2 text-xs font-semibold text-white">
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-surface-border bg-white p-6 shadow-card">
      {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-xs font-semibold text-[#082B4C]">Full Name *</label>
          <input id="contact-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-lg border border-surface-border px-3 py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-xs font-semibold text-[#082B4C]">Business Email *</label>
          <input id="contact-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full rounded-lg border border-surface-border px-3 py-2 text-sm" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-company" className="block text-xs font-semibold text-[#082B4C]">Company Name</label>
          <input id="contact-company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="mt-1 w-full rounded-lg border border-surface-border px-3 py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#082B4C]">Subject *</label>
          <input id="contact-subject" required minLength={3} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="mt-1 w-full rounded-lg border border-surface-border px-3 py-2 text-sm" />
        </div>
      </div>
      <div>
        <label htmlFor="contact-message" className="block text-xs font-semibold text-[#082B4C]">Message *</label>
        <textarea id="contact-message" required minLength={10} rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1 w-full rounded-lg border border-surface-border px-3 py-2 text-sm" />
      </div>
      <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-lg bg-[#08B6A5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#078F85] disabled:opacity-60">
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        Send Message
      </button>
    </form>
  );
}
