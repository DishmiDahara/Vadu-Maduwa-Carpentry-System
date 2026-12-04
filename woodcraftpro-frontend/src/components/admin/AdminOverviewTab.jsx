import React from 'react';
import {
  ShoppingBag,
  Clock,
  Hammer,
  Truck,
  CalendarClock,
  AlertTriangle,
  Plus,
  Image as ImageIcon,
  MessageSquare,
  ArrowRight,
  BarChart3,
  Sparkles,
  Package
} from 'lucide-react';
import { ORDER_STATUSES, formatIsoDate } from '../../utils/workshopHelpers';
import { StatusBadge } from './AdminUI';

function MiniBarList({ title, subtitle, items = [], colorClass = 'bg-[#8B5E3C]' }) {
  const maxVal = Math.max(1, ...items.map((i) => Number(i.count) || 0));
  return (
    <div className="bg-white border border-[#E8DEC8] rounded-2xl p-5 shadow-sm space-y-3">
      <div>
        <h3 className="font-bold text-sm text-[#2B190E]">{title}</h3>
        {subtitle && <p className="text-[11px] text-[#7A6252]">{subtitle}</p>}
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-[#7A6252] py-4 text-center">No order data for this period.</p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => {
            const pct = Math.max(6, Math.round(((Number(item.count) || 0) / maxVal) * 100));
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#2B190E] truncate max-w-[75%]">{item.label}</span>
                  <span className="font-mono font-bold text-[#8B5E3C]">{item.count}</span>
                </div>
                <div className="h-2 w-full bg-[#FAF4EB] rounded-full overflow-hidden border border-[#E8DEC8]/70">
                  <div className={`h-full rounded-full ${colorClass} transition-all duration-500`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MonthlyTrendChart({ data = [] }) {
  const maxVal = Math.max(1, ...data.map((d) => Number(d.count) || 0));
  return (
    <div className="bg-white border border-[#E8DEC8] rounded-2xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-sm text-[#2B190E] flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#8B5E3C]" />
            <span>Monthly Order Trend (Last 6 Months)</span>
          </h3>
          <p className="text-[11px] text-[#7A6252]">Volume of custom carpentry orders received per month</p>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-2 sm:gap-3 items-end h-40 pt-4 px-1">
        {data.map((point) => {
          const count = Number(point.count) || 0;
          const heightPct = count === 0 ? 4 : Math.max(14, Math.round((count / maxVal) * 100));
          return (
            <div key={point.month} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <span className="text-[11px] font-mono font-bold text-[#2B190E]">{count}</span>
              <div className="w-full max-w-[44px] flex-1 flex items-end">
                <div
                  className="w-full rounded-t-xl bg-gradient-to-t from-[#3D2415] to-[#C68B59] transition-all duration-500"
                  style={{ height: `${heightPct}%` }}
                  title={`${point.month}: ${count} orders`}
                />
              </div>
              <span className="text-[11px] font-semibold text-[#7A6252]">{point.month}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminOverviewTab({
  stats,
  range,
  onRangeChange,
  onGoToOrdersWithStatus,
  onGoToOverdue,
  onInspectOrder,
  onNavigate,
  onOpenNewOrder,
  onOpenNewProduct,
  onOpenNewGallery
}) {
  const s = stats || {};
  const pipeline = s.pipeline || {};
  const needsAttention = s.needsAttention || [];
  const upcomingDeliveries = s.upcomingDeliveries || [];

  const kpis = [
    {
      label: 'New Orders',
      sinhala: 'නව ඇණවුම්',
      value: s.newOrders ?? 0,
      sub: 'Awaiting first review',
      icon: ShoppingBag,
      tone: 'bg-sky-50 text-sky-700',
      onClick: () => onGoToOrdersWithStatus('NEW')
    },
    {
      label: 'Under Review & Visits',
      sinhala: 'පරීක්ෂා / මැනීම්',
      value: s.underReviewOrders ?? 0,
      sub: 'Specs & site measurements',
      icon: Clock,
      tone: 'bg-amber-50 text-amber-700',
      onClick: () => onGoToOrdersWithStatus('UNDER_REVIEW')
    },
    {
      label: 'In Production',
      sinhala: 'නිෂ්පාදනයේ',
      value: s.inProductionOrders ?? 0,
      sub: 'Confirmed, crafting & polish',
      icon: Hammer,
      tone: 'bg-blue-50 text-blue-700',
      onClick: () => onGoToOrdersWithStatus('IN_PRODUCTION')
    },
    {
      label: 'Ready for Delivery',
      sinhala: 'භාරදීමට සූදානම්',
      value: s.readyForDeliveryOrders ?? 0,
      sub: `${s.completedOrders ?? 0} completed total`,
      icon: Truck,
      tone: 'bg-purple-50 text-purple-700',
      onClick: () => onGoToOrdersWithStatus('READY_FOR_DELIVERY')
    },
    {
      label: 'Due This Week',
      sinhala: 'මෙම සතියේ',
      value: s.dueThisWeekOrders ?? 0,
      sub: 'Expected within 7 days',
      icon: CalendarClock,
      tone: 'bg-emerald-50 text-emerald-700',
      onClick: () => onNavigate('custom-orders')
    },
    {
      label: 'Overdue Orders',
      sinhala: 'ප්‍රමාද වූ',
      value: s.overdueOrders ?? 0,
      sub: (s.overdueOrders ?? 0) > 0 ? 'Requires immediate follow-up' : 'All orders on schedule',
      icon: AlertTriangle,
      tone: (s.overdueOrders ?? 0) > 0 ? 'bg-red-50 text-red-700' : 'bg-stone-100 text-stone-600',
      onClick: onGoToOverdue
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Date Range Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E8DEC8] rounded-2xl px-4 py-3 shadow-sm">
        <div className="text-xs text-[#5C4535] font-medium">
          Showing live workshop operations &bull;{' '}
          <strong className="text-[#2B190E]">{s.totalOrders ?? 0}</strong> active orders,{' '}
          <strong className="text-[#2B190E]">{s.totalCustomers ?? 0}</strong> customers,{' '}
          <strong className="text-[#2B190E]">{s.newInquiries ?? 0}</strong> new inquiries
        </div>
        <div className="flex items-center gap-1.5">
          {[
            { id: '7d', label: '7D' },
            { id: '30d', label: '30D' },
            { id: '90d', label: '90D' },
            { id: '12m', label: '12M' },
            { id: 'all', label: 'All Time' }
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onRangeChange(opt.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                range === opt.id
                  ? 'bg-[#2B190E] text-amber-300 shadow-sm'
                  : 'bg-[#FAF4EB] text-[#7A6252] hover:text-[#2B190E] border border-[#E8DEC8]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 6 Actionable KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={kpi.onClick}
              className="text-left bg-white border border-[#E8DEC8] hover:border-[#8B5E3C] rounded-2xl p-4 space-y-2 shadow-sm hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-[#2B190E] block">{kpi.label}</span>
                  <span className="text-[11px] text-[#7A6252] block">{kpi.sinhala}</span>
                </div>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${kpi.tone}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-[#2B190E] font-heading">{kpi.value}</div>
              <div className="text-[11px] text-[#7A6252] font-medium truncate">{kpi.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Production Pipeline Strip */}
      <div className="bg-white border border-[#E8DEC8] rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-[#2B190E]">Workshop Order Pipeline</h3>
            <p className="text-[11px] text-[#7A6252]">Click any stage to filter the Custom Orders board</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('custom-orders')}
            className="text-xs font-bold text-[#8B5E3C] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Open Orders Board</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
          {ORDER_STATUSES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => onGoToOrdersWithStatus(st.id)}
              className="p-2.5 rounded-xl bg-[#FAF4EB]/70 hover:bg-[#FAF4EB] border border-[#E8DEC8] hover:border-[#8B5E3C] text-left transition-all cursor-pointer space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                <span className="text-base font-black text-[#2B190E] font-heading">{pipeline[st.id] ?? 0}</span>
              </div>
              <span className="text-[11px] font-bold text-[#2B190E] block truncate">{st.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Needs Attention + Upcoming Deliveries + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Needs Attention (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-[#E8DEC8] rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#E8DEC8] pb-3">
            <div>
              <h3 className="font-bold text-sm text-[#2B190E] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Needs Attention ({needsAttention.length})</span>
              </h3>
              <p className="text-[11px] text-[#7A6252]">Overdue, due within 3 days, or untouched new orders</p>
            </div>
          </div>

          {needsAttention.length === 0 ? (
            <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center font-semibold">
              All active orders are on track with no overdue or stale alerts.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
              {needsAttention.map((item) => (
                <button
                  key={`${item.kind}-${item.id}`}
                  type="button"
                  onClick={() => onInspectOrder(item.id)}
                  className="w-full text-left p-3 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/50 hover:bg-[#FAF4EB] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#8B5E3C]">{item.orderNumber}</span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          item.kind === 'OVERDUE'
                            ? 'bg-red-100 text-red-800'
                            : item.kind === 'DUE_SOON'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-sky-100 text-sky-900'
                        }`}
                      >
                        {item.kind.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#2B190E] truncate mt-0.5">
                      {item.customerName} &bull; {item.furnitureType}
                    </p>
                    <p className="text-[11px] text-[#7A6252]">{item.reason}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#8B5E3C] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Deliveries (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-[#E8DEC8] rounded-2xl p-5 shadow-sm space-y-3">
          <div className="border-b border-[#E8DEC8] pb-3">
            <h3 className="font-bold text-sm text-[#2B190E] flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#8B5E3C]" />
              <span>Upcoming Deliveries &amp; Due Dates</span>
            </h3>
            <p className="text-[11px] text-[#7A6252]">Scheduled target completion and installation dates</p>
          </div>

          {upcomingDeliveries.length === 0 ? (
            <p className="text-xs text-[#7A6252] py-6 text-center">
              No scheduled target dates yet. Set expected dates inside order details.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
              {upcomingDeliveries.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onInspectOrder(d.id)}
                  className="w-full text-left p-3 rounded-xl border border-[#E8DEC8] bg-[#FAF4EB]/40 hover:bg-[#FAF4EB] transition-colors space-y-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#8B5E3C]">{d.orderNumber}</span>
                    <span className="text-[11px] font-bold text-[#2B190E] bg-white px-2 py-0.5 rounded-lg border border-[#E8DEC8]">
                      {formatIsoDate(d.targetDate)}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#2B190E] truncate">{d.customerName}</p>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-[#7A6252] truncate">{d.furnitureType}</span>
                    <StatusBadge status={d.status} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions (3 cols) */}
        <div className="lg:col-span-3 bg-white border border-[#E8DEC8] rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="font-bold text-sm text-[#2B190E] border-b border-[#E8DEC8] pb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Quick Actions</span>
          </h3>
          <div className="space-y-2">
            <button
              type="button"
              onClick={onOpenNewOrder}
              className="w-full bg-[#2B190E] hover:bg-[#3D2415] text-white py-2.5 px-3 rounded-xl font-bold text-xs transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>New Walk-in / Phone Order</span>
            </button>
            <button
              type="button"
              onClick={onOpenNewProduct}
              className="w-full bg-white hover:bg-[#FAF4EB] text-[#2B190E] border border-[#E8DEC8] py-2.5 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Package className="w-4 h-4 text-[#8B5E3C]" />
              <span>Add Catalog Product</span>
            </button>
            <button
              type="button"
              onClick={onOpenNewGallery}
              className="w-full bg-white hover:bg-[#FAF4EB] text-[#2B190E] border border-[#E8DEC8] py-2.5 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ImageIcon className="w-4 h-4 text-[#8B5E3C]" />
              <span>Add Showcase Photo</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('inquiries')}
              className="w-full bg-amber-50 hover:bg-amber-100 text-[#8B4513] border border-amber-200 py-2.5 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Review Inquiries ({s.newInquiries ?? 0} New)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Charts Row (Inline SVG/CSS — zero financial metrics) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyTrendChart data={s.monthlyTrend || []} />
        <MiniBarList
          title="Orders by Product Type"
          subtitle="Most requested carpentry items"
          items={s.byProductType || []}
          colorClass="bg-[#8B5E3C]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MiniBarList
          title="Orders by Timber Species"
          subtitle="Timber demand across workshop orders"
          items={s.byWood || []}
          colorClass="bg-amber-600"
        />
        <MiniBarList
          title="Orders by District"
          subtitle="Geographic distribution of customers"
          items={s.byDistrict || []}
          colorClass="bg-[#3D2415]"
        />
      </div>
    </div>
  );
}
