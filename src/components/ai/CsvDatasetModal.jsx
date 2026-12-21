'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, Loader2, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { apiClient, downloadProxyFile } from '@/lib/apiClient';
import { useToast } from '@/context/ToastContext';

const MAPPING_OPTIONS = [
  { value: '', label: 'Unmapped' },
  { value: 'invoice_number', label: 'Invoice Number' },
  { value: 'shipment_id', label: 'Shipment ID / AWB / BL' },
  { value: 'order_number', label: 'Order / PO Number' },
  { value: 'hs_code', label: 'HS Code' },
  { value: 'buyer', label: 'Buyer / Importer' },
  { value: 'supplier', label: 'Supplier / Exporter' },
  { value: 'product', label: 'Product / Description' },
  { value: 'quantity', label: 'Quantity' },
  { value: 'unit_price', label: 'Unit Price' },
  { value: 'total_value', label: 'Total Value / Amount' },
  { value: 'profit_margin', label: 'Profit / Margin' },
  { value: 'currency', label: 'Currency' },
  { value: 'origin_country', label: 'Origin Country' },
  { value: 'destination_country', label: 'Destination Country' },
  { value: 'status', label: 'Status' },
  { value: 'date', label: 'Date' },
];

export function CsvDatasetModal({ open, onClose, dataset, onUpdated, onDeleted }) {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [loadingRows, setLoadingRows] = useState(false);
  const [mappings, setMappings] = useState([]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadRows = useCallback(async () => {
    if (!open || !dataset?._id) return;
    setLoadingRows(true);
    try {
      const res = await apiClient.get(`/intelligence/csv-datasets/${dataset._id}/rows`, {
        params: { page: 1, limit: 15 },
      });
      setRows(res?.data?.rows || []);
    } catch (err) {
      toast.error(err.message || 'Unable to load CSV preview');
    } finally {
      setLoadingRows(false);
    }
  }, [open, dataset?._id, toast]);

  useEffect(() => {
    if (dataset?.columns) {
      setMappings(dataset.columns.map((c) => ({ name: c.name, mappedField: c.mappedField || '' })));
    }
    loadRows();
  }, [dataset, loadRows]);

  if (!dataset) return null;

  const handleSaveMapping = async () => {
    setSaving(true);
    try {
      const res = await apiClient.patch(`/intelligence/csv-datasets/${dataset._id}/mapping`, {
        mappings,
      });
      toast.success('Column mapping confirmed');
      onUpdated?.(res?.data?.dataset || dataset);
    } catch (err) {
      toast.error(err.message || 'Unable to update column mapping');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiClient.delete(`/intelligence/csv-datasets/${dataset._id}`);
      toast.success('CSV dataset removed');
      onDeleted?.(dataset._id);
      onClose?.();
    } catch (err) {
      toast.error(err.message || 'Unable to delete dataset');
    } finally {
      setDeleting(false);
    }
  };

  const headers = (dataset.columns || []).map((c) => c.name);

  return (
    <Modal open={open} onClose={onClose} title={`CSV Dataset: ${dataset.datasetName || dataset.originalFileName}`} size="lg">
      <div className="space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-surface-border bg-[#F8FAFC] px-3.5 py-2.5">
          <div className="space-y-0.5">
            <p className="font-semibold text-[#082B4C]">
              {dataset.rowCount?.toLocaleString?.() || 0} rows · {headers.length} columns · Status: {dataset.status}
            </p>
            <p className="text-[11px] text-ink-secondary">
              {dataset.detectedCurrencies?.length > 0 ? `Currencies: ${dataset.detectedCurrencies.join(', ')} · ` : ''}
              {dataset.duplicateRowCount > 0 ? `${dataset.duplicateRowCount} duplicate row(s)` : 'No exact duplicate rows'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadProxyFile(`/api/proxy/intelligence/csv-datasets/${dataset._id}/export`, `exportai-${dataset.originalFileName}`)}
              className="inline-flex items-center gap-1 rounded-lg border border-surface-border bg-white px-2.5 py-1.5 font-semibold text-[#082B4C] hover:bg-surface-canvas"
            >
              <Download className="h-3.5 w-3.5" />
              Export Safe CSV
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          </div>
        </div>

        {dataset.warnings?.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/75 px-3 py-2 text-[11px] text-amber-900">
            <p className="mb-1 flex items-center gap-1 font-semibold">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              Data Quality Notes
            </p>
            <ul className="list-disc space-y-0.5 pl-4">
              {dataset.warnings.slice(0, 6).map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-bold text-[#082B4C]">Column Mapping Confirmation</h3>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveMapping}
              className="inline-flex items-center gap-1 rounded-lg bg-[#08B6A5] px-3 py-1.5 font-semibold text-white hover:bg-[#078F85] disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />}
              Confirm Mapping
            </button>
          </div>
          <div className="max-h-48 overflow-y-auto rounded-lg border border-surface-border">
            <table className="min-w-full divide-y divide-surface-border text-left text-[11px]">
              <thead className="bg-[#F5F8FA] text-[#082B4C]">
                <tr>
                  <th className="px-2.5 py-1.5 font-semibold">CSV Column</th>
                  <th className="px-2.5 py-1.5 font-semibold">Type</th>
                  <th className="px-2.5 py-1.5 font-semibold">Missing</th>
                  <th className="px-2.5 py-1.5 font-semibold">Mapped Field</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {(dataset.columns || []).map((col, idx) => (
                  <tr key={col.name}>
                    <td className="px-2.5 py-1.5 font-medium text-[#082B4C]">{col.name}</td>
                    <td className="px-2.5 py-1.5 text-ink-secondary">{col.detectedType}</td>
                    <td className="px-2.5 py-1.5 text-ink-secondary">{col.missingCount}</td>
                    <td className="px-2.5 py-1.5">
                      <select
                        aria-label={`Map column ${col.name}`}
                        value={mappings[idx]?.mappedField || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setMappings((prev) =>
                            prev.map((m, i) => (i === idx ? { ...m, mappedField: val } : m))
                          );
                        }}
                        className="rounded border border-surface-border bg-white px-2 py-1 text-[11px]"
                      >
                        {MAPPING_OPTIONS.map((opt) => (
                          <option key={opt.value || 'unmapped'} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3 className="mb-2 font-bold text-[#082B4C]">Preview (first 15 rows)</h3>
          {loadingRows ? (
            <div className="flex items-center gap-2 py-4 text-ink-secondary">
              <Loader2 className="h-4 w-4 animate-spin text-[#08B6A5]" />
              Loading rows...
            </div>
          ) : (
            <div className="max-h-56 overflow-auto rounded-lg border border-surface-border">
              <table className="min-w-full divide-y divide-surface-border text-left text-[11px]">
                <thead className="sticky top-0 bg-[#F5F8FA] text-[#082B4C]">
                  <tr>
                    {headers.slice(0, 8).map((h) => (
                      <th key={h} className="whitespace-nowrap px-2.5 py-1.5 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border">
                  {rows.map((r, rIdx) => (
                    <tr key={rIdx}>
                      {headers.slice(0, 8).map((h) => (
                        <td key={h} className="max-w-[160px] truncate px-2.5 py-1.5 text-ink-primary">
                          {String(r[h] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
