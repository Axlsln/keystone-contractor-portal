import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRightLeft,
  Building2,
  CheckCircle2,
  ChevronRight,
  Factory,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Warehouse,
} from 'lucide-react';
import lumberImg from '../../assets/images/material_lumber_studs_1796014483908.jpg';
import roofingImg from '../../assets/images/material_roofing_shingles_1796014483574.jpg';
import concreteImg from '../../assets/images/material_concrete_rebar_1796014483498.jpg';
import insulationImg from '../../assets/images/material_insulation_batts_1796014484338.jpg';
import hardwareImg from '../../assets/images/material_structural_hardware_1796014484751.jpg';
import { usePortal } from '../../context/PortalContext';
import { DistributionCenter, MaterialCategory } from '../../types/portal';

const DCS: DistributionCenter[] = ['Houston', 'Dallas', 'Baton Rouge', 'Jackson'];

const CATEGORY_IMAGES: Record<Exclude<MaterialCategory, 'All'>, string> = {
  Lumber: lumberImg,
  Roofing: roofingImg,
  Concrete: concreteImg,
  Insulation: insulationImg,
  'Structural Hardware': hardwareImg,
};

export const MaterialDetailScreen: React.FC = () => {
  const {
    catalog,
    selectedCatalogSku,
    activeSite,
    addToCart,
    setScreen,
    cartCount,
    previewDevice,
    openCatalogItemDetail,
  } = usePortal();

  const item = useMemo(
    () => catalog.find((m) => m.sku === selectedCatalogSku) ?? catalog[0],
    [catalog, selectedCatalogSku]
  );

  const [qty, setQty] = useState(1);
  const [imgBroken, setImgBroken] = useState(false);
  const [failedRelatedImages, setFailedRelatedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setQty(1);
    setImgBroken(false);
    setFailedRelatedImages({});
  }, [item.sku]);

  const isCompact = previewDevice !== 'desktop';
  const isMobile = previewDevice === 'mobile';

  const servingQty = item.stock[activeSite.servingDC];
  const totalNetworkStock = DCS.reduce((sum, dc) => sum + item.stock[dc], 0);
  const exceedsLocal = qty > servingQty;
  const alternateDc = DCS.find((dc) => dc !== activeSite.servingDC && item.stock[dc] >= qty);

  const savingsPerUnit = Math.max(0, item.listPrice - item.contractPrice);
  const savingsPct =
    item.listPrice > 0 ? Math.round((savingsPerUnit / item.listPrice) * 100) : 0;

  const relatedItems = useMemo(() => {
    const sameCategory = catalog.filter(
      (m) => m.sku !== item.sku && m.category === item.category
    );
    const others = catalog.filter(
      (m) => m.sku !== item.sku && m.category !== item.category
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [catalog, item]);

  const productImg = CATEGORY_IMAGES[item.category];

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 min-w-0">
          <button
            type="button"
            onClick={() => setScreen('catalog')}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#D6D1C6] bg-[#FCFBF8] px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-[#EFECE4] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-slate-600" />
            Back to Inventory Catalog
          </button>

          {!isMobile && (
            <div className="flex items-center gap-1.5 pl-1 min-w-0">
              <button
                type="button"
                onClick={() => setScreen('catalog')}
                className="hover:text-amber-700 font-medium cursor-pointer"
              >
                Catalog
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="font-medium text-slate-700">{item.category}</span>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="font-mono font-bold text-amber-700 truncate">{item.sku}</span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setScreen('cart')}
          className="min-h-[40px] inline-flex items-center gap-2 rounded-lg bg-[#161B22] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
        >
          <ShoppingCart className="h-4 w-4 text-amber-400" />
          <span>Review Cart ({cartCount})</span>
        </button>
      </div>

      {/* Main Product Hero Card: Photo + Manufacturer + Description + Pricing + Add to Cart */}
      <section className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 lg:p-7 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
        <div
          className={`grid grid-cols-1 ${
            isCompact ? '' : 'lg:grid-cols-12'
          } gap-6 lg:gap-8 items-start`}
        >
          {/* Left Column: Framed Material Photo + 4-DC Stock Breakdown */}
          <div className={`${isCompact ? '' : 'lg:col-span-5'} space-y-4`}>
            <div className="aspect-[4/3] w-full rounded-xl bg-[#EFECE4] ring-1 ring-black/10 shadow-xs overflow-hidden flex items-center justify-center">
              {!imgBroken ? (
                <img
                  src={productImg}
                  alt={`${item.name} (${item.manufacturer})`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgBroken(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 p-6 text-slate-400 text-center">
                  <Package className="h-10 w-10" />
                  <span className="text-xs font-mono font-semibold">{item.sku}</span>
                </div>
              )}
            </div>

            {/* 4-DC Stock Availability Panel */}
            <div className="rounded-xl border border-[#E3DFD5] bg-[#F4F1EA] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <Warehouse className="h-4 w-4 text-amber-700 shrink-0" />
                  <span>4-DC Live Stock</span>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-slate-600">
                  {totalNetworkStock} total avail
                </span>
              </div>

              <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-2'} gap-2`}>
                {DCS.map((dc) => {
                  const count = item.stock[dc];
                  const isServing = dc === activeSite.servingDC;
                  return (
                    <div
                      key={dc}
                      className={`rounded-lg border px-3 py-2 text-xs flex items-center justify-between gap-2 ${
                        isServing
                          ? 'border-emerald-300 bg-emerald-50/90 text-emerald-950'
                          : 'border-[#DDD8CC] bg-[#FCFBF8] text-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{dc} DC</div>
                        {isServing && (
                          <div className="text-[10px] font-semibold text-emerald-800">
                            Active Site DC
                          </div>
                        )}
                      </div>
                      <span className="font-mono text-sm font-bold tabular-nums text-slate-900 shrink-0">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Manufacturer, Description, Contract Price, Add to Cart */}
          <div className={`${isCompact ? '' : 'lg:col-span-7'} space-y-5`}>
            {/* SKU, Category, Unit & Manufacturer */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-bold text-amber-700">{item.sku}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-slate-700">{item.category}</span>
                <span aria-hidden="true">·</span>
                <span>{item.unit}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {item.weightLbs.toLocaleString()} lbs/unit
                </span>
              </div>

              <h1
                className={`${
                  isMobile ? 'text-xl' : 'text-2xl lg:text-3xl'
                } font-bold tracking-tight text-slate-900 leading-tight`}
              >
                {item.name}
              </h1>

              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-sm text-slate-700">
                <Factory className="h-4 w-4 text-slate-500 shrink-0" />
                <span className="text-slate-500">Manufacturer:</span>
                <span className="font-semibold text-slate-900">{item.manufacturer}</span>
              </div>
            </div>

            {/* Pricing Strip */}
            <div className="rounded-xl border border-[#E3DFD5] bg-[#F4F1EA] p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-0.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Contract Price ({item.unit})
                </div>
                <div className="flex flex-wrap items-baseline gap-3 font-mono tabular-nums">
                  <span className="text-2xl lg:text-3xl font-bold text-slate-900">
                    ${item.contractPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-sm text-slate-400 line-through">
                    List ${item.listPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                  {savingsPct > 0 && (
                    <span className="text-xs font-semibold text-emerald-800">
                      Save ${savingsPerUnit.toLocaleString('en-US', { minimumFractionDigits: 2 })} (
                      {savingsPct}% contract tier)
                    </span>
                  )}
                </div>
              </div>

              <div className="text-xs text-slate-600 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>Summit Builders Contract Rate</span>
              </div>
            </div>

            {/* Product Description */}
            <div className="space-y-1.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Product Description
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700">
                {item.description}
              </p>
              <p className="text-xs text-slate-500 pt-0.5">
                Standardized field spec: <span className="font-medium text-slate-700">{item.spec}</span>
              </p>
            </div>

            {/* Active Site Allocation + Quantity & Add to Cart Controls */}
            <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <Building2 className="h-4 w-4 text-amber-700 shrink-0" />
                  <span>
                    Allocating for{' '}
                    <span className="font-semibold text-slate-900">{activeSite.name}</span>
                  </span>
                </div>
                <span className="font-mono font-semibold text-slate-700 tabular-nums">
                  {activeSite.servingDC} DC: {servingQty} in stock
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-600">Quantity</span>
                  <div className="inline-flex items-center rounded-lg border border-[#D6D1C6] bg-white">
                    <button
                      type="button"
                      onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                      aria-label={`Decrease quantity for ${item.sku}`}
                      className="min-h-[44px] min-w-[42px] inline-flex items-center justify-center text-slate-700 hover:bg-[#F4F1EA] cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-11 text-center font-mono text-sm font-bold tabular-nums text-slate-900">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((prev) => prev + 1)}
                      aria-label={`Increase quantity for ${item.sku}`}
                      className="min-h-[44px] min-w-[42px] inline-flex items-center justify-center text-slate-700 hover:bg-[#F4F1EA] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-[11px] text-slate-500">Line Subtotal</div>
                    <div className="text-sm font-bold text-slate-900">
                      $
                      {(qty * item.contractPrice).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                      })}
                    </div>
                  </div>

                  {!exceedsLocal ? (
                    <button
                      type="button"
                      disabled={servingQty === 0}
                      onClick={() => addToCart(item.sku, qty)}
                      className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 active:scale-[0.99] disabled:bg-slate-300 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap shadow-xs"
                    >
                      <Plus className="h-4 w-4" />
                      Add to Cart
                    </button>
                  ) : alternateDc ? (
                    <button
                      type="button"
                      onClick={() => addToCart(item.sku, qty, alternateDc)}
                      className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#161B22] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ArrowRightLeft className="h-4 w-4 text-amber-400" />
                      Pull from {alternateDc} (+1d)
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="min-h-[44px] rounded-lg bg-[#EFECE4] px-4 py-2.5 text-sm font-semibold text-slate-500 cursor-not-allowed whitespace-nowrap"
                    >
                      Exceeds 4-DC Stock
                    </button>
                  )}
                </div>
              </div>

              {exceedsLocal && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
                    <span>
                      Requested <span className="font-mono font-bold">{qty}</span> exceeds{' '}
                      <span className="font-semibold">{activeSite.servingDC} DC</span> stock (
                      {servingQty} avail).{' '}
                      {alternateDc
                        ? `${alternateDc} DC has ${item.stock[alternateDc]} units ready for cross-DC transfer.`
                        : 'Reduce quantity to match available network inventory.'}
                    </span>
                  </div>
                  {servingQty > 0 && (
                    <button
                      type="button"
                      onClick={() => setQty(servingQty)}
                      className="font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700 cursor-pointer whitespace-nowrap"
                    >
                      Cap to {servingQty} Local
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Technical Specifications Matrix */}
      <section className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 lg:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base lg:text-lg font-bold text-slate-900">
              Technical Specifications & Compliance
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Verified manufacturer engineering data and warehouse handling metadata
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Barcode-Tracked SKU
          </span>
        </div>

        <div className="rounded-xl border border-[#E3DFD5] overflow-hidden">
          <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
            {[
              { label: 'Manufacturer', value: item.manufacturer },
              { label: 'Keystone SKU', value: item.sku },
              ...item.specifications,
              { label: 'Packaging Unit', value: item.unit },
              { label: 'Shipping Weight', value: `${item.weightLbs.toLocaleString()} lbs per unit` },
            ].map((row, idx) => (
              <div
                key={row.label}
                className={`px-4 py-3 flex items-baseline justify-between gap-4 border-b border-[#EDEAE2] ${
                  idx % 2 === 0 ? 'bg-[#FCFBF8]' : 'bg-[#F7F4ED]'
                } ${!isMobile ? 'sm:border-r sm:border-[#EDEAE2]' : ''}`}
              >
                <span className="text-xs font-semibold text-slate-500 shrink-0">{row.label}</span>
                <span className="text-xs sm:text-sm font-medium text-slate-900 text-right">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related / Complementary SKUs */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Related & Complementary Materials
          </h2>
          <button
            type="button"
            onClick={() => setScreen('catalog')}
            className="text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
          >
            View All {catalog.length} SKUs →
          </button>
        </div>

        <div
          className={`grid ${
            isMobile ? 'grid-cols-1' : isCompact ? 'grid-cols-2' : 'grid-cols-3'
          } gap-4`}
        >
          {relatedItems.map((rel) => {
            const relImg = CATEGORY_IMAGES[rel.category];
            return (
              <button
                key={rel.sku}
                type="button"
                onClick={() => openCatalogItemDetail(rel.sku)}
                className="text-left rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-4 shadow-[0_1px_2px_rgba(24,24,27,0.04)] hover:border-[#CFC9BC] hover:shadow-[0_4px_12px_rgba(24,24,27,0.06)] transition-all cursor-pointer flex items-center gap-3.5"
              >
                <div className="w-16 aspect-[4/3] rounded-lg bg-[#EFECE4] ring-1 ring-black/10 overflow-hidden shrink-0 flex items-center justify-center">
                  {!failedRelatedImages[rel.sku] ? (
                    <img
                      src={relImg}
                      alt={rel.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedRelatedImages((prev) => ({ ...prev, [rel.sku]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Package className="h-5 w-5 text-slate-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="font-mono text-[11px] font-bold text-amber-700">{rel.sku}</div>
                  <div className="text-sm font-bold text-slate-900 truncate">{rel.name}</div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="truncate">{rel.manufacturer}</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                      ${rel.contractPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
