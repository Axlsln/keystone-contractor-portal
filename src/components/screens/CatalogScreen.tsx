import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowRightLeft,
  ChevronDown,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingCart,
} from 'lucide-react';
import lumberImg from '../../assets/images/material_lumber_studs_1796014483908.jpg';
import roofingImg from '../../assets/images/material_roofing_shingles_1796014483574.jpg';
import concreteImg from '../../assets/images/material_concrete_rebar_1796014483498.jpg';
import insulationImg from '../../assets/images/material_insulation_batts_1796014484338.jpg';
import hardwareImg from '../../assets/images/material_structural_hardware_1796014484751.jpg';
import { usePortal } from '../../context/PortalContext';
import { DistributionCenter, MaterialCategory } from '../../types/portal';

const CATEGORIES: MaterialCategory[] = [
  'All',
  'Lumber',
  'Roofing',
  'Concrete',
  'Insulation',
  'Structural Hardware',
];

const DCS: DistributionCenter[] = ['Houston', 'Dallas', 'Baton Rouge', 'Jackson'];

const CATEGORY_IMAGES: Record<Exclude<MaterialCategory, 'All'>, string> = {
  Lumber: lumberImg,
  Roofing: roofingImg,
  Concrete: concreteImg,
  Insulation: insulationImg,
  'Structural Hardware': hardwareImg,
};

