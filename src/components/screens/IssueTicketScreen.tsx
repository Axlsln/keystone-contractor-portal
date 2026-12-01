import React, { useEffect, useState } from 'react';
import { AlertTriangle, Camera, CheckCircle2, Send, Users } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { IssueType } from '../../types/portal';
import { IssuePhotoPreview } from '../SvgVisuals';

const ISSUE_TYPES: { type: IssueType; desc: string }[] = [
  { type: 'Damaged Material', desc: 'Wet OSB, split studs, cracked bags, or forklift damage' },
  { type: 'Short Shipment', desc: 'Delivered quantity fewer than packing slip' },
  { type: 'Wrong SKU', desc: 'Incorrect grade, dimension, or shingle color dropped' },
];

export const IssueTicketScreen: React.FC = () => {
  const {
    personaOrders,
    prefilledIssueOrderId,
    tickets,
    submitIssueTicket,
    personaProfile,
    previewDevice,
  } = usePortal();

  const isDesktop = previewDevice === 'desktop';
  const isMobile = previewDevice === 'mobile';

  const [orderId, setOrderId] = useState(
    prefilledIssueOrderId || personaOrders[0]?.id || 'KBS-2026-8834'
  );
  const [issueType, setIssueType] = useState<IssueType>('Damaged Material');
  const [affectedSku, setAffectedSku] = useState('');
  const [photoAttached, setPhotoAttached] = useState(true);
  const [notes, setNotes] = useState('');
  const [justSubmittedId, setJustSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    if (prefilledIssueOrderId) {
      setOrderId(prefilledIssueOrderId);
    }
  }, [prefilledIssueOrderId]);

  const linkedOrder = personaOrders.find((o) => o.id === orderId) ?? personaOrders[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkedOrder) return;
    const ticket = submitIssueTicket({
      orderId: linkedOrder.id,
      issueType,
      affectedSku: affectedSku || linkedOrder.items[0]?.sku,
      notes,
      photoLabel: photoAttached
        ? `Job-site photo attached (${issueType} · ${linkedOrder.jobSiteName})`
        : 'No photo attached',
    });
    setJustSubmittedId(ticket.id);
    setNotes('');
  };

  return (
    <div className={`grid grid-cols-1 ${isDesktop ? 'lg:grid-cols-3' : ''} gap-6 items-start`}>
      {/* Fast 3-Click Exception Reporting Form */}
      <form
        onSubmit={handleSubmit}
        className={`${isDesktop ? 'lg:col-span-2' : ''} rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-5 sm:p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-6`}
      >
        <div className="border-b border-[#EDEAE2] pb-4">
          <div className="text-xs font-mono font-semibold text-red-700">
            3-Click Direct Escalation · Zero Call-Center Wait
          </div>
          <h1 className={`${isMobile ? 'text-lg' : 'text-xl lg:text-2xl'} font-bold text-slate-900 mt-1`}>
            Report Delivery Issue / Exception Ticket
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Tickets route simultaneously to Sales Rep <span className="font-semibold text-slate-900">{personaProfile.repName}</span> and Warehouse Supervisor <span className="font-semibold text-slate-900">Sandra Kowalski</span> for fast human resolution.
          </p>
        </div>

        {justSubmittedId && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-emerald-950">
              <span className="font-bold font-mono">{justSubmittedId}</span> sent directly to Danny Reyes & Sandra Kowalski. Expect resolution call/SMS within 15 minutes.
            </div>
          </div>
        )}

        {/* Click 1: Order ID & SKU */}
        <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'} gap-4`}>
          <div className="space-y-1.5">
            <label htmlFor="issue-order-id" className="block text-xs font-semibold text-slate-700">
              Step 1 · Linked Order ID
            </label>
            <select
              id="issue-order-id"
              value={linkedOrder?.id ?? ''}
              onChange={(e) => {
                setOrderId(e.target.value);
                setAffectedSku('');
              }}
              className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
            >
              {personaOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id} — {o.jobSiteName.split(' - ')[0]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="issue-sku" className="block text-xs font-semibold text-slate-700">
              Affected Line Item (Optional)
            </label>
            <select
              id="issue-sku"
              value={affectedSku}
              onChange={(e) => setAffectedSku(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
            >
              <option value="">Entire Order / Multiple SKUs</option>
              {linkedOrder?.items.map((item) => (
                <option key={item.sku} value={item.sku}>
                  {item.sku} · {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Click 2: Issue Type */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-700">Step 2 · Select Issue Type</div>
          <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'} gap-3`}>
            {ISSUE_TYPES.map((item) => {
              const active = issueType === item.type;
              return (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => setIssueType(item.type)}
                  className={`text-left min-h-[82px] rounded-lg border p-3.5 transition-colors cursor-pointer ${
                    active
                      ? 'border-amber-600 bg-amber-50 ring-1 ring-amber-600'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    <AlertTriangle
                      className={`h-4 w-4 shrink-0 ${active ? 'text-amber-700' : 'text-slate-400'}`}
                    />
                    <span>{item.type}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{item.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Click 3: Attach Photo & Submit */}
        <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'} gap-4 items-start`}>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Step 3 · Job-Site Photo Evidence
              </span>
              <button
                type="button"
                onClick={() => setPhotoAttached((p) => !p)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" />
                {photoAttached ? 'Photo Attached (Toggle)' : 'Attach Photo'}
              </button>
            </div>
            {photoAttached ? (
              <IssuePhotoPreview issueType={issueType} />
            ) : (
              <button
                type="button"
                onClick={() => setPhotoAttached(true)}
                className="w-full h-28 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center gap-1 text-xs text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <Camera className="h-5 w-5" />
                <span>Tap to Capture Job-Site Photo</span>
              </button>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="issue-notes" className="block text-xs font-semibold text-slate-700">
              Field Notes for Danny & Sandra
            </label>
            <textarea
              id="issue-notes"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe missing bundle count or damaged item so Sandra can pull a rush replacement..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
            />
          </div>
        </div>

        <div
          className={`flex flex-col ${
            isMobile ? '' : 'sm:flex-row sm:items-center'
          } justify-between gap-4 pt-2 border-t border-slate-100`}
        >
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Users className="h-4 w-4 text-slate-400 shrink-0" />
            <span>Routes to Danny Reyes (Sales) + Sandra Kowalski (Warehouse)</span>
          </div>

          <button
            type="submit"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg bg-amber-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-amber-700 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shadow-xs"
          >
            <Send className="h-4 w-4" />
            Submit Ticket to Rep & Warehouse
          </button>
        </div>
      </form>

      {/* Right Column: Active & Recent Exception Tickets */}
      <aside className="rounded-xl border border-[#E3DFD5] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] space-y-4">
        <div className="border-b border-[#EDEAE2] pb-3">
          <h2 className="text-base font-bold text-slate-900">Recent Exception Tickets</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Direct rep & warehouse resolution tracking
          </p>
        </div>

        <div className="divide-y divide-[#EDEAE2]">
          {tickets.map((tkt) => (
            <div key={tkt.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-bold text-slate-900 tabular-nums">{tkt.id}</span>
                <span
                  className={`font-semibold ${
                    tkt.status === 'Resolved' ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {tkt.status}
                </span>
              </div>
              <div className="text-xs font-semibold text-amber-700">
                {tkt.issueType} · Order {tkt.orderId}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{tkt.notes}</p>
              <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                {tkt.createdAt} · {tkt.assignedTo.join(' & ')}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
};
