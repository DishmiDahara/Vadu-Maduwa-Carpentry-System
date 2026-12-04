import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Calendar, Loader2 } from 'lucide-react';
import { api, resolveMediaUrl } from '../../services/api';
import { formatIsoDate } from '../../utils/workshopHelpers';
import { AccessibleModal, ConfirmDialog, ImageUploadField, EmptyState } from './AdminUI';

const GALLERY_CATEGORIES = ['Wooden Doors', 'Pantry Cupboards', 'Staircases'];

export default function AdminGalleryTab({
  gallery = [],
  onRefresh,
  openAddGallerySignal,
  onClearAddSignal,
  showToast
}) {
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    title: '',
    category: GALLERY_CATEGORIES[0],
    imageUrl: '',
    description: '',
    completedDate: new Date().toISOString().slice(0, 10)
  });

  const openAdd = () => {
    setEditingItem(null);
    setForm({
      title: '',
      category: GALLERY_CATEGORIES[0],
      imageUrl: '',
      description: '',
      completedDate: new Date().toISOString().slice(0, 10)
    });
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (openAddGallerySignal) {
      openAdd();
      onClearAddSignal();
    }
  }, [openAddGallerySignal]);

  const openEdit = (item) => {
    setEditingItem(item);
    const validCat = GALLERY_CATEGORIES.includes(item.category) ? item.category : GALLERY_CATEGORIES[0];
    setForm({
      title: item.title || '',
      category: validCat,
      imageUrl: item.imageUrl || '',
      description: item.description || '',
      completedDate: item.completedDate || new Date().toISOString().slice(0, 10)
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.imageUrl.trim()) {
      showToast('Please provide a project title and upload/select an image.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        imageUrl: form.imageUrl.trim(),
        description: form.description.trim(),
        completedDate: form.completedDate || null
      };
      if (editingItem) {
        await api.updateGalleryItem(editingItem.id, payload);
        showToast('Showcase photo updated');
      } else {
        await api.createGalleryItem(payload);
        showToast('Showcase photo added');
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.deleteGalleryItem(deleteTarget.id);
      showToast('Showcase photo removed');
      setDeleteTarget(null);
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filtered = gallery.filter((g) => categoryFilter === 'ALL' || g.category === categoryFilter);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-white border border-[#E8DEC8] rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              categoryFilter === 'ALL' ? 'bg-[#2B190E] text-amber-300' : 'bg-[#FAF4EB] text-[#7A6252] border border-[#E8DEC8]'
            }`}
          >
            All ({gallery.length})
          </button>
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                categoryFilter === cat ? 'bg-[#2B190E] text-amber-300' : 'bg-[#FAF4EB] text-[#7A6252] border border-[#E8DEC8]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="bg-[#2B190E] hover:bg-[#3D2415] text-white px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Add Showcase Photo</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No showcase photos yet"
          description="Upload photos of completed doors, pantry cupboards, and staircases to feature on the public Gallery page."
          actionLabel="Upload Showcase Photo"
          onAction={openAdd}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div key={item.id} className="bg-white border border-[#E8DEC8] rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
              <div>
                <div className="relative h-48 bg-[#FAF4EB]">
                  <img
                    src={resolveMediaUrl(item.imageUrl)}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.currentTarget.src = '/images/doors/IMG_6930.PNG'; }}
                  />
                  <span className="absolute top-2.5 left-2.5 bg-black/75 backdrop-blur-sm text-amber-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    {item.category}
                  </span>
                </div>
                <div className="p-4 space-y-1.5">
                  <h4 className="font-bold text-sm text-[#2B190E]">{item.title}</h4>
                  <p className="text-xs text-[#7A6252] leading-relaxed line-clamp-2">{item.description}</p>
                </div>
              </div>
              <div className="px-4 py-3 border-t border-[#E8DEC8] flex items-center justify-between gap-2 text-xs">
                <span className="text-[11px] text-[#7A6252] inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#8B5E3C]" />
                  {formatIsoDate(item.completedDate)}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#FAF4EB] hover:bg-amber-100 text-[#8B5E3C] border border-[#E8DEC8] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 cursor-pointer"
                    title="Delete Photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AccessibleModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Showcase Photo' : 'Add Completed Project Photo'}
        subtitle="Displayed in the public Completed Projects Gallery."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-[#2B190E] uppercase mb-1">Project Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Carved Teak Main Entrance Door - Kalutara"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none focus:border-[#8B5E3C]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#2B190E] uppercase mb-1">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none"
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#2B190E] uppercase mb-1">Completed Date</label>
              <input
                type="date"
                value={form.completedDate}
                onChange={(e) => setForm({ ...form, completedDate: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none"
              />
            </div>
          </div>

          <ImageUploadField
            label="Project Photograph *"
            value={form.imageUrl}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
          />

          <div>
            <label className="block font-bold text-[#2B190E] uppercase mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="100% seasoned Ceylon Teak with satin polyurethane polish..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E8DEC8]">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl font-bold text-[#7A6252] border border-[#E8DEC8] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[#2B190E] hover:bg-[#3D2415] text-white px-5 py-2 rounded-xl font-bold shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingItem ? 'Save Changes' : 'Add Photo'}</span>
            </button>
          </div>
        </form>
      </AccessibleModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Showcase Photo?"
        message={`Remove "${deleteTarget?.title || ''}" from the public gallery?`}
        confirmLabel="Delete Photo"
        danger
      />
    </div>
  );
}
