import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  FileCheck2,
  FileDown,
  MapPin,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { JobSiteDropoffIllustration, SignatureVector } from '../SvgVisuals';

export const EpodInvoicesScreen: React.FC = () => {
  const {
    personaOrders,
    selectedEpodOrderId,
    setSelectedEpodOrderId,
    setPrintDocument,
    openIssueForOrder,
    setScreen,
    previewDevice,
  } = usePortal();

  const isDesktop = previewDevice === 'desktop';
  const isMobile = previewDevice === 'mobile';

  const deliveredOrders = personaOrders.filter((o) => o.stage === 'delivered' && o.epod);
  const selectedOrder =
    deliveredOrders.find((o) => o.id === selectedEpodOrderId) ?? deliveredOrders[0];

  if (!selectedOrder || !selectedOrder.epod) {
    return (
      <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-10 text-center space-y-3 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
        <FileCheck2 className="h-8 w-8 text-slate-300 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900">No Completed Deliveries Yet</h1>
        <p className="text-sm text-slate-600">
          Completed orders with driver ePoD photos and invoices will appear here.
        </p>
        <button
          type="button"
          onClick={() => setScreen('history')}
          className="min-h-[40px] rounded-lg bg-[#161B22] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
        >
          Back to Order History
        </button>
      </div>
    );
  }

  const { epod } = selectedOrder;

  return (
    <div className="space-y-6">
      {/* Drill-Down Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 min-w-0">
          <button
            type="button"
            onClick={() => setScreen('history')}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#D6D1C6] bg-[#FCFBF8] px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-[#EFECE4] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-slate-600" />
            Back to Order History
          </button>

          {!isMobile && (
            <div className="flex items-center gap-1.5 pl-1 min-w-0">
              <button
                type="button"
                onClick={() => setScreen('history')}
                className="hover:text-amber-700 font-medium cursor-pointer"
              >
                Order History
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="font-mono font-bold text-amber-700 truncate">
                {selectedOrder.id}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Header & Completed Order Selector */}
      <div
        className={`rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 lg:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] flex flex-col ${
          isDesktop ? 'lg:flex-row lg:items-center' : ''
        } justify-between gap-4`}
      >
        <div>
          <div className="text-xs font-mono font-semibold text-emerald-700">
            Electronic Proof of Delivery & Invoice Record
          </div>
          <h1 className={`${isMobile ? 'text-lg' : 'text-xl lg:text-2xl'} font-bold text-slate-900 mt-0.5`}>
            Verified Drop-Off & Invoice ({selectedOrder.id})
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <select
            aria-label="Select completed order"
            value={selectedOrder.id}
            onChange={(e) => setSelectedEpodOrderId(e.target.value)}
            className="min-h-[44px] rounded-lg border border-[#D6D1C6] bg-white px-3 py-2 text-xs font-mono font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
          >
            {deliveredOrders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.id} · {o.jobSiteName.split(' - ')[0]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setPrintDocument({ type: 'epod_invoice', order: selectedOrder })}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shadow-xs"
          >
            <FileDown className="h-4 w-4" />
            Download ePoD & Invoice PDF
          </button>
        </div>
      </div>

      {/* Verification Evidence Split */}
      <div className={`grid grid-cols-1 ${isDesktop ? 'lg:grid-cols-2' : ''} gap-6 items-stretch`}>
        {/* Drop-off Photo Placeholder (Inline SVG) */}
        <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">
                Timestamped Job-Site Drop-Off Photo
              </h2>
              <span className="text-xs font-mono text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Driver Mobile Synced
              </span>
            </div>
            <JobSiteDropoffIllustration
              orderId={selectedOrder.id}
              gpsCoords={epod.gpsCoords}
              signedAt={epod.signedAt}
              dropLocation={epod.dropLocation}
            />
          </div>
          <div className="text-xs text-slate-600 flex items-center justify-between gap-2 pt-2 border-t border-[#EDEAE2]">
            <span>{epod.photoCaption}</span>
            <span className="font-mono text-slate-500 shrink-0 tabular-nums">
              <MapPin className="h-3 w-3 inline mr-1" />
              {epod.gpsCoords}
            </span>
          </div>
        </div>

        {/* Electronic Signature & QuickBooks Invoice Card */}
        <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Electronic Signature & Ledger Record
              </h2>
              <span className="font-mono text-xs font-semibold text-slate-700">
                {epod.quickbooksInvoiceId}
              </span>
            </div>

            <SignatureVector signerName={epod.signedBy} />

            <div className="grid grid-cols-2 gap-3 text-xs bg-[#F4F1EA] border border-[#E3DFD5] rounded-lg p-3.5">
              <div>
                <div className="text-slate-500">Signed By</div>
                <div className="font-semibold text-slate-900 mt-0.5">{epod.signedBy}</div>
              </div>
              <div>
                <div className="text-slate-500">Timestamp</div>
                <div className="font-mono text-slate-900 mt-0.5 tabular-nums">{epod.signedAt}</div>
              </div>
              <div>
                <div className="text-slate-500">Serving DC & Fleet</div>
                <div className="font-semibold text-slate-900 mt-0.5">
                  {selectedOrder.servingDC} · {selectedOrder.truckNumber}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Invoice Total</div>
                <div className="font-mono font-bold text-slate-900 mt-0.5 tabular-nums">
                  ${selectedOrder.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EDEAE2]">
            <button
              type="button"
              onClick={() => openIssueForOrder(selectedOrder.id)}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#D6D1C6] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-red-700 hover:border-red-300 cursor-pointer"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Flag Post-Delivery Discrepancy
            </button>
          </div>
        </div>
      </div>

      {/* Itemized Invoice Table */}
      <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
        <h2 className="text-base font-bold text-slate-900 mb-4">
          Delivered Items ({epod.quickbooksInvoiceId})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E3DFD5] text-xs text-slate-500">
                <th className="py-2 pr-4 font-semibold">SKU</th>
                <th className="py-2 pr-4 font-semibold">Material</th>
                <th className="py-2 px-4 font-semibold text-right">Qty</th>
                <th className="py-2 px-4 font-semibold text-right">Contract Price</th>
                <th className="py-2 pl-4 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDEAE2]">
              {selectedOrder.items.map((item) => (
                <tr key={item.sku}>
                  <td className="py-2.5 pr-4 font-mono text-xs font-bold text-amber-700">
                    {item.sku}
                  </td>
                  <td className="py-2.5 pr-4 font-medium text-slate-900">{item.name}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">{item.quantity}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                    ${item.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono font-semibold tabular-nums">
                    ${(item.quantity * item.unitPrice).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
