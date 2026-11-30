export type Lang = 'en' | 'mr';
export type Theme = 'light' | 'dark';

export type RepairStatus = 'received' | 'diagnosing' | 'repairing' | 'ready' | 'delivered';

export interface RepairJob {
  id: string;
  customerName: string;
  phone: string;
  deviceBrand: string;
  deviceModel: string;
  imei?: string;
  passcodeNote?: string;
  issue: string;
  checklist: string[];
  status: RepairStatus;
  estimatedCost: number;
  advancePaid: number;
  technicianNote: string;
  createdAt: string;
  estimatedReady: string;
  warrantyDays: number;
}

export type PhoneCondition = 'Brand New' | 'Like New (Open Box)' | 'Pre-Owned Certified';

export interface PhoneProduct {
  id: string;
  brand: 'Apple' | 'Samsung' | 'OnePlus' | 'Vivo' | 'Other';
  model: string;
  storage: string;
  color: string;
  condition: PhoneCondition;
  batteryHealth?: number;
  warranty: string;
  price: number;
  mrp: number;
  stock: number;
  sold?: boolean;
  imei?: string;
  highlights: string[];
  featured?: boolean;
  accentGradient: string;
}

export interface AccessoryItem {
  id: string;
  name: string;
  nameMr: string;
  category: 'Audio' | 'Protection' | 'Power' | 'Stand & Mount';
  price: number;
  stock: number;
  minStock: number;
  freeGiftEligible?: boolean;
}

export interface InvoiceItem {
  id: string;
  name: string;
  qty: number;
  unitPrice: number;
  kind: 'phone' | 'accessory' | 'repair' | 'custom';
  refId?: string;
  imei?: string;
}

export interface Invoice {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  soldBy: string;
  saleDate: string;
  saleDay: string;
  paymentMode: 'UPI' | 'Cash' | 'Card';
  discount: number;
  gstIncluded?: boolean;
  gstAmount?: number;
  freeGiftNote?: string;
  customerSignature?: string;
  ownerSignature?: string;
  items: InvoiceItem[];
  total: number;
  createdAt: string;
}

export interface ExchangeLead {
  id: string;
  customerName: string;
  phone: string;
  brand: string;
  model: string;
  storage: string;
  condition: 'Flawless' | 'Good' | 'Minor Scratches' | 'Screen Issue';
  hasBoxBill: boolean;
  askingPrice: number;
  estimatedValue: number;
  dealType: 'Sell for Cash' | 'Exchange / Upgrade';
  targetPhone?: string;
  notes?: string;
  status: 'Pending Review' | 'Counter-Offered' | 'Purchased / Done' | 'Declined';
  createdAt: string;
}

export interface OfferBanner {
  active: boolean;
  badgeEn: string;
  badgeMr: string;
  titleEn: string;
  titleMr: string;
  subtitleEn: string;
  subtitleMr: string;
  gifts: string[];
}

export interface PreviousOffer {
  id: string;
  dateLabelEn: string;
  dateLabelMr: string;
  titleEn: string;
  titleMr: string;
  descriptionEn: string;
  descriptionMr: string;
  highlights: string[];
}

export interface CustomerReview {
  id: string;
  customerName: string;
  city: string;
  rating: number;
  serviceTag: string;
  comment: string;
  createdAt: string;
  verified?: boolean;
}

export interface ShopState {
  ownerPin: string;
  repairs: RepairJob[];
  phones: PhoneProduct[];
  accessories: AccessoryItem[];
  invoices: Invoice[];
  exchangeLeads: ExchangeLead[];
  offerBanner: OfferBanner;
  previousOffers: PreviousOffer[];
  reviews: CustomerReview[];
}
