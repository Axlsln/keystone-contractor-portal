import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DELIVERY_WINDOWS,
  JOB_SITES,
  MATERIAL_CATALOG,
  PERSONAS,
  RAY_REORDER_BUNDLES,
  SEED_ALERTS,
  SEED_ORDERS,
  SEED_TICKETS,
} from '../data/seedData';
import {
  AlertItem,
  CartItem,
  ChatThreadMessage,
  DevicePreviewMode,
  DistributionCenter,
  IssueTicket,
  IssueType,
  JobSite,
  MaterialSKU,
  OrderRecord,
  OrderStage,
  PersonaId,
  PrintDocumentPayload,
  ScreenId,
} from '../types/portal';

interface PortalPersistedState {
  activeSiteId: string;
  sites: JobSite[];
  catalog: MaterialSKU[];
  cart: CartItem[];
  orders: OrderRecord[];
  alerts: AlertItem[];
  tickets: IssueTicket[];
  lastConfirmedOrderId: string;
  isTrafficDelayed: boolean;
  selectedTrackingOrderId: string;
  selectedEpodOrderId: string;
  prefilledIssueOrderId: string;
  repMessages: ChatThreadMessage[];
  driverMessages: Record<string, ChatThreadMessage[]>;
}

const STORAGE_KEY = 'keystone_portal_jordan_v8';

const STAGE_SEQUENCE: OrderStage[] = [
  'confirmed',
  'picking',
  'loaded',
  'out_for_delivery',
  'delivered',
];

const DC_FLEET_DEFAULTS: Record<DistributionCenter, { driver: string; truck: string; gps: string }> = {
  Houston: { driver: 'Luis Montoya', truck: 'Truck #14', gps: '29.7604° N, 95.3698° W' },
  Dallas: { driver: 'Marcus Bell', truck: 'Truck #29', gps: '32.7767° N, 96.7970° W' },
  'Baton Rouge': { driver: 'Derrick Landry', truck: 'Truck #41', gps: '30.4515° N, 91.1871° W' },
  Jackson: { driver: 'Keon Taylor', truck: 'Truck #53', gps: '32.2988° N, 90.1848° W' },
};

function buildInitialState(): PortalPersistedState {
  return {
    activeSiteId: 'site-hou-01',
    sites: JOB_SITES.filter((s) => s.owner === 'jordan').map((s) => ({
      ...s,
      status: 'Active',
    })),
    catalog: MATERIAL_CATALOG,
    cart: [
      { sku: 'SKU-LBR-204', quantity: 2 },
      { sku: 'SKU-HDW-502', quantity: 1 },
    ],
    orders: SEED_ORDERS.filter((o) => o.owner === 'jordan'),
    alerts: SEED_ALERTS.filter((a) => a.owner === 'jordan' || a.owner === 'all'),
    tickets: SEED_TICKETS,
    lastConfirmedOrderId: 'KBS-2026-8834',
    isTrafficDelayed: false,
    selectedTrackingOrderId: 'KBS-2026-8834',
    selectedEpodOrderId: 'KBS-2026-8821',
    prefilledIssueOrderId: 'KBS-2026-8834',
    repMessages: [
      {
        id: 'rep-j-1',
        sender: 'Danny Reyes',
        role: 'Senior Account Rep',
        time: '07:55 AM',
        text: 'Morning Jordan — confirmed Truck #14 has your Oakridge Phase 2 lumber & hurricane ties loaded first off the dock.',
      },
      {
        id: 'rep-j-2',
        sender: 'Jordan Ellis',
        role: 'Project Manager',
        time: '08:04 AM',
        text: 'Copy that, thanks Danny. Crew is staging at West gate waiting on Luis.',
        isSelf: true,
      },
    ],
    driverMessages: {
      'KBS-2026-8834': [
        {
          id: 'drv-1',
          sender: 'Luis Montoya',
          role: 'Driver · Truck #14',
          time: '09:12 AM',
          text: 'Cleared Stop 1 at Westpark. Entering Beltway 8 toward Oakridge Phase 2 — Moffett forklift strapped and ready.',
        },
      ],
    },
  };
}

