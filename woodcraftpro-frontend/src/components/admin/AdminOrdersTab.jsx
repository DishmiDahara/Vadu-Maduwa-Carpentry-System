import React, { useState } from 'react';
import {
  Search,
  Plus,
  Download,
  LayoutGrid,
  List,
  Eye,
  Send,
  Phone,
  Printer,
  Archive,
  RotateCcw,
  AlertTriangle,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  CheckSquare
} from 'lucide-react';
import { api, resolveMediaUrl } from '../../services/api';
import {
  ORDER_STATUSES,
  STATUS_MAP,
  ORDER_PRIORITIES,
  ORDER_SOURCES,
  SRI_LANKA_DISTRICTS,
  WOOD_OPTIONS,
  buildWhatsAppUrl,
  buildTelUrl,
  renderWhatsAppTemplate,
  formatIsoDate,
  exportToCsv,
  printJobCard
} from '../../utils/workshopHelpers';
import { StatusBadge, EmptyState, ReasonDialog } from './AdminUI';

const KANBAN_COLUMNS = ['NEW', 'UNDER_REVIEW', 'SITE_VISIT_SCHEDULED', 'CONFIRMED', 'IN_PRODUCTION', 'FINISHING', 'READY_FOR_DELIVERY', 'COMPLETED'];

