import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  FileCheck2,
  FileDown,
  History,
  Repeat,
  Search,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

type HistorySortKey = 'newest' | 'oldest' | 'highest_total' | 'lowest_total' | 'job_site';

export const OrderHistoryScreen: React.FC = () => {
  const {
    personaOrders,
    allSites,
    historySiteFilterId,
    setHistorySiteFilterId,
    duplicateOrderToCart,
    openEpodForOrder,
    setPrintDocument,
    setScreen,
    previewDevice,
  } = usePortal();

  const [siteFilter, setSiteFilter] = useState<string>(historySiteFilterId ?? 'all');
  const [sortBy, setSortBy] = useState<HistorySortKey>('newest');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setSiteFilter(historySiteFilterId ?? 'all');
  }, [historySiteFilterId]);

  const isDesktop = previewDevice === 'desktop';
  const isMobile = previewDevice === 'mobile';

  const deliveredOrders = useMemo(
    () => personaOrders.filter((o) => o.stage === 'delivered'),
    [personaOrders]
  );

  const sitesWithHistory = useMemo(() => {
    const ids = new Set(deliveredOrders.map((o) => o.jobSiteId));
    if (siteFilter !== 'all') ids.add(siteFilter);
    return allSites.filter((s) => ids.has(s.id));
  }, [allSites, deliveredOrders, siteFilter]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = deliveredOrders.filter((order) => {
      const matchSite = siteFilter === 'all' || order.jobSiteId === siteFilter;
      const matchQuery =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.jobSiteName.toLowerCase().includes(q) ||
        order.items.some(
          (i) => i.sku.toLowerCase().includes(q) || i.name.toLowerCase().includes(q)
        );
      return matchSite && matchQuery;
    });

    return [...list].sort((a, b) => {
      const timeA = a.orderTimestamp ?? 0;
      const timeB = b.orderTimestamp ?? 0;

      switch (sortBy) {
        case 'newest':
          return timeB - timeA;
        case 'oldest':
          return timeA - timeB;
        case 'highest_total':
          return b.total - a.total;
        case 'lowest_total':
          return a.total - b.total;
        case 'job_site':
          return a.jobSiteName.localeCompare(b.jobSiteName) || timeB - timeA;
        default:
          return 0;
      }
    });
  }, [deliveredOrders, siteFilter, sortBy, search]);

  const totalHistoricalSpend = filteredAndSorted.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="space-y-6">
      {/* Header & Sort/Filter Bar */}
      <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 lg:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-4">
        <div
          className={`flex flex-col ${
            isDesktop ? 'lg:flex-row lg:items-center' : ''
          } justify-between gap-4`}
        >
          <div>
            <h1 className={`${isMobile ? 'text-lg' : 'text-xl lg:text-2xl'} font-bold text-slate-900`}>
              Order History & Completed Deliveries
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Review previously delivered TX & LA job-site loads, compare order totals, and 1-click reorder past material packs.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono tabular-nums shrink-0">
            <div>
              <span className="text-slate-500">Delivered Loads: </span>
              <span className="font-bold text-slate-900">{filteredAndSorted.length}</span>
            </div>
            <span className="text-[#CCC6B8]" aria-hidden="true">
              ·
            </span>
            <div>
              <span className="text-slate-500">Total Spend: </span>
              <span className="font-bold text-emerald-700">
                ${totalHistoricalSpend.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* Search + Job Site Filter + Sort Selector */}
        <div
          className={`grid ${
            isMobile
              ? 'grid-cols-1'
              : isDesktop
                ? 'grid-cols-1 lg:grid-cols-12'
                : 'grid-cols-1 sm:grid-cols-2'
          } gap-3`}
        >
          <div className={`relative ${isDesktop ? 'lg:col-span-5' : isMobile ? '' : 'sm:col-span-2'}`}>
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search past Order ID, SKU, or material..."
              className="w-full min-h-[44px] rounded-lg border border-[#D6D1C6] bg-[#F4F1EA] pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-600"
            />
          </div>

          <div className={isDesktop ? 'lg:col-span-4' : ''}>
            <select
              aria-label="Filter order history by job site"
              value={siteFilter}
              onChange={(e) => {
                const next = e.target.value;
                setSiteFilter(next);
                setHistorySiteFilterId(next === 'all' ? null : next);
              }}
              className="w-full min-h-[44px] rounded-lg border border-[#D6D1C6] bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
            >
              <option value="all">All Job Sites ({deliveredOrders.length} Delivered)</option>
              {sitesWithHistory.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name} ({site.servingDC} DC)
                </option>
              ))}
            </select>
          </div>

          <div className={`relative ${isDesktop ? 'lg:col-span-3' : ''}`}>
            <ArrowUpDown className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Sort order history"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as HistorySortKey)}
              className="w-full min-h-[44px] rounded-lg border border-[#D6D1C6] bg-white pl-9 pr-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
            >
              <option value="newest">Sort: Most Recent First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="highest_total">Sort: Most Expensive ($ High → Low)</option>
              <option value="lowest_total">Sort: Least Expensive ($ Low → High)</option>
              <option value="job_site">Sort: Job Site (A → Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Historical Delivered Orders List */}
      {filteredAndSorted.length === 0 ? (
        <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-10 text-center space-y-3 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
          <History className="h-8 w-8 text-slate-300 mx-auto" />
          <div className="text-base font-semibold text-slate-900">
            No Delivered Orders Match Your Filters
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            Reset your job-site filter or search term to view completed deliveries.
          </p>
          <button
            type="button"
            onClick={() => {
              setSiteFilter('all');
              setSearch('');
              setScreen('orders');
            }}
            className="min-h-[40px] rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
          >
            View Active Orders
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAndSorted.map((order) => (
            <article
              key={order.id}
              className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 lg:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] hover:border-[#CFC9BC] hover:shadow-[0_4px_12px_rgba(24,24,27,0.06)] transition-all duration-150 space-y-4"
            >
              {/* Top Summary Row */}
              <div
                className={`flex flex-col ${
                  isMobile ? '' : 'sm:flex-row sm:items-start'
                } justify-between gap-4 border-b border-[#EDEAE2] pb-4`}
              >
                <div className="space-y-1 min-w-0">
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
                      Delivered {order.deliveryDate}
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 font-mono tabular-nums">
                    {order.servingDC} DC · Placed {order.placedAt}
                    {order.epod && (
                      <>
                        {' · '}
                        Signed by {order.epod.signedBy} · {order.epod.quickbooksInvoiceId}
                      </>
                    )}
                  </div>
                </div>

                <div className={`text-left ${isMobile ? '' : 'sm:text-right'} font-mono tabular-nums shrink-0`}>
                  <div className="text-lg font-bold text-slate-900">
                    ${order.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-xs text-slate-500">{order.items.length} line items</div>
                </div>
              </div>

              {/* Previously Ordered Items List */}
              <div className="divide-y divide-[#E5E1D8] rounded-lg border border-[#E3DFD5] bg-[#F4F1EA] px-4">
                {order.items.map((item) => (
                  <div
                    key={item.sku}
                    className={`py-2.5 flex flex-col ${
                      isMobile ? '' : 'sm:flex-row sm:items-center'
                    } justify-between gap-2 text-xs`}
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-amber-700 mr-2">{item.sku}</span>
                      <span className="font-medium text-slate-900">{item.name}</span>
                      <span className="text-slate-500 ml-2">({item.unit})</span>
                    </div>
                    <div className="font-mono text-slate-700 tabular-nums shrink-0">
                      Qty {item.quantity} · $
                      {(item.quantity * item.unitPrice).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom Action Bar: Primary Order Again + ePoD/PDF */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  {order.epod && (
                    <button
                      type="button"
                      onClick={() => openEpodForOrder(order.id)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#D6D1C6] bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-[#F4F1EA] cursor-pointer whitespace-nowrap"
                    >
                      <FileCheck2 className="h-3.5 w-3.5 text-emerald-700" />
                      ePoD & Invoice
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPrintDocument({ type: 'order_summary', order })}
                    className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#D6D1C6] bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-[#F4F1EA] cursor-pointer whitespace-nowrap"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    Receipt PDF
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => duplicateOrderToCart(order.id, order.jobSiteId)}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shadow-xs"
                >
                  <Repeat className="h-4 w-4" />
                  Order Again to {order.jobSiteName.split(' - ')[0]}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
