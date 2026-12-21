'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  Copy,
  FileDown,
  FileSpreadsheet,
  FileUp,
  History,
  Loader2,
  MessageSquarePlus,
  Minus,
  Paperclip,
  RefreshCw,
  RotateCcw,
  Send,
  Square,
  X,
} from 'lucide-react';
import { AiResponseRenderer } from '@/components/ai/AiResponseRenderer';
import { CsvDatasetModal } from '@/components/ai/CsvDatasetModal';
import { ExportAiLogo } from '@/components/ai/ExportAiLogo';
import { PERMISSIONS } from '@/constants/permissions';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useToast } from '@/context/ToastContext';
import { apiClient } from '@/lib/apiClient';
import { downloadAssistantPdf } from '@/lib/exportAiPdf';
import { formatDate } from '@/lib/format';

const STARTER_PROMPTS = [
  'I want to import LED lights from China to India.',
  'Explain the difference between FOB and CIF.',
  'Which shipments are delayed or pending?',
  'Analyze my uploaded CSV data.',
];

async function uploadDocumentToVault(file) {
  const mimeType = file.type || (file.name.toLowerCase().endsWith('.csv') ? 'text/csv' : 'application/pdf');
  const intentRes = await apiClient.post('/documents/upload-intent', {
    originalFileName: file.name,
    mimeType,
    fileSizeBytes: file.size,
    category: 'OTHER',
    documentTitle: file.name,
  });
  const docId = intentRes?.data?.document?._id;
  if (!docId) throw new Error('Unable to create document upload intent');

  const formData = new FormData();
  formData.append('file', file);
  await apiClient.put(`/documents/${docId}/upload-content`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return { _id: docId, name: file.name, kind: 'DOCUMENT' };
}

export function FloatingExportAi() {
  const prefersReduced = useReducedMotion();
  const toast = useToast();
  const { language } = useLanguage();
  const { authenticated, activeCompanyId, activeCompany, can } = useAuth();
  const [pdfIdx, setPdfIdx] = useState(null);

  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [statusLabel, setStatusLabel] = useState('');
  const [error, setError] = useState('');
  const [lastFailedPrompt, setLastFailedPrompt] = useState('');
  const [copiedIdx, setCopiedIdx] = useState(null);

  const [csvDatasets, setCsvDatasets] = useState([]);
  const [attachedCsv, setAttachedCsv] = useState(null);
  const [attachedDoc, setAttachedDoc] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [previewDataset, setPreviewDataset] = useState(null);

  const csvInputRef = useRef(null);
  const docInputRef = useRef(null);
  const textareaRef = useRef(null);
  const scrollRef = useRef(null);
  const abortRef = useRef(null);

  const allowed = authenticated && activeCompanyId && can(PERMISSIONS.INTELLIGENCE_ASSISTANT_USE);

  const scrollToBottom = useCallback(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending, open, scrollToBottom]);

  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = `${Math.min(120, Math.max(40, textareaRef.current.scrollHeight))}px`;
  }, [input]);

  const loadConversations = useCallback(async () => {
    if (!allowed) return;
    try {
      const [convRes, csvRes] = await Promise.allSettled([
        apiClient.get('/intelligence/assistant/conversations', { params: { limit: 15 } }),
        apiClient.get('/intelligence/csv-datasets'),
      ]);
      if (convRes.status === 'fulfilled') {
        setConversations(convRes.value?.data?.conversations || convRes.value?.data?.items || []);
      }
      if (csvRes.status === 'fulfilled') {
        setCsvDatasets(csvRes.value?.data?.datasets || []);
      }
    } catch {
      // silent background load
    }
  }, [allowed]);

  useEffect(() => {
    if (open && allowed) {
      loadConversations();
    }
  }, [open, allowed, loadConversations]);

  useEffect(() => {
    if (!open) return undefined;
    const onEsc = (e) => {
      if (e.key === 'Escape' && !previewDataset) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, previewDataset]);

  const lastAssistantIndex = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i]?.role === 'assistant') return i;
    }
    return -1;
  }, [messages]);

  if (!allowed) return null;

  const handleNewChat = () => {
    abortRef.current?.abort?.();
    setSending(false);
    setActiveConversationId(null);
    setMessages([]);
    setError('');
    setLastFailedPrompt('');
    setHistoryOpen(false);
    setAttachedCsv(null);
    setAttachedDoc(null);
  };

  const handleOpenConversation = async (convId) => {
    try {
      const res = await apiClient.get(`/intelligence/assistant/conversations/${convId}`);
      const conv = res?.data?.conversation;
      if (!conv) return;
      setActiveConversationId(conv._id);
      setMessages(conv.messages || []);
      setHistoryOpen(false);
      setError('');
      const activeDsId = conv.conversationMemory?.activeDatasetIds?.[0];
      if (activeDsId) {
        const match = csvDatasets.find((d) => d._id === activeDsId);
        if (match) setAttachedCsv(match);
      }
    } catch (err) {
      toast.error(err.message || 'Unable to load conversation');
    }
  };

  const handleStop = () => {
    abortRef.current?.abort?.();
    setSending(false);
    setStatusLabel('');
  };

  const handleCsvUpload = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      toast.error('Please upload a .csv file');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('CSV file exceeds the 10 MB limit');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      if (activeConversationId) fd.append('conversationId', activeConversationId);
      const res = await apiClient.post('/intelligence/csv-datasets', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const ds = res?.data?.dataset;
      if (ds) {
        setCsvDatasets((prev) => [ds, ...prev]);
        setAttachedCsv(ds);
        toast.success(`CSV ready: ${ds.originalFileName} (${ds.rowCount} rows)`);
        if (ds.status === 'NEEDS_MAPPING') {
          setPreviewDataset(ds);
        }
      }
    } catch (err) {
      toast.error(err.message || 'CSV upload failed');
    } finally {
      setUploading(false);
      if (csvInputRef.current) csvInputRef.current.value = '';
    }
  };

  const handleDocUpload = async (file) => {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      toast.error('Document exceeds the 25 MB limit');
      return;
    }
    setUploading(true);
    try {
      const uploaded = await uploadDocumentToVault(file);
      setAttachedDoc(uploaded);
      toast.success(`Document uploaded: ${file.name}`);
    } catch (err) {
      toast.error(err.message || 'Document upload failed');
    } finally {
      setUploading(false);
      if (docInputRef.current) docInputRef.current.value = '';
    }
  };

  const sendMessage = async (promptOverride) => {
    const q = (promptOverride ?? input).trim();
    if (q.length < 2 || sending) return;

    setError('');
    setLastFailedPrompt('');
    setSending(true);
    setStatusLabel('Thinking...');
    if (!promptOverride) setInput('');

    const userAttachments = [
      ...(attachedCsv ? [{ kind: 'CSV', datasetId: attachedCsv._id, name: attachedCsv.originalFileName }] : []),
      ...(attachedDoc ? [{ kind: 'DOCUMENT', documentId: attachedDoc._id, name: attachedDoc.name }] : []),
    ];

    const tempAssistantId = `temp-ai-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { role: 'user', content: q, attachments: userAttachments, createdAt: new Date().toISOString() },
      { _id: tempAssistantId, role: 'assistant', content: '', provider: 'gemini', streaming: true },
    ]);

    const payload = {
      question: q,
      ...(activeConversationId ? { conversationId: activeConversationId } : {}),
      ...(attachedCsv ? { csvDatasetIds: [attachedCsv._id] } : {}),
      ...(attachedDoc ? { contextScope: { entityType: 'DOCUMENT', entityId: attachedDoc._id } } : {}),
    };

    const controller = new AbortController();
    abortRef.current = controller;
    let receivedDone = false;
    let streamedText = '';

    try {
      const resp = await fetch('/api/ai/stream', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'x-company-id': activeCompanyId,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!resp.ok || !resp.body) {
        throw new Error(`Streaming HTTP ${resp.status}`);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split('\n\n');
        buffer = blocks.pop() || '';
        for (const block of blocks) {
          let evName = 'message';
          const dataLines = [];
          for (const line of block.split('\n')) {
            if (line.startsWith('event:')) evName = line.slice(6).trim();
            else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
          }
          if (!dataLines.length) continue;
          let parsed = null;
          try {
            parsed = JSON.parse(dataLines.join('\n'));
          } catch {
            continue;
          }
          if (evName === 'meta') {
            if (parsed.conversationId) setActiveConversationId(parsed.conversationId);
            setMessages((prev) =>
              prev.map((m) =>
                m._id === tempAssistantId
                  ? {
                      ...m,
                      charts: parsed.charts || [],
                      attachments: parsed.attachments || [],
                      verifiedFacts: parsed.verifiedFacts || [],
                      officialSources: parsed.officialSources || [],
                      missingDataWarnings: parsed.missingDataWarnings || [],
                      structuredBreakdown: {
                        verifiedFacts: parsed.verifiedFacts || [],
                        officialSources: parsed.officialSources || [],
                        missingOrUnavailable: parsed.missingDataWarnings || [],
                        recommendedActions: parsed.recommendedActions || [],
                      },
                    }
                  : m
              )
            );
          } else if (evName === 'status' && parsed?.message) {
            setStatusLabel(parsed.message);
          } else if (evName === 'delta' && parsed?.text) {
            streamedText += parsed.text;
            setStatusLabel('');
            setMessages((prev) =>
              prev.map((m) => (m._id === tempAssistantId ? { ...m, content: streamedText } : m))
            );
          } else if (evName === 'done') {
            receivedDone = true;
            if (parsed.conversationId) setActiveConversationId(parsed.conversationId);
            setMessages((prev) =>
              prev.map((m) =>
                m._id === tempAssistantId
                  ? { ...parsed, _id: tempAssistantId, content: parsed.answer || streamedText, streaming: false }
                  : m
              )
            );
          }
        }
      }

      if (!receivedDone && streamedText) {
        setMessages((prev) =>
          prev.map((m) => (m._id === tempAssistantId ? { ...m, streaming: false } : m))
        );
      }
      loadConversations();
    } catch (err) {
      if (controller.signal.aborted) {
        setMessages((prev) =>
          prev
            .map((m) => (m._id === tempAssistantId ? { ...m, streaming: false } : m))
            .filter((m) => !(m._id === tempAssistantId && !m.content))
        );
        return;
      }
      // Graceful non-streaming fallback
      try {
        const res = await apiClient.post('/intelligence/assistant/query', payload);
        const data = res?.data;
        if (data?.conversationId) setActiveConversationId(data.conversationId);
        setMessages((prev) =>
          prev.map((m) =>
            m._id === tempAssistantId
              ? { ...data, _id: tempAssistantId, content: data.answer || '', streaming: false }
              : m
          )
        );
        loadConversations();
      } catch (fallbackErr) {
        const msg = fallbackErr.message || 'Unable to reach ExportAI';
        setError(msg);
        setLastFailedPrompt(q);
        setMessages((prev) => prev.filter((m) => m._id !== tempAssistantId));
      }
    } finally {
      setSending(false);
      setStatusLabel('');
      abortRef.current = null;
    }
  };

  const handleRegenerate = async () => {
    if (!activeConversationId || sending) return;
    setSending(true);
    setError('');
    try {
      const res = await apiClient.post(`/intelligence/assistant/conversations/${activeConversationId}/regenerate`, {});
      const data = res?.data;
      if (data) {
        setMessages((prev) => {
          const next = [...prev];
          const lastIdx = next.map((m) => m.role).lastIndexOf('assistant');
          const updated = { ...data, content: data.answer || '' };
          if (lastIdx >= 0) next[lastIdx] = updated;
          else next.push(updated);
          return next;
        });
      }
    } catch (err) {
      setError(err.message || 'Unable to regenerate response');
    } finally {
      setSending(false);
    }
  };

  const handleCopy = async (text, idx) => {
    try {
      if (navigator?.clipboard?.writeText) await navigator.clipboard.writeText(String(text || ''));
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx((c) => (c === idx ? null : c)), 1800);
    } catch {
      toast.error('Copy unavailable');
    }
  };

  const handleDownloadPdf = async (text, idx) => {
    if (pdfIdx !== null) return;
    setPdfIdx(idx);
    try {
      await downloadAssistantPdf({
        title: `ExportAI Report - ${activeCompany?.companyName || 'ExportMate'}`,
        content: text,
        language,
        companyId: activeCompanyId,
      });
      toast.success('PDF downloaded');
    } catch (err) {
      toast.error(err.message || 'Unable to generate PDF');
    } finally {
      setPdfIdx(null);
    }
  };

  return (
    <>
      <AnimatePresence>
        {open && !minimized && (
          <motion.section
            role="dialog"
            aria-label="ExportAI Chat Assistant"
            initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white shadow-2xl sm:inset-auto sm:bottom-20 sm:right-5 sm:h-[640px] sm:max-h-[calc(100vh-6.5rem)] sm:w-[420px] sm:rounded-2xl sm:border sm:border-surface-border"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-surface-border bg-white px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <ExportAiLogo size="md" showOnline />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold leading-tight text-[#082B4C]">ExportAI</p>
                  <p className="truncate text-[11px] text-ink-secondary">Your AI Trade Assistant</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Conversation history"
                  aria-label="Toggle conversation history"
                  onClick={() => setHistoryOpen((v) => !v)}
                  className={`rounded-lg p-1.5 text-ink-secondary hover:bg-surface-canvas hover:text-[#082B4C] ${historyOpen ? 'bg-[#DDF7F2] text-[#078F85]' : ''}`}
                >
                  <History className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="New conversation"
                  aria-label="New conversation"
                  onClick={handleNewChat}
                  className="rounded-lg p-1.5 text-ink-secondary hover:bg-surface-canvas hover:text-[#082B4C]"
                >
                  <MessageSquarePlus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Minimize"
                  aria-label="Minimize ExportAI"
                  onClick={() => setMinimized(true)}
                  className="hidden rounded-lg p-1.5 text-ink-secondary hover:bg-surface-canvas hover:text-[#082B4C] sm:inline-flex"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Close"
                  aria-label="Close ExportAI"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1.5 text-ink-secondary hover:bg-surface-canvas hover:text-[#082B4C]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* History Drawer */}
            {historyOpen ? (
              <div className="flex-1 space-y-2 overflow-y-auto bg-[#F8FAFC] p-3">
                <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
                  Recent Conversations
                </p>
                {conversations.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-surface-border bg-white p-4 text-center text-xs text-ink-secondary">
                    No previous chats yet.
                  </p>
                ) : (
                  conversations.map((conv) => (
                    <button
                      key={conv._id}
                      type="button"
                      onClick={() => handleOpenConversation(conv._id)}
                      className={`w-full rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
                        activeConversationId === conv._id
                          ? 'border-[#08B6A5] bg-[#DDF7F2]/40 text-[#082B4C]'
                          : 'border-surface-border bg-white text-ink-primary hover:border-[#08B6A5]/60'
                      }`}
                    >
                      <p className="truncate font-semibold">{conv.title || 'ExportAI Chat'}</p>
                      <p className="mt-0.5 text-[10px] text-ink-secondary">
                        {formatDate(conv.lastMessageAt || conv.createdAt, true)}
                      </p>
                    </button>
                  ))
                )}
              </div>
            ) : (
              /* Messages Thread */
              <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-[#F9FBFC] px-3.5 py-4">
                {messages.length === 0 ? (
                  <div className="flex h-full flex-col justify-center space-y-4 py-4">
                    <div className="space-y-1.5 text-center">
                      <ExportAiLogo size="lg" className="mx-auto" />
                      <h2 className="text-sm font-bold text-[#082B4C]">Hi, I&apos;m ExportAI</h2>
                      <p className="mx-auto max-w-[280px] text-xs leading-relaxed text-ink-secondary">
                        Ask anything about imports, exports, customs, HS codes, or upload a CSV to analyze your trade data.
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      {STARTER_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => sendMessage(prompt)}
                          className="w-full rounded-xl border border-surface-border bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#082B4C] transition-colors hover:border-[#08B6A5] hover:bg-[#DDF7F2]/25"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((msg, idx) => {
                    const isUser = msg.role === 'user';
                    const isLatestAssistant = !isUser && idx === lastAssistantIndex;
                    const followUps = msg.suggestedQuestions || [];

                    if (isUser) {
                      return (
                        <div key={msg._id || idx} className="flex justify-end">
                          <div className="max-w-[84%] space-y-1.5 rounded-2xl rounded-br-sm bg-[#082B4C] px-3.5 py-2.5 text-xs leading-relaxed text-white shadow-sm">
                            {msg.attachments?.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {msg.attachments.map((att, ai) => (
                                  <span
                                    key={ai}
                                    className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-medium"
                                  >
                                    <Paperclip className="h-2.5 w-2.5" />
                                    {att.name}
                                  </span>
                                ))}
                              </div>
                            )}
                            <p className="whitespace-pre-wrap">{msg.content}</p>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div key={msg._id || idx} className="flex items-start gap-2">
                        <ExportAiLogo size="sm" className="mt-0.5" />
                        <div className="min-w-0 flex-1 space-y-2 rounded-2xl rounded-tl-sm border border-surface-border bg-white px-3.5 py-3 shadow-sm">
                          {msg.streaming && !msg.content ? (
                            <div className="flex items-center gap-2 text-xs text-ink-secondary">
                              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#08B6A5]" />
                              <span>{statusLabel || 'Thinking...'}</span>
                            </div>
                          ) : (
                            <AiResponseRenderer
                              response={msg}
                              title="ExportAI"
                              compact
                              showHeader={false}
                            >
                              {!msg.streaming && (
                                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px]">
                                  <button
                                    type="button"
                                    aria-label="Copy response"
                                    onClick={() => handleCopy(msg.content, idx)}
                                    className="inline-flex items-center gap-1 rounded-md border border-surface-border px-2 py-0.5 text-ink-secondary hover:border-[#08B6A5] hover:text-[#082B4C]"
                                  >
                                    {copiedIdx === idx ? <Check className="h-3 w-3 text-[#078F85]" /> : <Copy className="h-3 w-3" />}
                                    {copiedIdx === idx ? 'Copied' : 'Copy'}
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="Download PDF"
                                    disabled={pdfIdx === idx}
                                    onClick={() => handleDownloadPdf(msg.content, idx)}
                                    className="inline-flex items-center gap-1 rounded-md border border-surface-border px-2 py-0.5 text-ink-secondary hover:border-[#08B6A5] hover:text-[#082B4C] disabled:opacity-50"
                                  >
                                    {pdfIdx === idx ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileDown className="h-3 w-3" />}
                                    {pdfIdx === idx ? 'Generating...' : 'Download PDF'}
                                  </button>
                                  {isLatestAssistant && activeConversationId && (
                                    <button
                                      type="button"
                                      aria-label="Regenerate response"
                                      disabled={sending}
                                      onClick={handleRegenerate}
                                      className="inline-flex items-center gap-1 rounded-md border border-surface-border px-2 py-0.5 text-ink-secondary hover:border-[#08B6A5] hover:text-[#082B4C] disabled:opacity-50"
                                    >
                                      <RotateCcw className="h-3 w-3" />
                                      Regenerate
                                    </button>
                                  )}
                                  {msg.model && (
                                    <span className="ml-auto text-[10px] text-ink-secondary/80">{msg.model}</span>
                                  )}
                                </div>
                              )}
                              {isLatestAssistant && !msg.streaming && followUps.length > 0 && (
                                <div className="flex flex-wrap gap-1 pt-1.5">
                                  {followUps.slice(0, 3).map((fq) => (
                                    <button
                                      key={fq}
                                      type="button"
                                      disabled={sending}
                                      onClick={() => sendMessage(fq)}
                                      className="rounded-full border border-[#08B6A5]/40 bg-[#DDF7F2]/30 px-2.5 py-1 text-[10px] font-medium text-[#078F85] hover:bg-[#DDF7F2]"
                                    >
                                      {fq}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </AiResponseRenderer>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}

                {error && (
                  <div role="alert" className="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                    <span>{error}</span>
                    {lastFailedPrompt && (
                      <button
                        type="button"
                        onClick={() => sendMessage(lastFailedPrompt)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-rose-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-rose-700"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Retry
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Attachment Preview Bar */}
            {(attachedCsv || attachedDoc) && !historyOpen && (
              <div className="flex flex-wrap items-center gap-1.5 border-t border-surface-border bg-[#F8FAFC] px-3 py-2">
                {attachedCsv && (
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#08B6A5]/40 bg-[#DDF7F2]/50 px-2.5 py-1 text-[11px] font-medium text-[#082B4C]">
                    <FileSpreadsheet className="h-3 w-3 text-[#078F85]" />
                    <button type="button" onClick={() => setPreviewDataset(attachedCsv)} className="max-w-[160px] truncate hover:underline">
                      {attachedCsv.originalFileName} ({attachedCsv.rowCount})
                    </button>
                    <button type="button" aria-label="Detach CSV" onClick={() => setAttachedCsv(null)} className="text-ink-secondary hover:text-rose-600">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
                {attachedDoc && (
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-white px-2.5 py-1 text-[11px] font-medium text-[#082B4C]">
                    <FileUp className="h-3 w-3 text-[#082B4C]" />
                    <span className="max-w-[150px] truncate">{attachedDoc.name}</span>
                    <button type="button" aria-label="Detach document" onClick={() => setAttachedDoc(null)} className="text-ink-secondary hover:text-rose-600">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Composer */}
            {!historyOpen && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="shrink-0 border-t border-surface-border bg-white px-3 py-2.5"
              >
                <div className="flex items-end gap-1.5 rounded-2xl border border-surface-border bg-[#F8FAFC] px-2 py-1.5 focus-within:border-[#08B6A5] focus-within:bg-white">
                  <input
                    ref={csvInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    className="hidden"
                    onChange={(e) => handleCsvUpload(e.target.files?.[0])}
                  />
                  <input
                    ref={docInputRef}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx"
                    className="hidden"
                    onChange={(e) => handleDocUpload(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    title="Upload CSV dataset"
                    aria-label="Upload CSV"
                    disabled={uploading || sending}
                    onClick={() => csvInputRef.current?.click()}
                    className="shrink-0 rounded-lg p-1.5 text-ink-secondary hover:bg-[#DDF7F2]/60 hover:text-[#078F85] disabled:opacity-40"
                  >
                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    title="Upload document"
                    aria-label="Upload document"
                    disabled={uploading || sending}
                    onClick={() => docInputRef.current?.click()}
                    className="shrink-0 rounded-lg p-1.5 text-ink-secondary hover:bg-surface-canvas hover:text-[#082B4C] disabled:opacity-40"
                  >
                    <Paperclip className="h-4 w-4" />
                  </button>
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    aria-label="Message ExportAI"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    placeholder="Ask ExportAI anything about your import-export business..."
                    className="max-h-[120px] min-w-0 flex-1 resize-none bg-transparent py-1.5 text-xs text-ink-primary placeholder:text-ink-secondary focus:border-transparent focus:shadow-none focus:outline-none"
                  />
                  {sending ? (
                    <button
                      type="button"
                      aria-label="Stop generation"
                      title="Stop generation"
                      onClick={handleStop}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#082B4C] text-white hover:bg-[#102B50]"
                    >
                      <Square className="h-3 w-3 fill-current" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      aria-label="Send message"
                      disabled={input.trim().length < 2 || uploading}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#08B6A5] text-white transition-colors hover:bg-[#078F85] disabled:opacity-40"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </form>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Bottom-Right Floating Launcher */}
      <motion.button
        type="button"
        aria-label={open && !minimized ? 'Minimize ExportAI' : 'Open ExportAI'}
        whileHover={prefersReduced ? undefined : { y: -2, scale: 1.02 }}
        whileTap={prefersReduced ? undefined : { scale: 0.97 }}
        onClick={() => {
          if (open && !minimized) {
            setMinimized(true);
          } else {
            setOpen(true);
            setMinimized(false);
          }
        }}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 rounded-full border border-[#082B4C]/10 bg-white py-1.5 pl-1.5 pr-4 text-sm font-bold text-[#082B4C] shadow-lg ring-1 ring-black/5 transition-shadow hover:shadow-xl"
      >
        <ExportAiLogo size="md" showOnline />
        <span>ExportAI</span>
      </motion.button>

      <CsvDatasetModal
        open={Boolean(previewDataset)}
        onClose={() => setPreviewDataset(null)}
        dataset={previewDataset}
        onUpdated={(updated) => {
          setCsvDatasets((prev) => prev.map((d) => (d._id === updated._id ? updated : d)));
          if (attachedCsv?._id === updated._id) setAttachedCsv(updated);
          setPreviewDataset(updated);
        }}
        onDeleted={(id) => {
          setCsvDatasets((prev) => prev.filter((d) => d._id !== id));
          if (attachedCsv?._id === id) setAttachedCsv(null);
        }}
      />
    </>
  );
}
