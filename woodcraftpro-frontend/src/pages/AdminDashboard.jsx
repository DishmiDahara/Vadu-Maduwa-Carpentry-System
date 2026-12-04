import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  MessageSquare,
  Package,
  Image as ImageIcon,
  Star,
  Settings,
  LogOut,
  ExternalLink,
  RotateCcw,
  Menu,
  X,
  Globe,
  Bell,
  Search,
  Wifi,
  WifiOff,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import { api } from '../services/api';
import { safeJsonParse, DEFAULT_WHATSAPP_TEMPLATES } from '../utils/workshopHelpers';
import { ErrorBanner, Toast } from '../components/admin/AdminUI';
import AdminOverviewTab from '../components/admin/AdminOverviewTab';
import AdminOrdersTab from '../components/admin/AdminOrdersTab';
import { OrderDetailModal, OrderFormModal } from '../components/admin/OrderModals';
import AdminCustomersTab from '../components/admin/AdminCustomersTab';
import AdminInquiriesTab from '../components/admin/AdminInquiriesTab';
import AdminCatalogTab from '../components/admin/AdminCatalogTab';
import AdminGalleryTab from '../components/admin/AdminGalleryTab';
import AdminFeedbackTab from '../components/admin/AdminFeedbackTab';
import AdminSettingsTab from '../components/admin/AdminSettingsTab';