interface PortalContextValue {
  screen: ScreenId;
  setScreen: (s: ScreenId) => void;
  previewDevice: DevicePreviewMode;
  setPreviewDevice: (mode: DevicePreviewMode) => void;
  persona: PersonaId;
  personaProfile: (typeof PERSONAS)['jordan'];
  availableSites: JobSite[];
  allSites: JobSite[];
  activeSite: JobSite;
  setActiveSiteId: (siteId: string) => void;
  createJobSite: (input: {
    name: string;
    city: string;
    state: 'TX' | 'LA' | 'MS';
    address: string;
    servingDC: DistributionCenter;
    supervisor: string;
    supervisorPhone?: string;
    foremanSmsEnabled?: boolean;
    gateNotes: string;
  }) => JobSite;
  updateJobSite: (
    siteId: string,
    updates: Partial<Omit<JobSite, 'id' | 'owner'>>
  ) => void;
  toggleJobSiteStatus: (siteId: string) => void;
  toggleForemanSms: (siteId: string) => void;
  deleteJobSite: (siteId: string) => void;
  ordersSiteFilterId: string | null;
  setOrdersSiteFilterId: (siteId: string | null) => void;
  historySiteFilterId: string | null;
  setHistorySiteFilterId: (siteId: string | null) => void;
  openOrdersForSite: (siteId: string) => void;
  openHistoryForSite: (siteId: string) => void;
  catalog: MaterialSKU[];
  selectedCatalogSku: string;
  openCatalogItemDetail: (sku: string) => void;
  cart: CartItem[];
  cartCount: number;
  addToCart: (sku: string, quantity?: number, crossDcSource?: DistributionCenter) => void;
  updateCartQty: (sku: string, quantity: number) => void;
  removeFromCart: (sku: string) => void;
  loadReorderBundle: (bundleId: string) => void;
  instantReorderBundle: (bundleId: string) => OrderRecord | undefined;
  duplicateOrderToCart: (orderId: string, targetSiteId?: string) => void;
  orders: OrderRecord[];
  personaOrders: OrderRecord[];
  lastConfirmedOrder: OrderRecord | undefined;
  submitOrder: (params: {
    jobSiteId: string;
    deliveryDate: string;
    deliveryWindow: string;
  }) => OrderRecord;
  advanceOrderStage: (orderId: string) => void;
  exportOrderCsv: (order: OrderRecord) => void;
  isTrafficDelayed: boolean;
  toggleTrafficDelay: () => void;
  selectedTrackingOrderId: string;
  setSelectedTrackingOrderId: (id: string) => void;
  selectedEpodOrderId: string;
  setSelectedEpodOrderId: (id: string) => void;
  prefilledIssueOrderId: string;
  openIssueForOrder: (orderId: string) => void;
  openTrackingForOrder: (orderId: string) => void;
  openEpodForOrder: (orderId: string) => void;
  openConfirmationForOrder: (orderId: string) => void;
  alerts: AlertItem[];
  unreadAlertsCount: number;
  markAlertRead: (alertId: string) => void;
  markAllAlertsRead: () => void;
  tickets: IssueTicket[];
  submitIssueTicket: (params: {
    orderId: string;
    issueType: IssueType;
    affectedSku?: string;
    notes: string;
    photoLabel: string;
  }) => IssueTicket;
  repMessages: ChatThreadMessage[];
  sendRepMessage: (text: string) => void;
  getDriverMessages: (orderId: string, driverName: string, truckNumber: string) => ChatThreadMessage[];
  sendDriverMessage: (orderId: string, text: string) => void;
  printDocument: PrintDocumentPayload | null;
  setPrintDocument: (doc: PrintDocumentPayload | null) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  resetDemo: () => void;
  deliveryWindows: typeof DELIVERY_WINDOWS;
  reorderBundles: typeof RAY_REORDER_BUNDLES;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [screen, setScreen] = useState<ScreenId>('dashboard');
  const [previewDevice, setPreviewDevice] = useState<DevicePreviewMode>('desktop');
  const [ordersSiteFilterId, setOrdersSiteFilterId] = useState<string | null>(null);
  const [historySiteFilterId, setHistorySiteFilterId] = useState<string | null>(null);
  const [selectedCatalogSku, setSelectedCatalogSku] = useState<string>('SKU-LBR-204');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [printDocument, setPrintDocument] = useState<PrintDocumentPayload | null>(null);

