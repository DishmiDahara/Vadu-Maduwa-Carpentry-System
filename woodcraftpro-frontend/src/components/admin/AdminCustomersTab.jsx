import React, { useState } from 'react';
import {
  Search,
  Phone,
  Send,
  Download,
  User,
  Repeat,
  Tag,
  Eye,
  Loader2,
  Save
} from 'lucide-react';
import { api } from '../../services/api';
import { buildWhatsAppUrl, buildTelUrl, formatIsoDate, exportToCsv } from '../../utils/workshopHelpers';
import { AccessibleModal, EmptyState, StatusBadge } from './AdminUI';

export default function AdminCustomersTab({ customers = [], onRefresh, onInspectOrder, showToast }) {
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      (c.name || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      (c.normalizedPhone || '').toLowerCase().includes(q) ||
      (c.district || '').toLowerCase().includes(q) ||
      (c.tags || '').toLowerCase().includes(q)
    );
  });

  const openDetail = async (normalizedPhone) => {
    setLoadingDetail(true);
    setSelectedCustomer({ normalizedPhone });
    try {
      const data = await api.getCustomerDetail(normalizedPhone);
      setSelectedCustomer(data);
      setNotes(data.notes || '');
      setTags(data.tags || '');
    } catch (err) {
      showToast(err.message, 'error');
      setSelectedCustomer(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!selectedCustomer?.normalizedPhone) return;
    setSaving(true);
    try {
      await api.updateCustomerProfile(selectedCustomer.normalizedPhone, {
        displayName: selectedCustomer.name,
        phone: selectedCustomer.phone,
        email: selectedCustomer.email,
        district: selectedCustomer.district,
        address: selectedCustomer.address,
        tags: tags.trim(),
        notes: notes.trim()
      });
      showToast('Customer notes & tags saved');
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const headers = ['Name', 'Phone', 'Normalized Phone', 'Email', 'District', 'Orders', 'Inquiries', 'Repeat Customer', 'Tags', 'Notes'];
    const rows = filtered.map((c) => [
      c.name, c.phone, c.normalizedPhone, c.email || '', c.district || '',
      c.orderCount, c.inquiryCount, c.isRepeatCustomer ? 'Yes' : 'No', c.tags || '', c.notes || ''
    ]);
    exportToCsv(`wadu-maduwa-customers-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    showToast(`Exported ${rows.length} customers to CSV`);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-white border border-[#E8DEC8] rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-[#7A6252] absolute left-3.5 top-2.5" />
          <input
            type="text"
            placeholder="Search customer by name, phone, district, or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#FAF4EB]/60 rounded-xl border border-[#E8DEC8] text-xs font-medium outline-none focus:border-[#8B5E3C]"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#7A6252]">{filtered.length} customer(s)</span>
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white hover:bg-[#FAF4EB] text-[#2B190E] border border-[#E8DEC8] flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#8B5E3C]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No customers found"
          description="Customers are automatically built from custom orders and contact inquiries using normalized Sri Lankan phone numbers."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((c) => {
            const waUrl = buildWhatsAppUrl(c.phone, `Ayubowan ${c.name || ''}, contacting you from Wadu Maduwa Carpentry Workshop.`);
            const telUrl = buildTelUrl(c.phone);
            const tagList = (c.tags || '').split(',').map((t) => t.trim()).filter(Boolean);
            return (
              <div key={c.normalizedPhone} className="bg-white border border-[#E8DEC8] rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#FAF4EB] border border-[#E8DEC8] text-[#8B5E3C] flex items-center justify-center shrink-0">
                        <User className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-[#2B190E] truncate">{c.name || 'Unnamed Customer'}</h4>
                        <p className="text-xs text-[#7A6252] font-mono">{c.phone}</p>
                      </div>
                    </div>
                    {c.isRepeatCustomer && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300 shrink-0">
                        <Repeat className="w-3 h-3" /> Repeat
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center bg-[#FAF4EB]/60 rounded-xl p-2 border border-[#E8DEC8] text-xs">
                    <div>
                      <span className="font-black text-[#2B190E] block">{c.orderCount}</span>
                      <span className="text-[10px] text-[#7A6252]">Orders</span>
                    </div>
                    <div>
                      <span className="font-black text-[#2B190E] block">{c.inquiryCount}</span>
                      <span className="text-[10px] text-[#7A6252]">Inquiries</span>
                    </div>
                    <div>
                      <span className="font-bold text-[#2B190E] block truncate">{c.district || '-'}</span>
                      <span className="text-[10px] text-[#7A6252]">District</span>
                    </div>
                  </div>

                  {tagList.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {tagList.map((tag) => (
                        <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#FAF4EB] text-[#8B5E3C] border border-[#E8DEC8]">
                          <Tag className="w-2.5 h-2.5" /> {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E8DEC8]">
                  <span className="text-[11px] text-[#7A6252]">Last: {formatIsoDate(c.lastActivityAt)}</span>
                  <div className="flex items-center gap-1.5">
                    {telUrl && (
                      <a href={telUrl} className="p-2 rounded-xl bg-white hover:bg-[#FAF4EB] text-[#2B190E] border border-[#E8DEC8]" title="Call">
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {waUrl && (
                      <a href={waUrl} target="_blank" rel="noreferrer" className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200" title="WhatsApp">
                        <Send className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => openDetail(c.normalizedPhone)}
                      className="px-3 py-2 rounded-xl bg-[#2B190E] hover:bg-[#3D2415] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>History</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Customer Detail Modal */}
      <AccessibleModal
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer?.name || 'Customer Profile'}
        subtitle={selectedCustomer?.phone ? `${selectedCustomer.phone} • ${selectedCustomer.district || 'Sri Lanka'}` : undefined}
        maxWidth="max-w-3xl"
      >
        {loadingDetail ? (
          <div className="py-10 flex items-center justify-center gap-2 text-xs font-bold text-[#7A6252]">
            <Loader2 className="w-5 h-5 animate-spin text-[#8B5E3C]" />
            <span>Loading customer history...</span>
          </div>
        ) : selectedCustomer && (
          <div className="space-y-4 text-xs">
            <form onSubmit={handleSaveProfile} className="bg-[#FAF4EB]/60 border border-[#E8DEC8] rounded-2xl p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#2B190E] mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="VIP, Architect, Repeat Client"
                    className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-white outline-none focus:border-[#8B5E3C]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#2B190E] mb-1">Internal Notes</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Prefers Grade-A Teak, morning calls..."
                    className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-white outline-none focus:border-[#8B5E3C]"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-[#2B190E] hover:bg-[#3D2415] text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5 text-amber-400" />}
                  <span>Save Customer Notes</span>
                </button>
              </div>
            </form>

            {/* Orders History */}
            <div className="space-y-2">
              <h4 className="font-bold text-[#2B190E] uppercase tracking-wider text-[11px]">
                Custom Orders ({(selectedCustomer.orders || []).length})
              </h4>
              {(selectedCustomer.orders || []).length === 0 ? (
                <p className="text-[#7A6252] italic">No orders placed yet.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selectedCustomer.orders.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => {
                        setSelectedCustomer(null);
                        onInspectOrder(o.id);
                      }}
                      className="w-full text-left p-3 rounded-xl bg-white border border-[#E8DEC8] hover:border-[#8B5E3C] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div>
                        <span className="font-mono font-bold text-[#8B5E3C] mr-2">{o.orderNumber}</span>
                        <span className="font-bold text-[#2B190E]">{o.designTitle || o.furnitureType}</span>
                        <span className="block text-[11px] text-[#7A6252]">
                          {o.woodType} &bull; {o.dimensions} &bull; {formatIsoDate(o.createdAt)}
                        </span>
                      </div>
                      <StatusBadge status={o.status} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Inquiries History */}
            <div className="space-y-2">
              <h4 className="font-bold text-[#2B190E] uppercase tracking-wider text-[11px]">
                Contact Inquiries ({(selectedCustomer.inquiries || []).length})
              </h4>
              {(selectedCustomer.inquiries || []).length === 0 ? (
                <p className="text-[#7A6252] italic">No inquiries recorded.</p>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedCustomer.inquiries.map((inq) => (
                    <div key={inq.id} className="p-3 rounded-xl bg-white border border-[#E8DEC8] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#2B190E]">{formatIsoDate(inq.createdAt)}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF4EB] border border-[#E8DEC8]">{inq.status}</span>
                      </div>
                      <p className="text-[#5C4535]">{inq.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </AccessibleModal>
    </div>
  );
}
