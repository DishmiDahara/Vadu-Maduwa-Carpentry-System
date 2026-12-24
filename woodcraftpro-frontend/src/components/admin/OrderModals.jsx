import React, { useState, useEffect } from 'react';
import {
  Phone,
  Send,
  Printer,
  Copy,
  Archive,
  RotateCcw,
  Edit,
  Plus,
  Trash2,
  Ruler,
  Calendar,
  FileText,
  History,
  Paperclip,
  Loader2,
  AlertTriangle,
  ExternalLink,
  ArrowRight
} from 'lucide-react';
import { api, resolveMediaUrl } from '../../services/api';
import {
  ORDER_STATUSES,
  STATUS_MAP,
  ORDER_PRIORITIES,
  ORDER_SOURCES,
  SRI_LANKA_DISTRICTS,
  CARPENTRY_TYPES,
  WOOD_OPTIONS,
  FINISH_OPTIONS,
  buildWhatsAppUrl,
  buildTelUrl,
  renderWhatsAppTemplate,
  formatIsoDate,
  formatIsoDateTime,
  printJobCard
} from '../../utils/workshopHelpers';
import { AccessibleModal, StatusBadge, ImageUploadField, ReasonDialog } from './AdminUI';

export function OrderDetailModal({
  orderId,
  onClose,
  onOrderUpdated,
  onEditOrder,
  onDuplicateOrder,
  onArchiveToggle,
  workshopSettings,
  whatsappTemplates,
  carpenters = [],
  showToast
}) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [attachmentType, setAttachmentType] = useState('SITE_PHOTO');
  const [pendingReasonStatus, setPendingReasonStatus] = useState(null);

  // Quick verified measurements & scheduling state
  const [measForm, setMeasForm] = useState({
    verifiedLengthCm: '',
    verifiedWidthCm: '',
    verifiedThicknessCm: '',
    measurementNotes: '',
    siteVisitDate: '',
    expectedCompletionDate: '',
    deliveryDate: '',
    assignedCarpenter: '',
    priority: 'NORMAL'
  });
  const [savingSpecs, setSavingSpecs] = useState(false);

  const loadOrder = async () => {
    if (!orderId) return;
    setLoading(true);
    setError('');
    try {
      const data = await api.getCustomOrder(orderId);
      setOrder(data);
      setMeasForm({
        verifiedLengthCm: data.verifiedLengthCm ?? '',
        verifiedWidthCm: data.verifiedWidthCm ?? '',
        verifiedThicknessCm: data.verifiedThicknessCm ?? '',
        measurementNotes: data.measurementNotes || '',
        siteVisitDate: data.siteVisitDate || '',
        expectedCompletionDate: data.expectedCompletionDate || '',
        deliveryDate: data.deliveryDate || '',
        assignedCarpenter: data.assignedCarpenter || '',
        priority: data.priority || 'NORMAL'
      });
    } catch (err) {
      setError(err.message || 'Failed to load order details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) loadOrder();
    else setOrder(null);
  }, [orderId]);

  const handleStatusSelect = async (newStatus) => {
    const info = STATUS_MAP[newStatus];
    if (info?.requiresReason) {
      setPendingReasonStatus(newStatus);
      return;
    }
    await applyStatusChange(newStatus, '');
  };

  const applyStatusChange = async (newStatus, reason) => {
    try {
      const updated = await api.updateCustomOrderStatus(order.id, newStatus, reason);
      setOrder(updated);
      setPendingReasonStatus(null);
      showToast(`Status updated to ${STATUS_MAP[newStatus]?.label || newStatus}`);
      onOrderUpdated();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveWorkshopSpecs = async (e) => {
    e.preventDefault();
    setSavingSpecs(true);
    try {
      const payload = {
        verifiedLengthCm: measForm.verifiedLengthCm !== '' ? Number(measForm.verifiedLengthCm) : null,
        verifiedWidthCm: measForm.verifiedWidthCm !== '' ? Number(measForm.verifiedWidthCm) : null,
        verifiedThicknessCm: measForm.verifiedThicknessCm !== '' ? Number(measForm.verifiedThicknessCm) : null,
        measurementNotes: measForm.measurementNotes,
        siteVisitDate: measForm.siteVisitDate || null,
        expectedCompletionDate: measForm.expectedCompletionDate || null,
        deliveryDate: measForm.deliveryDate || null,
        assignedCarpenter: measForm.assignedCarpenter,
        priority: measForm.priority
      };
      const updated = await api.updateCustomOrder(order.id, payload);
      setOrder(updated);
      showToast('Workshop measurements & schedule saved');
      onOrderUpdated();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingSpecs(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    setSavingNote(true);
    try {
      await api.addOrderNote(order.id, noteInput.trim());
      setNoteInput('');
      await loadOrder();
      showToast('Internal note added');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const handleAttachFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAttachment(true);
    try {
      const uploaded = await api.uploadAdminFile(file);
      await api.addOrderAttachment(order.id, {
        fileName: uploaded.fileName || file.name,
        fileUrl: uploaded.url,
        attachmentType
      });
      await loadOrder();
      showToast('Attachment uploaded');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploadingAttachment(false);
      e.target.value = '';
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    try {
      await api.deleteOrderAttachment(order.id, attachmentId);
      await loadOrder();
      showToast('Attachment removed');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const waMessage = order ? renderWhatsAppTemplate(order, whatsappTemplates) : '';
  const waUrl = order ? buildWhatsAppUrl(order.customerPhone, waMessage) : null;
  const telUrl = order ? buildTelUrl(order.customerPhone) : null;

  return (
    <>
      <AccessibleModal
        open={Boolean(orderId)}
        onClose={onClose}
        title={order ? `${order.orderNumber} — ${order.designTitle || order.furnitureType}` : 'Order Details'}
        subtitle={order ? `Created ${formatIsoDateTime(order.createdAt)} • Source: ${order.orderSource || 'WEBSITE'}` : undefined}
        maxWidth="max-w-4xl"
      >
        {loading && (
          <div className="py-12 flex items-center justify-center gap-2 text-xs font-bold text-[#7A6252]">
            <Loader2 className="w-5 h-5 animate-spin text-[#8B5E3C]" />
            <span>Loading order specifications...</span>
          </div>
        )}

        {error && !loading && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-xs font-semibold">
            {error}
          </div>
        )}

        {order && !loading && (
          <div className="space-y-5">
            {/* Top Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF4EB] border border-[#E8DEC8] rounded-2xl p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={order.status} />
                {order.overdue && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-100 text-red-800 border border-red-300">
                    <AlertTriangle className="w-3 h-3" /> Overdue
                  </span>
                )}
                <select
                  aria-label="Change order status"
                  value={order.status}
                  onChange={(e) => handleStatusSelect(e.target.value)}
                  className="bg-white border border-[#E8DEC8] rounded-xl px-3 py-1.5 text-xs font-bold text-[#2B190E] outline-none focus:border-[#8B5E3C] cursor-pointer"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label} ({st.sinhala})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {telUrl && (
                  <a
                    href={telUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 text-[#2B190E] border border-[#E8DEC8] text-xs font-bold"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#8B5E3C]" />
                    <span>Call</span>
                  </a>
                )}
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => printJobCard(order, workshopSettings, resolveMediaUrl)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 text-[#2B190E] border border-[#E8DEC8] text-xs font-bold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-[#8B5E3C]" />
                  <span>Print Job Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEditOrder(order)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 text-[#2B190E] border border-[#E8DEC8] text-xs font-bold cursor-pointer"
                >
                  <Edit className="w-3.5 h-3.5 text-[#8B5E3C]" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicateOrder(order)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 text-[#2B190E] border border-[#E8DEC8] text-xs font-bold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-[#8B5E3C]" />
                  <span>Duplicate</span>
                </button>
                <button
                  type="button"
                  onClick={() => onArchiveToggle(order)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 text-[#7A6252] border border-[#E8DEC8] text-xs font-bold cursor-pointer"
                >
                  {order.archived ? <RotateCcw className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
                  <span>{order.archived ? 'Restore' : 'Archive'}</span>
                </button>
              </div>
            </div>

            {order.statusReason && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950">
                <strong>Status Reason:</strong> {order.statusReason}
              </div>
            )}

            {/* Main 2-Column Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Customer & Product Specs */}
              <div className="bg-[#FAF4EB]/50 border border-[#E8DEC8] rounded-2xl p-4 space-y-3 text-xs">
                <h4 className="font-bold text-[#8B5E3C] uppercase tracking-wider text-[11px] border-b border-[#E8DEC8] pb-1.5">
                  Customer &amp; Order Specifications
                </h4>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <span className="text-[11px] text-[#7A6252] block">Customer Name</span>
                    <span className="font-bold text-[#2B190E]">{order.customerName}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#7A6252] block">Phone</span>
                    <span className="font-bold text-[#2B190E]">{order.customerPhone}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#7A6252] block">Email</span>
                    <span className="font-medium text-[#2B190E]">{order.customerEmail || '-'}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#7A6252] block">District</span>
                    <span className="font-medium text-[#2B190E]">{order.customerDistrict || '-'}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[11px] text-[#7A6252] block">Installation Address</span>
                    <span className="font-medium text-[#2B190E]">{order.customerAddress || '-'}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#7A6252] block">Product Type</span>
                    <span className="font-bold text-[#2B190E]">{order.furnitureType}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#7A6252] block">Quantity</span>
                    <span className="font-bold text-[#2B190E]">{order.quantity || 1} unit(s)</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#7A6252] block">Timber Species</span>
                    <span className="font-semibold text-[#8B5E3C]">{order.woodType || '-'}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#7A6252] block">Finish &amp; Polish</span>
                    <span className="font-medium text-[#2B190E]">{order.finish || '-'}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[11px] text-[#7A6252] block">Customer Dimensions (Height/Length &times; Width &times; Thickness)</span>
                    <span className="font-mono font-bold text-[#2B190E]">{order.dimensions || 'Custom'}</span>
                  </div>
                  {order.preferredCompletionDate && (
                    <div className="col-span-2">
                      <span className="text-[11px] text-[#7A6252] block">Customer Preferred Date</span>
                      <span className="font-bold text-[#2B190E]">{formatIsoDate(order.preferredCompletionDate)}</span>
                    </div>
                  )}
                </div>
                {order.orderDescription && (
                  <div className="pt-2 border-t border-[#E8DEC8]">
                    <span className="text-[11px] text-[#7A6252] block mb-0.5">Customer Requirements</span>
                    <p className="text-xs text-[#2B190E] leading-relaxed">{order.orderDescription}</p>
                  </div>
                )}
              </div>

              {/* Design Image & Attachments */}
              <div className="bg-[#FAF4EB]/50 border border-[#E8DEC8] rounded-2xl p-4 space-y-3">
                <h4 className="font-bold text-[#8B5E3C] uppercase tracking-wider text-[11px] border-b border-[#E8DEC8] pb-1.5 flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>Reference Image &amp; Workshop Attachments</span>
                </h4>

                {order.designImage ? (
                  <div className="bg-white border border-[#E8DEC8] rounded-xl p-2 flex items-center justify-center">
                    <a href={resolveMediaUrl(order.designImage)} target="_blank" rel="noreferrer" className="block">
                      <img
                        src={resolveMediaUrl(order.designImage)}
                        alt="Reference design"
                        className="max-h-48 object-contain rounded-lg"
                      />
                    </a>
                  </div>
                ) : (
                  <div className="bg-white border border-dashed border-[#E8DEC8] rounded-xl p-6 text-center text-xs text-[#7A6252]">
                    No customer design image attached.
                  </div>
                )}

                {/* Upload Additional Attachment */}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={attachmentType}
                    onChange={(e) => setAttachmentType(e.target.value)}
                    className="bg-white border border-[#E8DEC8] rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#2B190E] outline-none"
                  >
                    <option value="SITE_PHOTO">Site Photo</option>
                    <option value="SKETCH">Workshop Sketch</option>
                    <option value="PROGRESS_PHOTO">Progress Photo</option>
                    <option value="CUSTOMER_DESIGN">Customer Reference</option>
                  </select>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2B190E] hover:bg-[#3D2415] text-white text-xs font-bold cursor-pointer">
                    {uploadingAttachment ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5 text-amber-400" />}
                    <span>{uploadingAttachment ? 'Uploading...' : 'Attach File'}</span>
                    <input type="file" accept="image/*,.pdf" onChange={handleAttachFile} className="hidden" disabled={uploadingAttachment} />
                  </label>
                </div>

                {/* Attachments List */}
                {(order.attachments || []).length > 0 && (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {order.attachments.map((att) => (
                      <div key={att.id} className="flex items-center justify-between gap-2 bg-white border border-[#E8DEC8] rounded-xl px-3 py-1.5 text-xs">
                        <a
                          href={resolveMediaUrl(att.fileUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 min-w-0 text-[#2B190E] hover:text-[#8B5E3C] font-semibold"
                        >
                          <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#8B5E3C]" />
                          <span className="truncate">{att.fileName || 'Attachment'}</span>
                          <span className="text-[10px] bg-[#FAF4EB] px-1.5 py-0.5 rounded text-[#7A6252] shrink-0">
                            {att.attachmentType}
                          </span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDeleteAttachment(att.id)}
                          aria-label="Remove attachment"
                          className="p-1 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Workshop-Verified Measurements & Scheduling Form */}
            <form onSubmit={handleSaveWorkshopSpecs} className="bg-white border border-[#E8DEC8] rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-[#E8DEC8] pb-2">
                <h4 className="font-bold text-xs text-[#2B190E] uppercase tracking-wider flex items-center gap-1.5">
                  <Ruler className="w-4 h-4 text-[#8B5E3C]" />
                  <span>Workshop-Verified Measurements &amp; Schedule</span>
                </h4>
                <button
                  type="submit"
                  disabled={savingSpecs}
                  className="px-4 py-1.5 rounded-xl bg-[#2B190E] hover:bg-[#3D2415] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {savingSpecs && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Specs &amp; Schedule</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-[#7A6252] mb-1">Verified Height / Length (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={measForm.verifiedLengthCm}
                    onChange={(e) => setMeasForm({ ...measForm, verifiedLengthCm: e.target.value })}
                    placeholder="Site measured"
                    className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#7A6252] mb-1">Verified Width (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={measForm.verifiedWidthCm}
                    onChange={(e) => setMeasForm({ ...measForm, verifiedWidthCm: e.target.value })}
                    placeholder="Site measured"
                    className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#7A6252] mb-1">Verified Thickness (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={measForm.verifiedThicknessCm}
                    onChange={(e) => setMeasForm({ ...measForm, verifiedThicknessCm: e.target.value })}
                    placeholder="Site measured"
                    className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-[#7A6252] mb-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Site Visit Date
                  </label>
                  <input
                    type="date"
                    value={measForm.siteVisitDate}
                    onChange={(e) => setMeasForm({ ...measForm, siteVisitDate: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#7A6252] mb-1">Expected Completion</label>
                  <input
                    type="date"
                    value={measForm.expectedCompletionDate}
                    onChange={(e) => setMeasForm({ ...measForm, expectedCompletionDate: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#7A6252] mb-1">Delivery / Fitting</label>
                  <input
                    type="date"
                    value={measForm.deliveryDate}
                    onChange={(e) => setMeasForm({ ...measForm, deliveryDate: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#7A6252] mb-1">Assigned Carpenter</label>
                  <select
                    value={measForm.assignedCarpenter}
                    onChange={(e) => setMeasForm({ ...measForm, assignedCarpenter: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
                  >
                    <option value="">Unassigned</option>
                    {carpenters.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#7A6252] mb-1">Priority</label>
                  <select
                    value={measForm.priority}
                    onChange={(e) => setMeasForm({ ...measForm, priority: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
                  >
                    {ORDER_PRIORITIES.map((p) => (
                      <option key={p.id} value={p.id}>{p.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#7A6252] mb-1">Measurement &amp; Site Notes</label>
                <input
                  type="text"
                  value={measForm.measurementNotes}
                  onChange={(e) => setMeasForm({ ...measForm, measurementNotes: e.target.value })}
                  placeholder="Wall jamb allowance, floor tile height, hinge swing direction..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 text-xs outline-none focus:border-[#8B5E3C]"
                />
              </div>
            </form>

            {/* Bottom Split: Internal Notes & Status History Timeline */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Internal Notes */}
              <div className="bg-[#FAF4EB]/40 border border-[#E8DEC8] rounded-2xl p-4 space-y-3">
                <h4 className="font-bold text-xs text-[#2B190E] uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#8B5E3C]" />
                  <span>Internal Workshop Notes ({(order.notes || []).length})</span>
                </h4>
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add workshop note (internal only)..."
                    className="flex-1 px-3 py-2 rounded-xl border border-[#E8DEC8] bg-white text-xs outline-none focus:border-[#8B5E3C]"
                  />
                  <button
                    type="submit"
                    disabled={savingNote || !noteInput.trim()}
                    className="px-3.5 py-2 rounded-xl bg-[#2B190E] hover:bg-[#3D2415] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                  >
                    Add
                  </button>
                </form>
                <div className="space-y-2 max-h-44 overflow-y-auto">
                  {(order.notes || []).map((n) => (
                    <div key={n.id} className="bg-white border border-[#E8DEC8] rounded-xl p-2.5 text-xs space-y-1">
                      <p className="text-[#2B190E]">{n.content}</p>
                      <p className="text-[10px] text-[#7A6252]">
                        {n.author || 'admin'} &bull; {formatIsoDateTime(n.createdAt)}
                      </p>
                    </div>
                  ))}
                  {(order.notes || []).length === 0 && (
                    <p className="text-xs text-[#7A6252] text-center py-3">No internal notes yet.</p>
                  )}
                </div>
              </div>

              {/* Status History Timeline */}
              <div className="bg-[#FAF4EB]/40 border border-[#E8DEC8] rounded-2xl p-4 space-y-3">
                <h4 className="font-bold text-xs text-[#2B190E] uppercase tracking-wider flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-[#8B5E3C]" />
                  <span>Status Timeline ({(order.statusHistory || []).length})</span>
                </h4>
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {(order.statusHistory || []).map((h) => (
                    <div key={h.id} className="bg-white border border-[#E8DEC8] rounded-xl p-2.5 text-xs space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#2B190E] inline-flex items-center gap-1 flex-wrap">
                          {h.fromStatus && (
                            <>
                              <span>{STATUS_MAP[h.fromStatus]?.label || h.fromStatus}</span>
                              <ArrowRight className="w-3 h-3 text-[#7A6252]" />
                            </>
                          )}
                          <span>{STATUS_MAP[h.toStatus]?.label || h.toStatus}</span>
                        </span>
                        <span className="text-[10px] text-[#7A6252]">{formatIsoDateTime(h.changedAt)}</span>
                      </div>
                      {h.reason && <p className="text-[11px] text-[#5C4535] italic">{h.reason}</p>}
                      <p className="text-[10px] text-[#7A6252]">By: {h.changedBy || 'system'}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </AccessibleModal>

      <ReasonDialog
        open={Boolean(pendingReasonStatus)}
        onClose={() => setPendingReasonStatus(null)}
        statusLabel={STATUS_MAP[pendingReasonStatus]?.label || pendingReasonStatus || ''}
        onSubmit={(reason) => applyStatusChange(pendingReasonStatus, reason)}
      />
    </>
  );
}

export function OrderFormModal({ open, onClose, editingOrder, carpenters = [], onSaved, showToast }) {
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    customerDistrict: 'Kalutara',
    customerAddress: '',
    furnitureType: CARPENTRY_TYPES[0],
    designTitle: '',
    designImage: '',
    woodType: WOOD_OPTIONS[0],
    finish: FINISH_OPTIONS[0],
    lengthCm: '210',
    widthCm: '105',
    thicknessCm: '4',
    quantity: 1,
    preferredCompletionDate: '',
    expectedCompletionDate: '',
    siteVisitDate: '',
    priority: 'NORMAL',
    assignedCarpenter: '',
    orderSource: 'WALK_IN',
    orderDescription: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingOrder) {
      setForm({
        customerName: editingOrder.customerName || '',
        customerPhone: editingOrder.customerPhone || '',
        customerEmail: editingOrder.customerEmail || '',
        customerDistrict: editingOrder.customerDistrict || 'Kalutara',
        customerAddress: editingOrder.customerAddress || '',
        furnitureType: editingOrder.furnitureType || CARPENTRY_TYPES[0],
        designTitle: editingOrder.designTitle || '',
        designImage: editingOrder.designImage || '',
        woodType: editingOrder.woodType || WOOD_OPTIONS[0],
        finish: editingOrder.finish || FINISH_OPTIONS[0],
        lengthCm: editingOrder.lengthCm ?? '',
        widthCm: editingOrder.widthCm ?? '',
        thicknessCm: editingOrder.thicknessCm ?? '',
        quantity: editingOrder.quantity || 1,
        preferredCompletionDate: editingOrder.preferredCompletionDate || '',
        expectedCompletionDate: editingOrder.expectedCompletionDate || '',
        siteVisitDate: editingOrder.siteVisitDate || '',
        priority: editingOrder.priority || 'NORMAL',
        assignedCarpenter: editingOrder.assignedCarpenter || '',
        orderSource: editingOrder.orderSource || 'WALK_IN',
        orderDescription: editingOrder.orderDescription || ''
      });
    } else {
      setForm({
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        customerDistrict: 'Kalutara',
        customerAddress: '',
        furnitureType: CARPENTRY_TYPES[0],
        designTitle: '',
        designImage: '',
        woodType: WOOD_OPTIONS[0],
        finish: FINISH_OPTIONS[0],
        lengthCm: '210',
        widthCm: '105',
        thicknessCm: '4',
        quantity: 1,
        preferredCompletionDate: '',
        expectedCompletionDate: '',
        siteVisitDate: '',
        priority: 'NORMAL',
        assignedCarpenter: '',
        orderSource: 'WALK_IN',
        orderDescription: ''
      });
    }
  }, [open, editingOrder]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const lengthVal = form.lengthCm !== '' ? Number(form.lengthCm) : null;
      const widthVal = form.widthCm !== '' ? Number(form.widthCm) : null;
      const thickVal = form.thicknessCm !== '' ? Number(form.thicknessCm) : null;
      const dims = (lengthVal || widthVal || thickVal)
        ? `${lengthVal ?? '-'} × ${widthVal ?? '-'} × ${thickVal ?? '-'} cm`
        : 'Custom';

      const payload = {
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        customerEmail: form.customerEmail.trim(),
        customerDistrict: form.customerDistrict,
        customerAddress: form.customerAddress.trim(),
        furnitureType: form.furnitureType,
        designTitle: form.designTitle.trim() || form.furnitureType,
        designImage: form.designImage,
        isUploadedDesign: Boolean(form.designImage && form.designImage.includes('/api/uploads/')),
        woodType: form.woodType,
        finish: form.finish,
        lengthCm: lengthVal,
        widthCm: widthVal,
        thicknessCm: thickVal,
        dimensions: dims,
        quantity: Number(form.quantity) || 1,
        preferredCompletionDate: form.preferredCompletionDate || null,
        expectedCompletionDate: form.expectedCompletionDate || null,
        siteVisitDate: form.siteVisitDate || null,
        priority: form.priority,
        assignedCarpenter: form.assignedCarpenter,
        orderSource: form.orderSource,
        orderDescription: form.orderDescription.trim()
      };

      if (editingOrder) {
        await api.updateCustomOrder(editingOrder.id, payload);
        showToast(`Order ${editingOrder.orderNumber} updated`);
      } else {
        const created = await api.createCustomOrder(payload);
        showToast(
          created?.possibleDuplicate
            ? `Order ${created.orderNumber} created (Note: similar order placed in last 24h)`
            : `Order ${created.orderNumber} created`
        );
      }
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AccessibleModal
      open={open}
      onClose={onClose}
      title={editingOrder ? `Edit Order ${editingOrder.orderNumber}` : 'Create Custom Order (Walk-in / Phone / WhatsApp)'}
      subtitle="Specifications and scheduling only — pricing is handled offline."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Customer Name *</label>
            <input
              type="text"
              required
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
            />
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Phone / WhatsApp *</label>
            <input
              type="tel"
              required
              value={form.customerPhone}
              onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
              placeholder="077 123 4567"
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
            />
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Email (Optional)</label>
            <input
              type="email"
              value={form.customerEmail}
              onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
            />
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">District</label>
            <select
              value={form.customerDistrict}
              onChange={(e) => setForm({ ...form, customerDistrict: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
            >
              {SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block font-bold text-[#2B190E] mb-1">Installation Address</label>
            <input
              type="text"
              value={form.customerAddress}
              onChange={(e) => setForm({ ...form, customerAddress: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E8DEC8]">
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Product Category *</label>
            <select
              value={form.furnitureType}
              onChange={(e) => setForm({ ...form, furnitureType: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            >
              {CARPENTRY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Design Title</label>
            <input
              type="text"
              value={form.designTitle}
              onChange={(e) => setForm({ ...form, designTitle: e.target.value })}
              placeholder="e.g. Carved Lotus Main Entrance Door"
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
            />
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Timber Species</label>
            <select
              value={form.woodType}
              onChange={(e) => setForm({ ...form, woodType: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            >
              {WOOD_OPTIONS.map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Polish Finish</label>
            <select
              value={form.finish}
              onChange={(e) => setForm({ ...form, finish: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            >
              {FINISH_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Height / Length (cm)</label>
            <input
              type="number"
              step="0.1"
              value={form.lengthCm}
              onChange={(e) => setForm({ ...form, lengthCm: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            />
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Width (cm)</label>
            <input
              type="number"
              step="0.1"
              value={form.widthCm}
              onChange={(e) => setForm({ ...form, widthCm: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            />
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Thickness (cm)</label>
            <input
              type="number"
              step="0.1"
              value={form.thicknessCm}
              onChange={(e) => setForm({ ...form, thicknessCm: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            />
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Quantity</label>
            <input
              type="number"
              min="1"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Order Source</label>
            <select
              value={form.orderSource}
              onChange={(e) => setForm({ ...form, orderSource: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            >
              {ORDER_SOURCES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            >
              {ORDER_PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Assigned Carpenter</label>
            <select
              value={form.assignedCarpenter}
              onChange={(e) => setForm({ ...form, assignedCarpenter: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            >
              <option value="">Unassigned</option>
              {carpenters.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Site Visit Date</label>
            <input
              type="date"
              value={form.siteVisitDate}
              onChange={(e) => setForm({ ...form, siteVisitDate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            />
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Expected Completion</label>
            <input
              type="date"
              value={form.expectedCompletionDate}
              onChange={(e) => setForm({ ...form, expectedCompletionDate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            />
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] mb-1">Preferred Customer Date</label>
            <input
              type="date"
              value={form.preferredCompletionDate}
              onChange={(e) => setForm({ ...form, preferredCompletionDate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none"
            />
          </div>
        </div>

        <ImageUploadField
          label="Reference Design Photo / Sketch"
          value={form.designImage}
          onChange={(url) => setForm({ ...form, designImage: url })}
        />

        <div>
          <label className="block font-bold text-[#2B190E] mb-1">Customer Requirements &amp; Carving Notes</label>
          <textarea
            rows={3}
            value={form.orderDescription}
            onChange={(e) => setForm({ ...form, orderDescription: e.target.value })}
            placeholder="Special carving details, glass inserts, lock fittings, frame size..."
            className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-[#E8DEC8]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-[#7A6252] hover:bg-[#FAF4EB] border border-[#E8DEC8] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-[#2B190E] hover:bg-[#3D2415] text-white shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{editingOrder ? 'Save Changes' : 'Create Order'}</span>
          </button>
        </div>
      </form>
    </AccessibleModal>
  );
}
