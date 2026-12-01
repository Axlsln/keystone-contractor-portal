import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  FastForward,
  FileDown,
  FileSpreadsheet,
  History,
  MapPin,
  MoreHorizontal,
  PackageCheck,
  Search,
  Truck,
  X,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { OrderStage } from '../../types/portal';

const STEPS: { key: OrderStage; label: string }[] = [
  { key: 'confirmed', label: '1. Order Confirmed' },
  { key: 'picking', label: '2. Warehouse Picking' },
  { key: 'loaded', label: '3. Loaded on Truck' },
  { key: 'out_for_delivery', label: '4. Out for Delivery' },
  { key: 'delivered', label: '5. Delivered' },
];

type OrderFilter = 'all' | 'in_progress' | 'out_for_delivery' | 'issues';

export const OrdersTrackerScreen: React.FC = () => {
  const {
    personaOrders,
    availableSites,
    allSites,
    ordersSiteFilterId,
    setOrdersSiteFilterId,
    openTrackingForOrder,
    openIssueForOrder,
    openConfirmationForOrder,
    setScreen,
    setPrintDocument,
    exportOrderCsv,
    duplicateOrderToCart,
    advanceOrderStage,
    isTrafficDelayed,
    previewDevice,
  } = usePortal();

  const [filter, setFilter] = useState<OrderFilter>('all');
  const [search, setSearch] = useState('');
  const [openMenuOrderId, setOpenMenuOrderId] = useState<string | null>(null);
  const [duplicatingOrderId, setDuplicatingOrderId] = useState<string | null>(null);
  const [targetSiteForDup, setTargetSiteForDup] = useState<string>(availableSites[0]?.id ?? '');

  const isDesktop = previewDevice === 'desktop';
  const isMobile = previewDevice === 'mobile';

  const activeSiteFilter = useMemo(
    () => (ordersSiteFilterId ? allSites.find((s) => s.id === ordersSiteFilterId) ?? null : null),
    [allSites, ordersSiteFilterId]
  );

  const inFlightOrders = useMemo(
    () => personaOrders.filter((order) => order.stage !== 'delivered'),
    [personaOrders]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inFlightOrders.filter((order) => {
      const matchSiteFilter = !ordersSiteFilterId || order.jobSiteId === ordersSiteFilterId;
      const matchQuery =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.jobSiteName.toLowerCase().includes(q) ||
        order.servingDC.toLowerCase().includes(q);

      const matchFilter =
        filter === 'all' ||
        (filter === 'in_progress' &&
          (order.stage === 'confirmed' || order.stage === 'picking' || order.stage === 'loaded')) ||
        (filter === 'out_for_delivery' && order.stage === 'out_for_delivery') ||
        (filter === 'issues' && Boolean(order.issueTicketId));

      return matchSiteFilter && matchQuery && matchFilter;
    });
  }, [inFlightOrders, ordersSiteFilterId, filter, search]);

  return (
    <div className="space-y-6">
      {/* Filter Header */}
      <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 lg:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-4">
        <div
          className={`flex flex-col ${
            isMobile ? '' : 'md:flex-row md:items-center'
          } justify-between gap-3`}
        >
          <div>
            <h1 className={`${isMobile ? 'text-lg' : 'text-xl lg:text-2xl'} font-bold text-slate-900`}>
              Active Orders & In-Flight Tracker
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Track warehouse picks, truck loading, and live deliveries. Completed drops move to Order History.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-500 tabular-nums">
            Showing {filtered.length} of {inFlightOrders.length} active orders
          </div>
        </div>

        <div className={`flex flex-col ${isDesktop ? 'lg:flex-row lg:items-center' : ''} gap-3`}>
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order ID (KBS-2026-...), job site, or DC..."
              className="w-full min-h-[44px] rounded-lg border border-[#D6D1C6] bg-[#F4F1EA] pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-600"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EFECE4] border border-[#DDD8CC] overflow-x-auto">
            {(
              [
                { id: 'all', label: 'All Active' },
                { id: 'in_progress', label: 'Warehouse / Staged' },
                { id: 'out_for_delivery', label: 'Out for Delivery' },
                { id: 'issues', label: 'Issue Flagged' },
              ] as { id: OrderFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-[#FCFBF8] text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeSiteFilter && (
          <div className="rounded-lg border border-amber-200 bg-amber-50/90 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-amber-950">
              Filtered to job site:{' '}
              <span className="font-bold">{activeSiteFilter.name}</span>
            </span>
            <button
              type="button"
              onClick={() => setOrdersSiteFilterId(null)}
              className="inline-flex items-center gap-1 font-semibold text-amber-900 hover:underline cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Show All Sites
            </button>
          </div>
        )}
      </div>

      {/* Orders List with 5-Step Progress Tracker */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-10 text-center space-y-3 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
          <Truck className="h-8 w-8 text-slate-300 mx-auto" />
          <div className="text-base font-semibold text-slate-900">
            No Active In-Flight Orders Found
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            Delivered loads are archived in Order History with their signed ePoD and invoices.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {(ordersSiteFilterId || filter !== 'all' || search) && (
              <button
                type="button"
                onClick={() => {
                  setOrdersSiteFilterId(null);
                  setFilter('all');
                  setSearch('');
                }}
                className="min-h-[40px] rounded-lg border border-[#D6D1C6] bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-[#F4F1EA] cursor-pointer"
              >
                Reset Filters
              </button>
            )}
            <button
              type="button"
              onClick={() => setScreen('history')}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#161B22] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              <History className="h-3.5 w-3.5 text-amber-400" />
              View Order History
            </button>
          </div>
        </div>
      ) : (
      <div className="space-y-4">
        {filtered.map((order) => {
          const currentIdx = STEPS.findIndex((s) => s.key === order.stage);
          const isDelayedOrder = order.stage === 'out_for_delivery' && isTrafficDelayed;
          const verifiedSkus = order.items.filter((i) => i.barcodeVerified).length;
          const menuOpen = openMenuOrderId === order.id;

          const progressPct = ((currentIdx + 1) / STEPS.length) * 100;

          return (
            <article
              key={order.id}
              className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 lg:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-4"
            >
              {/* Order Header Row */}
              <div
                className={`flex flex-col ${
                  isMobile ? '' : 'lg:flex-row lg:items-center'
                } justify-between gap-4 border-b border-[#EDEAE2] pb-4`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                      {order.id}
                    </span>
                    <span className="text-[#CCC6B8]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-sm font-semibold text-slate-900">
                      {order.jobSiteName}
                    </span>
                    <span className="text-[#CCC6B8]" aria-hidden="true">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {verifiedSkus}/{order.items.length} SKUs Barcode Verified
                    </span>
                    {order.issueTicketId && (
                      <>
                        <span className="text-[#CCC6B8]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs font-semibold text-red-700 inline-flex items-center gap-1">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Ticket {order.issueTicketId}
                        </span>
                      </>
                    )}
                    {isDelayedOrder && (
                      <>
                        <span className="text-[#CCC6B8]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs font-semibold text-amber-700">
                          Delayed +28 min (ETA 10:10 AM)
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className={`text-left ${isDesktop ? 'lg:text-right' : ''} font-mono tabular-nums shrink-0`}>
                  <div className="text-base font-bold text-slate-900">
                    ${order.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-xs text-slate-500">{order.items.length} line items</div>
                </div>
              </div>

              {/* Clean Scannable Micro-Label Metadata Strip */}
              <div
                className={`grid ${
                  isMobile ? 'grid-cols-1 gap-2' : 'grid-cols-3 gap-3'
                } rounded-lg border border-[#E3DFD5] bg-[#F4F1EA] px-3.5 py-2.5 text-xs`}
              >
                <div>
                  <div className="text-[11px] text-slate-500">Serving DC</div>
                  <div className="font-mono font-semibold text-slate-900 mt-0.5">
                    {order.servingDC} DC
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Confirmed Window</div>
                  <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5 truncate">
                    {order.deliveryWindow} · {order.deliveryDate.split('·')[0].trim()}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Stock Status</div>
                  <div className="font-mono font-semibold text-slate-900 mt-0.5 truncate">
                    {order.wmsSyncStatus}
                  </div>
                </div>
              </div>

              {/* Sleek 5-Stage Progress Bar + Stepper Tiles */}
              <div className="space-y-2.5">
                <div className="h-1.5 w-full rounded-full bg-[#EAE6DC] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      order.stage === 'delivered' ? 'bg-emerald-600' : 'bg-amber-600'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div
                  className={`grid ${
                    isMobile
                      ? 'grid-cols-1'
                      : previewDevice === 'tablet'
                        ? 'grid-cols-2'
                        : 'grid-cols-1 sm:grid-cols-5'
                  } gap-2`}
                >
                  {STEPS.map((step, idx) => {
                    const completed = idx < currentIdx || order.stage === 'delivered';
                    const active = idx === currentIdx && order.stage !== 'delivered';

                    return (
                      <div
                        key={step.key}
                        className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
                          completed
                            ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900'
                            : active
                              ? 'border-amber-400 bg-amber-50 text-amber-950 font-semibold'
                              : 'border-[#E3DFD5] bg-[#F4F1EA]/70 text-slate-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate">{step.label}</span>
                          {completed && <Check className="h-3.5 w-3.5 text-emerald-700 shrink-0" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Reorder-to-Site Picker Drawer */}
              {duplicatingOrderId === order.id && (
                <div
                  className={`rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 flex flex-col ${
                    isMobile ? '' : 'sm:flex-row sm:items-center'
                  } justify-between gap-3`}
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-800">
                    <span>Duplicate {order.id} items to:</span>
                    <select
                      aria-label="Target job site for duplicate order"
                      value={targetSiteForDup}
                      onChange={(e) => setTargetSiteForDup(e.target.value)}
                      className="min-h-[38px] rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900"
                    >
                      {availableSites.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.servingDC} DC)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        duplicateOrderToCart(order.id, targetSiteForDup);
                        setDuplicatingOrderId(null);
                      }}
                      className="min-h-[38px] rounded-md bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
                    >
                      Load into Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => setDuplicatingOrderId(null)}
                      className="min-h-[38px] rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Streamlined Action Row: 1 Primary CTA + Compact More Actions + Separate Demo Step */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  {order.driverName && order.truckNumber ? (
                    <span>
                      Assigned Fleet:{' '}
                      <span className="font-semibold text-slate-800">{order.truckNumber}</span> (
                      {order.driverName})
                    </span>
                  ) : (
                    <span>Awaiting fleet dispatch assignment</span>
                  )}

                  {order.stage !== 'delivered' && (
                    <>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <button
                        type="button"
                        onClick={() => advanceOrderStage(order.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-amber-800 hover:text-amber-600 underline underline-offset-2 cursor-pointer"
                      >
                        <FastForward className="h-3 w-3" />
                        Demo: Advance Stage
                      </button>
                    </>
                  )}
                </div>

                <div className="relative flex flex-wrap items-center gap-2">
                  {/* Single Primary CTA */}
                  <button
                    type="button"
                    onClick={() => openTrackingForOrder(order.id)}
                    className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg bg-[#161B22] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    <MapPin className="h-3.5 w-3.5 text-amber-400" />
                    Track GPS & ETA
                  </button>

                  {/* Compact More Actions Toggle */}
                  <button
                    type="button"
                    aria-expanded={menuOpen}
                    onClick={() => setOpenMenuOrderId(menuOpen ? null : order.id)}
                    className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg border border-[#D6D1C6] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-[#F4F1EA] cursor-pointer whitespace-nowrap"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                    <span>More Actions</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 bottom-12 z-20 w-52 rounded-xl border border-[#DDD8CC] bg-[#FCFBF8] p-1.5 shadow-lg space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuOrderId(null);
                          openConfirmationForOrder(order.id);
                        }}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <PackageCheck className="h-3.5 w-3.5 text-emerald-700" />
                        View Stock Allocation
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuOrderId(null);
                          setTargetSiteForDup(order.jobSiteId);
                          setDuplicatingOrderId(duplicatingOrderId === order.id ? null : order.id);
                        }}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5 text-slate-500" />
                        Reorder to Site
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuOrderId(null);
                          setPrintDocument({ type: 'order_summary', order });
                        }}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <FileDown className="h-3.5 w-3.5 text-slate-500" />
                        Export Summary PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuOrderId(null);
                          exportOrderCsv(order);
                        }}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                        Export CSV
                      </button>
                      <div className="my-1 border-t border-slate-100" />
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuOrderId(null);
                          openIssueForOrder(order.id);
                        }}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Report Issue
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      )}
    </div>
  );
};
