import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export const DashboardScreen: React.FC = () => {
  const {
    personaProfile,
    previewDevice,
    availableSites,
    activeSite,
    setActiveSiteId,
    personaOrders,
    unreadAlertsCount,
    isTrafficDelayed,
    setScreen,
    openTrackingForOrder,
    repMessages,
    sendRepMessage,
    showToast,
  } = usePortal();

  const [repCallActive, setRepCallActive] = useState(false);
  const [repMessage, setRepMessage] = useState('');

  const isDesktop = previewDevice === 'desktop';
  const isMobile = previewDevice === 'mobile';

  const activeOrdersList = personaOrders.filter((o) => o.stage !== 'delivered');
  const todaysDeliveries = personaOrders.filter((o) =>
    o.deliveryDate.toLowerCase().includes('today')
  );
  const liveOrder =
    personaOrders.find((o) => o.stage === 'out_for_delivery') ?? activeOrdersList[0];

  const handleSendRepText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repMessage.trim()) return;
    sendRepMessage(repMessage);
    setRepMessage('');
  };

  return (
    <div className="space-y-6">
      {/* Grounded Command Center Header & Active Job-Site Selector */}
      <div
        className={`rounded-xl border border-slate-800 bg-[#161B22] text-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.10)] ${
          isDesktop ? 'p-5 lg:p-6' : 'p-4 sm:p-5'
        }`}
      >
        <div
          className={`flex flex-col ${
            isDesktop ? 'lg:flex-row lg:items-center lg:justify-between' : ''
          } gap-5`}
        >
          <div className="space-y-1.5">
            <div className="text-xs font-mono text-amber-400 tracking-wide">
              {personaProfile.company} · {personaProfile.regionLabel}
            </div>
            <h1
              className={`${
                isMobile ? 'text-xl' : 'text-2xl lg:text-3xl'
              } font-bold text-white text-balance`}
            >
              Regional Job-Site Command Center
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              Real-time 4-DC inventory, multi-site delivery coordination, and live GPS fleet tracking.
            </p>
          </div>

          {/* Active Job Site Dropdown */}
          <div
            className={`w-full ${
              isDesktop ? 'lg:w-96' : ''
            } shrink-0 rounded-xl border border-slate-800 bg-[#0F1319] p-3.5 space-y-2`}
          >
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="active-job-site"
                className="block text-xs font-semibold text-slate-200"
              >
                Active Job Site ({availableSites.length} Active)
              </label>
              <button
                type="button"
                onClick={() => setScreen('jobsites')}
                className="text-xs font-semibold text-amber-400 hover:text-amber-300 hover:underline cursor-pointer"
              >
                + Manage / Add Site
              </button>
            </div>
            <select
              id="active-job-site"
              value={activeSite.id}
              onChange={(e) => setActiveSiteId(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-slate-700 bg-[#161B22] px-3 py-2 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              {availableSites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name} ({site.servingDC} DC)
                </option>
              ))}
            </select>
            <div className="text-xs text-slate-400 flex flex-wrap items-center gap-1.5">
              <span className="font-mono font-semibold text-amber-400">
                {activeSite.servingDC} DC
              </span>
              <span aria-hidden="true">·</span>
              <span>Foreman: {activeSite.supervisor}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Core KPI Cards */}
      <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'} gap-4`}>
        <button
          type="button"
          onClick={() => setScreen('orders')}
          className="text-left rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 shadow-[0_1px_2px_rgba(24,24,27,0.04)] hover:border-[#CFC9BC] hover:shadow-[0_4px_12px_rgba(24,24,27,0.06)] transition-all duration-150 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Active Orders
            </span>
            <Truck className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900">
              {activeOrdersList.length}
            </span>
            <span className="text-xs text-slate-600">across TX & LA DCs</span>
          </div>
          <div className="mt-3 text-xs font-semibold text-amber-700 inline-flex items-center gap-1">
            View fulfillment tracker <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            liveOrder ? openTrackingForOrder(liveOrder.id) : setScreen('tracking')
          }
          className="text-left rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 shadow-[0_1px_2px_rgba(24,24,27,0.04)] hover:border-[#CFC9BC] hover:shadow-[0_4px_12px_rgba(24,24,27,0.06)] transition-all duration-150 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Today&apos;s Deliveries
            </span>
            <MapPin className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900">
              {todaysDeliveries.length}
            </span>
            <span className="text-xs text-slate-600">
              {liveOrder ? `Next: ${liveOrder.truckNumber ?? 'Scheduled'}` : 'Scheduled today'}
            </span>
          </div>
          <div className="mt-3 text-xs font-semibold text-amber-700 inline-flex items-center gap-1">
            Open live GPS map <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setScreen('alerts')}
          className="text-left rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 shadow-[0_1px_2px_rgba(24,24,27,0.04)] hover:border-[#CFC9BC] hover:shadow-[0_4px_12px_rgba(24,24,27,0.06)] transition-all duration-150 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              On-Time Window Alerts
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${isTrafficDelayed ? 'text-amber-600' : 'text-emerald-600'}`}
            />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900">
              {unreadAlertsCount}
            </span>
            <span
              className={`text-xs font-semibold ${
                isTrafficDelayed ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {isTrafficDelayed ? '1 Delayed Window (+28m)' : 'All Windows On-Schedule'}
            </span>
          </div>
          <div className="mt-3 text-xs font-semibold text-amber-700 inline-flex items-center gap-1">
            Open notifications feed <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>
      </div>

      {/* Main Split: Jordan Ellis Multi-Site Board (Left 2/3) + Dedicated Rep Danny Reyes (Right 1/3) */}
      <div className={`grid grid-cols-1 ${isDesktop ? 'lg:grid-cols-3' : ''} gap-6 items-start`}>
        <div className={`${isDesktop ? 'lg:col-span-2' : ''} space-y-6`}>
          <section className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 sm:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDEAE2] pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Multi-Site Delivery & Crew-Risk Board (TX & LA)
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Active site: <span className="font-semibold text-slate-900">{activeSite.name}</span> · {activeSite.gateNotes}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScreen('catalog')}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shadow-xs"
              >
                <Boxes className="h-4 w-4" />
                Order Materials
              </button>
            </div>

            <div className="divide-y divide-[#EDEAE2]">
              {activeOrdersList.map((order) => {
                const siteMeta = availableSites.find((s) => s.id === order.jobSiteId);
                const isEnRoute = order.stage === 'out_for_delivery';
                const isDelayed = isEnRoute && isTrafficDelayed;
                const verifiedCount = order.items.filter((i) => i.barcodeVerified).length;

                return (
                  <div
                    key={order.id}
                    className="py-4 first:pt-0 last:pb-0 space-y-3"
                  >
                    <div
                      className={`flex flex-col ${
                        isMobile ? '' : 'sm:flex-row sm:items-center'
                      } justify-between gap-3`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-mono font-bold text-slate-900 tabular-nums">
                            {order.id}
                          </span>
                          <span className="text-[#CCC6B8]" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-semibold text-slate-900">{order.jobSiteName}</span>
                        </div>
                        {isEnRoute && (
                          <div
                            className={`text-xs font-mono font-semibold tabular-nums ${
                              isDelayed ? 'text-red-700' : 'text-emerald-700'
                            }`}
                          >
                            {isDelayed
                              ? 'Revised ETA 10:10 AM (+28m Delay)'
                              : `En Route · ETA ${order.baseEtaTime} (${order.baseEtaMinutes} min)`}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSiteId(order.jobSiteId);
                            openTrackingForOrder(order.id);
                          }}
                          className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap ${
                            isEnRoute
                              ? 'bg-[#161B22] hover:bg-slate-800'
                              : 'bg-slate-800 hover:bg-slate-700'
                          }`}
                        >
                          <MapPin className="h-3.5 w-3.5 text-amber-400" />
                          {isEnRoute ? `Track ${order.truckNumber}` : 'Inspect Route'}
                        </button>
                      </div>
                    </div>

                    {/* Clean Scannable Micro-Label Strip */}
                    <div
                      className={`grid ${
                        isMobile ? 'grid-cols-1 gap-2' : 'grid-cols-3 gap-3'
                      } rounded-lg bg-[#F4F1EA] border border-[#E3DFD5] px-3.5 py-2.5 text-xs`}
                    >
                      <div>
                        <div className="text-[11px] text-slate-500">DC & Fleet</div>
                        <div className="font-mono font-semibold text-slate-900 mt-0.5 truncate">
                          {order.servingDC} DC
                          {order.truckNumber ? ` · ${order.truckNumber}` : ''}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-500">Confirmed Window</div>
                        <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5 truncate">
                          {order.deliveryWindow}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-500">Stock Scan</div>
                        <div className="font-mono font-semibold text-emerald-700 tabular-nums mt-0.5 truncate">
                          {verifiedCount}/{order.items.length} SKUs Scanned
                        </div>
                      </div>
                    </div>

                    {siteMeta && (
                      <div className="text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">Gate Rule: </span>
                        {siteMeta.gateNotes}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Dedicated Sales Rep: Danny Reyes Direct Contact Card + Live Thread */}
        <aside className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 sm:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-[#EDEAE2] pb-4">
            <div>
              <div className="text-xs font-mono text-amber-700 font-semibold">
                Human-Backed Oversight
              </div>
              <h2 className="text-lg font-bold text-slate-900 mt-1">
                Dedicated Sales Rep: {personaProfile.repName}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">{personaProfile.repRole}</p>
            </div>
            <ShieldCheck className="h-6 w-6 text-emerald-600 shrink-0" />
          </div>

          <div className="rounded-lg bg-[#F4F1EA] border border-[#E3DFD5] p-3 text-xs font-mono text-slate-700 space-y-1 tabular-nums">
            <div>Direct Cell: {personaProfile.repPhone}</div>
            <div>Email: {personaProfile.repEmail}</div>
            <div className="text-emerald-700 font-sans font-semibold pt-1 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Active on Shift · Avg Response &lt; 6 min
            </div>
          </div>

          {/* Recent Danny Reyes SMS Thread */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700">Recent Rep Updates</div>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {repMessages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-lg border p-2.5 text-xs ${
                    m.isSelf
                      ? 'border-amber-200/90 bg-amber-50/80 text-slate-900'
                      : 'border-[#E3DFD5] bg-[#F4F1EA] text-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 mb-1">
                    <span className="font-semibold text-slate-700">{m.sender}</span>
                    <span>{m.time}</span>
                  </div>
                  <p className="leading-relaxed">{m.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Direct Call & Text Form */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setRepCallActive(true);
                showToast(`Connecting direct call request to Danny Reyes (${personaProfile.repPhone})`);
              }}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#161B22] px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Phone className="h-4 w-4 text-amber-400" />
              Direct Call
            </button>
            <button
              type="button"
              onClick={() => {
                const input = document.getElementById('danny-sms-input');
                input?.focus();
              }}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#D6D1C6] bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-[#F4F1EA] cursor-pointer whitespace-nowrap"
            >
              <MessageSquare className="h-4 w-4 text-amber-600" />
              Quick SMS
            </button>
          </div>

          {repCallActive && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              Callback queued with Danny Reyes for <span className="font-semibold">{activeSite.name}</span>.
            </div>
          )}

          <form onSubmit={handleSendRepText} className="space-y-2 pt-1">
            <input
              id="danny-sms-input"
              type="text"
              value={repMessage}
              onChange={(e) => setRepMessage(e.target.value)}
              placeholder={`Message Danny about ${activeSite.name.split(' - ')[0]}...`}
              className="w-full min-h-[40px] rounded-lg border border-[#D6D1C6] bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
            />
            <button
              type="submit"
              className="w-full min-h-[40px] rounded-lg bg-amber-600 text-xs font-semibold text-white hover:bg-amber-700 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
            >
              Send Direct SMS to Danny
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
};
