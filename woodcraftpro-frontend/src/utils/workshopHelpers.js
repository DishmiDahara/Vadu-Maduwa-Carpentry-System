// Shared constants, Sri Lankan phone normalization, WhatsApp templates, CSV export, and Job Card print helper.
// STRICT RULE: Zero pricing, estimates, invoices, payments, or currency anywhere.

export const ORDER_STATUSES = [
  { id: 'NEW', label: 'New', sinhala: 'නව ඇණවුම්', badge: 'bg-sky-100 text-sky-900 border-sky-300', dot: 'bg-sky-600' },
  { id: 'UNDER_REVIEW', label: 'Under Review', sinhala: 'පරීක්ෂා කරමින්', badge: 'bg-amber-100 text-amber-900 border-amber-300', dot: 'bg-amber-600' },
  { id: 'SITE_VISIT_SCHEDULED', label: 'Site Visit', sinhala: 'ස්ථානීය මැනීම්', badge: 'bg-indigo-100 text-indigo-900 border-indigo-300', dot: 'bg-indigo-600' },
  { id: 'CONFIRMED', label: 'Confirmed', sinhala: 'තහවුරු කළ', badge: 'bg-teal-100 text-teal-900 border-teal-300', dot: 'bg-teal-600' },
  { id: 'IN_PRODUCTION', label: 'In Production', sinhala: 'නිෂ්පාදනයේ', badge: 'bg-blue-100 text-blue-900 border-blue-300', dot: 'bg-blue-600' },
  { id: 'FINISHING', label: 'Finishing & Polish', sinhala: 'ඔප දැමීම', badge: 'bg-violet-100 text-violet-900 border-violet-300', dot: 'bg-violet-600' },
  { id: 'READY_FOR_DELIVERY', label: 'Ready for Delivery', sinhala: 'භාරදීමට සූදානම්', badge: 'bg-purple-100 text-purple-900 border-purple-300', dot: 'bg-purple-600' },
  { id: 'COMPLETED', label: 'Completed', sinhala: 'සම්පූර්ණයි', badge: 'bg-emerald-100 text-emerald-900 border-emerald-300', dot: 'bg-emerald-600' },
  { id: 'ON_HOLD', label: 'On Hold', sinhala: 'තාවකාලිකව නවතා ඇත', badge: 'bg-orange-100 text-orange-900 border-orange-300', dot: 'bg-orange-600', requiresReason: true },
  { id: 'CANCELLED', label: 'Cancelled', sinhala: 'අවලංගු කළ', badge: 'bg-red-100 text-red-900 border-red-300', dot: 'bg-red-600', requiresReason: true },
];

export const STATUS_MAP = Object.fromEntries(ORDER_STATUSES.map(s => [s.id, s]));

export const ORDER_PRIORITIES = [
  { id: 'LOW', label: 'Low', badge: 'bg-stone-100 text-stone-700 border-stone-300' },
  { id: 'NORMAL', label: 'Normal', badge: 'bg-amber-50 text-amber-900 border-amber-200' },
  { id: 'HIGH', label: 'High', badge: 'bg-orange-100 text-orange-900 border-orange-300' },
  { id: 'URGENT', label: 'Urgent', badge: 'bg-red-100 text-red-900 border-red-300' },
];

export const ORDER_SOURCES = [
  { id: 'WEBSITE', label: 'Website' },
  { id: 'WHATSAPP', label: 'WhatsApp' },
  { id: 'PHONE', label: 'Phone Call' },
  { id: 'WALK_IN', label: 'Walk-in' },
  { id: 'INQUIRY', label: 'From Inquiry' },
];

