import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Boxes,
  Building2,
  CheckCircle2,
  History,
  LayoutDashboard,
  MapPin,
  Menu,
  Monitor,
  MoreHorizontal,
  RotateCcw,
  ShoppingCart,
  Smartphone,
  Tablet,
  Truck,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { DevicePreviewMode, ScreenId } from '../types/portal';
import { KeystoneMark } from './SvgVisuals';

const NAV_ITEMS: {
  id: ScreenId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Command Center', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'catalog', label: 'Inventory Catalog', shortLabel: 'Catalog', icon: Boxes },
  { id: 'jobsites', label: 'Job Sites', shortLabel: 'Sites', icon: Building2 },
  { id: 'orders', label: 'Active Orders', shortLabel: 'Orders', icon: Truck },
  { id: 'history', label: 'Order History', shortLabel: 'History', icon: History },
  { id: 'tracking', label: 'Live GPS Map', shortLabel: 'GPS Map', icon: MapPin },
  { id: 'alerts', label: 'Alerts Center', shortLabel: 'Alerts', icon: Bell },
];

const SCREEN_TITLES: Record<ScreenId, string> = {
  dashboard: 'Dashboard / Command Center',
  catalog: 'Live Inventory Catalog & Search',
  catalog_detail: 'Material Specifications & SKU Detail',
  cart: 'Cart & Delivery Window Scheduler',
  confirmation: 'Order Confirmation & Stock Lock',
  orders: 'Active Orders & Fulfillment Tracker',
  history: 'Order History & Reorders',
  jobsites: 'Job-Site Management',
  tracking: 'Live GPS Truck Tracking & ETA',
  alerts: 'Alerts & Notifications Center',
  epod: 'Proof of Delivery & Invoices',
  issues: 'Report Delivery Issue / Ticket',
};