function getInitials(name = 'Admin') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function AdminDashboard({ adminUser, setActiveTab, onLogout }) {
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState('');
  const [isServerConnected, setIsServerConnected] = useState(false);
  const [statsRange, setStatsRange] = useState('all');

  // Server-backed data states (NO silent localStorage fallbacks)
  const [stats, setStats] = useState({});
  const [notifications, setNotifications] = useState({ count: 0, items: [] });
  const [ordersData, setOrdersData] = useState({ items: [], total: 0, page: 0, totalPages: 1 });
  const [customers, setCustomers] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [settings, setSettings] = useState(null);

  // Order filters
  const [orderFilters, setOrderFilters] = useState({
    status: 'ALL',
    district: 'ALL',
    woodType: 'ALL',
    priority: 'ALL',
    orderSource: 'ALL',
    overdue: false,
    archived: false,
    search: '',
    fromDate: '',
    toDate: '',
    sortBy: 'createdAt',
    sortDir: 'desc',
    page: 0,
    size: 25
  });

  // Modals & Popovers
  const [inspectOrderId, setInspectOrderId] = useState(null);
  const [orderFormOpen, setOrderFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [addProductSignal, setAddProductSignal] = useState(false);
  const [addGallerySignal, setAddGallerySignal] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  // Global search state
  const [globalQuery, setGlobalQuery] = useState('');
  const [globalResults, setGlobalResults] = useState(null);
  const [searchingGlobal, setSearchingGlobal] = useState(false);
  const searchBoxRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadOrders = useCallback(async (activeFilters) => {
    const params = {
      archived: activeFilters.archived,
      sortBy: activeFilters.sortBy,
      sortDir: activeFilters.sortDir,
      page: activeFilters.page,
      size: activeFilters.size
    };
    if (activeFilters.status !== 'ALL') params.status = activeFilters.status;
    if (activeFilters.district !== 'ALL') params.district = activeFilters.district;
    if (activeFilters.woodType !== 'ALL') params.woodType = activeFilters.woodType;
    if (activeFilters.priority !== 'ALL') params.priority = activeFilters.priority;
    if (activeFilters.orderSource !== 'ALL') params.orderSource = activeFilters.orderSource;
    if (activeFilters.overdue) params.overdue = true;
    if (activeFilters.search.trim()) params.search = activeFilters.search.trim();
    if (activeFilters.fromDate) params.fromDate = activeFilters.fromDate;
    if (activeFilters.toDate) params.toDate = activeFilters.toDate;

    const data = await api.getCustomOrders(params);
    setOrdersData(data || { items: [], total: 0, page: 0, totalPages: 1 });
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setServerError('');
    try {
      const [st, notifs, ord, cust, inq, cats, prods, gal, fb, sett] = await Promise.all([
        api.getStats(statsRange),
        api.getNotifications(),
        api.getCustomOrders({
          archived: orderFilters.archived,
          sortBy: orderFilters.sortBy,
          sortDir: orderFilters.sortDir,
          page: orderFilters.page,
          size: orderFilters.size,
          ...(orderFilters.status !== 'ALL' ? { status: orderFilters.status } : {}),
          ...(orderFilters.district !== 'ALL' ? { district: orderFilters.district } : {}),
          ...(orderFilters.woodType !== 'ALL' ? { woodType: orderFilters.woodType } : {}),
          ...(orderFilters.priority !== 'ALL' ? { priority: orderFilters.priority } : {}),
          ...(orderFilters.orderSource !== 'ALL' ? { orderSource: orderFilters.orderSource } : {}),
          ...(orderFilters.overdue ? { overdue: true } : {}),
          ...(orderFilters.search.trim() ? { search: orderFilters.search.trim() } : {}),
          ...(orderFilters.fromDate ? { fromDate: orderFilters.fromDate } : {}),
          ...(orderFilters.toDate ? { toDate: orderFilters.toDate } : {})
        }),
        api.getCustomers(),
        api.getInquiries(),
        api.getCategories(),
        api.getProducts(),
        api.getGallery(),
        api.getAllFeedback(),
        api.getSettings()
      ]);

      setStats(st || {});
      setNotifications(notifs || { count: 0, items: [] });
      setOrdersData(ord || { items: [], total: 0, page: 0, totalPages: 1 });
      setCustomers(cust || []);
      setInquiries(inq || []);
      setCategories(cats || []);
      setProducts(prods || []);
      setGallery(gal || []);
      setFeedbackList(fb || []);
      setSettings(sett || null);
      setIsServerConnected(true);
    } catch (err) {
      setIsServerConnected(false);
      setServerError(err.message || 'Unable to connect to the workshop backend server.');
    } finally {
      setLoading(false);
    }
  }, [statsRange, orderFilters]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // Update browser tab title with actionable notification count
  useEffect(() => {
    const baseTitle = 'වඩු මඩුව | Admin Panel';
    document.title = notifications.count > 0 ? `(${notifications.count}) ${baseTitle}` : baseTitle;
    return () => {
      document.title = 'වඩු මඩුව | Wadu Maduwa Carpentry Workshop';
    };
  }, [notifications.count]);

  // Debounced global search
  useEffect(() => {
    if (!globalQuery.trim()) {
      setGlobalResults(null);
      return undefined;
    }
    const timer = setTimeout(async () => {
      setSearchingGlobal(true);
      try {
        const res = await api.globalSearch(globalQuery.trim());
        setGlobalResults(res);
      } catch {
        setGlobalResults(null);
      } finally {
        setSearchingGlobal(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [globalQuery]);

  // Close global search dropdown on outside click
  useEffect(() => {
    const onDocClick = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setGlobalResults(null);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const carpenters = safeJsonParse(settings?.carpentersJson, ['Dhara Gajanayaka', 'Somadasa Silva']);
  const whatsappTemplates = {
    ...DEFAULT_WHATSAPP_TEMPLATES,
    ...safeJsonParse(settings?.whatsappTemplatesJson, {})
  };

  // Actionable sidebar badges (only items needing action, NOT static totals!)
  const actionableNewOrders = (stats.newOrders || 0) + (stats.overdueOrders || 0);
  const actionableNewInquiries = stats.newInquiries || 0;
  const actionablePendingFeedback = stats.pendingFeedback || 0;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard Overview', sinhala: 'ප්‍රධාන පුවරුව', icon: LayoutDashboard },
    { id: 'custom-orders', label: 'Custom Orders', sinhala: 'ඇණවුම්', badge: actionableNewOrders > 0 ? actionableNewOrders : undefined, icon: ShoppingBag },
    { id: 'customers', label: 'Customers', sinhala: 'පාරිභෝගිකයන්', icon: Users },
    { id: 'inquiries', label: 'Inquiries', sinhala: 'විමසීම්', badge: actionableNewInquiries > 0 ? actionableNewInquiries : undefined, icon: MessageSquare },
    { id: 'products', label: 'Catalog Products', sinhala: 'නාමාවලිය', icon: Package },
    { id: 'gallery', label: 'Showcase Gallery', sinhala: 'ගැලරිය', icon: ImageIcon },
    { id: 'feedback', label: 'Feedback', sinhala: 'අදහස්', badge: actionablePendingFeedback > 0 ? actionablePendingFeedback : undefined, icon: Star },
    { id: 'settings', label: 'Settings & Account', sinhala: 'සැකසුම්', icon: Settings },
  ];

  const handleGoToOrdersWithStatus = (status) => {
    setOrderFilters((prev) => ({ ...prev, status, overdue: false, archived: false, page: 0 }));
    setCurrentTab('custom-orders');
  };

  const handleGoToOverdue = () => {
    setOrderFilters((prev) => ({ ...prev, status: 'ALL', overdue: true, archived: false, page: 0 }));
    setCurrentTab('custom-orders');
  };

  const handleDuplicateOrder = async (order) => {
    try {
      const copy = await api.duplicateOrder(order.id);
      showToast(`Created duplicate order ${copy.orderNumber}`);
      setInspectOrderId(copy.id);
      refreshAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleArchiveToggle = async (order) => {
    try {
      if (order.archived) {
        await api.restoreOrder(order.id);
        showToast(`Order ${order.orderNumber} restored`);
      } else {
        await api.archiveOrder(order.id);
        showToast(`Order ${order.orderNumber} archived`);
      }
      setInspectOrderId(null);
      refreshAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const userInitials = getInitials(adminUser?.fullName || adminUser?.username);

  return (
    <div className="bg-[#FAF4EB] h-full text-[#2B190E] flex flex-col md:flex-row relative font-sans overflow-hidden">
      <Toast toast={toast} />

      {/* LEFT DARK SIDEBAR (Fixed, Non-Scrolling on Desktop) */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 md:h-full w-72 bg-[#180E07] text-amber-100/90 border-r border-[#3D2415]
        flex flex-col justify-between p-3.5 shrink-0 overflow-hidden transition-transform duration-300
        ${isMobileNavOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div className="space-y-3 min-h-0 flex flex-col">
          {/* Header Brand */}
          <div className="px-2 pt-1 flex items-center justify-between border-b border-[#3D2415] pb-3 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8B5E3C] to-[#5C3A21] text-white flex items-center justify-center font-black text-sm shadow-lg border border-amber-500/30">
                වම
              </div>
              <div>
                <span className="font-heading font-black text-sm text-white tracking-wide block">වඩු මඩුව</span>
                <span className="text-[10px] tracking-widest text-amber-400 uppercase font-extrabold block">Admin Panel</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(false)}
              aria-label="Close navigation"
              className="md:hidden text-amber-300 hover:text-white p-1.5 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Return to Public Website */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#2B190E] hover:bg-[#3D2415] text-amber-300 text-xs font-bold border border-amber-500/30 transition-all shadow-sm group shrink-0 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-amber-400 group-hover:rotate-12 transition-transform" />
              <span>Visit Website (මුල් පිටුවට)</span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 opacity-60" />
          </button>

          {/* Navigation Items */}
          <nav className="space-y-1 text-xs font-semibold overflow-hidden" aria-label="Admin sections">
            {navItems.map((item) => {
              const IconComp = item.icon;
              const isSel = currentTab === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => {
                    setCurrentTab(item.id);
                    setIsMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition-all cursor-pointer ${
                    isSel
                      ? 'bg-[#3D2415] text-white font-bold border border-amber-500/40 shadow-inner'
                      : 'text-amber-200/75 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <IconComp className={`w-4 h-4 shrink-0 ${isSel ? 'text-amber-400' : 'text-amber-300/60'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                        isSel ? 'bg-amber-400 text-[#180E07]' : 'bg-amber-500/25 text-amber-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer: Real User Avatar & Sign Out */}
        <div className="pt-3 border-t border-[#3D2415] space-y-2 shrink-0">
          <div className="flex items-center gap-2.5 px-2.5 py-1.5 bg-[#20120A] rounded-xl border border-[#3D2415]">
            <div className="w-8 h-8 rounded-lg bg-[#8B5E3C] text-white font-bold text-xs flex items-center justify-center shrink-0">
              {userInitials}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">{adminUser?.fullName || adminUser?.username}</p>
              <p className="text-[10px] text-amber-400/80 truncate">@{adminUser?.username}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-950/40 rounded-xl transition-colors border border-red-900/30 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out (ඉවත් වන්න)</span>
          </button>
        </div>
      </aside>

      {isMobileNavOpen && (
        <div onClick={() => setIsMobileNavOpen(false)} className="fixed inset-0 bg-black/60 z-30 md:hidden" />
      )}

      {/* RIGHT MAIN CONTENT AREA */}
      <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
        {/* Single Clean Admin Topbar */}
        <header className="bg-white border-b border-[#E8DEC8] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(true)}
              aria-label="Open menu"
              className="md:hidden p-2 rounded-xl bg-[#FAF4EB] border border-[#E8DEC8] text-[#2B190E] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-xl font-black font-heading text-[#2B190E] truncate">
                  {navItems.find((n) => n.id === currentTab)?.label || 'Dashboard'}
                </h1>
                {/* Real Server Status Indicator (Never fake) */}
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border shrink-0 ${
                    isServerConnected
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-red-50 text-red-800 border-red-200'
                  }`}
                >
                  {isServerConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                  <span>{isServerConnected ? 'Server Connected' : 'Server Offline'}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Global Search */}
            <div ref={searchBoxRef} className="relative hidden sm:block w-56 lg:w-72">
              <Search className="w-3.5 h-3.5 text-[#7A6252] absolute left-3 top-2.5" />
              <input
                type="text"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Quick search orders, phones..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#FAF4EB]/70 border border-[#E8DEC8] text-xs outline-none focus:border-[#8B5E3C]"
              />
              {searchingGlobal && (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#8B5E3C] absolute right-3 top-2.5" />
              )}

              {globalResults && (
                <div className="absolute right-0 mt-1.5 w-80 bg-white border border-[#E8DEC8] rounded-2xl shadow-2xl p-3 space-y-2 z-50 max-h-96 overflow-y-auto text-xs">
                  {(globalResults.orders?.length || 0) === 0 &&
                  (globalResults.inquiries?.length || 0) === 0 &&
                  (globalResults.products?.length || 0) === 0 ? (
                    <p className="text-center text-[#7A6252] py-3">No matching records.</p>
                  ) : (
                    <>
                      {globalResults.orders?.length > 0 && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold uppercase text-[#7A6252]">Orders</span>
                          {globalResults.orders.map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              onClick={() => {
                                setInspectOrderId(o.id);
                                setGlobalResults(null);
                                setGlobalQuery('');
                              }}
                              className="w-full text-left p-2 rounded-xl hover:bg-[#FAF4EB] cursor-pointer"
                            >
                              <span className="font-mono font-bold text-[#8B5E3C] mr-1.5">{o.orderNumber}</span>
                              <span className="font-bold text-[#2B190E]">{o.customerName}</span>
                              <span className="block text-[11px] text-[#7A6252]">{o.furnitureType} &bull; {o.customerPhone}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {globalResults.inquiries?.length > 0 && (
                        <div className="space-y-1 pt-1 border-t border-[#E8DEC8]">
                          <span className="text-[10px] font-bold uppercase text-[#7A6252]">Inquiries</span>
                          {globalResults.inquiries.map((i) => (
                            <button
                              key={i.id}
                              type="button"
                              onClick={() => {
                                setCurrentTab('inquiries');
                                setGlobalResults(null);
                                setGlobalQuery('');
                              }}
                              className="w-full text-left p-2 rounded-xl hover:bg-[#FAF4EB] cursor-pointer"
                            >
                              <span className="font-bold text-[#2B190E]">{i.customerName}</span>
                              <span className="block text-[11px] text-[#7A6252]">{i.customerPhone} &bull; {i.status}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {globalResults.products?.length > 0 && (
                        <div className="space-y-1 pt-1 border-t border-[#E8DEC8]">
                          <span className="text-[10px] font-bold uppercase text-[#7A6252]">Catalog Products</span>
                          {globalResults.products.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setCurrentTab('products');
                                setGlobalResults(null);
                                setGlobalQuery('');
                              }}
                              className="w-full text-left p-2 rounded-xl hover:bg-[#FAF4EB] cursor-pointer"
                            >
                              <span className="font-bold text-[#2B190E]">{p.productName}</span>
                              <span className="block text-[11px] text-[#7A6252]">{p.categoryName}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((p) => !p)}
                aria-label="Notifications"
                className="relative p-2 rounded-xl bg-[#FAF4EB] hover:bg-amber-100 text-[#2B190E] border border-[#E8DEC8] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {notifications.count > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center">
                    {notifications.count > 99 ? '99+' : notifications.count}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E8DEC8] rounded-2xl shadow-2xl p-3 z-50 space-y-2">
                  <div className="flex items-center justify-between border-b border-[#E8DEC8] pb-2">
                    <span className="text-xs font-black text-[#2B190E]">Alerts &amp; Action Items ({notifications.count})</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[#7A6252] hover:text-[#2B190E] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-1.5 max-h-80 overflow-y-auto">
                    {(notifications.items || []).length === 0 ? (
                      <p className="text-xs text-[#7A6252] text-center py-4">No pending alerts.</p>
                    ) : (
                      notifications.items.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            if (n.targetTab === 'custom-orders' && n.entityId) {
                              setInspectOrderId(n.entityId);
                            } else {
                              setCurrentTab(n.targetTab || 'dashboard');
                            }
                          }}
                          className="w-full text-left p-2.5 rounded-xl bg-[#FAF4EB]/60 hover:bg-[#FAF4EB] border border-[#E8DEC8] flex items-start gap-2 cursor-pointer"
                        >
                          <AlertTriangle
                            className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                              n.severity === 'danger'
                                ? 'text-red-600'
                                : n.severity === 'warning'
                                  ? 'text-amber-600'
                                  : 'text-sky-600'
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#2B190E] truncate">{n.title}</p>
                            <p className="text-[11px] text-[#7A6252] truncate">{n.subtitle}</p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={refreshAll}
              title="Refresh data from server"
              className="p-2 bg-white hover:bg-[#FAF4EB] text-[#7A6252] border border-[#E8DEC8] rounded-xl cursor-pointer"
            >
              <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin text-[#8B5E3C]' : ''}`} />
            </button>
          </div>
        </header>

        {/* Scrollable Content Pane */}
        <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5">
          <ErrorBanner message={serverError} onRetry={refreshAll} />

          {currentTab === 'dashboard' && (
            <AdminOverviewTab
              stats={stats}
              range={statsRange}
              onRangeChange={setStatsRange}
              onGoToOrdersWithStatus={handleGoToOrdersWithStatus}
              onGoToOverdue={handleGoToOverdue}
              onInspectOrder={(id) => setInspectOrderId(id)}
              onNavigate={setCurrentTab}
              onOpenNewOrder={() => {
                setEditingOrder(null);
                setOrderFormOpen(true);
              }}
              onOpenNewProduct={() => {
                setCurrentTab('products');
                setAddProductSignal(true);
              }}
              onOpenNewGallery={() => {
                setCurrentTab('gallery');
                setAddGallerySignal(true);
              }}
            />
          )}

          {currentTab === 'custom-orders' && (
            <AdminOrdersTab
              ordersData={ordersData}
              filters={orderFilters}
              onFiltersChange={setOrderFilters}
              onInspectOrder={(id) => setInspectOrderId(id)}
              onOpenNewOrder={() => {
                setEditingOrder(null);
                setOrderFormOpen(true);
              }}
              onRefresh={refreshAll}
              workshopSettings={settings}
              whatsappTemplates={whatsappTemplates}
              showToast={showToast}
            />
          )}

          {currentTab === 'customers' && (
            <AdminCustomersTab
              customers={customers}
              onRefresh={refreshAll}
              onInspectOrder={(id) => setInspectOrderId(id)}
              showToast={showToast}
            />
          )}

          {currentTab === 'inquiries' && (
            <AdminInquiriesTab
              inquiries={inquiries}
              onRefresh={refreshAll}
              onInspectOrder={(id) => setInspectOrderId(id)}
              showToast={showToast}
            />
          )}

          {currentTab === 'products' && (
            <AdminCatalogTab
              products={products}
              categories={categories}
              onRefresh={refreshAll}
              openAddProductSignal={addProductSignal}
              onClearAddSignal={() => setAddProductSignal(false)}
              showToast={showToast}
            />
          )}

          {currentTab === 'gallery' && (
            <AdminGalleryTab
              gallery={gallery}
              onRefresh={refreshAll}
              openAddGallerySignal={addGallerySignal}
              onClearAddSignal={() => setAddGallerySignal(false)}
              showToast={showToast}
            />
          )}

          {currentTab === 'feedback' && (
            <AdminFeedbackTab
              feedbackList={feedbackList}
              onRefresh={refreshAll}
              showToast={showToast}
            />
          )}

          {currentTab === 'settings' && (
            <AdminSettingsTab
              settings={settings}
              onSaved={refreshAll}
              showToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Order Detail & Manual Order Form Modals */}
      <OrderDetailModal
        orderId={inspectOrderId}
        onClose={() => setInspectOrderId(null)}
        onOrderUpdated={() => {
          loadOrders(orderFilters).catch(() => {});
          refreshAll();
        }}
        onEditOrder={(ord) => {
          setInspectOrderId(null);
          setEditingOrder(ord);
          setOrderFormOpen(true);
        }}
        onDuplicateOrder={handleDuplicateOrder}
        onArchiveToggle={handleArchiveToggle}
        workshopSettings={settings}
        whatsappTemplates={whatsappTemplates}
        carpenters={carpenters}
        showToast={showToast}
      />

      <OrderFormModal
        open={orderFormOpen}
        onClose={() => {
          setOrderFormOpen(false);
          setEditingOrder(null);
        }}
        editingOrder={editingOrder}
        carpenters={carpenters}
        onSaved={refreshAll}
        showToast={showToast}
      />
    </div>
  );
}