export const INQUIRY_STATUSES = [
  { id: 'NEW', label: 'New', badge: 'bg-sky-100 text-sky-900 border-sky-300' },
  { id: 'CONTACTED', label: 'Contacted', badge: 'bg-amber-100 text-amber-900 border-amber-300' },
  { id: 'COMPLETED', label: 'Completed', badge: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
];

export const SRI_LANKA_DISTRICTS = [
  'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo',
  'Galle', 'Gampaha', 'Hambantota', 'Jaffna', 'Kalutara',
  'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar',
  'Matale (Dambulla)', 'Matara', 'Moneragala', 'Mullaitivu', 'Nuwara Eliya',
  'Polonnaruwa', 'Puttalam', 'Ratnapura', 'Trincomalee', 'Vavuniya'
];

export const CARPENTRY_TYPES = [
  'Wooden Doors (Main & Room Doors)',
  'Pantry Cupboards (Modular Units)',
  'Kitchen Cabinets (Island & Base)',
  'Windows (Wooden Frame & Sash)',
  'Staircases (Steps & Handrails)',
  'Wardrobes (3-Door Almariya)',
  'Bedroom Cupboards (2-Door Chest)',
  'Tables (Dining & Executive Tables)',
  'Chairs (Carved Solid Wood Chairs)',
  'Custom Wooden Furniture'
];

export const WOOD_OPTIONS = [
  'Teak Wood (තේක්ක)',
  'Mahogany (මහෝගනි)',
  'Jackwood (කොස්)',
  'Satinwood (බුරුත)',
  'Nadun (නැදුන්)'
];

export const FINISH_OPTIONS = [
  'Natural PU Polish',
  'Matte Polyurethane Finish',
  'High Gloss Finish',
  'Teak Stain Tint',
  'Dark Walnut Stain'
];

export const DEFAULT_WHATSAPP_TEMPLATES = {
  NEW: 'Ayubowan {name}, we received your Wadu Maduwa custom order {orderNumber} ({item}). Our master carpenter will review your requirements and contact you shortly.',
  UNDER_REVIEW: 'Ayubowan {name}, we are currently reviewing your order {orderNumber} ({item}) and timber selection ({wood}).',
  SITE_VISIT_SCHEDULED: 'Ayubowan {name}, your site measurement visit for order {orderNumber} ({item}) is scheduled for {siteVisitDate}.',
  CONFIRMED: 'Ayubowan {name}, your custom carpentry order {orderNumber} ({item}) is confirmed and queued for production.',
  IN_PRODUCTION: 'Ayubowan {name}, crafting has started on your order {orderNumber} ({item}) in {wood}.',
  FINISHING: 'Ayubowan {name}, your order {orderNumber} ({item}) is now in the sanding and polishing stage.',
  READY_FOR_DELIVERY: 'Ayubowan {name}, your order {orderNumber} ({item}) is ready for delivery and fitting! Please let us know a convenient date.',
  COMPLETED: 'Ayubowan {name}, thank you for choosing Wadu Maduwa for order {orderNumber}! We hope you enjoy your handcrafted woodwork.',
  ON_HOLD: 'Ayubowan {name}, your order {orderNumber} is currently on hold ({reason}). Please contact us to proceed.',
  CANCELLED: 'Ayubowan {name}, your order {orderNumber} has been cancelled ({reason}). Contact us anytime if you wish to reorder.'
};

export function normalizeSriLankaPhone(raw, fallback = '') {
  if (!raw) return fallback;
  let digits = String(raw).replace(/\D+/g, '');
  if (!digits) return fallback;
  if (digits.startsWith('0094')) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 10) {
    digits = '94' + digits.slice(1);
  } else if (!digits.startsWith('94') && digits.length === 9) {
    digits = '94' + digits;
  }
  return digits || fallback;
}

export function formatSriLankaLocalPhone(raw) {
  const normalized = normalizeSriLankaPhone(raw);
  if (!normalized) return raw || '';
  const local = normalized.startsWith('94') && normalized.length === 11
    ? `0${normalized.slice(2)}`
    : normalized;
  if (local.length === 10) {
    return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
  }
  return raw || local;
}

