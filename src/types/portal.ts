export type ScreenId =
  | 'dashboard'
  | 'catalog'
  | 'catalog_detail'
  | 'cart'
  | 'confirmation'
  | 'orders'
  | 'history'
  | 'jobsites'
  | 'tracking'
  | 'alerts'
  | 'epod'
  | 'issues';

export type PersonaId = 'jordan' | 'ray';

export type DevicePreviewMode = 'desktop' | 'tablet' | 'mobile';

export type DistributionCenter = 'Houston' | 'Dallas' | 'Baton Rouge' | 'Jackson';

export type MaterialCategory =
  | 'All'
  | 'Lumber'
  | 'Roofing'
  | 'Concrete'
  | 'Insulation'
  | 'Structural Hardware';

export type OrderStage =
  | 'confirmed'
  | 'picking'
  | 'loaded'
  | 'out_for_delivery'
  | 'delivered';

export type IssueType = 'Damaged Material' | 'Short Shipment' | 'Wrong SKU';

export interface PersonaProfile {
  id: PersonaId;
  name: string;
  company: string;
  role: string;
  badgeLabel: string;
  regionLabel: string;
  accountCode: string;
  repName: string;
  repRole: string;
  repPhone: string;
  repEmail: string;
}

export interface JobSite {
  id: string;
  owner: PersonaId;
  name: string;
  city: string;
  state: 'TX' | 'LA' | 'MS';
  address: string;
  servingDC: DistributionCenter;
  supervisor: string;
  supervisorPhone?: string;
  foremanSmsEnabled?: boolean;
  gateNotes: string;
  status?: 'Active' | 'Completed';
}

export interface MaterialSKU {
  sku: string;
  name: string;
  manufacturer: string;
  category: Exclude<MaterialCategory, 'All'>;
  unit: string;
  spec: string;
  description: string;
  specifications: { label: string; value: string }[];
  contractPrice: number;
  listPrice: number;
  weightLbs: number;
  stock: Record<DistributionCenter, number>;
}

export interface CartItem {
  sku: string;
  quantity: number;
  crossDcSource?: DistributionCenter;
}

export interface DeliveryWindowSlot {
  id: string;
  label: string;
  windowRange: string;
  available: boolean;
  remainingTrucks: number;
}

export interface OrderLineItem {
  sku: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  barcodeVerified: boolean;
  wmsBin: string;
  sourcedFromDC?: DistributionCenter;
}

export interface EpodRecord {
  signedBy: string;
  signedAt: string;
  gpsCoords: string;
  dropLocation: string;
  quickbooksInvoiceId: string;
  photoCaption: string;
}

export interface IssueTicket {
  id: string;
  orderId: string;
  createdAt: string;
  issueType: IssueType;
  affectedSku?: string;
  notes: string;
  photoLabel: string;
  assignedTo: string[];
  status: 'Open · Assigned to Rep & Warehouse' | 'Resolved';
}

export interface ChatThreadMessage {
  id: string;
  sender: string;
  role: string;
  time: string;
  text: string;
  isSelf?: boolean;
}

export interface OrderRecord {
  id: string;
  owner: PersonaId;
  jobSiteId: string;
  jobSiteName: string;
  servingDC: DistributionCenter;
  placedAt: string;
  orderTimestamp?: number;
  deliveryDate: string;
  deliveryWindow: string;
  stage: OrderStage;
  wmsSyncStatus: string;
  wmsLockId: string;
  driverName?: string;
  truckNumber?: string;
  baseEtaMinutes?: number;
  baseEtaTime?: string;
  routeProgressPct?: number;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  epod?: EpodRecord;
  issueTicketId?: string;
}

export interface AlertItem {
  id: string;
  owner: PersonaId | 'all';
  orderId: string;
  title: string;
  message: string;
  source: 'Fleet GPS' | 'Warehouse' | 'Sales Support' | 'Order Updates';
  severity: 'info' | 'warning' | 'critical' | 'verified';
  timestamp: string;
  read: boolean;
  targetScreen: ScreenId;
}

export interface ReorderBundle {
  id: string;
  title: string;
  subtitle: string;
  lastOrdered: string;
  defaultSiteId: string;
  items: { sku: string; quantity: number }[];
}

export type PrintDocumentPayload =
  | { type: 'order_summary'; order: OrderRecord }
  | { type: 'epod_invoice'; order: OrderRecord };
