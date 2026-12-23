'use client';

import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/context/ToastContext';
import { apiClient } from '@/lib/apiClient';

function parsePreviewRows(text) {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return { headers: [], rows: [], totalRows: 0 };

  const parseLine = (line) => {
    const cells = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          current += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  };

  const headers = parseLine(lines[0]);
  const dataLines = lines.slice(1);
  return {
    headers,
    rows: dataLines.slice(0, 5).map(parseLine),
    totalRows: dataLines.length,
  };
}

export function CsvImportModal({
  open,
  onClose,
  entityLabel = 'Records',
  endpoint,
  templateFilename = 'template.csv',
  requiredColumns = [],
  optionalColumns = [],
  sampleRows = [],
  onImported,
}) {
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState({ headers: [], rows: [], totalRows: 0 });
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const allColumns = useMemo(
    () => [...requiredColumns, ...optionalColumns],
    [requiredColumns, optionalColumns]
  );

  const reset = () => {
    setFile(null);
    setPreview({ headers: [], rows: [], totalRows: 0 });
    setResult(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    if (uploading) return;
    reset();
    onClose();
  };

  const handleDownloadTemplate = () => {
    const escape = (val) => {
      const s = String(val ?? '');
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [
      allColumns.map(escape).join(','),
      ...sampleRows.map((row) => row.map(escape).join(',')),
    ].join('\n');
    const blob = new Blob([`${csv}\n`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = templateFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleFilePick = async (picked) => {
    setError('');
    setResult(null);
    if (!picked) {
      setFile(null);
      setPreview({ headers: [], rows: [], totalRows: 0 });
      return;
    }
    if (!picked.name.toLowerCase().endsWith('.csv')) {
      setError('Please select a valid .csv file.');
      return;
    }
    if (picked.size > 5 * 1024 * 1024) {
      setError('CSV file must be 5 MB or smaller.');
      return;
    }
    setFile(picked);
    try {
      const text = await picked.text();
      setPreview(parsePreviewRows(text));
    } catch {
      setPreview({ headers: [], rows: [], totalRows: 0 });
    }
  };

  const handleImport = async () => {
    if (!file || uploading) return;
    setUploading(true);
    setError('');
    setResult(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiClient.post(endpoint, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const data = res?.data || {};
      setResult(data);
      if ((data.importedCount || 0) > 0) {
        toast.success(`Imported ${data.importedCount} ${entityLabel.toLowerCase()}`);
        onImported?.(data);
      } else if ((data.failedCount || 0) > 0) {
        toast.error(`No rows imported (${data.failedCount} failed). Review row errors below.`);
      }
    } catch (err) {
      setError(err.message || 'CSV import failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal open={open} onClose={handleClose} title={`Import ${entityLabel} via CSV`} size="lg">
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-surface-border bg-[#F8FAFC] p-3.5 text-xs">
          <div className="space-y-1">
            <p className="font-semibold text-[#082B4C]">Upload a CSV file instead of adding one by one</p>
            <p className="text-ink-secondary">
              Required: <span className="font-medium text-[#082B4C]">{requiredColumns.join(', ')}</span>
              {optionalColumns.length > 0 && (
                <>
                  {' '}· Optional: <span>{optionalColumns.slice(0, 6).join(', ')}{optionalColumns.length > 6 ? '...' : ''}</span>
                </>
              )}
            </p>
            <p className="text-[11px] text-ink-secondary">Max 500 rows · 5 MB · Duplicate/invalid rows are skipped safely with details.</p>
          </div>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-surface-border bg-white px-3 py-1.5 text-xs font-semibold text-[#082B4C] hover:border-[#08B6A5] hover:text-[#078F85]"
          >
            <Download className="h-3.5 w-3.5" />
            Sample CSV
          </button>
        </div>

        <label
          htmlFor={`csv-import-file-${entityLabel}`}
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-surface-border bg-white px-4 py-6 text-center transition-colors hover:border-[#08B6A5] hover:bg-[#DDF7F2]/15"
        >
          <input
            ref={fileInputRef}
            id={`csv-import-file-${entityLabel}`}
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            onChange={(e) => handleFilePick(e.target.files?.[0])}
          />
          <FileSpreadsheet className="h-8 w-8 text-[#08B6A5]" />
          <p className="mt-2 text-xs font-semibold text-[#082B4C]">
            {file ? file.name : `Choose a ${entityLabel.toLowerCase()} .csv file`}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-secondary">
            {file
              ? `${preview.totalRows} data row(s) detected · Click to replace`
              : 'Supports UTF-8 comma-separated CSV files'}
          </p>
        </label>

        {error && (
          <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
            {error}
          </div>
        )}

        {preview.headers.length > 0 && !result && (
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Preview (first {Math.min(5, preview.rows.length)} of {preview.totalRows} rows)
            </p>
            <div className="max-h-48 overflow-auto rounded-lg border border-surface-border bg-white">
              <table className="min-w-full divide-y divide-surface-border text-left text-[11px]">
                <thead className="bg-[#F5F8FA] text-[#082B4C]">
                  <tr>
                    {preview.headers.map((h, i) => (
                      <th key={i} className="whitespace-nowrap px-2.5 py-1.5 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border">
                  {preview.rows.map((r, ri) => (
                    <tr key={ri}>
                      {preview.headers.map((_, ci) => (
                        <td key={ci} className="max-w-[180px] truncate px-2.5 py-1.5 text-ink-primary">
                          {r[ci] || '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {result && (
          <div className="space-y-2 rounded-xl border border-surface-border bg-[#F8FAFC] p-3.5 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Imported: {result.importedCount ?? 0}
              </span>
              {(result.failedCount || 0) > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-800 border border-amber-200">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Skipped / Failed: {result.failedCount}
                </span>
              )}
              <span className="text-ink-secondary">Total rows: {result.totalRows ?? 0}</span>
            </div>
            {Array.isArray(result.errors) && result.errors.length > 0 && (
              <ul className="max-h-36 space-y-1 overflow-y-auto rounded-lg border border-rose-200 bg-white p-2.5 text-[11px] text-rose-800">
                {result.errors.map((err, idx) => (
                  <li key={idx}>
                    <strong>Row {err.row}:</strong> {err.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2 border-t border-surface-border pt-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={uploading}
            className="rounded-lg border border-surface-border bg-white px-4 py-2 text-xs font-semibold text-[#082B4C] hover:bg-surface-canvas disabled:opacity-50"
          >
            {result ? 'Done' : 'Cancel'}
          </button>
          {!result && (
            <button
              type="button"
              onClick={handleImport}
              disabled={!file || uploading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#08B6A5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#078F85] disabled:opacity-50"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {uploading ? 'Importing...' : `Import ${entityLabel}`}
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