export function buildWhatsAppUrl(phone, text = '') {
  const normalized = normalizeSriLankaPhone(phone);
  if (!normalized) return null;
  return `https://wa.me/${normalized}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function buildTelUrl(phone) {
  const normalized = normalizeSriLankaPhone(phone);
  if (!normalized) return null;
  return `tel:+${normalized}`;
}

export function renderWhatsAppTemplate(order, templatesObj = DEFAULT_WHATSAPP_TEMPLATES) {
  const templates = { ...DEFAULT_WHATSAPP_TEMPLATES, ...(templatesObj || {}) };
  const tpl = templates[order?.status] || templates.NEW;
  return tpl
    .replaceAll('{name}', order?.customerName || 'Customer')
    .replaceAll('{orderNumber}', order?.orderNumber || '')
    .replaceAll('{item}', order?.designTitle || order?.furnitureType || 'Custom Carpentry')
    .replaceAll('{wood}', order?.woodType || 'Teak')
    .replaceAll('{siteVisitDate}', order?.siteVisitDate || 'TBD')
    .replaceAll('{reason}', order?.statusReason || 'pending confirmation');
}

export function formatIsoDate(val) {
  if (!val) return '-';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: '2-digit' });
}

export function formatIsoDateTime(val) {
  if (!val) return '-';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleString('en-GB', {
    year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit'
  });
}

export function safeJsonParse(str, fallback) {
  if (!str) return fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

export function exportToCsv(filename, headers, rows) {
  const escape = (cell) => {
    const str = cell == null ? '' : String(cell);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replaceAll('"', '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.map(escape).join(','),
    ...rows.map(row => row.map(escape).join(','))
  ].join('\r\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function printJobCard(order, workshopSettings, resolveMediaUrl) {
  if (!order) return;
  const win = window.open('', '_blank', 'width=900,height=760');
  if (!win) return;
  const imgUrl = order.designImage ? resolveMediaUrl(order.designImage) : '';
  const statusInfo = STATUS_MAP[order.status] || { label: order.status };
  const esc = (s) => String(s ?? '-').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const verifiedDims = (order.verifiedLengthCm || order.verifiedWidthCm || order.verifiedThicknessCm)
    ? `${order.verifiedLengthCm ?? '-'} × ${order.verifiedWidthCm ?? '-'} × ${order.verifiedThicknessCm ?? '-'} cm`
    : 'Not yet measured on site';

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Job Card - ${esc(order.orderNumber)}</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #2B190E; padding: 28px; margin: 0; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #2B190E; padding-bottom: 14px; margin-bottom: 18px; }
    .brand { font-size: 20px; font-weight: 900; }
    .sub { font-size: 11px; color: #7A6252; margin-top: 2px; }
    .job-num { font-family: monospace; font-size: 18px; font-weight: 800; color: #8B5E3C; text-align: right; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 999px; background: #FAF4EB; border: 1px solid #C68B59; font-size: 11px; font-weight: 700; margin-top: 4px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
    .box { border: 1px solid #E8DEC8; border-radius: 10px; padding: 12px 14px; background: #FFFDF9; }
    .box h3 { margin: 0 0 8px 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #8B5E3C; border-bottom: 1px solid #E8DEC8; padding-bottom: 4px; }
    .row { display: flex; justify-content: space-between; font-size: 12px; padding: 3px 0; gap: 10px; }
    .lbl { color: #7A6252; font-weight: 600; }
    .val { font-weight: 700; text-align: right; }
    .img-box { text-align: center; border: 1px solid #E8DEC8; border-radius: 10px; padding: 10px; margin-bottom: 16px; }
    .img-box img { max-height: 240px; max-width: 100%; object-fit: contain; border-radius: 6px; }
    .notes { border: 1px solid #E8DEC8; border-radius: 10px; padding: 12px 14px; font-size: 12px; line-height: 1.5; margin-bottom: 16px; }
    .sign { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 24px; margin-top: 32px; font-size: 11px; color: #7A6252; }
    .sign div { border-top: 1px dashed #8B5E3C; padding-top: 6px; text-align: center; }
    @media print { body { padding: 12px; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">${esc(workshopSettings?.workshopName || 'වඩු මඩුව | Wadu Maduwa Carpentry Workshop')}</div>
      <div class="sub">${esc(workshopSettings?.address || 'Rendapala, Dodangoda, Kalutara')} &bull; ${esc(workshopSettings?.phone || '077 376 9849')}</div>
      <div class="sub">WORKSHOP PRODUCTION JOB CARD (SPECIFICATIONS ONLY)</div>
    </div>
    <div>
      <div class="job-num">${esc(order.orderNumber)}</div>
      <div class="badge">${esc(statusInfo.label)} &bull; Priority: ${esc(order.priority || 'NORMAL')}</div>
    </div>
  </div>

  <div class="grid">
    <div class="box">
      <h3>Customer &amp; Delivery</h3>
      <div class="row"><span class="lbl">Customer</span><span class="val">${esc(order.customerName)}</span></div>
      <div class="row"><span class="lbl">Phone</span><span class="val">${esc(order.customerPhone)}</span></div>
      <div class="row"><span class="lbl">District</span><span class="val">${esc(order.customerDistrict || '-')}</span></div>
      <div class="row"><span class="lbl">Address</span><span class="val">${esc(order.customerAddress || '-')}</span></div>
      <div class="row"><span class="lbl">Order Date</span><span class="val">${esc(formatIsoDate(order.createdAt))}</span></div>
    </div>
    <div class="box">
      <h3>Schedule &amp; Assignment</h3>
      <div class="row"><span class="lbl">Assigned Carpenter</span><span class="val">${esc(order.assignedCarpenter || 'Unassigned')}</span></div>
      <div class="row"><span class="lbl">Site Visit Date</span><span class="val">${esc(order.siteVisitDate || 'Not scheduled')}</span></div>
      <div class="row"><span class="lbl">Expected Completion</span><span class="val">${esc(order.expectedCompletionDate || order.preferredCompletionDate || 'TBD')}</span></div>
      <div class="row"><span class="lbl">Delivery / Fitting</span><span class="val">${esc(order.deliveryDate || 'TBD')}</span></div>
      <div class="row"><span class="lbl">Order Source</span><span class="val">${esc(order.orderSource || 'WEBSITE')}</span></div>
    </div>
  </div>

  <div class="box" style="margin-bottom:16px;">
    <h3>Carpentry Specifications</h3>
    <div class="row"><span class="lbl">Product Category</span><span class="val">${esc(order.furnitureType)}</span></div>
    <div class="row"><span class="lbl">Design Title</span><span class="val">${esc(order.designTitle || order.furnitureType)}</span></div>
    <div class="row"><span class="lbl">Quantity</span><span class="val">${esc(order.quantity || 1)} unit(s)</span></div>
    <div class="row"><span class="lbl">Timber Species</span><span class="val">${esc(order.woodType || '-')}</span></div>
    <div class="row"><span class="lbl">Finish &amp; Polish</span><span class="val">${esc(order.finish || '-')}</span></div>
    <div class="row"><span class="lbl">Customer Dimensions (H/L × W × T)</span><span class="val">${esc(order.dimensions || '-')}</span></div>
    <div class="row"><span class="lbl">Workshop-Verified Dimensions</span><span class="val">${esc(verifiedDims)}</span></div>
  </div>

  ${imgUrl ? `<div class="img-box"><div class="sub" style="margin-bottom:6px;font-weight:700;">REFERENCE DESIGN IMAGE</div><img src="${esc(imgUrl)}" alt="Reference" /></div>` : ''}

  <div class="notes">
    <strong>Customer Requirements &amp; Carving Notes:</strong><br/>
    ${esc(order.orderDescription || 'No special notes recorded.')}
    ${order.measurementNotes ? `<br/><br/><strong>Workshop Measurement Notes:</strong><br/>${esc(order.measurementNotes)}` : ''}
  </div>

  <div class="sign">
    <div>Master Carpenter Sign</div>
    <div>Quality / Polish Check</div>
    <div>Customer Handover Sign</div>
  </div>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
