import React from 'react';
import { Printer, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { JobSiteDropoffIllustration, SignatureVector } from './SvgVisuals';

export const PrintDocumentModal: React.FC = () => {
  const { printDocument, setPrintDocument, personaProfile } = usePortal();

  if (!printDocument) return null;

  const { order, type } = printDocument;
  const isEpod = type === 'epod_invoice';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden my-auto">
        {/* Non-printing Toolbar */}
        <div className="no-print flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {isEpod ? 'ePoD & Invoice PDF Preview' : 'Order Summary & Stock Lock Sheet'}
            </h3>
            <p className="text-xs text-slate-600 font-mono tabular-nums">
              {order.id} · Ready for Print / Save as PDF
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="h-4 w-4" />
              Save / Print PDF
            </button>
            <button
              type="button"
              onClick={() => setPrintDocument(null)}
              aria-label="Close document preview"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div id="printable-document-sheet" className="p-8 bg-white text-slate-900 space-y-6">
          <div className="flex items-start justify-between border-b border-slate-200 pb-5">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-amber-700 font-semibold">
                Keystone Building Supply · Southeast Region
              </p>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                {isEpod ? 'Digital Proof of Delivery & Invoice' : 'Confirmed Order & Stock Allocation'}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Houston · Dallas · Baton Rouge · Jackson
              </p>
            </div>
            <div className="text-right font-mono text-xs tabular-nums space-y-1">
              <div className="text-sm font-bold text-slate-900">{order.id}</div>
              {isEpod && order.epod && (
                <div className="text-slate-700">Invoice: {order.epod.quickbooksInvoiceId}</div>
              )}
              <div className="text-slate-500">Stock Lock: {order.wmsLockId}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm border-b border-slate-200 pb-5">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Contractor & Account
              </div>
              <div className="mt-1 font-semibold text-slate-900">{personaProfile.company}</div>
              <div className="text-slate-700">{personaProfile.name} · {personaProfile.role}</div>
              <div className="text-xs font-mono text-slate-500 mt-1">{personaProfile.accountCode}</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Delivery Destination & Window
              </div>
              <div className="mt-1 font-semibold text-slate-900">{order.jobSiteName}</div>
              <div className="text-slate-700">Fulfilled from {order.servingDC} Distribution Center</div>
              <div className="text-xs font-mono text-slate-600 mt-1 tabular-nums">
                {order.deliveryDate} · {order.deliveryWindow}
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div>
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 pr-3 font-semibold">SKU & Bin</th>
                  <th className="py-2 pr-3 font-semibold">Material Description</th>
                  <th className="py-2 px-3 font-semibold text-right">Qty</th>
                  <th className="py-2 px-3 font-semibold text-right">Unit Price</th>
                  <th className="py-2 pl-3 font-semibold text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.items.map((item) => (
                  <tr key={item.sku}>
                    <td className="py-2.5 pr-3 font-mono text-xs text-slate-700 tabular-nums">
                      <div>{item.sku}</div>
                      <div className="text-slate-400">{item.wmsBin}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-slate-900">{item.name}</div>
                      <div className="text-xs text-slate-500">{item.unit}</div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{item.quantity}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      ${item.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono font-semibold tabular-nums">
                      ${(item.quantity * item.unitPrice).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end border-t border-slate-200 pt-4">
            <div className="w-64 space-y-1.5 text-sm font-mono tabular-nums">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>${order.subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Flatbed Delivery</span>
                <span>${order.deliveryFee.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Total (USD)</span>
                <span>${order.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          {/* ePoD Section if applicable */}
          {isEpod && order.epod && (
            <div className="border-t border-slate-200 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Site Drop-Off Verification
                </div>
                <JobSiteDropoffIllustration
                  orderId={order.id}
                  gpsCoords={order.epod.gpsCoords}
                  signedAt={order.epod.signedAt}
                  dropLocation={order.epod.dropLocation}
                />
              </div>
              <div className="flex flex-col justify-between space-y-3">
                <div>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Electronic Signature
                  </div>
                  <SignatureVector signerName={order.epod.signedBy} />
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 space-y-1">
                  <div>
                    <span className="font-semibold">Invoice Ref:</span> {order.epod.quickbooksInvoiceId}
                  </div>
                  <div>
                    <span className="font-semibold">Rep Oversight:</span> {personaProfile.repName} ({personaProfile.repPhone})
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
