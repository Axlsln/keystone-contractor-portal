import React from 'react';
import { ArrowRight, CheckCircle2, FileDown, FileSpreadsheet, Lock, MapPin, PackageCheck } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export const ConfirmationScreen: React.FC = () => {
  const {
    lastConfirmedOrder,
    setPrintDocument,
    exportOrderCsv,
    setScreen,
    openTrackingForOrder,
    previewDevice,
  } = usePortal();

  if (!lastConfirmedOrder) {
    return (
      <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-10 text-center space-y-3 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
        <h1 className="text-xl font-bold text-slate-900">No Confirmed Order Selected</h1>
        <button
          type="button"
          onClick={() => setScreen('catalog')}
          className="min-h-[44px] rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
        >
          Place New Order
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Confirmation Hero */}
      <div
        className={`rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 sm:p-6 lg:p-8 shadow-[0_1px_2px_rgba(24,24,27,0.04)] flex flex-col ${
          previewDevice === 'desktop' ? 'lg:flex-row lg:items-center' : ''
        } justify-between gap-6`}
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            <span>Order Confirmed & Stock Locked</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 font-mono tabular-nums">
            {lastConfirmedOrder.id}
          </h1>
          <p className="text-sm text-slate-600">
            Destination:{' '}
            <span className="font-semibold text-slate-900">{lastConfirmedOrder.jobSiteName}</span>{' '}
            · Scheduled:{' '}
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {lastConfirmedOrder.deliveryDate} ({lastConfirmedOrder.deliveryWindow})
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              setPrintDocument({ type: 'order_summary', order: lastConfirmedOrder })
            }
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shadow-xs"
          >
            <FileDown className="h-4 w-4" />
            Export Summary PDF
          </button>
          <button
            type="button"
            onClick={() => exportOrderCsv(lastConfirmedOrder)}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#D6D1C6] bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-[#F4F1EA] cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setScreen('orders')}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#D6D1C6] bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-[#F4F1EA] cursor-pointer whitespace-nowrap"
          >
            View in Active Orders
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Stock Allocation Status */}
      <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDEAE2] pb-4">
          <div className="flex items-center gap-2.5">
            <PackageCheck className="h-5 w-5 text-emerald-600" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Inventory Allocation & Stock Lock
              </h2>
              <p className="text-xs font-mono text-slate-500">
                {lastConfirmedOrder.wmsSyncStatus} · Lock ID: {lastConfirmedOrder.wmsLockId}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openTrackingForOrder(lastConfirmedOrder.id)}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-lg bg-[#161B22] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <MapPin className="h-3.5 w-3.5 text-amber-400" />
            Track Dispatch Route
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E3DFD5] text-xs text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">Standardized SKU</th>
                <th className="py-2.5 pr-4 font-semibold">Material Description</th>
                <th className="py-2.5 px-4 font-semibold">DC Bin</th>
                <th className="py-2.5 px-4 font-semibold text-right">Locked Qty</th>
                <th className="py-2.5 pl-4 font-semibold text-right">Allocation Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDEAE2]">
              {lastConfirmedOrder.items.map((item) => {
                const sourceDc = item.sourcedFromDC ?? lastConfirmedOrder.servingDC;
                const isTransfer = sourceDc !== lastConfirmedOrder.servingDC;
                return (
                  <tr key={item.sku}>
                    <td className="py-3 pr-4 font-mono text-xs font-bold text-amber-700 tabular-nums">
                      {item.sku}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-900">{item.name}</div>
                      <div className="text-xs text-slate-500">{item.unit}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600">{item.wmsBin}</td>
                    <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                      {item.quantity}
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          isTransfer ? 'text-amber-700' : 'text-emerald-700'
                        }`}
                      >
                        <Lock className="h-3.5 w-3.5" />
                        {isTransfer ? `Transfer (${sourceDc} → ${lastConfirmedOrder.servingDC})` : `Allocated (${sourceDc})`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
