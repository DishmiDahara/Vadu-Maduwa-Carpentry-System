import React from 'react';
import { Phone, Mail, MapPin, Clock, MessageCircle, Share2, Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useWorkshopSettings } from '../context/WorkshopSettingsContext';
import { normalizeSriLankaPhone, formatSriLankaLocalPhone } from '../utils/workshopHelpers';
import logoImg from '../assets/logo.png';

export default function Footer({ setActiveTab }) {
  const { t } = useLanguage();
  const { settings } = useWorkshopSettings();

  const waNumber = normalizeSriLankaPhone(settings.whatsapp || settings.phone || '94763288611', '94763288611');
  const waDisplay = formatSriLankaLocalPhone(waNumber);
  const phoneDisplay = settings.officePhone
    ? `${settings.phone || '076 328 8611'} / ${settings.officePhone}`
    : (settings.phone || '076 328 8611');
  const showSeparateWa = waDisplay && formatSriLankaLocalPhone(settings.phone || '076 328 8611') !== waDisplay;

  return (
    <footer className="bg-[#1D1109] text-amber-100/80 pt-12 pb-8 border-t border-[#3D2415]">
      <div className="site-container">

        {/* Footer Top Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-10">

          {/* Column 1: Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              {logoImg && (
                <img src={logoImg} alt="වඩු මඩුව Logo" className="h-12 sm:h-14 w-auto object-contain" />
              )}
              <div>
                <span className="font-heading font-black text-xl text-white block leading-tight">{t('brandName')}</span>
                <span className="text-[9.5px] tracking-widest text-amber-300 uppercase block mt-1.5 leading-relaxed">{t('brandTag')}</span>
              </div>
            </div>
            <p className="text-xs text-amber-200/70 leading-relaxed">
              {t('footerDesc')}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                aria-label="Workshop Website"
                className="w-8 h-8 rounded-full bg-[#2B190E] border border-[#4A2E1B] flex items-center justify-center text-amber-300 hover:text-white hover:bg-[#8B5E3C] transition-all cursor-pointer"
              >
                <Globe className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('feedback')}
                aria-label="Client Reviews"
                className="w-8 h-8 rounded-full bg-[#2B190E] border border-[#4A2E1B] flex items-center justify-center text-amber-300 hover:text-white hover:bg-[#8B5E3C] transition-all cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <a
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="w-8 h-8 rounded-full bg-[#2B190E] border border-[#4A2E1B] flex items-center justify-center text-emerald-400 hover:bg-emerald-600 hover:text-white transition-all"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-b border-[#4A2E1B] pb-2">{t('quickLinks')}</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setActiveTab('home')} className="hover:text-amber-400 transition-colors cursor-pointer">{t('home')}</button></li>
              <li><button onClick={() => setActiveTab('about')} className="hover:text-amber-400 transition-colors cursor-pointer">{t('aboutUs')}</button></li>
              <li><button onClick={() => setActiveTab('catalog')} className="hover:text-amber-400 transition-colors cursor-pointer">{t('catalog')}</button></li>
              <li><button onClick={() => setActiveTab('services')} className="hover:text-amber-400 transition-colors cursor-pointer">{t('services')}</button></li>
              <li><button onClick={() => setActiveTab('gallery')} className="hover:text-amber-400 transition-colors cursor-pointer">{t('gallery')}</button></li>
              <li><button onClick={() => setActiveTab('contact')} className="hover:text-amber-400 transition-colors cursor-pointer">{t('contact')}</button></li>
            </ul>
          </div>

          {/* Column 3: Our Services */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-b border-[#4A2E1B] pb-2">{t('ourServices')}</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setActiveTab('services')} className="hover:text-amber-400 transition-colors cursor-pointer">{t('svcDoors')}</button></li>
              <li><button onClick={() => setActiveTab('services')} className="hover:text-amber-400 transition-colors cursor-pointer">{t('svcWindows')}</button></li>
              <li><button onClick={() => setActiveTab('services')} className="hover:text-amber-400 transition-colors cursor-pointer">{t('svcStaircases')}</button></li>
              <li><button onClick={() => setActiveTab('services')} className="hover:text-amber-400 transition-colors cursor-pointer">{t('svcPantry')}</button></li>
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-b border-[#4A2E1B] pb-2">{t('contactInfo')}</h4>
            <ul className="space-y-2.5 text-xs text-amber-200/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <a
                  href={settings.mapsUrl || 'https://maps.app.goo.gl/yzoz7pPtRuo15tSK6'}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-amber-400 underline transition-colors"
                >
                  {settings.address || t('addressValue')}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{phoneDisplay}</span>
              </li>
              {showSeparateWa && (
                <li className="flex items-center gap-2.5">
                  <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <a
                    href={`https://wa.me/${waNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-amber-400 transition-colors"
                  >
                    {waDisplay} (WhatsApp)
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{settings.email || 'info@wadumaduwa.lk'}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{settings.openingHours || t('workingHoursValue')}</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Footer Bottom Bar */}
        <div className="pt-6 border-t border-[#3D2415] text-center text-xs text-amber-200/60 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>{t('allRightsReserved')}</p>
          <p className="text-amber-300/50">{t('designedForCraftsmanship')}</p>
        </div>

      </div>
    </footer>
  );
}
