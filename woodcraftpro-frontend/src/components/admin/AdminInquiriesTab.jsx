import React, { useState } from 'react';
import {
  Search,
  Phone,
  Mail,
  Send,
  Trash2,
  Download,
  ArrowRight,
  ArrowRightCircle,
  MessageSquare,
  Save,
  Loader2
} from 'lucide-react';
import { api } from '../../services/api';
import {
  INQUIRY_STATUSES,
  buildWhatsAppUrl,
  buildTelUrl,
  formatIsoDateTime,
  exportToCsv
} from '../../utils/workshopHelpers';
import { AccessibleModal, ConfirmDialog, EmptyState } from './AdminUI';

export default function AdminInquiriesTab({ inquiries = [], onRefresh, onInspectOrder, showToast }) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [convertingId, setConvertingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = inquiries.filter((inq) => {
    if (statusFilter !== 'ALL' && inq.status !== statusFilter) return false;
    if (fromDate && inq.createdAt && inq.createdAt.slice(0, 10) < fromDate) return false;
    if (toDate && inq.createdAt && inq.createdAt.slice(0, 10) > toDate) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const match =
        (inq.customerName || '').toLowerCase().includes(q) ||
        (inq.customerPhone || '').toLowerCase().includes(q) ||
        (inq.customerEmail || '').toLowerCase().includes(q) ||
        (inq.message || '').toLowerCase().includes(q) ||
        (inq.productInterest || '').toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const handleStatusChange = async (id, status) => {
    try {
      await api.updateInquiryStatus(id, status);
      showToast(`Inquiry marked as ${status}`);
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveNotes = async (e) => {
    e.preventDefault();
    if (!selectedInquiry) return;
    setSavingNotes(true);
    try {
      await api.updateInquiry(selectedInquiry.id, { internalNotes: notesDraft });
      showToast('Inquiry notes saved');
      setSelectedInquiry(null);
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleConvert = async (inq) => {
    setConvertingId(inq.id);
    try {
      const res = await api.convertInquiryToOrder(inq.id);
      showToast(`Converted to Order ${res.orderNumber}`);
      onRefresh();
      if (res?.orderId) onInspectOrder(res.orderId);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setConvertingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.deleteInquiry(deleteTarget.id);
      showToast('Inquiry removed');
      setDeleteTarget(null);
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Date', 'Status', 'Customer Name', 'Phone', 'Email', 'Product Interest', 'Message', 'Internal Notes'];
    const rows = filtered.map((i) => [
      i.id, formatIsoDateTime(i.createdAt), i.status, i.customerName, i.customerPhone,
      i.customerEmail || '', i.productInterest || '', i.message, i.internalNotes || ''
    ]);
    exportToCsv(`wadu-maduwa-inquiries-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    showToast(`Exported ${rows.length} inquiries to CSV`);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Toolbar */}
      <div className="bg-white border border-[#E8DEC8] rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-[#7A6252] absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Search inquiries by name, phone, email, or message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#FAF4EB]/60 rounded-xl border border-[#E8DEC8] text-xs font-medium outline-none focus:border-[#8B5E3C]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            />
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3.5 py-2 rounded-xl font-bold bg-white hover:bg-[#FAF4EB] text-[#2B190E] border border-[#E8DEC8] flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#8B5E3C]" />
              <span>CSV</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['ALL', ...INQUIRY_STATUSES.map((s) => s.id)].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#2B190E] text-amber-300'
                  : 'bg-[#FAF4EB] text-[#7A6252] border border-[#E8DEC8]'
              }`}
            >
              {st === 'ALL' ? `All (${inquiries.length})` : st}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No inquiries found"
          description="Submissions from the website Contact Us page appear here automatically."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((inq) => {
            const waUrl = buildWhatsAppUrl(
              inq.customerPhone,
              `Ayubowan ${inq.customerName}, thank you for contacting Wadu Maduwa Carpentry Workshop regarding your inquiry.`
            );
            const telUrl = buildTelUrl(inq.customerPhone);
            const statusObj = INQUIRY_STATUSES.find((s) => s.id === inq.status) || INQUIRY_STATUSES[0];

            return (
              <div key={inq.id} className="bg-white border border-[#E8DEC8] rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-[#2B190E] truncate">{inq.customerName}</h4>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#7A6252] mt-0.5">
                        <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#2B190E]">
                          <Phone className="w-3 h-3 text-[#8B5E3C]" /> {inq.customerPhone}
                        </span>
                        {inq.customerEmail && (
                          <span className="inline-flex items-center gap-1 truncate max-w-[160px]">
                            <Mail className="w-3 h-3 text-[#8B5E3C]" /> {inq.customerEmail}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${statusObj.badge}`}>
                      {statusObj.label}
                    </span>
                  </div>

                  {inq.productInterest && (
                    <span className="inline-block text-[11px] font-bold text-[#8B5E3C] bg-[#FAF4EB] px-2.5 py-0.5 rounded-lg border border-[#E8DEC8]">
                      Item: {inq.productInterest}
                    </span>
                  )}

                  <p className="text-xs text-[#2B190E] bg-[#FAF4EB]/60 p-3 rounded-xl border border-[#E8DEC8] leading-relaxed">
                    {inq.message}
                  </p>

                  {inq.internalNotes && (
                    <p className="text-[11px] text-[#5C4535] bg-amber-50/70 p-2.5 rounded-xl border border-amber-200/70">
                      <strong>Internal Note:</strong> {inq.internalNotes}
                    </p>
                  )}

                  <p className="text-[11px] text-[#7A6252]">Received: {formatIsoDateTime(inq.createdAt)}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#E8DEC8]">
                  <div className="flex items-center justify-between gap-2">
                    <select
                      aria-label={`Status for inquiry ${inq.id}`}
                      value={inq.status}
                      onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                      className="bg-[#FAF4EB] border border-[#E8DEC8] rounded-xl px-2.5 py-1.5 text-xs font-bold text-[#2B190E] outline-none cursor-pointer"
                    >
                      {INQUIRY_STATUSES.map((s) => (
                        <option key={s.id} value={s.id}>{s.label}</option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedInquiry(inq);
                          setNotesDraft(inq.internalNotes || '');
                        }}
                        className="p-2 rounded-xl bg-[#FAF4EB] hover:bg-amber-100 text-[#8B5E3C] border border-[#E8DEC8] cursor-pointer"
                        title="Add / Edit Internal Notes"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>
                      {telUrl && (
                        <a href={telUrl} className="p-2 rounded-xl bg-white hover:bg-[#FAF4EB] text-[#2B190E] border border-[#E8DEC8]" title="Call Customer">
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {waUrl && (
                        <a href={waUrl} target="_blank" rel="noreferrer" className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200" title="Reply on WhatsApp">
                          <Send className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(inq)}
                        className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 cursor-pointer"
                        title="Delete Inquiry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {inq.convertedOrderId ? (
                    <button
                      type="button"
                      onClick={() => onInspectOrder(inq.convertedOrderId)}
                      className="w-full py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>View Linked Custom Order</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={convertingId === inq.id}
                      onClick={() => handleConvert(inq)}
                      className="w-full py-2 rounded-xl bg-[#2B190E] hover:bg-[#3D2415] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {convertingId === inq.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ArrowRightCircle className="w-3.5 h-3.5 text-amber-400" />
                      )}
                      <span>Convert to Custom Order</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Notes Modal */}
      <AccessibleModal
        open={Boolean(selectedInquiry)}
        onClose={() => setSelectedInquiry(null)}
        title={selectedInquiry ? `Inquiry Notes — ${selectedInquiry.customerName}` : 'Inquiry Notes'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveNotes} className="space-y-3 text-xs">
          <p className="bg-[#FAF4EB] p-3 rounded-xl border border-[#E8DEC8] text-[#5C4535]">
            {selectedInquiry?.message}
          </p>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Internal Workshop Notes</label>
            <textarea
              rows={3}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Called customer, requested photos on WhatsApp, site visit planned..."
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-[#E8DEC8]">
            <button
              type="button"
              onClick={() => setSelectedInquiry(null)}
              className="px-4 py-2 rounded-xl font-bold text-[#7A6252] border border-[#E8DEC8] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingNotes}
              className="px-4 py-2 rounded-xl bg-[#2B190E] hover:bg-[#3D2415] text-white font-bold flex items-center gap-1.5 cursor-pointer"
            >
              {savingNotes ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5 text-amber-400" />}
              <span>Save Note</span>
            </button>
          </div>
        </form>
      </AccessibleModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Inquiry?"
        message={`Remove inquiry from ${deleteTarget?.customerName || 'this customer'}? This cannot be undone.`}
        confirmLabel="Delete Inquiry"
        danger
      />
    </div>
  );
}
