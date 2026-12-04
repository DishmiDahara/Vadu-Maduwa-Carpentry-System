import React, { useState } from 'react';
import { Star, CheckCircle2, EyeOff, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { formatIsoDate } from '../../utils/workshopHelpers';
import { ConfirmDialog, EmptyState } from './AdminUI';

export default function AdminFeedbackTab({ feedbackList = [], onRefresh, showToast }) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = feedbackList.filter((fb) => statusFilter === 'ALL' || fb.status === statusFilter);

  const handleSetStatus = async (id, status) => {
    try {
      await api.updateFeedbackStatus(id, status, status === 'APPROVED');
      showToast(`Review marked as ${status}`);
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.deleteFeedback(deleteTarget.id);
      showToast('Review deleted');
      setDeleteTarget(null);
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-white border border-[#E8DEC8] rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-sm text-[#2B190E]">Customer Feedback Moderation</h3>
          <p className="text-xs text-[#7A6252]">Approve genuine customer reviews to publish them on the website.</p>
        </div>
        <div className="flex items-center gap-1.5">
          {['ALL', 'PENDING', 'APPROVED', 'HIDDEN'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                statusFilter === st ? 'bg-[#2B190E] text-amber-300' : 'bg-[#FAF4EB] text-[#7A6252] border border-[#E8DEC8]'
              }`}
            >
              {st === 'ALL' ? `All (${feedbackList.length})` : st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No reviews in this queue"
          description="Customer testimonials submitted on the public Feedback page will appear here for approval."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((fb) => (
            <div key={fb.id} className="bg-white border border-[#E8DEC8] rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: fb.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      fb.status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                        : fb.status === 'HIDDEN'
                          ? 'bg-stone-100 text-stone-700 border-stone-300'
                          : 'bg-amber-100 text-amber-900 border-amber-300'
                    }`}
                  >
                    {fb.status}
                  </span>
                </div>
                <p className="text-xs text-[#2B190E] italic leading-relaxed bg-[#FAF4EB]/60 p-3 rounded-xl border border-[#E8DEC8]">
                  &ldquo;{fb.comment}&rdquo;
                </p>
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#2B190E]">{fb.customerName}</p>
                    <p className="text-[11px] text-[#7A6252]">{fb.location || 'Sri Lanka'}</p>
                  </div>
                  <span className="text-[11px] text-[#7A6252]">{formatIsoDate(fb.createdAt)}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 pt-2 border-t border-[#E8DEC8]">
                {fb.status !== 'APPROVED' && (
                  <button
                    type="button"
                    onClick={() => handleSetStatus(fb.id, 'APPROVED')}
                    className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </button>
                )}
                {fb.status !== 'HIDDEN' && (
                  <button
                    type="button"
                    onClick={() => handleSetStatus(fb.id, 'HIDDEN')}
                    className="flex-1 py-2 rounded-xl bg-[#FAF4EB] hover:bg-amber-100 text-[#5C4535] border border-[#E8DEC8] text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <EyeOff className="w-3.5 h-3.5" /> Hide
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteTarget(fb)}
                  className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 cursor-pointer"
                  title="Delete Review"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Review?"
        message={`Permanently delete the review by ${deleteTarget?.customerName || 'this customer'}?`}
        confirmLabel="Delete Review"
        danger
      />
    </div>
  );
}