export default function AdminOrdersTab({
  ordersData,
  filters,
  onFiltersChange,
  onInspectOrder,
  onOpenNewOrder,
  onRefresh,
  workshopSettings,
  whatsappTemplates,
  showToast
}) {
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'kanban'
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [pendingReasonAction, setPendingReasonAction] = useState(null); // { type: 'single'|'bulk', id?, ids?, status }

  const items = ordersData?.items || [];
  const total = ordersData?.total || 0;
  const page = ordersData?.page || 0;
  const totalPages = ordersData?.totalPages || 1;

  const updateFilter = (patch) => {
    onFiltersChange({ ...filters, ...patch, page: patch.page !== undefined ? patch.page : 0 });
  };

  const resetFilters = () => {
    onFiltersChange({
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
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === items.length) setSelectedIds([]);
    else setSelectedIds(items.map((o) => o.id));
  };

  const handleStatusChange = async (orderId, newStatus) => {
    if (STATUS_MAP[newStatus]?.requiresReason) {
      setPendingReasonAction({ type: 'single', id: orderId, status: newStatus });
      return;
    }
    try {
      await api.updateCustomOrderStatus(orderId, newStatus, '');
      showToast(`Order moved to ${STATUS_MAP[newStatus]?.label || newStatus}`);
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleBulkApply = async () => {
    if (!bulkStatus || selectedIds.length === 0) return;
    if (STATUS_MAP[bulkStatus]?.requiresReason) {
      setPendingReasonAction({ type: 'bulk', ids: selectedIds, status: bulkStatus });
      return;
    }
    try {
      await api.bulkUpdateOrderStatus(selectedIds, bulkStatus, '');
      showToast(`Updated ${selectedIds.length} order(s)`);
      setSelectedIds([]);
      setBulkStatus('');
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleReasonSubmit = async (reason) => {
    if (!pendingReasonAction) return;
    try {
      if (pendingReasonAction.type === 'single') {
        await api.updateCustomOrderStatus(pendingReasonAction.id, pendingReasonAction.status, reason);
        showToast(`Status updated to ${STATUS_MAP[pendingReasonAction.status]?.label}`);
      } else {
        await api.bulkUpdateOrderStatus(pendingReasonAction.ids, pendingReasonAction.status, reason);
        showToast(`Updated ${pendingReasonAction.ids.length} order(s)`);
        setSelectedIds([]);
        setBulkStatus('');
      }
      setPendingReasonAction(null);
      onRefresh();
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
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Order Number', 'Order Date', 'Status', 'Priority', 'Source',
      'Customer Name', 'Phone', 'Email', 'District', 'Address',
      'Product Type', 'Design Title', 'Quantity', 'Timber', 'Finish',
      'Customer Dimensions', 'Verified Dimensions', 'Assigned Carpenter',
      'Site Visit Date', 'Expected Completion', 'Delivery Date', 'Requirements'
    ];
    const rows = items.map((o) => [
      o.orderNumber,
      formatIsoDate(o.createdAt),
      STATUS_MAP[o.status]?.label || o.status,
      o.priority || 'NORMAL',
      o.orderSource || 'WEBSITE',
      o.customerName,
      o.customerPhone,
      o.customerEmail || '',
      o.customerDistrict || '',
      o.customerAddress || '',
      o.furnitureType,
      o.designTitle || '',
      o.quantity || 1,
      o.woodType || '',
      o.finish || '',
      o.dimensions || '',
      (o.verifiedLengthCm || o.verifiedWidthCm || o.verifiedThicknessCm)
        ? `${o.verifiedLengthCm ?? '-'} x ${o.verifiedWidthCm ?? '-'} x ${o.verifiedThicknessCm ?? '-'} cm`
        : '',
      o.assignedCarpenter || '',
      o.siteVisitDate || '',
      o.expectedCompletionDate || '',
      o.deliveryDate || '',
      o.orderDescription || ''
    ]);
    exportToCsv(`wadu-maduwa-orders-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    showToast(`Exported ${rows.length} orders to CSV`);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Top Controls Bar */}
      <div className="bg-white border border-[#E8DEC8] rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-[#7A6252] absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Search order #, customer, phone, item, carpenter..."
              value={filters.search}
              onChange={(e) => updateFilter({ search: e.target.value })}
              className="w-full pl-9 pr-4 py-2 bg-[#FAF4EB]/60 rounded-xl border border-[#E8DEC8] text-xs font-medium focus:outline-none focus:border-[#8B5E3C]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdvancedFilters((p) => !p)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
                showAdvancedFilters
                  ? 'bg-[#2B190E] text-amber-300 border-[#2B190E]'
                  : 'bg-[#FAF4EB] text-[#2B190E] border-[#E8DEC8] hover:bg-amber-100/50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>

            <div className="inline-flex bg-[#FAF4EB] p-1 rounded-xl border border-[#E8DEC8]">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                  viewMode === 'table' ? 'bg-[#2B190E] text-amber-300' : 'text-[#7A6252]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                  viewMode === 'kanban' ? 'bg-[#2B190E] text-amber-300' : 'text-[#7A6252]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Kanban</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-white hover:bg-[#FAF4EB] text-[#2B190E] border border-[#E8DEC8] flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#8B5E3C]" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={onOpenNewOrder}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#2B190E] hover:bg-[#3D2415] text-white shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>New Order</span>
            </button>
          </div>
        </div>

        {/* Status Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => updateFilter({ status: 'ALL', overdue: false })}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              filters.status === 'ALL' && !filters.overdue
                ? 'bg-[#2B190E] text-white'
                : 'bg-[#FAF4EB] text-[#7A6252] border border-[#E8DEC8]'
            }`}
          >
            All ({total})
          </button>
          {ORDER_STATUSES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => updateFilter({ status: st.id, overdue: false })}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                filters.status === st.id
                  ? 'bg-[#2B190E] text-amber-300'
                  : 'bg-[#FAF4EB] text-[#7A6252] hover:text-[#2B190E] border border-[#E8DEC8]'
              }`}
            >
              {st.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => updateFilter({ overdue: !filters.overdue, status: 'ALL' })}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1 ${
              filters.overdue
                ? 'bg-red-600 text-white'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Overdue</span>
          </button>
          <button
            type="button"
            onClick={() => updateFilter({ archived: !filters.archived })}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1 ${
              filters.archived
                ? 'bg-stone-800 text-white'
                : 'bg-stone-100 text-stone-700 border border-stone-200'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>{filters.archived ? 'Viewing Archived' : 'Archived'}</span>
          </button>
        </div>

        {/* Collapsible Advanced Filters */}
        {showAdvancedFilters && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5 pt-3 border-t border-[#E8DEC8] text-xs">
            <select
              value={filters.district}
              onChange={(e) => updateFilter({ district: e.target.value })}
              className="px-2.5 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/50 font-semibold outline-none"
            >
              <option value="ALL">All Districts</option>
              {SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select
              value={filters.woodType}
              onChange={(e) => updateFilter({ woodType: e.target.value })}
              className="px-2.5 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/50 font-semibold outline-none"
            >
              <option value="ALL">All Timber</option>
              {WOOD_OPTIONS.map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
            <select
              value={filters.priority}
              onChange={(e) => updateFilter({ priority: e.target.value })}
              className="px-2.5 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/50 font-semibold outline-none"
            >
              <option value="ALL">All Priorities</option>
              {ORDER_PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
            <select
              value={filters.orderSource}
              onChange={(e) => updateFilter({ orderSource: e.target.value })}
              className="px-2.5 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/50 font-semibold outline-none"
            >
              <option value="ALL">All Sources</option>
              {ORDER_SOURCES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            <input
              type="date"
              value={filters.fromDate}
              onChange={(e) => updateFilter({ fromDate: e.target.value })}
              title="From date"
              className="px-2.5 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/50 font-semibold outline-none"
            />
            <input
              type="date"
              value={filters.toDate}
              onChange={(e) => updateFilter({ toDate: e.target.value })}
              title="To date"
              className="px-2.5 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/50 font-semibold outline-none"
            />
            <div className="flex gap-1.5">
              <select
                value={`${filters.sortBy}:${filters.sortDir}`}
                onChange={(e) => {
                  const [sortBy, sortDir] = e.target.value.split(':');
                  updateFilter({ sortBy, sortDir });
                }}
                className="flex-1 px-2 py-2 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/50 font-semibold outline-none"
              >
                <option value="createdAt:desc">Newest First</option>
                <option value="createdAt:asc">Oldest First</option>
                <option value="expectedCompletionDate:asc">Due Soonest</option>
                <option value="priority:desc">Highest Priority</option>
                <option value="customerName:asc">Customer A-Z</option>
              </select>
              <button
                type="button"
                onClick={resetFilters}
                className="px-2.5 py-2 rounded-xl border border-[#E8DEC8] bg-white hover:bg-[#FAF4EB] font-bold text-[#7A6252] cursor-pointer"
                title="Reset filters"
              >
                Reset
              </button>
            </div>
          </div>
        )}

        {/* Bulk Actions Bar */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#2B190E] text-amber-100 rounded-xl px-4 py-2.5 text-xs">
            <span className="font-bold flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-amber-400" />
              {selectedIds.length} order(s) selected
            </span>
            <div className="flex items-center gap-2">
              <select
                value={bulkStatus}
                onChange={(e) => setBulkStatus(e.target.value)}
                className="bg-[#180E07] border border-amber-500/40 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white outline-none"
              >
                <option value="">Move selected to status...</option>
                {ORDER_STATUSES.map((st) => (
                  <option key={st.id} value={st.id}>{st.label}</option>
                ))}
              </select>
              <button
                type="button"
                disabled={!bulkStatus}
                onClick={handleBulkApply}
                className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#180E07] font-black disabled:opacity-40 cursor-pointer"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Empty State */}
      {items.length === 0 ? (
        <EmptyState
          title={filters.archived ? 'No archived orders' : 'No custom orders match these filters'}
          description="Create a walk-in or phone order manually, or wait for customers to submit orders through the website."
          actionLabel="Create Custom Order"
          onAction={onOpenNewOrder}
        />
      ) : viewMode === 'kanban' ? (
        /* KANBAN BOARD VIEW */
        <div className="flex gap-3 overflow-x-auto pb-3">
          {KANBAN_COLUMNS.map((colStatus) => {
            const stInfo = STATUS_MAP[colStatus];
            const colOrders = items.filter((o) => o.status === colStatus);
            return (
              <div
                key={colStatus}
                className="w-72 shrink-0 bg-[#FAF4EB] border border-[#E8DEC8] rounded-2xl p-3 flex flex-col gap-2.5 max-h-[65vh]"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#E8DEC8]">
                  <span className="text-xs font-black text-[#2B190E] flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${stInfo.dot}`} />
                    {stInfo.label}
                  </span>
                  <span className="text-[11px] font-bold bg-white px-2 py-0.5 rounded-full border border-[#E8DEC8] text-[#8B5E3C]">
                    {colOrders.length}
                  </span>
                </div>
                <div className="space-y-2 overflow-y-auto pr-0.5">
                  {colOrders.map((order) => (
                    <div
                      key={order.id}
                      onClick={() => onInspectOrder(order.id)}
                      className="bg-white border border-[#E8DEC8] hover:border-[#8B5E3C] rounded-xl p-3 space-y-2 shadow-sm cursor-pointer transition-all"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#8B5E3C]">{order.orderNumber}</span>
                        {order.overdue && (
                          <span className="text-[10px] font-bold bg-red-100 text-red-700 px-1.5 py-0.5 rounded">Overdue</span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-[#2B190E] line-clamp-1">{order.designTitle || order.furnitureType}</p>
                      <p className="text-[11px] text-[#7A6252] truncate">{order.customerName} &bull; {order.customerDistrict || 'Sri Lanka'}</p>
                      <div className="flex items-center justify-between text-[11px] text-[#5C4535] pt-1 border-t border-[#E8DEC8]/60">
                        <span>{order.woodType?.split(' (')[0] || 'Teak'}</span>
                        <span className="font-mono">{order.dimensions || 'Custom'}</span>
                      </div>
                    </div>
                  ))}
                  {colOrders.length === 0 && (
                    <p className="text-[11px] text-[#7A6252] text-center py-6">No orders</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* RESPONSIVE LIST / TABLE VIEW */
        <div className="bg-white border border-[#E8DEC8] rounded-2xl shadow-sm overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF4EB] text-[#7A6252] uppercase font-bold text-[11px] border-b border-[#E8DEC8]">
                <tr>
                  <th className="p-3.5 w-8">
                    <input
                      type="checkbox"
                      aria-label="Select all orders"
                      checked={items.length > 0 && selectedIds.length === items.length}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 rounded accent-[#8B5E3C] cursor-pointer"
                    />
                  </th>
                  <th className="p-3.5">Order &amp; Date</th>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Product &amp; Reference</th>
                  <th className="p-3.5">Timber &amp; Dimensions</th>
                  <th className="p-3.5">Schedule / Carpenter</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DEC8]">
                {items.map((order) => {
                  const waUrl = buildWhatsAppUrl(order.customerPhone, renderWhatsAppTemplate(order, whatsappTemplates));
                  const telUrl = buildTelUrl(order.customerPhone);
                  return (
                    <tr key={order.id} className="hover:bg-[#FAF4EB]/40 transition-colors">
                      <td className="p-3.5">
                        <input
                          type="checkbox"
                          aria-label={`Select order ${order.orderNumber}`}
                          checked={selectedIds.includes(order.id)}
                          onChange={() => toggleSelect(order.id)}
                          className="w-4 h-4 rounded accent-[#8B5E3C] cursor-pointer"
                        />
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => onInspectOrder(order.id)}
                          className="font-mono font-bold text-[#8B5E3C] hover:underline block text-left cursor-pointer"
                        >
                          {order.orderNumber}
                        </button>
                        <span className="text-[11px] text-[#7A6252] block">{formatIsoDate(order.createdAt)}</span>
                        <span className="text-[10px] font-bold uppercase text-[#5C4535]">{order.orderSource}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="font-bold text-[#2B190E] block">{order.customerName}</span>
                        <span className="text-[11px] text-[#7A6252] block">{order.customerPhone}</span>
                        {order.customerDistrict && (
                          <span className="text-[11px] text-[#7A6252]">{order.customerDistrict}</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          {order.designImage ? (
                            <img
                              src={resolveMediaUrl(order.designImage)}
                              alt="Ref"
                              className="w-11 h-11 rounded-lg object-cover border border-[#E8DEC8] shrink-0 bg-[#FAF4EB]"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-lg bg-[#FAF4EB] border border-[#E8DEC8] text-[#8B5E3C] flex items-center justify-center text-[10px] font-bold shrink-0">
                              NO IMG
                            </div>
                          )}
                          <div className="min-w-0 max-w-[175px]">
                            <p className="font-bold text-[#2B190E] truncate">{order.designTitle || order.furnitureType}</p>
                            <p className="text-[11px] text-[#7A6252] truncate">
                              Qty: {order.quantity || 1} &bull; {order.furnitureType}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className="font-semibold text-[#2B190E] block truncate max-w-[140px]">{order.woodType || '-'}</span>
                        <span className="text-[11px] text-[#7A6252] block truncate max-w-[140px]">{order.finish || '-'}</span>
                        <span className="font-mono text-[11px] text-[#5C4535]">{order.dimensions || 'Custom'}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="text-[11px] font-bold text-[#2B190E] block">
                          {order.expectedCompletionDate ? `Due ${formatIsoDate(order.expectedCompletionDate)}` : 'No due date'}
                        </span>
                        {order.overdue && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-700 bg-red-50 px-1.5 py-0.5 rounded mt-0.5">
                            <AlertTriangle className="w-3 h-3" /> Overdue
                          </span>
                        )}
                        <span className="text-[11px] text-[#7A6252] block mt-0.5">
                          {order.assignedCarpenter || 'Unassigned'}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="space-y-1.5">
                          <StatusBadge status={order.status} />
                          <select
                            aria-label={`Status for ${order.orderNumber}`}
                            value={order.status}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className="block w-full bg-[#FAF4EB] border border-[#E8DEC8] rounded-lg px-2 py-1 text-[11px] font-bold text-[#2B190E] outline-none cursor-pointer"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st.id} value={st.id}>{st.label}</option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onInspectOrder(order.id)}
                            className="p-2 rounded-xl bg-[#FAF4EB] hover:bg-amber-100 text-[#8B5E3C] border border-[#E8DEC8] cursor-pointer"
                            title="Inspect Order Specifications"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {telUrl && (
                            <a
                              href={telUrl}
                              className="p-2 rounded-xl bg-white hover:bg-[#FAF4EB] text-[#2B190E] border border-[#E8DEC8]"
                              title="Call Customer"
                            >
                              <Phone className="w-4 h-4" />
                            </a>
                          )}
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                              title="Message on WhatsApp"
                            >
                              <Send className="w-4 h-4" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => printJobCard(order, workshopSettings, resolveMediaUrl)}
                            className="p-2 rounded-xl bg-white hover:bg-[#FAF4EB] text-[#5C4535] border border-[#E8DEC8] cursor-pointer"
                            title="Print Workshop Job Card"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleArchiveToggle(order)}
                            className="p-2 rounded-xl bg-stone-50 hover:bg-stone-100 text-stone-600 border border-stone-200 cursor-pointer"
                            title={order.archived ? 'Restore Order' : 'Archive Order'}
                          >
                            {order.archived ? <RotateCcw className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List (Touch-friendly >= 40px targets) */}
          <div className="lg:hidden divide-y divide-[#E8DEC8]">
            {items.map((order) => {
              const waUrl = buildWhatsAppUrl(order.customerPhone, renderWhatsAppTemplate(order, whatsappTemplates));
              return (
                <div key={order.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#8B5E3C]">{order.orderNumber}</span>
                      <h4 className="font-bold text-sm text-[#2B190E]">{order.designTitle || order.furnitureType}</h4>
                      <p className="text-xs text-[#7A6252]">{order.customerName} &bull; {order.customerPhone}</p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs bg-[#FAF4EB]/60 p-2.5 rounded-xl border border-[#E8DEC8]">
                    <div><span className="text-[#7A6252]">Timber:</span> <strong>{order.woodType?.split(' (')[0] || '-'}</strong></div>
                    <div><span className="text-[#7A6252]">Size:</span> <strong className="font-mono">{order.dimensions || 'Custom'}</strong></div>
                    <div><span className="text-[#7A6252]">District:</span> <strong>{order.customerDistrict || '-'}</strong></div>
                    <div><span className="text-[#7A6252]">Due:</span> <strong>{formatIsoDate(order.expectedCompletionDate)}</strong></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onInspectOrder(order.id)}
                      className="flex-1 py-2.5 rounded-xl bg-[#2B190E] text-white text-xs font-bold cursor-pointer"
                    >
                      Inspect Details
                    </button>
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                      >
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Footer */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#E8DEC8] bg-[#FAF4EB]/40 text-xs">
            <span className="text-[#7A6252] font-semibold">
              Showing {items.length} of {total} order(s)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 0}
                onClick={() => updateFilter({ page: page - 1 })}
                className="p-2 rounded-xl bg-white border border-[#E8DEC8] disabled:opacity-40 cursor-pointer"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-bold text-[#2B190E]">
                Page {page + 1} / {Math.max(1, totalPages)}
              </span>
              <button
                type="button"
                disabled={page + 1 >= totalPages}
                onClick={() => updateFilter({ page: page + 1 })}
                className="p-2 rounded-xl bg-white border border-[#E8DEC8] disabled:opacity-40 cursor-pointer"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <ReasonDialog
        open={Boolean(pendingReasonAction)}
        onClose={() => setPendingReasonAction(null)}
        statusLabel={STATUS_MAP[pendingReasonAction?.status]?.label || ''}
        onSubmit={handleReasonSubmit}
      />
    </div>
  );
}