const DEVICE_OPTIONS: {
  id: DevicePreviewMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'desktop', label: 'Desktop', icon: Monitor },
  { id: 'tablet', label: 'iPad', icon: Tablet },
  { id: 'mobile', label: 'Mobile', icon: Smartphone },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    screen,
    setScreen,
    previewDevice,
    setPreviewDevice,
    personaProfile,
    cartCount,
    unreadAlertsCount,
    toastMessage,
    resetDemo,
    isTrafficDelayed,
  } = usePortal();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (id: ScreenId) => {
    setScreen(id);
    setMobileMenuOpen(false);
  };

  const isFramedDevice = previewDevice !== 'desktop';

  const DeviceToggleGroup = (
    <div
      className="flex items-center p-1 rounded-lg bg-[#EFECE4] border border-[#DDD8CC]"
      role="group"
      aria-label="Preview viewport device"
    >
      {DEVICE_OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = previewDevice === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => {
              setPreviewDevice(opt.id);
              setMobileMenuOpen(false);
            }}
            className={`min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
              active
                ? 'bg-[#FCFBF8] text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Icon className={`h-3.5 w-3.5 ${active ? 'text-amber-600' : 'text-slate-500'}`} />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      className={`min-h-screen ${
        isFramedDevice ? 'bg-[#E5E1D8] flex flex-col items-center py-4 px-3 sm:px-6' : 'flex bg-[#F3F1EC]'
      } text-slate-900`}
    >
      {/* Outer Presenter Device Preview Bar when simulating iPad or Mobile */}
      {isFramedDevice && (
        <div className="no-print w-full max-w-[820px] mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DDD8CC] bg-[#FCFBF8] px-4 py-2.5 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <span className="font-semibold text-slate-900">
              {previewDevice === 'tablet' ? "Jordan's iPad Pro (820px)" : "Jordan's Field Mobile (390px)"}
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="font-mono text-slate-500">Interactive Demo Frame</span>
          </div>
          {DeviceToggleGroup}
        </div>
      )}

      {/* Main Portal Frame (Full-screen on Desktop, Bezel Frame on iPad/Mobile) */}
      <div
        className={
          previewDevice === 'desktop'
            ? 'flex-1 flex min-w-0 w-full'
            : previewDevice === 'tablet'
              ? 'relative w-full max-w-[820px] h-[860px] max-h-[85vh] rounded-2xl border-[6px] border-[#161B22] bg-[#F3F1EC] shadow-2xl overflow-hidden flex flex-col'
              : 'relative w-full max-w-[390px] h-[780px] max-h-[85vh] rounded-3xl border-[6px] border-[#161B22] bg-[#F3F1EC] shadow-2xl overflow-hidden flex flex-col'
        }
      >
        {/* Desktop Left Sidebar (Hidden in Tablet/Mobile preview so frame shows authentic touch nav) */}
        {previewDevice === 'desktop' && (
          <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#161B22] text-slate-100 border-r border-slate-800/90 z-30">
            <div className="h-[2px] w-full bg-amber-500/85" />
            <div className="h-16 px-5 flex items-center border-b border-slate-800/80">
              <button
                type="button"
                onClick={() => handleNavClick('dashboard')}
                className="inline-flex items-center gap-2.5 text-left font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <KeystoneMark className="h-6 w-6 shrink-0" />
                <span>Keystone Supply</span>
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Portal Navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  screen === item.id ||
                  (item.id === 'catalog' && screen === 'catalog_detail') ||
                  (item.id === 'history' && screen === 'epod');
                const badgeValue =
                  item.id === 'cart'
                    ? cartCount
                    : item.id === 'alerts'
                      ? unreadAlertsCount
                      : 0;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full min-h-[42px] flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-slate-800/95 text-white font-semibold ring-1 ring-white/10'
                        : 'text-slate-300 font-medium hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-amber-400' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {badgeValue > 0 && (
                      <span
                        className={`font-mono text-xs tabular-nums px-1.5 py-0.5 rounded ${
                          active ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-amber-400'
                        }`}
                      >
                        {badgeValue}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Account Context, Report Issue & Reset Demo */}
            <div className="border-t border-slate-800 p-4 space-y-2.5">
              <div className="text-xs text-slate-400 space-y-0.5 pb-1">
                <div className="font-semibold text-slate-200 truncate">{personaProfile.name}</div>
                <div className="truncate">{personaProfile.company}</div>
                <div className="font-mono text-slate-400 truncate">{personaProfile.accountCode}</div>
              </div>
              <button
                type="button"
                onClick={() => handleNavClick('issues')}
                className={`w-full min-h-[38px] inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  screen === 'issues'
                    ? 'border-red-500 bg-red-600 text-white'
                    : 'border-slate-700 bg-slate-800/80 text-amber-300 hover:bg-slate-800 hover:text-amber-200'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Report Delivery Issue
              </button>
              <button
                type="button"
                onClick={resetDemo}
                className="w-full min-h-[38px] inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo
              </button>
            </div>
          </aside>
        )}

        {/* Content Column */}
        <div
          className={`flex-1 flex flex-col min-w-0 ${
            previewDevice === 'desktop' ? 'lg:pl-64 pb-16 lg:pb-0' : 'overflow-hidden'
          }`}
        >
          {/* Top Header */}
          <header className="sticky top-0 z-20 h-14 lg:h-16 bg-[#FCFBF8]/95 backdrop-blur-sm border-b border-[#E3DFD5] px-4 lg:px-8 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className={`${
                  previewDevice === 'desktop' ? 'lg:hidden' : ''
                } min-h-[44px] min-w-[44px] -ml-2 inline-flex items-center justify-center rounded-lg text-slate-700 hover:bg-[#EFECE4] cursor-pointer shrink-0`}
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2 text-sm min-w-0">
                <span
                  className={`${
                    previewDevice === 'mobile' ? 'hidden' : 'hidden sm:inline-flex items-center gap-1.5'
                  } font-display font-bold text-slate-900 whitespace-nowrap`}
                >
                  {previewDevice !== 'desktop' && <KeystoneMark className="h-4 w-4 shrink-0" />}
                  <span>{previewDevice !== 'desktop' ? 'Keystone Supply' : 'Portal'}</span>
                </span>
                <span
                  className={`${
                    previewDevice === 'mobile' ? 'hidden' : 'hidden sm:inline'
                  } text-[#CCC6B8]`}
                  aria-hidden="true"
                >
                  /
                </span>
                <span className="font-semibold text-slate-800 truncate">
                  {SCREEN_TITLES[screen]}
                </span>
              </div>
            </div>

            {/* Right: Device Toggle (on desktop) & Cart Action */}
            <div className="flex items-center gap-3 shrink-0">
              {previewDevice === 'desktop' && (
                <div className="hidden md:block">{DeviceToggleGroup}</div>
              )}

              <button
                type="button"
                onClick={() => handleNavClick('cart')}
                className="min-h-[40px] inline-flex items-center gap-2 rounded-lg bg-[#161B22] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
              >
                <ShoppingCart className="h-4 w-4 text-amber-400" />
                <span>Cart</span>
                <span className="font-mono tabular-nums text-amber-400">({cartCount})</span>
              </button>
            </div>
          </header>

          {/* Global Traffic Delay Warning Banner */}
          {isTrafficDelayed && (
            <div className="bg-amber-50 border-b border-amber-200 px-4 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-amber-950 font-medium">
                <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
                <span>
                  Route Delay Alert: Truck #14 (Luis Montoya) delayed +28 min. Revised ETA{' '}
                  <span className="font-mono font-semibold tabular-nums">10:10 AM</span>.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleNavClick('tracking')}
                className="text-xs font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700 cursor-pointer whitespace-nowrap shrink-0"
              >
                Inspect Live Route
              </button>
            </div>
          )}

          {/* Scrollable Main Workspace */}
          <main
            className={`flex-1 ${
              isFramedDevice ? 'overflow-y-auto px-4 py-5' : 'px-4 py-6 lg:px-8 lg:py-7'
            } max-w-[1360px] w-full mx-auto`}
          >
            {children}
          </main>

          {/* Bottom Tab Bar (Inside iPad/Mobile frame OR on real mobile screens) */}
          <nav
            className={`${
              previewDevice === 'desktop'
                ? 'lg:hidden fixed bottom-0 inset-x-0'
                : 'sticky bottom-0 inset-x-0 shrink-0'
            } z-30 h-14 bg-[#FCFBF8]/95 backdrop-blur-md border-t border-[#E3DFD5] grid grid-cols-5 items-center`}
            aria-label="Touch Quick Navigation"
          >
            {[
              { id: 'dashboard' as ScreenId, label: 'Home', icon: LayoutDashboard },
              { id: 'catalog' as ScreenId, label: 'Catalog', icon: Boxes },
              { id: 'orders' as ScreenId, label: 'Orders', icon: Truck },
              { id: 'tracking' as ScreenId, label: 'GPS', icon: MapPin },
            ].map((tab) => {
              const Icon = tab.icon;
              const active =
                screen === tab.id || (tab.id === 'catalog' && screen === 'catalog_detail');
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleNavClick(tab.id)}
                  className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
                    active ? 'text-amber-700 font-semibold' : 'text-slate-600'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-600 cursor-pointer"
            >
              <MoreHorizontal className="h-4 w-4" />
              <span>More</span>
            </button>
          </nav>
        </div>

        {/* Slide-Out Drawer for iPad / Mobile Preview & Real Mobile */}
        {mobileMenuOpen && (
          <div className={`${isFramedDevice ? 'absolute' : 'fixed'} inset-0 z-50 flex`}>
            <div
              className={`${isFramedDevice ? 'absolute' : 'fixed'} inset-0 bg-slate-950/60`}
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-72 max-w-[85%] bg-[#161B22] text-slate-100 flex flex-col h-full z-10">
              <div className="h-[2px] w-full bg-amber-500/85" />
              <div className="h-14 px-4 flex items-center justify-between border-b border-slate-800">
                <span className="inline-flex items-center gap-2 font-display font-bold text-white">
                  <KeystoneMark className="h-5 w-5 shrink-0" />
                  <span>Keystone Supply</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="px-4 py-3 border-b border-slate-800 text-xs text-slate-400">
                <div className="font-semibold text-slate-100">{personaProfile.name}</div>
                <div>{personaProfile.company} · 20 Sites</div>
              </div>
              <nav className="flex-1 overflow-y-auto p-3 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active =
                    screen === item.id ||
                    (item.id === 'catalog' && screen === 'catalog_detail') ||
                    (item.id === 'history' && screen === 'epod');
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full min-h-[44px] flex items-center gap-3 px-3 rounded-lg text-sm cursor-pointer ${
                        active
                          ? 'bg-slate-800/95 text-white font-semibold ring-1 ring-white/10'
                          : 'text-slate-300 font-medium hover:bg-slate-800/60'
                      }`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-amber-400' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="p-3 border-t border-slate-800 space-y-2">
                <button
                  type="button"
                  onClick={() => handleNavClick('issues')}
                  className={`w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                    screen === 'issues'
                      ? 'border-red-500 bg-red-600 text-white'
                      : 'border-slate-700 bg-slate-800 text-amber-300'
                  }`}
                >
                  <AlertTriangle className="h-4 w-4" />
                  Report Delivery Issue
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetDemo();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/60 text-xs font-medium text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Demo
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 max-w-sm rounded-lg border border-slate-700 bg-slate-900 text-white px-4 py-3 shadow-lg flex items-center gap-2.5 text-sm"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