export const CatalogScreen: React.FC = () => {
  const {
    catalog,
    activeSite,
    addToCart,
    setScreen,
    cartCount,
    previewDevice,
    openCatalogItemDetail,
  } = usePortal();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<MaterialCategory>('All');
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [expandedDcs, setExpandedDcs] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((item) => {
      const matchCat = category === 'All' || item.category === category;
      const matchQuery =
        !q ||
        item.sku.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.manufacturer.toLowerCase().includes(q) ||
        item.spec.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [catalog, query, category]);

  const getQty = (sku: string) => qtyMap[sku] ?? 1;
  const setQty = (sku: string, next: number) =>
    setQtyMap((prev) => ({ ...prev, [sku]: Math.max(1, next) }));

  const isCompactDevice = previewDevice !== 'desktop';
  const isMobile = previewDevice === 'mobile';

  return (
    <div className="space-y-6">
      {/* Header & Search Controls */}
      <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 lg:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-4">
        <div
          className={`flex flex-col ${
            isMobile ? '' : 'sm:flex-row sm:items-center'
          } justify-between gap-4`}
        >
          <div>
            <h1 className={`${isMobile ? 'text-lg' : 'text-xl lg:text-2xl'} font-bold text-slate-900`}>
              Live 4-DC Standardized Material Catalog
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Showing live 4-DC stock counts for active site{' '}
              <span className="font-semibold text-slate-900">{activeSite.name}</span> (served by{' '}
              <span className="font-mono font-semibold text-amber-700">
                {activeSite.servingDC} DC
              </span>
              )
            </p>
          </div>
          <button
            type="button"
            onClick={() => setScreen('cart')}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#161B22] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
          >
            <ShoppingCart className="h-4 w-4 text-amber-400" />
            Review Cart & Schedule ({cartCount})
          </button>
        </div>

        {/* Search + Category Segmented Controls */}
        <div
          className={`flex flex-col ${
            isCompactDevice ? '' : 'lg:flex-row lg:items-center'
          } gap-3`}
        >
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search standardized SKU (e.g. SKU-LBR-204), material, or spec..."
              className="w-full min-h-[44px] rounded-lg border border-[#D6D1C6] bg-[#F4F1EA] pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-600"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EFECE4] border border-[#DDD8CC] overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-[#FCFBF8] text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Catalog Product List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-10 text-center space-y-3 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
          <div className="text-base font-semibold text-slate-900">
            No matching SKUs found in catalog
          </div>
          <p className="text-sm text-slate-600">
            Clear your search filter or switch categories to view standardized Keystone inventory.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
            className="min-h-[40px] rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
          >
            Reset Catalog Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((item) => {
            const servingQty = item.stock[activeSite.servingDC];
            const qty = getQty(item.sku);
            const exceedsLocal = qty > servingQty;
            const isLowStock = servingQty < 15;
            const showAllDcs = Boolean(expandedDcs[item.sku]) || exceedsLocal || isLowStock;
            const alternateDc = DCS.find(
              (dc) => dc !== activeSite.servingDC && item.stock[dc] >= qty
            );
            const productImg = CATEGORY_IMAGES[item.category];
            const imgBroken = failedImages[item.sku];

            return (
              <div
                key={item.sku}
                className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-4 sm:p-5 shadow-[0_1px_2px_rgba(24,24,27,0.04)] hover:border-[#CFC9BC] hover:shadow-[0_4px_12px_rgba(24,24,27,0.06)] transition-all duration-150 space-y-3"
              >
                <div
                  className={`flex flex-col ${
                    previewDevice === 'desktop' ? 'xl:flex-row xl:items-center' : ''
                  } justify-between gap-4`}
                >
                  {/* Left: Clickable Product Photo + SKU & Contract Info */}
                  <div
                    className={`flex flex-col ${
                      isMobile ? '' : 'sm:flex-row sm:items-center'
                    } gap-4 flex-1 min-w-0`}
                  >
                    <button
                      type="button"
                      onClick={() => openCatalogItemDetail(item.sku)}
                      aria-label={`View specifications and description for ${item.name}`}
                      className={`${
                        isMobile ? 'w-full' : 'w-full sm:w-32'
                      } aspect-[4/3] rounded-lg bg-[#EFECE4] ring-1 ring-black/10 shadow-xs overflow-hidden shrink-0 flex items-center justify-center group cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-600`}
                    >
                      {!imgBroken ? (
                        <img
                          src={productImg}
                          alt={`${item.name} (${item.category})`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [item.sku]: true }))
                          }
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-1 p-2 text-slate-400 text-center">
                          <Package className="h-6 w-6" />
                          <span className="text-[10px] font-mono">{item.sku}</span>
                        </div>
                      )}
                    </button>

                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <button
                          type="button"
                          onClick={() => openCatalogItemDetail(item.sku)}
                          className="font-mono font-bold text-amber-700 hover:text-amber-800 hover:underline underline-offset-2 cursor-pointer"
                        >
                          {item.sku}
                        </button>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-700">{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.unit}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900">
                        <button
                          type="button"
                          onClick={() => openCatalogItemDetail(item.sku)}
                          className="text-left hover:text-amber-700 transition-colors cursor-pointer"
                        >
                          {item.name}
                        </button>
                      </h3>
                      <p className="text-xs text-slate-600">
                        <span className="font-medium text-slate-700">{item.manufacturer}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.spec}</span>
                      </p>
                      <div>
                        <button
                          type="button"
                          onClick={() => openCatalogItemDetail(item.sku)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                        >
                          <span>View Specs & Details</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Middle: Active DC Spotlight + Tap-to-Expand Other 3 DCs */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    <div
                      className={`rounded-lg border px-3.5 py-2 text-xs ${
                        exceedsLocal
                          ? 'border-red-300 bg-red-50'
                          : isLowStock
                            ? 'border-amber-300 bg-amber-50'
                            : 'border-emerald-200 bg-emerald-50/70'
                      }`}
                    >
                      <div
                        className={`font-semibold ${
                          exceedsLocal
                            ? 'text-red-900'
                            : isLowStock
                              ? 'text-amber-900'
                              : 'text-emerald-900'
                        }`}
                      >
                        {activeSite.servingDC} DC (Active)
                      </div>
                      <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-slate-900">
                        {servingQty}{' '}
                        <span className="text-[11px] font-normal text-slate-600">in stock</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedDcs((prev) => ({ ...prev, [item.sku]: !prev[item.sku] }))
                      }
                      aria-expanded={showAllDcs}
                      className="min-h-[48px] inline-flex items-center gap-1.5 rounded-lg border border-[#D6D1C6] bg-[#F4F1EA] px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-[#EAE6DC] cursor-pointer whitespace-nowrap"
                    >
                      <span>{showAllDcs ? 'Hide Other DCs' : 'Other 3 DCs'}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${showAllDcs ? 'rotate-180' : ''}`}
                      />
                    </button>
                  </div>

                  {/* Right: Contract Price & Add to Cart */}
                  <div
                    className={`flex flex-wrap ${
                      isMobile ? '' : 'sm:flex-nowrap'
                    } items-center justify-between ${
                      previewDevice === 'desktop' ? 'xl:justify-end' : ''
                    } gap-4 pt-3 ${
                      previewDevice === 'desktop' ? 'xl:pt-0 xl:border-t-0' : ''
                    } border-t border-[#EDEAE2] shrink-0`}
                  >
                    <div className="text-left font-mono tabular-nums">
                      <div className="text-lg font-bold text-slate-900">
                        ${item.contractPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                      <div className="text-[11px] text-slate-400 line-through">
                        List ${item.listPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center rounded-lg border border-[#D6D1C6] bg-white">
                        <button
                          type="button"
                          onClick={() => setQty(item.sku, qty - 1)}
                          aria-label={`Decrease quantity for ${item.sku}`}
                          className="min-h-[42px] min-w-[38px] inline-flex items-center justify-center text-slate-700 hover:bg-[#F4F1EA] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center font-mono text-sm font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(item.sku, qty + 1)}
                          aria-label={`Increase quantity for ${item.sku}`}
                          className="min-h-[42px] min-w-[38px] inline-flex items-center justify-center text-slate-700 hover:bg-[#F4F1EA] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {!exceedsLocal ? (
                        <button
                          type="button"
                          disabled={servingQty === 0}
                          onClick={() => addToCart(item.sku, qty)}
                          className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 active:scale-[0.99] disabled:bg-slate-300 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap shadow-xs"
                        >
                          <Plus className="h-4 w-4" />
                          Add to Cart
                        </button>
                      ) : alternateDc ? (
                        <button
                          type="button"
                          onClick={() => addToCart(item.sku, qty, alternateDc)}
                          className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#161B22] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <ArrowRightLeft className="h-3.5 w-3.5 text-amber-400" />
                          Pull from {alternateDc} (+1d)
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="min-h-[44px] rounded-lg bg-[#EFECE4] px-3.5 py-2 text-xs font-semibold text-slate-500 cursor-not-allowed whitespace-nowrap"
                        >
                          Exceeds 4-DC Stock
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded Other 3 DCs Network Inventory */}
                {showAllDcs && (
                  <div
                    className={`grid ${
                      isMobile ? 'grid-cols-1' : 'grid-cols-3'
                    } gap-2 pt-2 border-t border-[#EDEAE2]`}
                  >
                    {DCS.filter((dc) => dc !== activeSite.servingDC).map((dc) => (
                      <div
                        key={dc}
                        className="rounded-lg border border-[#E3DFD5] bg-[#F4F1EA] px-3 py-2 flex items-center justify-between text-xs"
                      >
                        <span className="font-semibold text-slate-700">{dc} DC</span>
                        <span className="font-mono font-bold tabular-nums text-slate-900">
                          {item.stock[dc]}{' '}
                          <span className="font-normal text-slate-500">avail</span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Cross-DC Stock Guardrail Banner */}
                {exceedsLocal && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
                      <span>
                        Requested <span className="font-mono font-bold">{qty}</span> exceeds{' '}
                        <span className="font-semibold">{activeSite.servingDC} DC</span> stock ({servingQty} avail).{' '}
                        {alternateDc
                          ? `${alternateDc} DC has ${item.stock[alternateDc]} units ready for cross-DC transfer.`
                          : 'Reduce quantity to match available network inventory.'}
                      </span>
                    </div>
                    {servingQty > 0 && (
                      <button
                        type="button"
                        onClick={() => setQty(item.sku, servingQty)}
                        className="font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700 cursor-pointer whitespace-nowrap"
                      >
                        Cap to {servingQty} Local
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
