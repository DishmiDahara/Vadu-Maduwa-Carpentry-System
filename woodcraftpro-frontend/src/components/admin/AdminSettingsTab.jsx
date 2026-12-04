import React, { useState, useEffect } from 'react';
import { Save, Plus, X, Lock, MessageSquare, Users, Loader2 } from 'lucide-react';
import { api } from '../../services/api';
import { useWorkshopSettings } from '../../context/WorkshopSettingsContext';
import { ORDER_STATUSES, DEFAULT_WHATSAPP_TEMPLATES, safeJsonParse } from '../../utils/workshopHelpers';

export default function AdminSettingsTab({ settings, onSaved, showToast }) {
  const { refreshPublicSettings } = useWorkshopSettings();

  const [form, setForm] = useState({
    workshopName: '',
    tagline: '',
    phone: '',
    officePhone: '',
    whatsapp: '',
    email: '',
    address: '',
    mapsUrl: '',
    openingHours: '',
    sundayNote: '',
    leadCarpenter: ''
  });
  const [carpenters, setCarpenters] = useState([]);
  const [newCarpenter, setNewCarpenter] = useState('');
  const [templates, setTemplates] = useState(DEFAULT_WHATSAPP_TEMPLATES);
  const [saving, setSaving] = useState(false);

  // Change password state
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setForm({
      workshopName: settings.workshopName || '',
      tagline: settings.tagline || '',
      phone: settings.phone || '',
      officePhone: settings.officePhone || '',
      whatsapp: settings.whatsapp || '',
      email: settings.email || '',
      address: settings.address || '',
      mapsUrl: settings.mapsUrl || '',
      openingHours: settings.openingHours || '',
      sundayNote: settings.sundayNote || '',
      leadCarpenter: settings.leadCarpenter || ''
    });
    setCarpenters(safeJsonParse(settings.carpentersJson, ['Dhara Gajanayaka', 'Somadasa Silva']));
    setTemplates({
      ...DEFAULT_WHATSAPP_TEMPLATES,
      ...safeJsonParse(settings.whatsappTemplatesJson, {})
    });
  }, [settings]);

  const handleSaveAll = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        carpentersJson: JSON.stringify(carpenters),
        whatsappTemplatesJson: JSON.stringify(templates)
      };
      await api.saveSettings(payload);
      await refreshPublicSettings();
      onSaved();
      showToast('Workshop settings saved and reflected across the website');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddCarpenter = () => {
    const trimmed = newCarpenter.trim();
    if (!trimmed || carpenters.includes(trimmed)) return;
    setCarpenters((prev) => [...prev, trimmed]);
    setNewCarpenter('');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword.length < 8) {
      showToast('New password must be at least 8 characters.', 'error');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      showToast('New password and confirmation do not match.', 'error');
      return;
    }
    setSavingPwd(true);
    try {
      await api.changePassword(pwdForm.currentPassword, pwdForm.newPassword);
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Admin password updated successfully');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      {/* 1. Workshop Profile & Contact Info */}
      <form onSubmit={handleSaveAll} className="space-y-6">
        <div className="bg-white border border-[#E8DEC8] rounded-2xl p-6 shadow-sm space-y-4 text-xs">
          <div className="border-b border-[#E8DEC8] pb-3">
            <h3 className="font-bold text-base text-[#2B190E]">Workshop Profile &amp; Contact Information</h3>
            <p className="text-xs text-[#7A6252]">Saved on the server and reflected live on the public Footer, Contact Page, and Custom Order WhatsApp links.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-bold text-[#2B190E] uppercase mb-1">Workshop Business Name</label>
              <input
                type="text"
                required
                value={form.workshopName}
                onChange={(e) => setForm({ ...form, workshopName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#2B190E] uppercase mb-1">Hotline / Mobile Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#2B190E] uppercase mb-1">Office Landline</label>
              <input
                type="text"
                value={form.officePhone}
                onChange={(e) => setForm({ ...form, officePhone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#2B190E] uppercase mb-1">WhatsApp Number (947XXXXXXXX)</label>
              <input
                type="text"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#2B190E] uppercase mb-1">Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-[#2B190E] uppercase mb-1">Workshop Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#2B190E] uppercase mb-1">Opening Hours</label>
              <input
                type="text"
                value={form.openingHours}
                onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#2B190E] uppercase mb-1">Sunday / Holiday Note</label>
              <input
                type="text"
                value={form.sundayNote}
                onChange={(e) => setForm({ ...form, sundayNote: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#2B190E] uppercase mb-1">Google Maps URL</label>
              <input
                type="url"
                value={form.mapsUrl}
                onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#2B190E] uppercase mb-1">Lead Master Carpenter</label>
              <input
                type="text"
                value={form.leadCarpenter}
                onChange={(e) => setForm({ ...form, leadCarpenter: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 font-semibold outline-none focus:border-[#8B5E3C]"
              />
            </div>
          </div>
        </div>

        {/* 2. Workshop Carpenters Roster */}
        <div className="bg-white border border-[#E8DEC8] rounded-2xl p-6 shadow-sm space-y-4 text-xs">
          <div className="border-b border-[#E8DEC8] pb-3">
            <h3 className="font-bold text-base text-[#2B190E] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#8B5E3C]" />
              <span>Workshop Carpenters Roster</span>
            </h3>
            <p className="text-xs text-[#7A6252]">Used in the Assigned Carpenter dropdown on custom orders.</p>
          </div>

          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              value={newCarpenter}
              onChange={(e) => setNewCarpenter(e.target.value)}
              placeholder="Add carpenter name..."
              className="flex-1 px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
            />
            <button
              type="button"
              onClick={handleAddCarpenter}
              className="px-4 py-2 rounded-xl bg-[#2B190E] hover:bg-[#3D2415] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-amber-400" /> Add
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {carpenters.map((c) => (
              <span key={c} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FAF4EB] border border-[#E8DEC8] font-bold text-[#2B190E]">
                <span>{c}</span>
                <button
                  type="button"
                  onClick={() => setCarpenters((prev) => prev.filter((x) => x !== c))}
                  className="text-red-500 hover:text-red-700 cursor-pointer"
                  aria-label={`Remove ${c}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* 3. Editable WhatsApp Templates per Order Status */}
        <div className="bg-white border border-[#E8DEC8] rounded-2xl p-6 shadow-sm space-y-4 text-xs">
          <div className="border-b border-[#E8DEC8] pb-3">
            <h3 className="font-bold text-base text-[#2B190E] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              <span>WhatsApp Status Message Templates</span>
            </h3>
            <p className="text-xs text-[#7A6252]">
              Available placeholders: <code className="bg-[#FAF4EB] px-1 rounded">{'{name}'}</code>,{' '}
              <code className="bg-[#FAF4EB] px-1 rounded">{'{orderNumber}'}</code>,{' '}
              <code className="bg-[#FAF4EB] px-1 rounded">{'{item}'}</code>,{' '}
              <code className="bg-[#FAF4EB] px-1 rounded">{'{wood}'}</code>,{' '}
              <code className="bg-[#FAF4EB] px-1 rounded">{'{siteVisitDate}'}</code>,{' '}
              <code className="bg-[#FAF4EB] px-1 rounded">{'{reason}'}</code>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ORDER_STATUSES.map((st) => (
              <div key={st.id} className="space-y-1">
                <label className="block font-bold text-[#2B190E]">{st.label} ({st.sinhala})</label>
                <textarea
                  rows={2}
                  value={templates[st.id] || ''}
                  onChange={(e) => setTemplates({ ...templates, [st.id]: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
                />
              </div>
            ))}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="bg-[#2B190E] hover:bg-[#3D2415] text-white px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 text-amber-400" />}
              <span>Save All Workshop Settings</span>
            </button>
          </div>
        </div>
      </form>

      {/* 4. Account Security: Change Password */}
      <form onSubmit={handleChangePassword} className="bg-white border border-[#E8DEC8] rounded-2xl p-6 shadow-sm space-y-4 text-xs">
        <div className="border-b border-[#E8DEC8] pb-3">
          <h3 className="font-bold text-base text-[#2B190E] flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#8B5E3C]" />
            <span>Change Admin Password</span>
          </h3>
          <p className="text-xs text-[#7A6252]">Passwords are stored securely using BCrypt hashing on the server.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-bold text-[#2B190E] uppercase mb-1">Current Password *</label>
            <input
              type="password"
              required
              value={pwdForm.currentPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
            />
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] uppercase mb-1">New Password (min 8 chars) *</label>
            <input
              type="password"
              required
              minLength={8}
              value={pwdForm.newPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
            />
          </div>
          <div>
            <label className="block font-bold text-[#2B190E] uppercase mb-1">Confirm New Password *</label>
            <input
              type="password"
              required
              minLength={8}
              value={pwdForm.confirmPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 outline-none focus:border-[#8B5E3C]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPwd}
            className="bg-[#3D2415] hover:bg-[#8B5E3C] text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {savingPwd && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Update Password</span>
          </button>
        </div>
      </form>
    </div>
  );
}
