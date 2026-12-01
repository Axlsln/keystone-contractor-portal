import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MessageSquare,
  Navigation,
  Send,
  Truck,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { SamsaraRouteMap } from '../SvgVisuals';

export const LiveTrackingScreen: React.FC = () => {
  const {
    personaOrders,
    allSites,
    selectedTrackingOrderId,
    setSelectedTrackingOrderId,
    isTrafficDelayed,
    toggleTrafficDelay,
    getDriverMessages,
    sendDriverMessage,
    previewDevice,
  } = usePortal();

  const [driverText, setDriverText] = useState('');

  const isDesktop = previewDevice === 'desktop';
  const isMobile = previewDevice === 'mobile';

  const trackableOrders = personaOrders.filter((o) => o.stage !== 'delivered');
  const activeOrder =
    trackableOrders.find((o) => o.id === selectedTrackingOrderId) ??
    trackableOrders[0] ??
    personaOrders[0];

  if (!activeOrder) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <h1 className="text-xl font-bold text-slate-900">No Active Deliveries to Track</h1>
      </div>
    );
  }

  const baseMin = activeOrder.baseEtaMinutes ?? 22;
  const displayMinutes = isTrafficDelayed ? baseMin + 28 : baseMin;
  const displayEtaTime = isTrafficDelayed ? '10:10 AM' : activeOrder.baseEtaTime ?? '09:42 AM';
  const driverName = activeOrder.driverName ?? 'Luis Montoya';
  const truckNumber = activeOrder.truckNumber ?? 'Truck #14';
  const siteInfo = allSites.find((s) => s.id === activeOrder.jobSiteId);
  const messages = getDriverMessages(activeOrder.id, driverName, truckNumber);

  const handleSendDriver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverText.trim()) return;
    sendDriverMessage(activeOrder.id, driverText);
    setDriverText('');
  };

  return (
    <div className="space-y-6">
      {/* Top Control & Delay Simulator */}
      <div
        className={`rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 lg:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] flex flex-col ${
          isDesktop ? 'lg:flex-row lg:items-center' : ''
        } justify-between gap-4`}
      >
        <div className="space-y-1">
          <div className="text-xs font-mono font-semibold text-amber-700">
            Live Fleet Telemetry · {activeOrder.servingDC} Dispatch
          </div>
          <h1 className={`${isMobile ? 'text-lg' : 'text-xl lg:text-2xl'} font-bold text-slate-900`}>
            Live GPS Truck Tracking & Minute-by-Minute ETA
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {trackableOrders.length > 1 && (
            <select
              aria-label="Select shipment to track"
              value={activeOrder.id}
              onChange={(e) => setSelectedTrackingOrderId(e.target.value)}
              className="min-h-[44px] rounded-lg border border-[#D6D1C6] bg-white px-3 py-2 text-xs font-mono font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
            >
              {trackableOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id} · {o.jobSiteName.split(' - ')[0]} ({o.servingDC})
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={toggleTrafficDelay}
            className={`min-h-[44px] inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shadow-xs ${
              isTrafficDelayed
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-amber-600 text-white hover:bg-amber-700 active:scale-[0.99]'
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
            {isTrafficDelayed ? 'Clear Simulated Delay' : 'Simulate Traffic Delay Alert'}
          </button>
        </div>
      </div>

      {/* Proactive Delay Warning Banner when Active */}
      {isTrafficDelayed && (
        <div
          role="alert"
          className={`rounded-xl border border-red-300 bg-red-50 p-4 flex flex-col ${
            isMobile ? '' : 'sm:flex-row sm:items-center'
          } justify-between gap-3`}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-700 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-red-900">
                Proactive Delay Notification Triggered — ETA Revised (+28 min)
              </div>
              <p className="text-xs text-red-800">
                Corridor delay detected on {activeOrder.servingDC} dispatch route. Revised window communicated to site foreman & Danny Reyes.
              </p>
            </div>
          </div>
          <span className="font-mono text-xs font-bold text-red-900 whitespace-nowrap shrink-0 tabular-nums">
            NEW ETA: {displayEtaTime}
          </span>
        </div>
      )}

      {/* Map + Driver & Two-Way Messaging */}
      <div className={`grid grid-cols-1 ${isDesktop ? 'lg:grid-cols-3' : ''} gap-6 items-start`}>
        {/* Interactive Samsara SVG Map */}
        <div className={`${isDesktop ? 'lg:col-span-2' : ''} space-y-4`}>
          <SamsaraRouteMap
            dc={activeOrder.servingDC}
            destinationName={activeOrder.jobSiteName}
            driverName={driverName}
            truckNumber={truckNumber}
            isDelayed={isTrafficDelayed}
            progressPct={activeOrder.routeProgressPct ?? 68}
          />

          {/* Last-Mile Stop Progress */}
          <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
            <h2 className="text-sm font-bold text-slate-900 mb-3">
              Last-Mile Dispatch Sequence ({activeOrder.id})
            </h2>
            <div
              className={`grid ${
                isMobile
                  ? 'grid-cols-1'
                  : previewDevice === 'tablet'
                    ? 'grid-cols-2'
                    : 'grid-cols-1 sm:grid-cols-4'
              } gap-3 text-xs`}
            >
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/80 p-3">
                <div className="font-semibold text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  1. Dispatched
                </div>
                <div className="font-mono text-emerald-800 mt-1 tabular-nums">
                  {activeOrder.servingDC} DC · 07:35 AM
                </div>
              </div>
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/80 p-3">
                <div className="font-semibold text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  2. Stop 1 Cleared
                </div>
                <div className="font-mono text-emerald-800 mt-1 tabular-nums">
                  Prior Drop · 08:48 AM
                </div>
              </div>
              <div
                className={`rounded-lg border p-3 ${
                  isTrafficDelayed
                    ? 'border-red-300 bg-red-50 text-red-900'
                    : 'border-amber-300 bg-amber-50 text-amber-950'
                }`}
              >
                <div className="font-semibold flex items-center gap-1.5">
                  <Navigation className="h-3.5 w-3.5" />
                  3. En Route (12-mi Ring)
                </div>
                <div className="font-mono mt-1 tabular-nums">
                  {isTrafficDelayed ? 'Rerouting Corridor' : 'On Corridor'}
                </div>
              </div>
              <div className="rounded-lg border border-[#E3DFD5] bg-[#F4F1EA] p-3 text-slate-600">
                <div className="font-semibold text-slate-800">4. Job-Site Drop</div>
                <div className="font-mono mt-1 tabular-nums">ETA {displayEtaTime}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Live Minute ETA, Gate Notes & Two-Way Driver Messaging (US-12) */}
        <aside className="space-y-4">
          <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-4">
            <div className="flex items-center justify-between border-b border-[#EDEAE2] pb-3">
              <span className="text-xs font-semibold text-slate-500">
                Live Arrival Countdown
              </span>
              <Clock className={`h-4 w-4 ${isTrafficDelayed ? 'text-red-600' : 'text-amber-600'}`} />
            </div>

            <div>
              <div
                className={`text-4xl font-bold font-mono tabular-nums ${
                  isTrafficDelayed ? 'text-red-700' : 'text-slate-900'
                }`}
              >
                {displayMinutes} min
              </div>
              <div className="text-sm text-slate-600 mt-1">
                Confirmed Arrival:{' '}
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {displayEtaTime}
                </span>{' '}
                (Window: {activeOrder.deliveryWindow})
              </div>
            </div>

            <div className="border-t border-[#EDEAE2] pt-4 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Order ID</span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {activeOrder.id}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Destination</span>
                <span className="font-semibold text-slate-900 text-right">
                  {activeOrder.jobSiteName}
                </span>
              </div>
              {siteInfo && (
                <div className="space-y-2">
                  <div className="rounded-lg bg-[#F4F1EA] border border-[#E3DFD5] p-2.5 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Gate / Access Rule: </span>
                    {siteInfo.gateNotes}
                  </div>
                  <div
                    className={`rounded-lg border p-2.5 text-xs flex items-center justify-between gap-2 ${
                      siteInfo.foremanSmsEnabled ?? true
                        ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900'
                        : 'border-[#E3DFD5] bg-[#F4F1EA] text-slate-600'
                    }`}
                  >
                    <span>
                      <span className="font-semibold">30-Min Foreman SMS:</span>{' '}
                      {siteInfo.foremanSmsEnabled ?? true
                        ? `${siteInfo.supervisor}${siteInfo.supervisorPhone ? ` (${siteInfo.supervisorPhone})` : ''}`
                        : 'Paused for this site'}
                    </span>
                    <span className="font-mono font-bold shrink-0">
                      {siteInfo.foremanSmsEnabled ?? true ? 'AUTO ON' : 'OFF'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Two-Way Driver Messaging (US-12 AC2) */}
          <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-[#EDEAE2] pb-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-[#161B22] text-amber-400 flex items-center justify-center shrink-0">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">{driverName}</div>
                  <div className="text-xs font-mono text-slate-500">
                    {truckNumber} · Two-Way Driver Link
                  </div>
                </div>
              </div>
              <MessageSquare className="h-4 w-4 text-amber-600" />
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {messages.map((m) => (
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

            <form onSubmit={handleSendDriver} className="flex gap-2">
              <input
                type="text"
                value={driverText}
                onChange={(e) => setDriverText(e.target.value)}
                placeholder={`Send gate note to ${driverName.split(' ')[0]}...`}
                className="flex-1 min-h-[42px] rounded-lg border border-[#D6D1C6] bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
              <button
                type="submit"
                aria-label="Send message to driver"
                className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-lg bg-[#161B22] px-3 text-white hover:bg-slate-800 cursor-pointer shrink-0"
              >
                <Send className="h-4 w-4 text-amber-400" />
              </button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
};
