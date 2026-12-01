import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArrowUpRight,
  BellRing,
  Building2,
  CheckCircle2,
  Edit3,
  MapPin,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { DistributionCenter, JobSite } from '../../types/portal';

const DCS: DistributionCenter[] = ['Houston', 'Dallas', 'Baton Rouge', 'Jackson'];
const STATES: ('TX' | 'LA' | 'MS')[] = ['TX', 'LA', 'MS'];

interface SiteFormState {
  name: string;
  city: string;
  state: 'TX' | 'LA' | 'MS';
  address: string;
  servingDC: DistributionCenter;
  supervisor: string;
  supervisorPhone: string;
  foremanSmsEnabled: boolean;
  gateNotes: string;
}

const EMPTY_FORM: SiteFormState = {
  name: '',
  city: '',
  state: 'TX',
  address: '',
  servingDC: 'Houston',
  supervisor: '',
  supervisorPhone: '',
  foremanSmsEnabled: true,
  gateNotes: '',
};

export const JobSitesScreen: React.FC = () => {
  const {
    allSites,
    activeSite,
    setActiveSiteId,
    createJobSite,
    updateJobSite,
    toggleJobSiteStatus,
    toggleForemanSms,
    deleteJobSite,
    openOrdersForSite,
    openHistoryForSite,
    personaOrders,
    setScreen,
    previewDevice,
  } = usePortal();

  const [search, setSearch] = useState('');
  const [dcFilter, setDcFilter] = useState<'All' | DistributionCenter>('All');
  const [statusFilter, setStatusFilter] = useState<'Active' | 'Completed' | 'All'>('Active');

  const [formOpen, setFormOpen] = useState(false);
  const [editingSiteId, setEditingSiteId] = useState<string | null>(null);
  const [form, setForm] = useState<SiteFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  const isDesktop = previewDevice === 'desktop';
  const isMobile = previewDevice === 'mobile';

  const filteredSites = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allSites.filter((site) => {
      const siteStatus = site.status ?? 'Active';
      const matchStatus = statusFilter === 'All' || siteStatus === statusFilter;
      const matchDc = dcFilter === 'All' || site.servingDC === dcFilter;
      const matchQuery =
        !q ||
        site.name.toLowerCase().includes(q) ||
        site.city.toLowerCase().includes(q) ||
        site.address.toLowerCase().includes(q) ||
        site.supervisor.toLowerCase().includes(q) ||
        (site.supervisorPhone ?? '').toLowerCase().includes(q);
      return matchStatus && matchDc && matchQuery;
    });
  }, [allSites, search, dcFilter, statusFilter]);

  const activeCount = allSites.filter((s) => (s.status ?? 'Active') === 'Active').length;
  const completedCount = allSites.filter((s) => s.status === 'Completed').length;

  const openCreateForm = () => {
    setEditingSiteId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditForm = (site: JobSite) => {
    setEditingSiteId(site.id);
    setForm({
      name: site.name,
      city: site.city,
      state: site.state,
      address: site.address,
      servingDC: site.servingDC,
      supervisor: site.supervisor,
      supervisorPhone: site.supervisorPhone ?? '',
      foremanSmsEnabled: site.foremanSmsEnabled ?? true,
      gateNotes: site.gateNotes,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.address.trim() || !form.city.trim()) {
      setFormError('Please enter a Job Site Name, City, and Street Address.');
      return;
    }

    if (editingSiteId) {
      updateJobSite(editingSiteId, {
        name: form.name.trim(),
        city: form.city.trim(),
        state: form.state,
        address: form.address.trim(),
        servingDC: form.servingDC,
        supervisor: form.supervisor.trim() || 'Jordan Ellis',
        supervisorPhone: form.supervisorPhone.trim() || '(713) 555-0190',
        foremanSmsEnabled: form.foremanSmsEnabled,
        gateNotes: form.gateNotes.trim() || 'Call site supervisor 15 min prior to arrival.',
      });
    } else {
      createJobSite(form);
    }

    setFormOpen(false);
    setEditingSiteId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 lg:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-4">
        <div
          className={`flex flex-col ${
            isDesktop ? 'lg:flex-row lg:items-center' : ''
          } justify-between gap-4`}
        >
          <div>
            <h1 className={`${isMobile ? 'text-lg' : 'text-xl lg:text-2xl'} font-bold text-slate-900`}>
              Job-Site Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Manage TX & LA sites, monitor site-level spend & active windows, and configure 30-minute foreman SMS arrival alerts.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
          >
            <Plus className="h-4 w-4" />
            Add New Job Site
          </button>
        </div>

        {/* Search + DC Filter + Status Filter */}
        <div
          className={`grid ${
            isMobile
              ? 'grid-cols-1'
              : isDesktop
                ? 'grid-cols-1 lg:grid-cols-12'
                : 'grid-cols-1 sm:grid-cols-2'
          } gap-3`}
        >
          <div className={`relative ${isDesktop ? 'lg:col-span-6' : isMobile ? '' : 'sm:col-span-2'}`}>
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search site name, city, street address, foreman, or phone..."
              className="w-full min-h-[44px] rounded-lg border border-[#D6D1C6] bg-[#F4F1EA] pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-600"
            />
          </div>

          <div className={isDesktop ? 'lg:col-span-3' : ''}>
            <select
              aria-label="Filter by serving distribution center"
              value={dcFilter}
              onChange={(e) => setDcFilter(e.target.value as 'All' | DistributionCenter)}
              className="w-full min-h-[44px] rounded-lg border border-[#D6D1C6] bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
            >
              <option value="All">All 4 DCs ({allSites.length})</option>
              {DCS.map((dc) => (
                <option key={dc} value={dc}>
                  {dc} DC
                </option>
              ))}
            </select>
          </div>

          <div
            className={`flex items-center gap-1 p-1 rounded-lg bg-[#EFECE4] border border-[#DDD8CC] ${
              isDesktop ? 'lg:col-span-3' : ''
            }`}
          >
            {(
              [
                { id: 'Active', label: `Active (${activeCount})` },
                { id: 'Completed', label: `Done (${completedCount})` },
                { id: 'All', label: 'All' },
              ] as { id: 'Active' | 'Completed' | 'All'; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`flex-1 min-h-[34px] px-2 py-1 rounded-md text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-[#FCFBF8] text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Create / Edit Job Site Form */}
      {formOpen && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-amber-400/80 bg-[#FCFBF8] p-5 lg:p-6 space-y-5 shadow-[0_2px_8px_rgba(24,24,27,0.06)]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#EDEAE2] pb-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {editingSiteId ? 'Edit Job Site Details' : 'Create New Job Site'}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Assign the closest Keystone DC, foreman SMS alert contact, and gate rules for drivers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close job site form"
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800">
              {formError}
            </div>
          )}

          <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-4`}>
            <div className="space-y-1.5">
              <label htmlFor="site-name" className="block text-xs font-semibold text-slate-700">
                Job Site Name *
              </label>
              <input
                id="site-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Willow Creek Phase 1 - Houston"
                className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="site-dc" className="block text-xs font-semibold text-slate-700">
                Serving Distribution Center *
              </label>
              <select
                id="site-dc"
                value={form.servingDC}
                onChange={(e) =>
                  setForm((f) => ({ ...f, servingDC: e.target.value as DistributionCenter }))
                }
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
              >
                {DCS.map((dc) => (
                  <option key={dc} value={dc}>
                    {dc} DC
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="site-address" className="block text-xs font-semibold text-slate-700">
                Street Address *
              </label>
              <input
                id="site-address"
                type="text"
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                placeholder="e.g., 14200 Fry Rd, Cypress, TX 77433"
                className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 space-y-1.5">
                <label htmlFor="site-city" className="block text-xs font-semibold text-slate-700">
                  City *
                </label>
                <input
                  id="site-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                  placeholder="Houston"
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="site-state" className="block text-xs font-semibold text-slate-700">
                  State
                </label>
                <select
                  id="site-state"
                  value={form.state}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, state: e.target.value as 'TX' | 'LA' | 'MS' }))
                  }
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="site-super" className="block text-xs font-semibold text-slate-700">
                Site Foreman / Supervisor
              </label>
              <input
                id="site-super"
                type="text"
                value={form.supervisor}
                onChange={(e) => setForm((f) => ({ ...f, supervisor: e.target.value }))}
                placeholder="e.g., Carlos Mendez"
                className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="site-phone" className="block text-xs font-semibold text-slate-700">
                Foreman Mobile Phone (For 30-Min Arrival SMS)
              </label>
              <input
                id="site-phone"
                type="tel"
                value={form.supervisorPhone}
                onChange={(e) => setForm((f) => ({ ...f, supervisorPhone: e.target.value }))}
                placeholder="e.g., (713) 555-0142"
                className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="site-gate" className="block text-xs font-semibold text-slate-700">
                Gate Access & Delivery Drop Notes
              </label>
              <input
                id="site-gate"
                type="text"
                value={form.gateNotes}
                onChange={(e) => setForm((f) => ({ ...f, gateNotes: e.target.value }))}
                placeholder="e.g., Enter West gate keypad #4490; offload by Block B."
                className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>

            <div className="flex items-end">
              <label className="w-full min-h-[42px] flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 cursor-pointer">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <BellRing className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Auto-send 30-min arrival SMS to Foreman</span>
                </span>
                <input
                  type="checkbox"
                  checked={form.foremanSmsEnabled}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, foremanSmsEnabled: e.target.checked }))
                  }
                  className="h-4 w-4 accent-amber-600 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-lg bg-amber-600 px-5 py-2 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
            >
              {editingSiteId ? 'Save Job Site Changes' : 'Create & Select Job Site'}
            </button>
          </div>
        </form>
      )}

      {/* Job Sites List */}
      {filteredSites.length === 0 ? (
        <div className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-10 text-center space-y-2 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
          <Building2 className="h-8 w-8 text-slate-300 mx-auto" />
          <div className="text-base font-semibold text-slate-900">No Matching Job Sites</div>
          <p className="text-xs sm:text-sm text-slate-600">
            Clear filters or click &ldquo;Add New Job Site&rdquo; to register a new construction site.
          </p>
        </div>
      ) : (
        <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-4`}>
          {filteredSites.map((site) => {
            const isSelected = site.id === activeSite.id;
            const isCompleted = site.status === 'Completed';
            const siteOrders = personaOrders.filter((o) => o.jobSiteId === site.id);
            const activeSiteOrders = siteOrders.filter((o) => o.stage !== 'delivered');
            const deliveredSiteOrders = siteOrders.filter((o) => o.stage === 'delivered');
            const totalSiteSpend = siteOrders.reduce((sum, o) => sum + o.total, 0);
            const nextOrder = activeSiteOrders[0];
            const smsEnabled = site.foremanSmsEnabled ?? true;

            return (
              <article
                key={site.id}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(24,24,27,0.04)] hover:shadow-[0_4px_12px_rgba(24,24,27,0.06)] transition-all duration-150 ${
                  isSelected
                    ? 'border-amber-600 ring-1 ring-amber-500/35 bg-[#FFFDF8]'
                    : isCompleted
                      ? 'border-[#E3DFD5] bg-[#F6F4EE]'
                      : 'border-[#E3DFD5] bg-[#FCFBF8] hover:border-[#CFC9BC]'
                }`}
              >
                <div className="space-y-3">
                  {/* Card Title & Meta */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-amber-700">
                          {site.servingDC} DC
                        </span>
                        <span className="text-[#CCC6B8]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-slate-600">
                          {site.city}, {site.state}
                        </span>
                        {isSelected && (
                          <>
                            <span className="text-[#CCC6B8]" aria-hidden="true">
                              ·
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Active Site
                            </span>
                          </>
                        )}
                        {isCompleted && (
                          <>
                            <span className="text-[#CCC6B8]" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-semibold text-slate-500">Completed</span>
                          </>
                        )}
                      </div>
                      <h2 className="text-base font-bold text-slate-900 mt-1">{site.name}</h2>
                    </div>
                  </div>

                  {/* Clickable Site-Level Order & Spend Rollup Strip */}
                  <div className="grid grid-cols-3 rounded-lg border border-[#E3DFD5] bg-[#F4F1EA] divide-x divide-[#DFDAD0] overflow-hidden text-xs">
                    <button
                      type="button"
                      onClick={() => openOrdersForSite(site.id)}
                      className="px-3 py-2.5 text-left hover:bg-[#EAE6DC] transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-1 text-[11px] text-slate-500 group-hover:text-amber-800">
                        <span>Active Drops</span>
                        <ArrowUpRight className="h-3 w-3 opacity-70 group-hover:opacity-100" />
                      </div>
                      <div className="font-mono text-sm font-bold tabular-nums text-slate-900 mt-0.5">
                        {activeSiteOrders.length}
                      </div>
                    </button>

                    <div className="px-3 py-2.5 min-w-0">
                      <div className="text-[11px] text-slate-500">Next Window</div>
                      <div className="font-mono text-xs font-semibold tabular-nums text-slate-900 mt-0.5 truncate">
                        {nextOrder ? nextOrder.deliveryWindow : 'None Scheduled'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openHistoryForSite(site.id)}
                      className="px-3 py-2.5 text-right hover:bg-[#EAE6DC] transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center justify-end gap-1 text-[11px] text-slate-500 group-hover:text-amber-800">
                        <span>Site Spend ({deliveredSiteOrders.length})</span>
                        <ArrowUpRight className="h-3 w-3 opacity-70 group-hover:opacity-100" />
                      </div>
                      <div className="font-mono text-sm font-bold tabular-nums text-emerald-700 mt-0.5">
                        ${totalSiteSpend.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                      </div>
                    </button>
                  </div>

                  {/* Address & Foreman SMS Recipient Row */}
                  <div className="space-y-2 text-xs text-slate-600 pt-0.5">
                    <div className="flex items-start gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span>{site.address}</span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E3DFD5] bg-[#F4F1EA]/85 px-3 py-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <UserCheck className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                        <span className="font-semibold text-slate-800 truncate">
                          {site.supervisor}
                        </span>
                        {site.supervisorPhone && (
                          <span className="font-mono text-slate-500 tabular-nums shrink-0">
                            · {site.supervisorPhone}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleForemanSms(site.id)}
                        aria-pressed={smsEnabled}
                        className={`min-h-[28px] inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                          smsEnabled
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-[#E9E5DB] text-slate-600 border border-[#D6D1C6] hover:bg-[#DFDAD0]'
                        }`}
                      >
                        <MessageSquare className="h-3 w-3" />
                        <span>{smsEnabled ? '30m SMS: ON' : '30m SMS: OFF'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 pt-0.5">
                    <span className="font-semibold text-slate-800">Gate Rule: </span>
                    {site.gateNotes}
                  </div>
                </div>

                {/* Bottom Card Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#EDEAE2]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditForm(site)}
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#D6D1C6] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#F4F1EA] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleJobSiteStatus(site.id)}
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#D6D1C6] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#F4F1EA] cursor-pointer"
                    >
                      {isCompleted ? (
                        <>
                          <RotateCcw className="h-3.5 w-3.5 text-emerald-700" />
                          Reactivate
                        </>
                      ) : (
                        <>
                          <Archive className="h-3.5 w-3.5" />
                          Complete
                        </>
                      )}
                    </button>

                    {siteOrders.length === 0 && (
                      <button
                        type="button"
                        onClick={() => deleteJobSite(site.id)}
                        aria-label={`Delete ${site.name}`}
                        className="min-h-[38px] inline-flex items-center justify-center rounded-lg border border-[#D6D1C6] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:text-red-700 hover:border-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {!isCompleted && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSiteId(site.id);
                        setScreen('catalog');
                      }}
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[#161B22] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 text-amber-400" />
                      {isSelected ? 'Order for Site' : 'Set Active & Shop'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
