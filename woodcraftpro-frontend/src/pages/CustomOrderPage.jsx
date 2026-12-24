import React, { useState } from 'react';
import {
  Upload,
  Trash2,
  ChevronRight,
  HelpCircle,
  MessageSquare,
  X,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Phone,
  User,
  Building,
  FileText,
  Mail,
  Calendar,
  Hash,
  Loader2
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useWorkshopSettings } from '../context/WorkshopSettingsContext';
import { api, resolveMediaUrl, resolveAbsoluteMediaUrl } from '../services/api';
import { SRI_LANKA_DISTRICTS, normalizeSriLankaPhone } from '../utils/workshopHelpers';

export default function CustomOrderPage() {
  const { t } = useLanguage();
  const { settings } = useWorkshopSettings();

  // Customization Form State
  const [selectedWork, setSelectedWork] = useState('door');
  const [woodType, setWoodType] = useState('teak');
  const [finish, setFinish] = useState('natural');
  const [lengthCm, setLengthCm] = useState(210);
  const [widthCm, setWidthCm] = useState(105);
  const [thicknessCm, setThicknessCm] = useState(4);
  const [quantity, setQuantity] = useState(1);

  // Design Source: Customer Uploaded Design Photo (persisted on server)
  const [uploadedDesign, setUploadedDesign] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadNotice, setUploadNotice] = useState('');

  // USER DETAILS STATE
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userAddress, setUserAddress] = useState('');
  const [userDistrict, setUserDistrict] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [preferredCompletionDate, setPreferredCompletionDate] = useState('');
  const [orderDescription, setOrderDescription] = useState('');

  // Validation, Submitting & Success Modal State
  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [savedOrderInfo, setSavedOrderInfo] = useState(null);

  // Modals / Selection Drawers
  const [activeModal, setActiveModal] = useState(null);

  // All 10 Major Carpentry Product Categories
  const carpentryOptions = [
    { id: 'door', name: 'Wooden Doors (Main & Room Doors)', img: '/images/doors/IMG_6930.PNG' },
    { id: 'pantry', name: 'Pantry Cupboards (Modular Units)', img: '/images/cupboards/IMG_7175.PNG' },
    { id: 'kitchen_cabinet', name: 'Kitchen Cabinets (Island & Base)', img: '/images/cupboards/IMG_7176.PNG' },
    { id: 'window', name: 'Windows (Wooden Frame & Sash)', img: '/images/doors/IMG_6934.PNG' },
    { id: 'staircase', name: 'Staircases (Steps & Handrails)', img: '/images/stairs/IMG_7160.PNG' },
    { id: 'wardrobe', name: 'Wardrobes (3-Door Almariya)', img: '/images/cupboards/IMG_7177.PNG' },
    { id: 'bedroom_cupboard', name: 'Bedroom Cupboards (2-Door Chest)', img: '/images/cupboards/IMG_7178.PNG' },
    { id: 'table', name: 'Tables (Dining & Executive Tables)', img: '/images/cupboards/IMG_7175.PNG' },
    { id: 'chair', name: 'Chairs (Carved Solid Wood Chairs)', img: '/images/doors/IMG_6931.PNG' },
    { id: 'custom_furniture', name: 'Custom Wooden Furniture', img: '/images/stairs/IMG_7163.PNG' }
  ];

  const woodOptions = [
    { id: 'teak', name: 'Teak Wood (තේක්ක)', desc: 'Water Resistant & Premium Seasoned Hardwood' },
    { id: 'mahogany', name: 'Mahogany (මහෝගනි)', desc: 'Rich Red Finish & Termite Proof' },
    { id: 'jackwood', name: 'Jackwood (කොස්)', desc: 'Traditional Yellow Wood' },
    { id: 'satinwood', name: 'Satinwood (බුරුත)', desc: 'Ultra Dense Heavy Hardwood' }
  ];

  const finishOptions = [
    { id: 'natural', name: 'Natural PU Polish', desc: 'Preserves original wood grain & warmth' },
    { id: 'matte', name: 'Matte Polyurethane Finish', desc: 'Modern non-reflective smooth sheen' },
    { id: 'gloss', name: 'High Gloss Finish', desc: 'High reflection mirror lacquer polish' },
    { id: 'teak_stain', name: 'Teak Stain Tint', desc: 'Golden teak timber color tint' },
    { id: 'walnut', name: 'Dark Walnut Stain', desc: 'Rich dark espresso wood stain' }
  ];

  const currentWork = carpentryOptions.find((f) => f.id === selectedWork) || carpentryOptions[0];
  const currentWood = woodOptions.find((w) => w.id === woodType) || woodOptions[0];
  const currentFinish = finishOptions.find((fo) => fo.id === finish) || finishOptions[0];

  const activeDesignPreview = uploadedDesign
    ? (uploadedDesign.serverUrl ? resolveMediaUrl(uploadedDesign.serverUrl) : uploadedDesign.previewUrl)
    : currentWork.img;

  const activeDesignTitle = uploadedDesign
    ? (uploadedDesign.name || 'Custom Uploaded Design')
    : currentWork.name;

  const inferCategoryFromFilename = (filename = '') => {
    const f = filename.toLowerCase();
    if (f.includes('pantry')) return 'pantry';
    if (f.includes('kitchen') || f.includes('cabinet')) return 'kitchen_cabinet';
    if (f.includes('window')) return 'window';
    if (f.includes('stair')) return 'staircase';
    if (f.includes('wardrobe') || f.includes('almariya')) return 'wardrobe';
    if (f.includes('bedroom') || f.includes('cupboard')) return 'bedroom_cupboard';
    if (f.includes('table') || f.includes('desk')) return 'table';
    if (f.includes('chair') || f.includes('seat')) return 'chair';
    if (f.includes('door')) return 'door';
    return null;
  };

  const handleCustomerDesignUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    const inferred = inferCategoryFromFilename(file.name);
    if (inferred) setSelectedWork(inferred);

    const draftDesign = {
      id: Date.now(),
      name: file.name,
      previewUrl,
      serverUrl: null,
      file,
      size: `${(file.size / 1024).toFixed(1)} KB`
    };
    setUploadedDesign(draftDesign);
    setUploadNotice('');
    if (e.target) e.target.value = '';

    // Upload immediately to persistent server storage so admin can view the photo across reloads/devices
    setUploadingPhoto(true);
    try {
      const uploaded = await api.uploadPublicFile(file);
      if (uploaded?.url) {
        setUploadedDesign((prev) => (prev && prev.id === draftDesign.id ? { ...prev, serverUrl: uploaded.url } : prev));
      }
    } catch {
      setUploadNotice('Photo preview attached locally. You can also share it directly in WhatsApp if the server is offline.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  // ORDER SUBMISSION: Saves to backend server AND opens WhatsApp order message
  const handleSubmitOrder = async (e) => {
    e?.preventDefault();
    setValidationError('');

    if (!userName.trim() || !userAddress.trim() || !userDistrict.trim() || !userPhone.trim()) {
      setValidationError('කරුණාකර සියලුම අනිවාර්ය ක්ෂේත්‍ර (නම, ලිපිනය, දිස්ත්‍රික්කය, දුරකථන අංකය) සම්පූර්ණ කරන්න!');
      const el = document.getElementById('user-details-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    const isUploaded = Boolean(uploadedDesign);
    let persistentImageUrl = isUploaded ? (uploadedDesign.serverUrl || null) : currentWork.img;

    // Retry uploading if the user picked a file and it hasn't uploaded yet
    if (isUploaded && !persistentImageUrl && uploadedDesign.file) {
      try {
        const uploaded = await api.uploadPublicFile(uploadedDesign.file);
        if (uploaded?.url) {
          persistentImageUrl = uploaded.url;
          setUploadedDesign((prev) => (prev ? { ...prev, serverUrl: uploaded.url } : prev));
        }
      } catch {
        // Never send a temporary blob: URL to the backend
        persistentImageUrl = null;
      }
    }

    const qty = Math.max(1, Number(quantity) || 1);
    const dimText = `${lengthCm} (H/L) x ${widthCm} (W) x ${thicknessCm} (T) cm`;
    const designLabel = isUploaded
      ? `පාරිභෝගිකයාගේ අභිරුචි ඡායාරූපයකි (Customer Uploaded: ${uploadedDesign.name})`
      : `නාමාවලි නිර්මාණය (Catalogue: ${currentWork.name})`;

    let createdOrder = null;
    try {
      createdOrder = await api.createCustomOrder({
        customerName: userName.trim(),
        customerPhone: userPhone.trim(),
        customerEmail: userEmail.trim() || null,
        customerAddress: userAddress.trim(),
        customerDistrict: userDistrict,
        orderDescription: orderDescription.trim() || 'නැත',
        designTitle: activeDesignTitle,
        designImage: persistentImageUrl,
        isUploadedDesign: isUploaded,
        furnitureType: currentWork.name,
        woodType: currentWood.name,
        finish: currentFinish.name,
        dimensions: dimText,
        lengthCm,
        widthCm,
        thicknessCm,
        quantity: qty,
        preferredCompletionDate: preferredCompletionDate || null,
        orderSource: 'WEBSITE'
      });
    } catch (err) {
      console.warn('Could not save custom order to server:', err);
    } finally {
      setSubmitting(false);
    }

    setSavedOrderInfo({
      orderNumber: createdOrder?.orderNumber || null,
      savedToServer: Boolean(createdOrder?.id),
      quantity: qty
    });
    setShowSuccessModal(true);

    const orderRefLine = createdOrder?.orderNumber ? `• *ඇණවුම් අංකය (Order #):* ${createdOrder.orderNumber}\n` : '';
    const dateLine = preferredCompletionDate ? `• *අපේක්ෂිත දිනය (Preferred Date):* ${preferredCompletionDate}\n` : '';
    const emailLine = userEmail.trim() ? `• *ඊමේල් (Email):* ${userEmail.trim()}\n` : '';
    const shareableImageUrl = resolveAbsoluteMediaUrl(persistentImageUrl || currentWork.img);
    const imageLine = shareableImageUrl ? `• *නිර්මාණ ඡායාරූපය (Design Image):* ${shareableImageUrl}\n` : '';

    const message = `*වඩු මඩුව (Wadu Maduwa) - නව අභිරුචි වඩු ඇණවුම*

${orderRefLine}*පාරිභෝගික තොරතුරු:*
• *නම:* ${userName.trim()}
• *ලිපිනය:* ${userAddress.trim()}
• *දිස්ත්‍රික්කය:* ${userDistrict}
• *දුරකථන අංකය:* ${userPhone.trim()}
${emailLine}
*සැලසුම් විස්තරය (Design Details):*
• *තෝරාගත් නිර්මාණය:* ${designLabel}
• *ලී වර්ගය:* ${currentWood.name}
• *නිමාව (Finish):* ${currentFinish.name}
• *ප්‍රමාණයන් (Dimensions):* ${dimText}
• *ප්‍රමාණය (Quantity):* ${qty}
${dateLine}${imageLine}
*විශේෂ සටහන / Description:*
${orderDescription.trim() || 'නැත'}`;

    const workshopWa = normalizeSriLankaPhone(settings.whatsapp || settings.phone, '94773769849');
    const whatsappUrl = `https://wa.me/${workshopWa}?text=${encodeURIComponent(message)}`;

    setTimeout(() => {
      window.open(whatsappUrl, '_blank');
    }, 900);
  };

  return (
    <div className="bg-[#FAF8F5] text-[#2B190E] min-h-screen pb-24 sm:pb-16 pt-4 font-sans selection:bg-[#8B5E3C] selection:text-white">
      <div className="site-container space-y-5">

        {/* 1. TOP HEADER */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black font-heading text-[#2B190E]">{t('customOrderHeader')}</h1>
            <p className="text-xs text-[#7A6252] mt-0.5 font-medium">{t('customOrderSub')}</p>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal('howItWorks')}
            className="flex items-center gap-1.5 bg-white border border-[#E8DEC8] text-[#2B190E] px-3 py-1.5 rounded-full text-xs font-bold shadow-sm hover:bg-[#FAF4EB] transition-colors shrink-0 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#8B5E3C]" />
            <span>How it works</span>
          </button>
        </div>

        {/* 2. STEPPER PROGRESS BAR */}
        <div className="flex items-center justify-center gap-4 sm:gap-12 py-2 border-y border-[#E8DEC8]/60 text-xs font-bold">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-[#23160D] text-white flex items-center justify-center text-xs font-black shadow">1</div>
            <span className="text-[#23160D]">{t('step1')}</span>
          </div>
          <div className="w-8 sm:w-16 h-[1px] bg-[#E8DEC8]"></div>
          <div className="flex items-center gap-2 opacity-80">
            <div className="w-6 h-6 rounded-full bg-[#23160D] text-white flex items-center justify-center text-xs font-black">2</div>
            <span className="text-[#23160D]">{t('step2')}</span>
          </div>
          <div className="w-8 sm:w-16 h-[1px] bg-[#E8DEC8]"></div>
          <div className="flex items-center gap-2 opacity-80">
            <div className="w-6 h-6 rounded-full bg-[#23160D] text-white flex items-center justify-center text-xs font-black">3</div>
            <span className="text-[#23160D]">{t('step3')}</span>
          </div>
        </div>

        {/* 3. UPLOAD DESIGN PHOTO SECTION */}
        <div id="design-source-section" className="bg-white border border-[#E8DEC8] rounded-3xl p-4 shadow-sm space-y-3">
          <div className="border-b border-[#E8DEC8]/60 pb-3">
            <h2 className="text-sm font-black text-[#2B190E] font-heading flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#8B5E3C]" />
              <span>Upload Carpentry Design Photo</span>
            </h2>
            <p className="text-xs text-[#7A6252] mt-0.5">
              Share your door carving design, window drawing, pantry sketch, or custom furniture photo
            </p>
          </div>

          {uploadedDesign ? (
            <div className="bg-[#FAF4EB] border border-[#E8DEC8] rounded-2xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#8B5E3C] shadow-sm shrink-0 bg-white">
                  <img src={activeDesignPreview} alt={uploadedDesign.name} className="w-full h-full object-cover" />
                  <div className="absolute top-0 right-0 bg-emerald-500 text-white p-0.5 rounded-bl">
                    {uploadingPhoto ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
                  </div>
                </div>
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-black text-[#2B190E]">{uploadedDesign.name}</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                      {uploadingPhoto ? 'Uploading...' : uploadedDesign.serverUrl ? 'Saved for Workshop' : 'Uploaded Photo'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#7A6252]">
                    {uploadedDesign.size ? `${uploadedDesign.size} • ` : ''}Attached to your custom order request
                  </p>
                  {uploadNotice && (
                    <p className="text-[11px] text-amber-800 font-medium">{uploadNotice}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <label className="bg-[#23160D] hover:bg-[#3D2415] text-amber-300 px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Replace Photo</span>
                  <input type="file" accept="image/*,.pdf" onChange={handleCustomerDesignUpload} className="hidden" />
                </label>

                <button
                  type="button"
                  onClick={() => { setUploadedDesign(null); setUploadNotice(''); }}
                  className="bg-white border border-[#E8DEC8] hover:bg-red-50 text-red-600 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ) : (
            <label className="border-2 border-dashed border-[#8B5E3C]/40 hover:border-[#8B5E3C] bg-[#FAF4EB]/60 hover:bg-[#FAF4EB] rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-2 cursor-pointer transition-all">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-[#8B5E3C] flex items-center justify-center shadow-sm">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-black text-[#2B190E]">
                  Click to Upload or Drag &amp; Drop Your Carpentry Photo / Sketch
                </p>
                <p className="text-[11px] text-[#7A6252] mt-0.5">
                  Supports JPG, PNG, WEBP, PDF • Doors, Pantry Cupboards, Kitchen Cabinets, Windows, Staircases, Wardrobes, Tables &amp; Chairs
                </p>
              </div>
              <span className="text-[10px] bg-[#8B5E3C] text-white px-3 py-1 rounded-full font-bold shadow-sm">
                Browse Image from Device
              </span>
              <input type="file" accept="image/*,.pdf" onChange={handleCustomerDesignUpload} className="hidden" />
            </label>
          )}
        </div>

        {/* 4. SELECTION SUMMARY CARD */}
        <div className="bg-[#23160D] text-amber-100/90 border border-[#3D2415] rounded-3xl p-5 shadow-md space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#3D2415]">
            <div className="flex items-center gap-3">
              <img
                src={activeDesignPreview}
                alt="Selected design thumbnail"
                className="w-12 h-12 object-cover rounded-xl border border-amber-600/40 shadow shrink-0"
              />
              <div>
                <span className="text-[11px] font-bold text-amber-300/70 block uppercase tracking-wider">
                  {t('selectFurniture')}
                </span>
                <span className="text-sm font-bold text-white">{currentWork.name}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal('work')}
              className="flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-white px-3 py-1.5 rounded-lg bg-[#3D2415]/60 hover:bg-[#3D2415] transition-colors cursor-pointer"
            >
              <span>Change</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-[#3D2415]">
            <div>
              <span className="text-[11px] font-bold text-amber-300/70 block uppercase tracking-wider">{t('selectWood')}</span>
              <span className="text-sm font-bold text-white">{currentWood.name}</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal('wood')}
              className="flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-white px-3 py-1.5 rounded-lg bg-[#3D2415]/60 hover:bg-[#3D2415] transition-colors cursor-pointer"
            >
              <span>Change</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-[#3D2415]">
            <div>
              <span className="text-[11px] font-bold text-amber-300/70 block uppercase tracking-wider">{t('selectFinish')}</span>
              <span className="text-sm font-bold text-white">{currentFinish.name}</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal('finish')}
              className="flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-white px-3 py-1.5 rounded-lg bg-[#3D2415]/60 hover:bg-[#3D2415] transition-colors cursor-pointer"
            >
              <span>Change</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-amber-300/70 block uppercase tracking-wider">{t('setDimensions')}</span>
              <span className="text-sm font-bold text-white">
                {lengthCm} (H/L) × {widthCm} (W) × {thicknessCm} (Thickness) cm
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal('dimensions')}
              className="flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-white px-3 py-1.5 rounded-lg bg-[#3D2415]/60 hover:bg-[#3D2415] transition-colors cursor-pointer"
            >
              <span>Change</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 5. MANDATORY USER DETAILS FORM */}
        <div id="user-details-section" className="bg-white border border-[#E8DEC8] rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8DEC8] pb-3">
            <div>
              <h3 className="font-bold text-sm text-[#2B190E]">
                {t('customerInformation')} <span className="text-xs text-red-500 font-extrabold">*</span>
              </h3>
              <p className="text-xs text-[#7A6252] mt-0.5">
                Please fill in your details so our master carpenter can review your custom order requirements
              </p>
            </div>
            <span className="text-xs bg-amber-100 text-[#8B5E3C] font-bold px-2.5 py-1 rounded-full border border-amber-200">
              * Required
            </span>
          </div>

          {validationError && (
            <div role="alert" className="bg-red-50 border border-red-200 rounded-2xl p-3.5 flex items-center gap-3 text-red-700 text-xs font-bold animate-shake">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
              <span>{validationError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#2B190E] mb-1">{t('fullName')}</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. Sunil Perera"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2.5 bg-[#FAF4EB] border rounded-xl text-xs text-[#2B190E] outline-none font-medium transition-colors ${
                    validationError && !userName.trim() ? 'border-red-400 bg-red-50/30' : 'border-[#E8DEC8] focus:border-[#8B5E3C]'
                  }`}
                />
                <User className="w-4 h-4 text-[#7A6252] absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2B190E] mb-1">{t('phoneField')}</label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  placeholder="e.g. 077 123 4567"
                  value={userPhone}
                  onChange={(e) => setUserPhone(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2.5 bg-[#FAF4EB] border rounded-xl text-xs text-[#2B190E] outline-none font-medium transition-colors ${
                    validationError && !userPhone.trim() ? 'border-red-400 bg-red-50/30' : 'border-[#E8DEC8] focus:border-[#8B5E3C]'
                  }`}
                />
                <Phone className="w-4 h-4 text-[#7A6252] absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2B190E] mb-1">{t('addressField')}</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. No. 45, Station Road, Kalutara"
                  value={userAddress}
                  onChange={(e) => setUserAddress(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2.5 bg-[#FAF4EB] border rounded-xl text-xs text-[#2B190E] outline-none font-medium transition-colors ${
                    validationError && !userAddress.trim() ? 'border-red-400 bg-red-50/30' : 'border-[#E8DEC8] focus:border-[#8B5E3C]'
                  }`}
                />
                <MapPin className="w-4 h-4 text-[#7A6252] absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2B190E] mb-1">{t('districtField')}</label>
              <div className="relative">
                <select
                  required
                  value={userDistrict}
                  onChange={(e) => setUserDistrict(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2.5 bg-[#FAF4EB] border rounded-xl text-xs text-[#2B190E] outline-none font-bold transition-colors cursor-pointer ${
                    validationError && !userDistrict.trim() ? 'border-red-400 bg-red-50/30' : 'border-[#E8DEC8] focus:border-[#8B5E3C]'
                  }`}
                >
                  <option value="">{t('selectDistrict')}</option>
                  {SRI_LANKA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <Building className="w-4 h-4 text-[#7A6252] absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2B190E] mb-1">Quantity (ප්‍රමාණය)</label>
              <div className="relative">
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full pl-9 pr-3 py-2.5 bg-[#FAF4EB] border border-[#E8DEC8] focus:border-[#8B5E3C] rounded-xl text-xs text-[#2B190E] outline-none font-bold"
                />
                <Hash className="w-4 h-4 text-[#7A6252] absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2B190E] mb-1">Email Address (Optional)</label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="e.g. sunil@email.com"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-[#FAF4EB] border border-[#E8DEC8] focus:border-[#8B5E3C] rounded-xl text-xs text-[#2B190E] outline-none font-medium"
                />
                <Mail className="w-4 h-4 text-[#7A6252] absolute left-3 top-3" />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#2B190E] mb-1">Preferred Completion Date (Optional)</label>
              <div className="relative max-w-xs">
                <input
                  type="date"
                  value={preferredCompletionDate}
                  onChange={(e) => setPreferredCompletionDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-[#FAF4EB] border border-[#E8DEC8] focus:border-[#8B5E3C] rounded-xl text-xs text-[#2B190E] outline-none font-medium"
                />
                <Calendar className="w-4 h-4 text-[#7A6252] absolute left-3 top-3" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2B190E] mb-1">{t('notesField')}</label>
            <div className="relative">
              <textarea
                rows="3"
                placeholder="Any special carving details, door frame thickness, glass pane requirements or site access notes..."
                value={orderDescription}
                onChange={(e) => setOrderDescription(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-[#FAF4EB] border border-[#E8DEC8] rounded-xl text-xs text-[#2B190E] outline-none font-medium focus:border-[#8B5E3C]"
              ></textarea>
              <FileText className="w-4 h-4 text-[#7A6252] absolute left-3 top-3" />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              disabled={submitting || uploadingPhoto}
              onClick={handleSubmitOrder}
              className="w-full sm:w-auto bg-[#23160D] hover:bg-[#3D2415] text-white px-8 py-3.5 rounded-2xl font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2.5 active:scale-95 cursor-pointer disabled:opacity-60"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin text-amber-300" /> : <MessageSquare className="w-4 h-4 text-amber-300" />}
              <span>{submitting ? 'Submitting Order...' : t('submitOrderWhatsApp')}</span>
            </button>
          </div>
        </div>

      </div>

      {/* SUCCESS POPUP MODAL */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl border border-[#E8DEC8] relative animate-scale-up">
            <button
              type="button"
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-black p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-3xl shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-black text-[#2B190E] font-heading">
                {t('orderSuccessModalTitle')}
              </h3>
              {savedOrderInfo?.orderNumber && (
                <div className="inline-block bg-amber-100 text-[#2B190E] border border-amber-300 px-3 py-1 rounded-full text-xs font-mono font-extrabold">
                  Order Ref: {savedOrderInfo.orderNumber}
                </div>
              )}
              <p className="text-xs text-[#7A6252] leading-relaxed">
                {savedOrderInfo?.savedToServer
                  ? 'Your custom order has been logged in our workshop order desk and WhatsApp is opening with your details.'
                  : t('orderSuccessModalSub')}
              </p>
            </div>

            <div className="bg-[#FAF4EB] border border-[#E8DEC8] rounded-2xl p-3.5 text-left text-xs space-y-2 text-[#2B190E]">
              <div className="flex items-center gap-3 pb-2 border-b border-[#E8DEC8]">
                <img
                  src={activeDesignPreview}
                  alt={activeDesignTitle}
                  className="w-14 h-14 object-cover rounded-xl border border-amber-800/30 shadow shrink-0"
                />
                <div>
                  <span className="font-bold text-[#2B190E] block">{activeDesignTitle}</span>
                  <span className="text-[10px] text-[#7A6252] block">
                    {uploadedDesign ? 'Customer Uploaded Photo' : 'Catalogue Design'}
                  </span>
                </div>
              </div>
              <p><strong>{t('fullName')}:</strong> {userName}</p>
              <p><strong>{t('phoneField')}:</strong> {userPhone}</p>
              <p><strong>{t('districtField')}:</strong> {userDistrict}</p>
              <p><strong>{t('selectWood')}:</strong> {currentWood.name}</p>
              <p><strong>{t('setDimensions')}:</strong> {lengthCm} × {widthCm} × {thicknessCm} cm (Qty: {savedOrderInfo?.quantity || quantity})</p>
            </div>

            <button
              type="button"
              onClick={() => setShowSuccessModal(false)}
              className="w-full bg-[#23160D] hover:bg-[#3D2415] text-white py-3 rounded-2xl font-bold text-xs shadow transition-all cursor-pointer"
            >
              {t('closeModal')}
            </button>
          </div>
        </div>
      )}

      {/* DRAWERS FOR SELECTION MODALS */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-[#E8DEC8] animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E8DEC8] pb-3">
              <h3 className="font-bold text-base text-[#2B190E] capitalize">
                {activeModal === 'work' && t('selectFurniture')}
                {activeModal === 'wood' && t('selectWood')}
                {activeModal === 'finish' && t('selectFinish')}
                {activeModal === 'dimensions' && t('setDimensions')}
                {activeModal === 'howItWorks' && 'How Custom Order Works'}
              </h3>
              <button type="button" onClick={() => setActiveModal(null)} className="p-1 text-gray-400 hover:text-black cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeModal === 'work' && (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {carpentryOptions.map((f) => (
                  <div
                    key={f.id}
                    onClick={() => { setSelectedWork(f.id); setActiveModal(null); }}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer ${
                      selectedWork === f.id ? 'border-[#8B5E3C] bg-[#FAF4EB] font-bold' : 'border-[#E8DEC8] hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-xs text-[#2B190E]">{f.name}</span>
                    <span className="text-[11px] text-[#8B5E3C] font-semibold bg-[#FAF4EB] px-2 py-0.5 rounded-full border border-[#E8DEC8]">Custom Craft</span>
                  </div>
                ))}
              </div>
            )}

            {activeModal === 'wood' && (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {woodOptions.map((w) => (
                  <div
                    key={w.id}
                    onClick={() => { setWoodType(w.id); setActiveModal(null); }}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer ${
                      woodType === w.id ? 'border-[#8B5E3C] bg-[#FAF4EB] font-bold' : 'border-[#E8DEC8] hover:bg-gray-50'
                    }`}
                  >
                    <div>
                      <div className="text-xs text-[#2B190E]">{w.name}</div>
                      <div className="text-[10px] text-[#7A6252]">{w.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeModal === 'finish' && (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {finishOptions.map((fo) => (
                  <div
                    key={fo.id}
                    onClick={() => { setFinish(fo.id); setActiveModal(null); }}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer ${
                      finish === fo.id ? 'border-[#8B5E3C] bg-[#FAF4EB] font-bold' : 'border-[#E8DEC8] hover:bg-gray-50'
                    }`}
                  >
                    <div>
                      <div className="text-xs text-[#2B190E]">{fo.name}</div>
                      <div className="text-[10px] text-[#7A6252]">{fo.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeModal === 'dimensions' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-[#2B190E] block mb-1">
                    Height / Length (උස / දිග): {lengthCm} cm
                  </label>
                  <input
                    type="range"
                    min="40"
                    max="350"
                    value={lengthCm}
                    onChange={(e) => setLengthCm(Number(e.target.value))}
                    className="w-full accent-[#8B5E3C]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#2B190E] block mb-1">
                    Width (පළල): {widthCm} cm
                  </label>
                  <input
                    type="range"
                    min="30"
                    max="300"
                    value={widthCm}
                    onChange={(e) => setWidthCm(Number(e.target.value))}
                    className="w-full accent-[#8B5E3C]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#2B190E] block mb-1">
                    Thickness (ඝනකම): {thicknessCm} cm
                  </label>
                  <input
                    type="range"
                    min="2"
                    max="30"
                    value={thicknessCm}
                    onChange={(e) => setThicknessCm(Number(e.target.value))}
                    className="w-full accent-[#8B5E3C]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="w-full bg-[#3D2415] text-white py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}

            {activeModal === 'howItWorks' && (
              <div className="space-y-3 text-xs text-[#7A6252]">
                <p>1. Select door, window, staircase, pantry or custom woodwork item &amp; timber species.</p>
                <p>2. Enter your site dimensions or upload reference photos/sketches.</p>
                <p>3. Submit your order — it is saved directly to our workshop order desk and sent via WhatsApp to our master carpenter in Kalutara for site measurement confirmation.</p>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
