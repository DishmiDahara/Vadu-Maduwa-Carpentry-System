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
  MessageCircle,
  X
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useWorkshopSettings } from '../context/WorkshopSettingsContext';
import { api, resolveMediaUrl, resolveAbsoluteMediaUrl } from '../services/api';
import { normalizeSriLankaPhone, formatSriLankaLocalPhone } from '../utils/workshopHelpers';

export default function ContactPage({ selectedProduct, onClearSelectedProduct }) {
  const { t } = useLanguage();
  const { settings } = useWorkshopSettings();

  const initialProductName = selectedProduct?.productName || selectedProduct?.title || '';
  const initialProductCategory = selectedProduct?.category || '';
  const initialProductImage = selectedProduct?.imageUrl || selectedProduct?.image || '';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    productInterest: initialProductName,
    productCategory: initialProductCategory,
    productImage: initialProductImage,
    message: initialProductName ? `I am inquiring about ${initialProductName}.` : ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [serverOffline, setServerOffline] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [lastWhatsAppUrl, setLastWhatsAppUrl] = useState('');
  const [lastProductSnapshot, setLastProductSnapshot] = useState(null);

  useEffect(() => {
    const productName = selectedProduct?.productName || selectedProduct?.title || '';
    const productCategory = selectedProduct?.category || '';
    const productImage = selectedProduct?.imageUrl || selectedProduct?.image || '';
    if (productName || productImage) {
      setSubmitted(false);
      setError('');
      setServerOffline(false);
      setFormData((prev) => ({
        ...prev,
        productInterest: productName,
        productCategory,
        productImage,
        message: `I am inquiring about ${productName || 'this carpentry product'}.`
      }));
    }
  }, [selectedProduct]);

  const buildWhatsAppUrl = (snapshot = formData) => {
    const workshopWa = normalizeSriLankaPhone(settings.whatsapp || '94763288611', '94763288611');
    const absImageUrl = resolveAbsoluteMediaUrl(snapshot.productImage);
    const hasProduct = Boolean((snapshot.productInterest || '').trim() || absImageUrl);

    const lines = [
      '*වඩු මඩුව (Wadu Maduwa) - Product Inquiry*',
      '',
      snapshot.productInterest?.trim() ? `• *Selected Product:* ${snapshot.productInterest.trim()}` : null,
      snapshot.productCategory?.trim() ? `• *Category:* ${snapshot.productCategory.trim()}` : null,
      absImageUrl ? `• *Product Image:* ${absImageUrl}` : null,
      hasProduct ? '' : null,
      '*Customer Details:*',
      `• *Name:* ${(snapshot.name || '').trim() || '-'}`,
      `• *Phone:* ${(snapshot.phone || '').trim() || '-'}`,
      (snapshot.email || '').trim() ? `• *Email:* ${snapshot.email.trim()}` : null,
      '',
      '*Inquiry Details / Message:*',
      (snapshot.message || '').trim() || '-'
    ].filter((l) => l !== null);

    return `https://wa.me/${workshopWa}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleClearProduct = () => {
    setFormData((prev) => ({
      ...prev,
      productInterest: '',
      productCategory: '',
      productImage: '',
      message: prev.message.startsWith('I am inquiring about ') ? '' : prev.message
    }));
    if (onClearSelectedProduct) {
      onClearSelectedProduct();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setServerOffline(false);

    if (!formData.name.trim() || !formData.phone.trim() || !formData.message.trim()) {
      setError('Please fill in your name, phone number, and message.');
      return;
    }

    const absImageUrl = resolveAbsoluteMediaUrl(formData.productImage);
    const snapshot = { ...formData };
    const waUrl = buildWhatsAppUrl(snapshot);
    const messageWithImage = absImageUrl
      ? `${formData.message.trim()}\n\nProduct Image: ${absImageUrl}`
      : formData.message.trim();

    setSubmitting(true);
    try {
      await api.createInquiry({
        customerName: formData.name.trim(),
        customerPhone: formData.phone.trim(),
        customerEmail: formData.email.trim() || null,
        productInterest: formData.productInterest.trim() || null,
        message: messageWithImage
      });
      setLastWhatsAppUrl(waUrl);
      setLastProductSnapshot(
        snapshot.productInterest || snapshot.productImage
          ? {
              name: snapshot.productInterest,
              category: snapshot.productCategory,
              image: snapshot.productImage
            }
          : null
      );
      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        productInterest: '',
        productCategory: '',
        productImage: '',
        message: ''
      });
      if (onClearSelectedProduct) onClearSelectedProduct();
    } catch (err) {
      if (err?.isNetworkError) {
        setServerOffline(true);
        setError('Our online inquiry server is currently unavailable. Please send your inquiry directly via WhatsApp or call our workshop below.');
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

  const phoneClean = (settings.phone || '0763288611').replace(/\s+/g, '');
  const previewImageSrc = resolveMediaUrl(formData.productImage);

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
                    {settings.phone || '076 328 8611'} (Hotline / WhatsApp)
                  </a>
                </p>
                {settings.whatsapp &&
                  formatSriLankaLocalPhone(settings.whatsapp) !== formatSriLankaLocalPhone(settings.phone || '076 328 8611') && (
                    <p className="text-xs text-[#7A6252] mt-0.5 font-semibold">
                      <a
                        href={`https://wa.me/${normalizeSriLankaPhone(settings.whatsapp, '94763288611')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-emerald-700 text-emerald-800"
                      >
                        {formatSriLankaLocalPhone(settings.whatsapp)} (WhatsApp)
                      </a>
                    </p>
                  )}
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
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-xs font-bold text-emerald-800">{t('messageSentSuccess')}</p>
                {lastProductSnapshot && (
                  <div className="bg-white border border-[#E8DEC8] rounded-xl p-2.5 flex items-center gap-3 text-left">
                    {lastProductSnapshot.image && (
                      <img
                        src={resolveMediaUrl(lastProductSnapshot.image)}
                        alt={lastProductSnapshot.name || 'Selected product'}
                        className="w-12 h-12 rounded-lg object-cover border border-[#E8DEC8] shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      {lastProductSnapshot.category && (
                        <span className="text-[10px] font-bold text-[#8B5E3C] uppercase block">
                          {lastProductSnapshot.category}
                        </span>
                      )}
                      <span className="text-xs font-bold text-[#2B190E] line-clamp-2 block">
                        {lastProductSnapshot.name}
                      </span>
                    </div>
                  </div>
                )}
                {lastWhatsAppUrl && (
                  <a
                    href={lastWhatsAppUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Also Send via WhatsApp (with Product Photo)</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="inline-block text-xs font-bold text-[#8B5E3C] underline cursor-pointer"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                {/* Selected Product Preview Card (when user clicked Inquire / Order on a product) */}
                {(formData.productInterest || previewImageSrc) && (
                  <div className="bg-[#FAF4EB] border border-[#E8DEC8] rounded-xl p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {previewImageSrc && (
                        <img
                          src={previewImageSrc}
                          alt={formData.productInterest || 'Selected product'}
                          className="w-14 h-14 rounded-lg object-cover border border-[#8B5E3C]/40 bg-white shrink-0 shadow-sm"
                        />
                      )}
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-[#8B5E3C] uppercase tracking-wider block">
                          {formData.productCategory || 'Selected Carpentry Item'}
                        </span>
                        <p className="text-xs font-extrabold text-[#2B190E] line-clamp-2">
                          {formData.productInterest || 'Custom Woodwork'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleClearProduct}
                      title="Remove selected product"
                      className="p-1.5 text-[#7A6252] hover:text-red-600 hover:bg-white rounded-lg transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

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
                          <span>Call {settings.phone || '076 328 8611'}</span>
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

                <div className="space-y-2 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#3D2415] hover:bg-[#8B5E3C] text-white py-2.5 rounded-xl font-bold text-xs transition-all shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    <span>{submitting ? 'Sending...' : t('submitBtn')}</span>
                  </button>

                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold text-xs transition-all shadow-sm flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>
                      {formData.productImage
                        ? 'Send Inquiry via WhatsApp (with Image)'
                        : 'Send Inquiry via WhatsApp'}
                    </span>
                  </a>
                </div>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
