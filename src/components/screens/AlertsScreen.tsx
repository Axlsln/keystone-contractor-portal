import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, Bell, Check, CheckCircle2, Info } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

type AlertFilter = 'all' | 'unread' | 'delays';

export const AlertsScreen: React.FC = () => {
  const {
    alerts,
    unreadAlertsCount,
    markAlertRead,
    markAllAlertsRead,
    setScreen,
    openTrackingForOrder,
    openEpodForOrder,
    previewDevice,
  } = usePortal();
  const [filter, setFilter] = useState<AlertFilter>('all');

  const isDesktop = previewDevice === 'desktop';
  const isMobile = previewDevice === 'mobile';

  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      if (filter === 'unread') return !a.read;
      if (filter === 'delays') return a.severity === 'warning' || a.severity === 'critical';
      return true;
    });
  }, [alerts, filter]);

  return (
    <div className="space-y-6">
      <div
        className={`rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 lg:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] flex flex-col ${
          isDesktop ? 'lg:flex-row lg:items-center' : ''
        } justify-between gap-4`}
      >
        <div>
          <h1 className={`${isMobile ? 'text-lg' : 'text-xl lg:text-2xl'} font-bold text-slate-900`}>
            Alerts & Proactive Notifications Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Chronological SMS & portal updates for deliveries, warehouse picks, and Danny Reyes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EFECE4] border border-[#DDD8CC] overflow-x-auto max-w-full">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'unread', label: `Unread (${unreadAlertsCount})` },
                { id: 'delays', label: 'Delays & Tickets' },
              ] as { id: AlertFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-[#FCFBF8] text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={markAllAlertsRead}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#D6D1C6] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-[#F4F1EA] cursor-pointer whitespace-nowrap"
          >
            <Check className="h-3.5 w-3.5" />
            Mark All Read
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-10 text-center space-y-2 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
          <Bell className="h-8 w-8 text-slate-300 mx-auto" />
          <div className="text-base font-semibold text-slate-900">No Notifications in This View</div>
          <p className="text-xs text-slate-600">
            Simulate a traffic delay in Live GPS Map or place a new order to generate real-time alerts.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] divide-y divide-[#EDEAE2] shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
          {filtered.map((alert) => {
            const Icon =
              alert.severity === 'critical' || alert.severity === 'warning'
                ? AlertTriangle
                : alert.severity === 'verified'
                  ? CheckCircle2
                  : Info;

            const iconColor =
              alert.severity === 'critical'
                ? 'text-red-600'
                : alert.severity === 'warning'
                  ? 'text-amber-600'
                  : alert.severity === 'verified'
                    ? 'text-emerald-600'
                    : 'text-slate-600';

            return (
              <div
                key={alert.id}
                className={`p-5 flex flex-col ${
                  isMobile ? '' : 'sm:flex-row sm:items-center'
                } justify-between gap-4 transition-colors ${
                  alert.read ? 'bg-[#FCFBF8]' : 'bg-amber-50/45'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColor}`} />
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">{alert.source}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-semibold text-amber-700 tabular-nums">
                        {alert.orderId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{alert.timestamp}</span>
                      {!alert.read && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-amber-700">Unread</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-sm font-bold text-slate-900">{alert.title}</h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {alert.message}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!alert.read && (
                    <button
                      type="button"
                      onClick={() => markAlertRead(alert.id)}
                      className="min-h-[38px] rounded-lg border border-[#D6D1C6] bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-[#F4F1EA] cursor-pointer whitespace-nowrap"
                    >
                      Mark Read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      markAlertRead(alert.id);
                      if (alert.targetScreen === 'tracking') {
                        openTrackingForOrder(alert.orderId);
                      } else if (alert.targetScreen === 'epod') {
                        openEpodForOrder(alert.orderId);
                      } else {
                        setScreen(alert.targetScreen);
                      }
                    }}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[#161B22] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    Open
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
