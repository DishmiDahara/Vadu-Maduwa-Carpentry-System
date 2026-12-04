import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Upload,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Inbox,
  Image as ImageIcon,
  RefreshCw
} from 'lucide-react';
import { api, resolveMediaUrl } from '../../services/api';
import { STATUS_MAP } from '../../utils/workshopHelpers';

export function AccessibleModal({ open, onClose, title, subtitle, maxWidth = 'max-w-2xl', children }) {
  const titleId = useRef(`modal-title-${Math.random().toString(36).slice(2, 8)}`).current;

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className={`bg-white rounded-3xl ${maxWidth} w-full p-5 sm:p-6 shadow-2xl border border-[#E8DEC8] space-y-4 animate-scale-up max-h-[92vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E8DEC8] pb-3">
          <div className="min-w-0">
            <h3 id={titleId} className="font-black text-base sm:text-lg text-[#2B190E] font-heading truncate">
              {title}
            </h3>
            {subtitle && <p className="text-xs text-[#7A6252] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-xl hover:bg-[#FAF4EB] text-[#7A6252] hover:text-[#2B190E] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = false, loading = false }) {
  return (
    <AccessibleModal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <p className="text-xs sm:text-sm text-[#5C4535] leading-relaxed">{message}</p>
      <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8DEC8]">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="px-4 py-2 rounded-xl text-xs font-bold text-[#7A6252] hover:bg-[#FAF4EB] border border-[#E8DEC8] cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className={`px-5 py-2 rounded-xl text-xs font-bold text-white shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
            danger ? 'bg-red-600 hover:bg-red-700' : 'bg-[#2B190E] hover:bg-[#3D2415]'
          }`}
        >
          {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>{confirmLabel}</span>
        </button>
      </div>
    </AccessibleModal>
  );
}

export function ReasonDialog({ open, onClose, onSubmit, statusLabel }) {
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (open) {
      setReason('');
      setErr('');
    }
  }, [open]);

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setErr('Please provide a reason before saving this status.');
      return;
    }
    onSubmit(reason.trim());
  };

  return (
    <AccessibleModal
      open={open}
      onClose={onClose}
      title={`Reason Required: ${statusLabel}`}
      subtitle="Recorded in the order's permanent status history."
      maxWidth="max-w-md"
    >
      <form onSubmit={handleConfirm} className="space-y-3">
        {err && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl text-xs font-semibold">
            {err}
          </div>
        )}
        <div>
          <label className="block text-xs font-bold text-[#2B190E] mb-1">Reason *</label>
          <textarea
            rows={3}
            required
            autoFocus
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setErr('');
            }}
            placeholder="e.g. Waiting for customer site measurements / customer requested reschedule..."
            className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 text-xs text-[#2B190E] outline-none focus:border-[#8B5E3C]"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-[#E8DEC8]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-[#7A6252] hover:bg-[#FAF4EB] border border-[#E8DEC8] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-xs font-bold bg-[#2B190E] hover:bg-[#3D2415] text-white shadow-sm cursor-pointer"
          >
            Update Status
          </button>
        </div>
      </form>
    </AccessibleModal>
  );
}

export function StatusBadge({ status }) {
  const info = STATUS_MAP[status] || {
    label: status || 'Unknown',
    badge: 'bg-stone-100 text-stone-800 border-stone-300',
    dot: 'bg-stone-500'
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${info.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${info.dot}`} aria-hidden="true" />
      <span>{info.label}</span>
    </span>
  );
}

export function ImageUploadField({ label = 'Image', value, onChange, hint = 'Upload JPG, PNG, or WEBP (max 10MB)' }) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const res = await api.uploadAdminFile(file);
      if (res?.url) {
        onChange(res.url, res.fileName || file.name);
      }
    } catch (err) {
      setUploadError(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-[#2B190E] uppercase">{label}</label>
      <div className="flex items-start gap-3">
        <div className="w-20 h-20 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB] overflow-hidden shrink-0 flex items-center justify-center">
          {value ? (
            <img
              src={resolveMediaUrl(value)}
              alt="Preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <ImageIcon className="w-6 h-6 text-[#8B5E3C]/50" />
          )}
        </div>
        <div className="flex-1 space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2B190E] hover:bg-[#3D2415] text-white text-xs font-bold cursor-pointer transition-colors">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" /> : <Upload className="w-3.5 h-3.5 text-amber-400" />}
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
              <input type="file" accept="image/*,.pdf" onChange={handleFile} className="hidden" disabled={uploading} />
            </label>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="px-3 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 border border-red-200 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or enter image path (/images/doors/IMG_6930.PNG)"
            className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 text-xs font-medium text-[#2B190E] focus:outline-none focus:border-[#8B5E3C]"
          />
          <p className="text-[11px] text-[#7A6252]">{hint}</p>
          {uploadError && <p className="text-xs font-semibold text-red-600">{uploadError}</p>}
        </div>
      </div>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-red-800"
    >
      <div className="flex items-start gap-2.5 text-xs font-semibold">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-red-100 text-red-700 border border-red-300 text-xs font-bold shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="bg-white border border-[#E8DEC8] rounded-2xl p-8 text-center space-y-3">
      <div className="w-12 h-12 rounded-2xl bg-[#FAF4EB] border border-[#E8DEC8] text-[#8B5E3C] flex items-center justify-center mx-auto">
        <Inbox className="w-6 h-6" />
      </div>
      <div className="space-y-1">
        <h4 className="font-bold text-sm text-[#2B190E]">{title}</h4>
        {description && <p className="text-xs text-[#7A6252] max-w-md mx-auto">{description}</p>}
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2B190E] hover:bg-[#3D2415] text-white text-xs font-bold cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function Toast({ toast }) {
  if (!toast?.message) return null;
  const isError = toast.type === 'error';
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-[999] px-4 py-3 rounded-2xl shadow-2xl border text-xs font-bold flex items-center gap-2 animate-fade-in ${
        isError
          ? 'bg-red-950 text-red-100 border-red-500/40'
          : 'bg-[#2B190E] text-amber-100 border-amber-500/40'
      }`}
    >
      {isError ? (
        <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
      ) : (
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
      )}
      <span>{toast.message}</span>
    </div>
  );
}
