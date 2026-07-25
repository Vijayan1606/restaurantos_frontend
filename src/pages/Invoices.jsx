import { useEffect, useState } from 'react';
import api from '../api/client';

const STATUS_COLORS = {
  pending: 'bg-gray-100 text-gray-600',
  processing: 'bg-blue-100 text-blue-700',
  extracted: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
  reviewed: 'bg-purple-100 text-purple-700',
};

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  async function load() {
    const { data } = await api.get('/invoices');
    setInvoices(data);
  }

  useEffect(() => { load(); }, []);

  async function handleUpload(e) {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const form = new FormData();
    files.forEach((f) => form.append('files', f));
    try {
      await api.post('/invoices/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed');
    }
  }

  async function processInvoice(id) {
    setBusyId(id);
    setError('');
    try {
      await api.post(`/invoices/${id}/process`);
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'AI extraction failed');
    } finally {
      setBusyId(null);
    }
  }

  async function viewInvoice(id) {
    const { data } = await api.get(`/invoices/${id}`);
    setSelected(data);
  }

  async function saveReview(fields) {
    await api.patch(`/invoices/${selected.id}`, { ...fields, processing_status: 'reviewed' });
    setSelected(null);
    load();
  }

  async function exportRegister() {
    const res = await api.get('/invoices/export/expense-register', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'expense-register.xlsx';
    a.click();
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">AI Invoice Processing</h2>
        <button onClick={exportRegister} className="btn-primary">Export Expense Register (Excel)</button>
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="card">
        <h3 className="font-semibold mb-2">Upload Supplier Invoices</h3>
        <p className="text-xs text-gray-400 mb-3">Supports printed and handwritten invoices — PDF, JPG, PNG, WEBP.</p>
        <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={handleUpload} />
      </div>

      <table className="data-table w-full card">
        <thead>
          <tr>
            <th>File</th><th>Supplier</th><th>Invoice #</th><th>Date</th><th>Total</th><th>Status</th><th></th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((inv) => (
            <tr key={inv.id}>
              <td className="max-w-[160px] truncate">{inv.file_name}</td>
              <td>{inv.supplier_name_raw || '—'}</td>
              <td>{inv.invoice_number || '—'}</td>
              <td>{inv.invoice_date ? new Date(inv.invoice_date).toLocaleDateString() : '—'}</td>
              <td>{inv.total_amount ? `₹${inv.total_amount}` : '—'}</td>
              <td>
                <span className={`text-xs px-2 py-1 rounded ${STATUS_COLORS[inv.processing_status] || ''}`}>
                  {inv.processing_status}
                </span>
              </td>
              <td className="space-x-2">
                {inv.processing_status === 'pending' && (
                  <button disabled={busyId === inv.id} onClick={() => processInvoice(inv.id)} className="text-xs btn-secondary py-1 px-2">
                    {busyId === inv.id ? 'Processing…' : 'Run AI Extraction'}
                  </button>
                )}
                {['extracted', 'reviewed'].includes(inv.processing_status) && (
                  <button onClick={() => viewInvoice(inv.id)} className="text-xs btn-secondary py-1 px-2">Review</button>
                )}
              </td>
            </tr>
          ))}
          {!invoices.length && (
            <tr><td colSpan={7} className="text-gray-400 text-center py-6">No invoices uploaded yet</td></tr>
          )}
        </tbody>
      </table>

      {selected && <ReviewModal invoice={selected} onClose={() => setSelected(null)} onSave={saveReview} />}
    </div>
  );
}

function ReviewModal({ invoice, onClose, onSave }) {
  const [form, setForm] = useState({
    invoice_number: invoice.invoice_number || '',
    invoice_date: invoice.invoice_date ? invoice.invoice_date.slice(0, 10) : '',
    subtotal: invoice.subtotal || '',
    tax_amount: invoice.tax_amount || '',
    total_amount: invoice.total_amount || '',
  });

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto">
        <h3 className="font-semibold text-lg">Review Extracted Invoice</h3>
        <p className="text-xs text-gray-400">
          Confidence: {invoice.extraction_confidence != null ? `${Math.round(invoice.extraction_confidence * 100)}%` : 'n/a'}
          {invoice.is_handwritten ? ' · Handwritten' : ''}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <input className="input" placeholder="Invoice #" value={form.invoice_number} onChange={(e) => setForm({ ...form, invoice_number: e.target.value })} />
          <input className="input" type="date" value={form.invoice_date} onChange={(e) => setForm({ ...form, invoice_date: e.target.value })} />
          <input className="input" type="number" placeholder="Subtotal" value={form.subtotal} onChange={(e) => setForm({ ...form, subtotal: e.target.value })} />
          <input className="input" type="number" placeholder="Tax" value={form.tax_amount} onChange={(e) => setForm({ ...form, tax_amount: e.target.value })} />
          <input className="input" type="number" placeholder="Total" value={form.total_amount} onChange={(e) => setForm({ ...form, total_amount: e.target.value })} />
        </div>

        <div>
          <h4 className="font-medium text-sm mb-2">Line Items</h4>
          <table className="data-table w-full">
            <thead><tr><th>Description</th><th>Qty</th><th>Unit Price</th><th>Line Total</th></tr></thead>
            <tbody>
              {(invoice.line_items || []).map((li) => (
                <tr key={li.id}>
                  <td>{li.description}</td><td>{li.quantity}</td><td>{li.unit_price}</td><td>{li.line_total}</td>
                </tr>
              ))}
              {!invoice.line_items?.length && <tr><td colSpan={4} className="text-gray-400 text-center py-3">No line items extracted</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={() => onSave(form)} className="btn-primary">Save & Mark Reviewed</button>
        </div>
      </div>
    </div>
  );
}
