import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MessageCircle
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useWorkshopSettings } from '../context/WorkshopSettingsContext';
import { api } from '../services/api';
import { normalizeSriLankaPhone } from '../utils/workshopHelpers';

export default function ContactPage({ selectedProduct }) {
  const { t } = useLanguage();
  const { settings } = useWorkshopSettings();

  const initialProductName = selectedProduct?.productName || selectedProduct?.title || '';
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    productInterest: initialProductName,
    message: initialProductName ? `I am inquiring about ${initialProductName}.` : ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [serverOffline, setServerOffline] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const productName = selectedProduct?.productName || selectedProduct?.title || '';
    if (productName) {
      setFormData((prev) => ({
        ...prev,
        productInterest: productName,
        message: prev.message || `I am inquiring about ${productName}.`
      }));
    }
  }, [selectedProduct]);

  const buildWhatsAppUrl = () => {
    const workshopWa = normalizeSriLankaPhone(settings.whatsapp || settings.phone, '94773769849');
    const lines = [
      '*වඩු මඩුව (Wadu Maduwa) - Customer Inquiry*',
      '',
      `• *Name:* ${formData.name.trim() || '-'}`,
      `• *Phone:* ${formData.phone.trim() || '-'}`,
      formData.email.trim() ? `• *Email:* ${formData.email.trim()}` : null,
      formData.productInterest.trim() ? `• *Interested In:* ${formData.productInterest.trim()}` : null,
      '',
      '*Message:*',
      formData.message.trim() || '-'
    ].filter((l) => l !== null);
    return `https://wa.me/${workshopWa}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setServerOffline(false);

    if (!formData.name.trim() || !formData.phone.trim() || !formData.message.trim()) {
      setError('Please fill in your name, phone number, and message.');
      return;
    }

    setSubmitting(true);
    try {
      await api.createInquiry({
        customerName: formData.name.trim(),
        customerPhone: formData.phone.trim(),
        customerEmail: formData.email.trim() || null,
        productInterest: formData.productInterest.trim() || null,
        message: formData.message.trim()
      });
      setSubmitted(true);
      setFormData({ name: '', email: '', phone: '', productInterest: '', message: '' });
    } catch (err) {
      if (err?.isNetworkError) {
        setServerOffline(true);
        setError('Our online inquiry server is currently unavailable. Please send your message directly via WhatsApp or call our workshop below.');
      } else {
        setError(err.message || 'Could not submit inquiry right now. Please try again or contact us on WhatsApp.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleMapClick = () => {
    window.open(settings.mapsUrl || 'https://maps.app.goo.gl/yzoz7pPtRuo15tSK6', '_blank', 'noopener,noreferrer');
  };

  const phoneClean = (settings.phone || '0773769849').replace(/\s+/g, '');

  return (
    <div className="bg-[#FBF8F3] text-[#2B190E] min-h-screen pb-16 pt-6">
      <div className="site-container space-y-6">

        {/* Header */}
        <div className="border-b border-[#E8DEC8] pb-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#2B190E]">{t('contactTitle')}</h1>
          <p className="text-xs sm:text-sm text-[#7A6252] mt-0.5 font-medium">{t('contactSubtitle')}</p>
        </div>

        {/* 3-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* Column 1: Info (4 Cols) */}
          <div className="lg:col-span-4 bg-white border border-[#E8DEC8] rounded-2xl p-5 shadow-sm space-y-5">

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FAF4EB] text-[#8B5E3C] flex items-center justify-center shrink-0 border border-[#E8DEC8]">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#2B190E]">{t('address')}</h4>
                <p className="text-xs text-[#7A6252] leading-relaxed mt-0.5 font-medium">
                  {settings.address || t('addressValue')}
                </p>
                <button
                  type="button"
                  onClick={handleMapClick}
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#8B5E3C] hover:underline cursor-pointer"
                >
                  <span>{t('openInMaps')}</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-[#E8DEC8] pt-4">
              <div className="w-9 h-9 rounded-xl bg-[#FAF4EB] text-[#8B5E3C] flex items-center justify-center shrink-0 border border-[#E8DEC8]">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#2B190E]">{t('phoneWhatsapp')}</h4>
                <p className="text-xs text-[#7A6252] mt-0.5 font-semibold">
                  <a href={`tel:${phoneClean}`} className="hover:text-[#8B5E3C]">
                    {settings.phone || '077 376 9849'} (Hotline / WhatsApp)
                  </a>
                </p>
                {settings.officePhone && (
                  <p className="text-xs text-[#7A6252] font-semibold">
                    <a href={`tel:${settings.officePhone.replace(/\s+/g, '')}`} className="hover:text-[#8B5E3C]">
                      {settings.officePhone} (Office)
                    </a>
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-[#E8DEC8] pt-4">
              <div className="w-9 h-9 rounded-xl bg-[#FAF4EB] text-[#8B5E3C] flex items-center justify-center shrink-0 border border-[#E8DEC8]">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#2B190E]">{t('email')}</h4>
                <p className="text-xs text-[#7A6252] mt-0.5">{settings.email || 'info@wadumaduwa.lk'}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-[#E8DEC8] pt-4">
              <div className="w-9 h-9 rounded-xl bg-[#FAF4EB] text-[#8B5E3C] flex items-center justify-center shrink-0 border border-[#E8DEC8]">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#2B190E]">{t('workingHours')}</h4>
                <p className="text-xs text-[#7A6252] mt-0.5">{settings.openingHours || t('workingHoursValue')}</p>
                <p className="text-[10px] text-red-500 font-semibold mt-0.5">{settings.sundayNote || t('sundayClosed')}</p>
              </div>
            </div>

          </div>

          {/* Column 2: Interactive Google Map Card with Live Preview (4 Cols) */}
          <div className="lg:col-span-4 h-full min-h-[420px] bg-gradient-to-br from-[#23160D] to-[#3D2415] text-white border border-[#3D2415] rounded-2xl overflow-hidden shadow-sm p-6 flex flex-col justify-between group relative">
            <div className="space-y-3 z-10">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold font-heading text-white">{t('workshopLocation')}</h3>
              <p className="text-xs text-amber-200/70 leading-relaxed font-medium">
                {settings.address || t('addressValue')}
              </p>
            </div>

            {/* Embedded Google Maps Preview */}
            <div className="my-4 rounded-xl overflow-hidden border border-[#4A2E1B] shadow-inner relative flex-1 min-h-[220px] w-full bg-[#1A0E07]">
              <iframe
                title="Wadumaduwa Workshop Location Map"
                src="https://maps.google.com/maps?q=6.5273329,79.9869844+(Wadumaduwa+Dodangoda)&hl=en&z=15&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[220px]"
              ></iframe>
            </div>

            <div className="z-10 pt-4 border-t border-[#4A2E1B]">
              <button
                type="button"
                onClick={handleMapClick}
                className="w-full flex items-center justify-between text-xs font-bold text-amber-300 hover:text-amber-200 group/btn cursor-pointer transition-colors"
              >
                <span className="group-hover/btn:underline">{t('openInMaps')}</span>
                <ExternalLink className="w-4 h-4 text-amber-300 group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Column 3: Contact Form (4 Cols) */}
          <div className="lg:col-span-4 bg-white border border-[#E8DEC8] rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-base font-extrabold text-[#2B190E]">{t('sendMessage')}</h3>

            {submitted ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-center space-y-2.5">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-xs font-bold text-emerald-800">{t('messageSentSuccess')}</p>
                <p className="text-[11px] text-emerald-700">
                  Our workshop team has received your inquiry and will contact you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 inline-block text-xs font-bold text-[#8B5E3C] underline cursor-pointer"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                {error && (
                  <div
                    role="alert"
                    className={`rounded-xl p-3.5 space-y-2.5 text-xs border ${
                      serverOffline
                        ? 'bg-amber-50 border-amber-200 text-[#2B190E]'
                        : 'bg-red-50 border-red-200 text-red-700 animate-shake'
                    }`}
                  >
                    <div className="flex items-start gap-2 font-semibold">
                      <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${serverOffline ? 'text-amber-600' : 'text-red-500'}`} />
                      <span>{error}</span>
                    </div>
                    {serverOffline && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <a
                          href={buildWhatsAppUrl()}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 min-w-[160px] bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Send via WhatsApp</span>
                        </a>
                        <a
                          href={`tel:${phoneClean}`}
                          className="bg-white hover:bg-[#FAF4EB] text-[#2B190E] border border-[#E8DEC8] py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#8B5E3C]" />
                          <span>Call {settings.phone || '077 376 9849'}</span>
                        </a>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#2B190E] mb-1">{t('yourName')}</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#E8DEC8] rounded-xl text-xs text-[#2B190E] outline-none focus:border-[#8B5E3C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2B190E] mb-1">{t('phoneNumber')}</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 077 123 4567"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#E8DEC8] rounded-xl text-xs text-[#2B190E] outline-none focus:border-[#8B5E3C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2B190E] mb-1">{t('emailAddress')}</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#E8DEC8] rounded-xl text-xs text-[#2B190E] outline-none focus:border-[#8B5E3C]"
                  />
                </div>

                {formData.productInterest && (
                  <div>
                    <label className="block text-xs font-bold text-[#2B190E] mb-1">Interested Product / Category</label>
                    <input
                      type="text"
                      value={formData.productInterest}
                      onChange={(e) => setFormData({ ...formData, productInterest: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#E8DEC8] rounded-xl text-xs text-[#2B190E] outline-none focus:border-[#8B5E3C]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#2B190E] mb-1">{t('projectDetails')}</label>
                  <textarea
                    rows={3}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#E8DEC8] rounded-xl text-xs text-[#2B190E] outline-none focus:border-[#8B5E3C]"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#3D2415] hover:bg-[#8B5E3C] text-white py-2.5 rounded-xl font-bold text-xs transition-all shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>{submitting ? 'Sending...' : t('submitBtn')}</span>
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