  const [state, setState] = useState<PortalPersistedState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PortalPersistedState;
        if (parsed && parsed.orders && parsed.catalog && Array.isArray(parsed.repMessages)) {
          const hydratedCatalog = parsed.catalog.map((c) => {
            const seedMatch = MATERIAL_CATALOG.find((m) => m.sku === c.sku);
            return seedMatch
              ? {
                  ...seedMatch,
                  ...c,
                  manufacturer: c.manufacturer ?? seedMatch.manufacturer,
                  description: c.description ?? seedMatch.description,
                  specifications:
                    Array.isArray(c.specifications) && c.specifications.length > 0
                      ? c.specifications
                      : seedMatch.specifications,
                }
              : c;
          });
          return {
            ...parsed,
            catalog: hydratedCatalog,
            sites:
              Array.isArray(parsed.sites) && parsed.sites.length > 0
                ? parsed.sites
                : JOB_SITES.filter((s) => s.owner === 'jordan').map((s) => ({
                    ...s,
                    status: 'Active' as const,
                  })),
          };
        }
      }
    } catch {
      // Fallback to fresh seed state
    }
    return buildInitialState();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (msg: string) => setToastMessage(msg);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const persona: PersonaId = 'jordan';
  const personaProfile = PERSONAS.jordan;

  const availableSites = useMemo(() => {
    const active = state.sites.filter((s) => s.status !== 'Completed');
    return active.length > 0 ? active : state.sites;
  }, [state.sites]);

  const activeSite = useMemo(
    () =>
      availableSites.find((s) => s.id === state.activeSiteId) ??
      state.sites.find((s) => s.id === state.activeSiteId) ??
      availableSites[0] ??
      state.sites[0],
    [availableSites, state.sites, state.activeSiteId]
  );

  const personaOrders = state.orders;
  const visibleAlerts = state.alerts;

  const unreadAlertsCount = useMemo(
    () => visibleAlerts.filter((a) => !a.read).length,
    [visibleAlerts]
  );

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart]
  );

  const setActiveSiteId = (siteId: string) => {
    setState((prev) => ({ ...prev, activeSiteId: siteId }));
  };

  const createJobSite = (input: {
    name: string;
    city: string;
    state: 'TX' | 'LA' | 'MS';
    address: string;
    servingDC: DistributionCenter;
    supervisor: string;
    supervisorPhone?: string;
    foremanSmsEnabled?: boolean;
    gateNotes: string;
  }): JobSite => {
    const dcSlug = input.servingDC.slice(0, 3).toLowerCase();
    const newSite: JobSite = {
      id: `site-${dcSlug}-${Date.now()}`,
      owner: 'jordan',
      name: input.name.trim(),
      city: input.city.trim(),
      state: input.state,
      address: input.address.trim(),
      servingDC: input.servingDC,
      supervisor: input.supervisor.trim() || 'Jordan Ellis',
      supervisorPhone: input.supervisorPhone?.trim() || '(713) 555-0190',
      foremanSmsEnabled: input.foremanSmsEnabled ?? true,
      gateNotes: input.gateNotes.trim() || 'Call site supervisor 15 min prior to arrival.',
      status: 'Active',
    };
    setState((prev) => ({
      ...prev,
      sites: [newSite, ...prev.sites],
      activeSiteId: newSite.id,
    }));
    showToast(`Created job site "${newSite.name}" (${newSite.servingDC} DC)`);
    return newSite;
  };

  const updateJobSite = (
    siteId: string,
    updates: Partial<Omit<JobSite, 'id' | 'owner'>>
  ) => {
    setState((prev) => ({
      ...prev,
      sites: prev.sites.map((s) => (s.id === siteId ? { ...s, ...updates } : s)),
      orders: prev.orders.map((o) =>
        o.jobSiteId === siteId && updates.name ? { ...o, jobSiteName: updates.name } : o
      ),
    }));
    showToast('Job site details updated');
  };

  const toggleJobSiteStatus = (siteId: string) => {
    const target = state.sites.find((s) => s.id === siteId);
    if (!target) return;
    const nextStatus = target.status === 'Completed' ? 'Active' : 'Completed';
    setState((prev) => {
      const nextSites = prev.sites.map((s) =>
        s.id === siteId ? { ...s, status: nextStatus as 'Active' | 'Completed' } : s
      );
      const nextActive = nextSites.find((s) => s.status !== 'Completed') ?? nextSites[0];
      return {
        ...prev,
        sites: nextSites,
        activeSiteId:
          prev.activeSiteId === siteId && nextStatus === 'Completed' && nextActive
            ? nextActive.id
            : prev.activeSiteId,
      };
    });
    showToast(
      nextStatus === 'Completed'
        ? `Marked "${target.name}" as Completed`
        : `Reactivated "${target.name}"`
    );
  };

  const toggleForemanSms = (siteId: string) => {
    const target = state.sites.find((s) => s.id === siteId);
    if (!target) return;
    const nextEnabled = !(target.foremanSmsEnabled ?? true);
    setState((prev) => ({
      ...prev,
      sites: prev.sites.map((s) =>
        s.id === siteId ? { ...s, foremanSmsEnabled: nextEnabled } : s
      ),
    }));
    showToast(
      nextEnabled
        ? `30-min arrival SMS alerts ON for ${target.supervisor}${target.supervisorPhone ? ` (${target.supervisorPhone})` : ''}`
        : `30-min Foreman SMS alerts paused for ${target.name}`
    );
  };

  const deleteJobSite = (siteId: string) => {
    const hasLinkedOrders = state.orders.some((o) => o.jobSiteId === siteId);
    if (hasLinkedOrders) {
      showToast('Cannot delete a job site with linked orders — mark it Completed instead');
      return;
    }
    if (state.sites.length <= 1) {
      showToast('At least one active job site is required');
      return;
    }
    const target = state.sites.find((s) => s.id === siteId);
    setState((prev) => {
      const remaining = prev.sites.filter((s) => s.id !== siteId);
      const nextActive = remaining.find((s) => s.status !== 'Completed') ?? remaining[0];
      return {
        ...prev,
        sites: remaining,
        activeSiteId:
          prev.activeSiteId === siteId && nextActive ? nextActive.id : prev.activeSiteId,
      };
    });
    if (target) {
      showToast(`Removed job site "${target.name}"`);
    }
  };

  const addToCart = (sku: string, quantity = 1, crossDcSource?: DistributionCenter) => {
    const mat = state.catalog.find((m) => m.sku === sku);
    setState((prev) => {
      const existing = prev.cart.find((c) => c.sku === sku);
      const updated = existing
        ? prev.cart.map((c) =>
            c.sku === sku
              ? { ...c, quantity: c.quantity + quantity, crossDcSource: crossDcSource ?? c.crossDcSource }
              : c
          )
        : [...prev.cart, { sku, quantity, crossDcSource }];
      return { ...prev, cart: updated };
    });
    showToast(
      crossDcSource
        ? `Added ${quantity}x ${mat ? mat.sku : sku} via ${crossDcSource} DC Transfer`
        : `Added ${quantity}x ${mat ? mat.sku : sku} to Cart`
    );
  };

  const updateCartQty = (sku: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(sku);
      return;
    }
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) => (c.sku === sku ? { ...c, quantity } : c)),
    }));
  };

  const removeFromCart = (sku: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.sku !== sku),
    }));
  };

  const loadReorderBundle = (bundleId: string) => {
    const bundle = RAY_REORDER_BUNDLES.find((b) => b.id === bundleId);
    if (!bundle) return;
    setState((prev) => ({
      ...prev,
      cart: bundle.items.map((item) => ({ ...item })),
    }));
    setScreen('cart');
  };

  const createOrderRecord = (
    itemsToUse: CartItem[],
    site: JobSite,
    deliveryDate: string,
    deliveryWindow: string
  ): { order: OrderRecord; alert: AlertItem; nextCatalog: MaterialSKU[] } => {
    const randomNum = 8841 + Math.floor(Math.random() * 140);
    const newOrderId = `KBS-2026-${randomNum}`;
    const lockId = `FB-${site.servingDC.slice(0, 3).toUpperCase()}-${91000 + Math.floor(Math.random() * 8900)}`;
    const fleet = DC_FLEET_DEFAULTS[site.servingDC];

    const lineItems = itemsToUse.map((c) => {
      const item = state.catalog.find((m) => m.sku === c.sku)!;
      const sourceDc = c.crossDcSource ?? site.servingDC;
      return {
        sku: item.sku,
        name: item.name,
        unit: item.unit,
        quantity: c.quantity,
        unitPrice: item.contractPrice,
        barcodeVerified: false,
        wmsBin: `${sourceDc.slice(0, 3).toUpperCase()}-A${10 + Math.floor(Math.random() * 18)}`,
        sourcedFromDC: sourceDc,
      };
    });

    const subtotal = lineItems.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0);
    const deliveryFee = 125;
    const hasCrossTransfer = lineItems.some((l) => l.sourcedFromDC && l.sourcedFromDC !== site.servingDC);

    const newOrder: OrderRecord = {
      id: newOrderId,
      owner: 'jordan',
      jobSiteId: site.id,
      jobSiteName: site.name,
      servingDC: site.servingDC,
      placedAt: 'Just now',
      orderTimestamp: Date.now(),
      deliveryDate,
      deliveryWindow,
      stage: 'confirmed',
      wmsSyncStatus: hasCrossTransfer
        ? `Stock Locked + Cross-DC Transfer Scheduled`
        : `Stock Locked at ${site.servingDC} DC`,
      wmsLockId: lockId,
      driverName: fleet.driver,
      truckNumber: fleet.truck,
      baseEtaMinutes: 45,
      baseEtaTime: deliveryWindow.split('–')[0].trim(),
      routeProgressPct: 12,
      items: lineItems,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
    };

    const newAlert: AlertItem = {
      id: `alt-${Date.now()}`,
      owner: 'jordan',
      orderId: newOrderId,
      title: `Order ${newOrderId} Confirmed & Stock Locked`,
      message: `Reserved inventory at ${site.servingDC} DC for ${site.name} (${deliveryDate}, ${deliveryWindow}).`,
      source: 'Warehouse',
      severity: 'verified',
      timestamp: 'Just now',
      read: false,
      targetScreen: 'orders',
    };

    const nextCatalog = state.catalog.map((mat) => {
      const cartLine = itemsToUse.find((c) => c.sku === mat.sku);
      if (!cartLine) return mat;
      const sourceDc = cartLine.crossDcSource ?? site.servingDC;
      return {
        ...mat,
        stock: {
          ...mat.stock,
          [sourceDc]: Math.max(0, mat.stock[sourceDc] - cartLine.quantity),
        },
      };
    });

    return { order: newOrder, alert: newAlert, nextCatalog };
  };

  const submitOrder = ({
    jobSiteId,
    deliveryDate,
    deliveryWindow,
  }: {
    jobSiteId: string;
    deliveryDate: string;
    deliveryWindow: string;
  }): OrderRecord => {
    const site = state.sites.find((s) => s.id === jobSiteId) ?? activeSite;
    const { order, alert, nextCatalog } = createOrderRecord(
      state.cart,
      site,
      deliveryDate,
      deliveryWindow
    );

    setState((prev) => ({
      ...prev,
      catalog: nextCatalog,
      cart: [],
      orders: [order, ...prev.orders],
      alerts: [alert, ...prev.alerts],
      lastConfirmedOrderId: order.id,
      prefilledIssueOrderId: order.id,
    }));

    setScreen('confirmation');
    showToast(`Order ${order.id} confirmed & stock locked`);
    return order;
  };

  const instantReorderBundle = (): OrderRecord | undefined => undefined;

  const duplicateOrderToCart = (orderId: string, targetSiteId?: string) => {
    const sourceOrder = state.orders.find((o) => o.id === orderId);
    if (!sourceOrder) return;
    const site =
      state.sites.find((s) => s.id === (targetSiteId ?? sourceOrder.jobSiteId)) ?? activeSite;
    const itemsToLoad: CartItem[] = sourceOrder.items.map((item) => ({
      sku: item.sku,
      quantity: item.quantity,
    }));

    setState((prev) => ({
      ...prev,
      activeSiteId: site.id,
      cart: itemsToLoad,
    }));
    setScreen('cart');
    showToast(`Duplicated ${sourceOrder.id} items to ${site.name}`);
  };

  const advanceOrderStage = (orderId: string) => {
    const target = state.orders.find((o) => o.id === orderId);
    if (!target) return;
    const idx = STAGE_SEQUENCE.indexOf(target.stage);
    if (idx === -1 || idx >= STAGE_SEQUENCE.length - 1) return;

    const nextStage = STAGE_SEQUENCE[idx + 1];
    const fleet = DC_FLEET_DEFAULTS[target.servingDC];
    const site = state.sites.find((s) => s.id === target.jobSiteId);

    const stageDescriptions: Record<OrderStage, { wms: string; alertTitle: string; alertMsg: string }> = {
      confirmed: {
        wms: target.wmsSyncStatus,
        alertTitle: 'Order Confirmed',
        alertMsg: 'Order confirmed.',
      },
      picking: {
        wms: `All ${target.items.length} SKUs Barcode Verified`,
        alertTitle: `Barcode Pick Verified — ${target.id}`,
        alertMsg: `${target.servingDC} DC scanner team verified all line items for ${target.jobSiteName}.`,
      },
      loaded: {
        wms: `Loaded on ${target.truckNumber ?? fleet.truck} · Dock 2`,
        alertTitle: `Loaded on ${target.truckNumber ?? fleet.truck} — ${target.servingDC} DC`,
        alertMsg: `Order ${target.id} staged and strapped on ${target.truckNumber ?? fleet.truck} (${target.driverName ?? fleet.driver}).`,
      },
      out_for_delivery: {
        wms: `Dispatched · En Route to Site`,
        alertTitle: `Out for Delivery — ${target.id}`,
        alertMsg: `${target.driverName ?? fleet.driver} departed ${target.servingDC} DC en route to ${target.jobSiteName}.`,
      },
      delivered: {
        wms: `Fulfilled & Invoice Ready`,
        alertTitle: `ePoD Captured & Invoice Ready`,
        alertMsg: `Driver submitted electronic signature and GPS-verified site drop photo for ${target.id}.`,
      },
    };

    const meta = stageDescriptions[nextStage];

    const updatedOrder: OrderRecord = {
      ...target,
      stage: nextStage,
      wmsSyncStatus: meta.wms,
      driverName: target.driverName ?? fleet.driver,
      truckNumber: target.truckNumber ?? fleet.truck,
      baseEtaMinutes: nextStage === 'out_for_delivery' ? 24 : target.baseEtaMinutes ?? 40,
      routeProgressPct:
        nextStage === 'picking'
          ? 20
          : nextStage === 'loaded'
            ? 34
            : nextStage === 'out_for_delivery'
              ? 68
              : 100,
      items: target.items.map((item) => ({
        ...item,
        barcodeVerified: nextStage === 'confirmed' ? item.barcodeVerified : true,
      })),
      epod:
        nextStage === 'delivered'
          ? {
              signedBy: `${site?.supervisor ?? personaProfile.name} (Site Sign-off)`,
              signedAt: 'Today · Just Verified CST',
              gpsCoords: fleet.gps,
              dropLocation: `${site?.gateNotes ?? 'Primary Staging Pad'} · ${target.jobSiteName}`,
              quickbooksInvoiceId: `QB-INV-2026-${45100 + Math.floor(Math.random() * 800)}`,
              photoCaption: `${target.items.length} verified line items dropped cleanly on site pad · Barcode seal intact`,
            }
          : target.epod,
    };

    const stageAlert: AlertItem = {
      id: `alt-adv-${Date.now()}`,
      owner: 'jordan',
      orderId: target.id,
      title: meta.alertTitle,
      message: meta.alertMsg,
      source: nextStage === 'out_for_delivery' ? 'Fleet GPS' : 'Warehouse',
      severity: nextStage === 'delivered' || nextStage === 'picking' ? 'verified' : 'info',
      timestamp: 'Just now',
      read: false,
      targetScreen:
        nextStage === 'delivered'
          ? 'epod'
          : nextStage === 'out_for_delivery'
            ? 'tracking'
            : 'orders',
    };

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? updatedOrder : o)),
      alerts: [stageAlert, ...prev.alerts],
      selectedTrackingOrderId:
        nextStage === 'out_for_delivery' ? orderId : prev.selectedTrackingOrderId,
      selectedEpodOrderId: nextStage === 'delivered' ? orderId : prev.selectedEpodOrderId,
    }));

    showToast(
      nextStage === 'delivered'
        ? `${orderId} delivered — moved to Order History & ePoD ready`
        : `${orderId} advanced to "${nextStage.replace(/_/g, ' ')}"`
    );
  };

  const exportOrderCsv = (order: OrderRecord) => {
    const header = ['Order ID', 'Job Site', 'Serving DC', 'Delivery Window', 'SKU', 'Material', 'Qty', 'Unit Price', 'Line Total'];
    const rows = order.items.map((item) => [
      order.id,
      `"${order.jobSiteName}"`,
      order.servingDC,
      `"${order.deliveryDate} ${order.deliveryWindow}"`,
      item.sku,
      `"${item.name.replace(/"/g, '""')}"`,
      item.quantity.toString(),
      item.unitPrice.toFixed(2),
      (item.quantity * item.unitPrice).toFixed(2),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${order.id}_materials.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${order.id}_materials.csv`);
  };

  const toggleTrafficDelay = () => {
    setState((prev) => {
      const nextDelayed = !prev.isTrafficDelayed;
      let nextAlerts = prev.alerts;

      if (nextDelayed) {
        const delayAlert: AlertItem = {
          id: `alt-delay-${Date.now()}`,
          owner: 'all',
          orderId: prev.selectedTrackingOrderId,
          title: 'Traffic Delay Revised ETA (+28 min)',
          message: `Corridor congestion detected. Truck ETA revised to 10:10 AM. Site foreman & Danny Reyes notified.`,
          source: 'Fleet GPS',
          severity: 'warning',
          timestamp: 'Just now',
          read: false,
          targetScreen: 'tracking',
        };
        nextAlerts = [delayAlert, ...prev.alerts];
      }

      return {
        ...prev,
        isTrafficDelayed: nextDelayed,
        alerts: nextAlerts,
      };
    });
  };

  const markAlertRead = (alertId: string) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => (a.id === alertId ? { ...a, read: true } : a)),
    }));
  };

  const markAllAlertsRead = () => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => ({ ...a, read: true })),
    }));
    showToast('All notifications marked as read');
  };

  const submitIssueTicket = ({
    orderId,
    issueType,
    affectedSku,
    notes,
    photoLabel,
  }: {
    orderId: string;
    issueType: IssueType;
    affectedSku?: string;
    notes: string;
    photoLabel: string;
  }): IssueTicket => {
    const ticketId = `TKT-2026-${310 + state.tickets.length}`;
    const newTicket: IssueTicket = {
      id: ticketId,
      orderId,
      createdAt: 'Just now',
      issueType,
      affectedSku,
      notes: notes || `${issueType} reported on job site via contractor portal.`,
      photoLabel,
      assignedTo: ['Danny Reyes (Sales Rep)', 'Sandra Kowalski (Warehouse Sup.)'],
      status: 'Open · Assigned to Rep & Warehouse',
    };

    const ticketAlert: AlertItem = {
      id: `alt-tkt-${Date.now()}`,
      owner: 'jordan',
      orderId,
      title: `Exception Ticket ${ticketId} Dispatched`,
      message: `${issueType} ticket for ${orderId} sent directly to Danny Reyes (Sales) and Sandra Kowalski (Warehouse Supervisor).`,
      source: 'Sales Support',
      severity: 'critical',
      timestamp: 'Just now',
      read: false,
      targetScreen: 'issues',
    };

    setState((prev) => ({
      ...prev,
      tickets: [newTicket, ...prev.tickets],
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, issueTicketId: ticketId } : o)),
      alerts: [ticketAlert, ...prev.alerts],
    }));

    showToast(`Ticket ${ticketId} sent to Danny Reyes & Sandra Kowalski`);
    return newTicket;
  };

  const sendRepMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const msg: ChatThreadMessage = {
      id: `rep-msg-${Date.now()}`,
      sender: personaProfile.name,
      role: personaProfile.role,
      time: 'Just now',
      text: trimmed,
      isSelf: true,
    };
    setState((prev) => ({
      ...prev,
      repMessages: [...prev.repMessages, msg],
    }));
    showToast(`SMS sent directly to ${personaProfile.repName} (${personaProfile.repPhone})`);
  };

  const getDriverMessages = (
    orderId: string,
    driverName: string,
    truckNumber: string
  ): ChatThreadMessage[] => {
    const existing = state.driverMessages[orderId];
    if (existing && existing.length > 0) return existing;
    return [
      {
        id: `drv-default-${orderId}`,
        sender: driverName,
        role: `Driver · ${truckNumber}`,
        time: '08:45 AM',
        text: `Loaded and synced on fleet GPS. Ready for gate instructions or drop-pad updates.`,
      },
    ];
  };

  const sendDriverMessage = (orderId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const order = state.orders.find((o) => o.id === orderId);
    const msg: ChatThreadMessage = {
      id: `drv-msg-${Date.now()}`,
      sender: personaProfile.name,
      role: personaProfile.role,
      time: 'Just now',
      text: trimmed,
      isSelf: true,
    };
    setState((prev) => {
      const currentList =
        prev.driverMessages[orderId] ??
        getDriverMessages(
          orderId,
          order?.driverName ?? 'Luis Montoya',
          order?.truckNumber ?? 'Truck #14'
        );
      return {
        ...prev,
        driverMessages: {
          ...prev.driverMessages,
          [orderId]: [...currentList, msg],
        },
      };
    });
    showToast(`Sent gate/route message to ${order?.driverName ?? 'Driver'} (${order?.truckNumber ?? 'Fleet'})`);
  };

  const openIssueForOrder = (orderId: string) => {
    setState((prev) => ({ ...prev, prefilledIssueOrderId: orderId }));
    setScreen('issues');
  };

  const openTrackingForOrder = (orderId: string) => {
    setState((prev) => ({ ...prev, selectedTrackingOrderId: orderId }));
    setScreen('tracking');
  };

  const openEpodForOrder = (orderId: string) => {
    setState((prev) => ({ ...prev, selectedEpodOrderId: orderId }));
    setScreen('epod');
  };

  const openConfirmationForOrder = (orderId: string) => {
    setState((prev) => ({ ...prev, lastConfirmedOrderId: orderId }));
    setScreen('confirmation');
  };

  const openOrdersForSite = (siteId: string) => {
    setOrdersSiteFilterId(siteId);
    setScreen('orders');
  };

  const openHistoryForSite = (siteId: string) => {
    setHistorySiteFilterId(siteId);
    setScreen('history');
  };

  const openCatalogItemDetail = (sku: string) => {
    setSelectedCatalogSku(sku);
    setScreen('catalog_detail');
  };

  const resetDemo = () => {
    const fresh = buildInitialState();
    setState(fresh);
    setOrdersSiteFilterId(null);
    setHistorySiteFilterId(null);
    setSelectedCatalogSku('SKU-LBR-204');
    setScreen('dashboard');
    setPrintDocument(null);
    showToast('Demo state restored to initial Jordan Ellis presentation data');
  };

  const lastConfirmedOrder = useMemo(
    () => state.orders.find((o) => o.id === state.lastConfirmedOrderId) ?? state.orders[0],
    [state.orders, state.lastConfirmedOrderId]
  );

  return (
    <PortalContext.Provider
      value={{
        screen,
        setScreen,
        previewDevice,
        setPreviewDevice,
        persona,
        personaProfile,
        availableSites,
        allSites: state.sites,
        activeSite,
        setActiveSiteId,
        createJobSite,
        updateJobSite,
        toggleJobSiteStatus,
        toggleForemanSms,
        deleteJobSite,
        ordersSiteFilterId,
        setOrdersSiteFilterId,
        historySiteFilterId,
        setHistorySiteFilterId,
        openOrdersForSite,
        openHistoryForSite,
        catalog: state.catalog,
        selectedCatalogSku,
        openCatalogItemDetail,
        cart: state.cart,
        cartCount,
        addToCart,
        updateCartQty,
        removeFromCart,
        loadReorderBundle,
        instantReorderBundle,
        duplicateOrderToCart,
        orders: state.orders,
        personaOrders,
        lastConfirmedOrder,
        submitOrder,
        advanceOrderStage,
        exportOrderCsv,
        isTrafficDelayed: state.isTrafficDelayed,
        toggleTrafficDelay,
        selectedTrackingOrderId: state.selectedTrackingOrderId,
        setSelectedTrackingOrderId: (id) =>
          setState((prev) => ({ ...prev, selectedTrackingOrderId: id })),
        selectedEpodOrderId: state.selectedEpodOrderId,
        setSelectedEpodOrderId: (id) =>
          setState((prev) => ({ ...prev, selectedEpodOrderId: id })),
        prefilledIssueOrderId: state.prefilledIssueOrderId,
        openIssueForOrder,
        openTrackingForOrder,
        openEpodForOrder,
        openConfirmationForOrder,
        alerts: visibleAlerts,
        unreadAlertsCount,
        markAlertRead,
        markAllAlertsRead,
        tickets: state.tickets,
        submitIssueTicket,
        repMessages: state.repMessages,
        sendRepMessage,
        getDriverMessages,
        sendDriverMessage,
        printDocument,
        setPrintDocument,
        toastMessage,
        showToast,
        resetDemo,
        deliveryWindows: DELIVERY_WINDOWS,
        reorderBundles: RAY_REORDER_BUNDLES,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
