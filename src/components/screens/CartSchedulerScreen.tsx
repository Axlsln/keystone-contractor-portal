import React, { useState } from 'react';
import { Calendar, Clock, Minus, Plus, ShieldCheck, ShoppingCart, Trash2 } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

const DELIVERY_DATES = [
  'Today · Nov 26, 2026',
  'Tomorrow · Nov 27, 2026',
  'Mon · Nov 30, 2026',
];

export const CartSchedulerScreen: React.FC = () => {
  const {
    cart,
    catalog,
    availableSites,
    activeSite,
    setActiveSiteId,
    updateCartQty,
    removeFromCart,
    deliveryWindows,
    submitOrder,
    setScreen,
    previewDevice,
  } = usePortal();

  const [selectedDate, setSelectedDate] = useState(DELIVERY_DATES[1]);
  const [selectedWindow, setSelectedWindow] = useState('08:00 AM – 10:00 AM');

  const isDesktop = previewDevice === 'desktop';
  const isMobile = previewDevice === 'mobile';

  const cartDetails = cart
    .map((line) => {
      const mat = catalog.find((m) => m.sku === line.sku);
      return mat ? { ...line, material: mat } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = cartDetails.reduce(
    (sum, line) => sum + line.quantity * line.material.contractPrice,
    0
  );
  const deliveryFee = 125;
  const total = subtotal + (cartDetails.length > 0 ? deliveryFee : 0);

  const handleCheckout = () => {
    if (cartDetails.length === 0) return;
    submitOrder({
      jobSiteId: activeSite.id,
      deliveryDate: selectedDate,
      deliveryWindow: selectedWindow,
    });
  };

  if (cartDetails.length === 0) {
    return (
      <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-10 text-center space-y-4 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
        <div className="mx-auto h-12 w-12 rounded-xl bg-[#EFECE4] flex items-center justify-center text-slate-600">
          <ShoppingCart className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">Your Material Cart is Empty</h1>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Add standardized SKUs from the live 4-DC catalog or duplicate a prior site order to reserve a confirmed 2-hour delivery slot.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setScreen('catalog')}
            className="min-h-[44px] rounded-lg bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
          >
            Browse Live Catalog
          </button>
          <button
            type="button"
            onClick={() => setScreen('dashboard')}
            className="min-h-[44px] rounded-lg border border-[#D6D1C6] bg-white px-5 py-2 text-sm font-semibold text-slate-800 hover:bg-[#F4F1EA] cursor-pointer"
          >
            Back to Command Center
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 ${isDesktop ? 'lg:grid-cols-3' : ''} gap-6 items-start`}>
      {/* Left 2 Columns: Line Items & Delivery Scheduler */}
      <div className={`${isDesktop ? 'lg:col-span-2' : ''} space-y-6`}>
        {/* Line Items Review */}
        <section className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 sm:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#EDEAE2] pb-4">
            <div>
              <h1 className="text-lg font-bold text-slate-900">1. Review Material Line Items</h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Primary fulfillment from <span className="font-mono font-semibold">{activeSite.servingDC} DC</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setScreen('catalog')}
              className="text-xs font-semibold text-amber-700 hover:underline cursor-pointer shrink-0"
            >
              + Add Materials
            </button>
          </div>

          <div className="divide-y divide-[#EDEAE2]">
            {cartDetails.map(({ sku, quantity, crossDcSource, material }) => (
              <div
                key={sku}
                className={`py-4 first:pt-0 last:pb-0 flex flex-col ${
                  isMobile ? '' : 'sm:flex-row sm:items-center'
                } justify-between gap-4`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono text-amber-700 font-semibold">{sku}</span>
                    {crossDcSource && crossDcSource !== activeSite.servingDC && (
                      <>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-700">
                          Cross-DC Transfer from {crossDcSource} DC
                        </span>
                      </>
                    )}
                  </div>
                  <div className="font-semibold text-slate-900">{material.name}</div>
                  <div className="text-xs text-slate-500">
                    {material.unit} ·{' '}
                    <span className="font-mono tabular-nums">
                      ${material.contractPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })} each
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                    <button
                      type="button"
                      onClick={() => updateCartQty(sku, quantity - 1)}
                      aria-label={`Decrease ${sku}`}
                      className="min-h-[40px] min-w-[36px] inline-flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-9 text-center font-mono text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(sku, quantity + 1)}
                      aria-label={`Increase ${sku}`}
                      className="min-h-[40px] min-w-[36px] inline-flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="w-24 text-right font-mono text-sm font-bold tabular-nums text-slate-900">
                    ${(quantity * material.contractPrice).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(sku)}
                    aria-label={`Remove ${sku}`}
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Destination Job Site & Confirmed 2-Hour Window Scheduler */}
        <section className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 sm:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-5">
          <div className="border-b border-[#EDEAE2] pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              2. Destination Job Site & Confirmed 2-Hour Window
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Select a guaranteed 2-hour dispatch slot—prevents idle crews and unconfirmed drops.
            </p>
          </div>

          <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-4`}>
            <div className="space-y-1.5">
              <label htmlFor="checkout-site" className="block text-xs font-semibold text-slate-700">
                Destination Job Site
              </label>
              <select
                id="checkout-site"
                value={activeSite.id}
                onChange={(e) => setActiveSiteId(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-[#D6D1C6] bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
              >
                {availableSites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.servingDC} DC)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700">Delivery Date</span>
              <div className="grid grid-cols-3 gap-2">
                {DELIVERY_DATES.map((dateStr) => {
                  const active = selectedDate === dateStr;
                  return (
                    <button
                      key={dateStr}
                      type="button"
                      onClick={() => setSelectedDate(dateStr)}
                      className={`min-h-[44px] rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-amber-600 bg-amber-50 text-amber-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Calendar className="h-3.5 w-3.5 mx-auto mb-0.5 text-amber-600" />
                      <span className="block truncate">{dateStr.split('·')[0].trim()}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2-Hour Window Grid */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-700">
                Available 2-Hour Dispatch Windows ({activeSite.servingDC} Fleet)
              </span>
              <span className="text-slate-500">Live Fleet Capacity</span>
            </div>

            <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'} gap-3`}>
              {deliveryWindows.map((slot) => {
                const isSelected = selectedWindow === slot.windowRange;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={!slot.available}
                    onClick={() => setSelectedWindow(slot.windowRange)}
                    className={`min-h-[64px] text-left rounded-lg border p-3.5 transition-colors flex items-center justify-between gap-3 ${
                      !slot.available
                        ? 'border-[#E3DFD5] bg-[#EFECE4] text-slate-400 cursor-not-allowed'
                        : isSelected
                          ? 'border-amber-600 bg-amber-50/90 text-slate-900 cursor-pointer ring-1 ring-amber-600'
                          : 'border-[#D6D1C6] bg-white text-slate-900 hover:border-slate-400 cursor-pointer'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                        <span>{slot.windowRange}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{slot.label}</div>
                    </div>

                    <div className="text-right shrink-0">
                      {slot.available ? (
                        <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                          {slot.remainingTrucks} Trucks Open
                        </span>
                      ) : (
                        <span className="font-mono text-xs font-semibold text-red-600">
                          Slot Full
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Right Column: Order Totals & Submit */}
      <aside className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-5">
        <h2 className="text-lg font-bold text-slate-900 border-b border-[#EDEAE2] pb-3">
          Order Summary
        </h2>

        <div className="space-y-2 text-xs text-slate-600">
          <div>
            <span className="font-semibold text-slate-800">Site:</span> {activeSite.name}
          </div>
          <div>
            <span className="font-semibold text-slate-800">Window:</span>{' '}
            <span className="font-mono">{selectedDate} · {selectedWindow}</span>
          </div>
          <div>
            <span className="font-semibold text-slate-800">Gate Note:</span> {activeSite.gateNotes}
          </div>
        </div>

        <div className="border-t border-[#EDEAE2] pt-4 space-y-2 text-sm font-mono tabular-nums">
          <div className="flex justify-between text-slate-600">
            <span>Contract Subtotal</span>
            <span>${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Flatbed Delivery ({activeSite.servingDC})</span>
            <span>${deliveryFee.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between border-t border-[#E3DFD5] pt-3 text-base font-bold text-slate-900">
            <span>Order Total</span>
            <span>${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCheckout}
          className="w-full min-h-[48px] rounded-lg bg-amber-600 px-4 py-3 text-sm font-bold text-white hover:bg-amber-700 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
        >
          Confirm Order & Lock Stock
        </button>

        <div className="flex items-start gap-2 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            Instant stock reservation and invoice sync. Sales rep Danny Reyes receives live confirmation.
          </span>
        </div>
      </aside>
    </div>
  );
};
