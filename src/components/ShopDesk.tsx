import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Gift,
  KeyRound,
  MessageCircle,
  Package,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  RotateCcw,
  Search,
  Smartphone,
  Tag,
  Trash2,
  Upload,
  Wrench,
} from 'lucide-react';
import { STATUS_LABELS, UI_COPY } from '../data/translations';
import {
  ExchangeLead,
  Invoice,
  InvoiceItem,
  Lang,
  PhoneCondition,
  PhoneProduct,
  RepairJob,
  RepairStatus,
  ShopState,
} from '../types';
import { buildWhatsAppLink, formatINR, formatNow, generateId } from '../utils/shopUtils';
import { downloadInvoicePdf } from '../utils/pdfGenerator';
import { PrintSlipModal } from './PrintSlipModal';
import { SignaturePad } from './SignaturePad';

const DAY_NAMES = [
  'Sunday (रविवार)',
  'Monday (सोमवार)',
  'Tuesday (मंगळवार)',
  'Wednesday (बुधवार)',
  'Thursday (गुरूवार)',
  'Friday (शुक्रवार)',
  'Saturday (शनिवार)',
];

function getDayFromDateStr(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00`);
  return Number.isNaN(d.getTime()) ? DAY_NAMES[new Date().getDay()] : DAY_NAMES[d.getDay()];
}

interface ShopDeskProps {
  lang: Lang;
  shopState: ShopState;
  setShopState: React.Dispatch<React.SetStateAction<ShopState>>;
  onResetDemo: () => void;
}

type DeskTab = 'inventory' | 'repairs' | 'billing' | 'offers';

export const ShopDesk: React.FC<ShopDeskProps> = ({
  lang,
  shopState,
  setShopState,
  onResetDemo,
}) => {
  const isMr = lang === 'mr';
  const t = UI_COPY[lang];

  const [deskTab, setDeskTab] = useState<DeskTab>('inventory');

  // Print preview state
  const [printState, setPrintState] = useState<{
    mode: 'repair' | 'invoice';
    repairJob?: RepairJob | null;
    invoice?: Invoice | null;
  } | null>(null);

  // Repairs tab state
  const [repairFilter, setRepairFilter] = useState<string>('all');
  const [repairSearch, setRepairSearch] = useState('');
  const [showNewRepairForm, setShowNewRepairForm] = useState(false);
  const [newRepair, setNewRepair] = useState({
    customerName: '',
    phone: '',
    deviceBrand: 'Apple',
    deviceModel: '',
    imei: '',
    passcodeNote: '',
    issue: '',
    estimatedCost: '',
    advancePaid: '',
    estimatedReady: 'Today, 7:00 PM',
  });

  // Billing POS state
  const todayIso = new Date().toISOString().slice(0, 10);
  const [billCustomerName, setBillCustomerName] = useState('');
  const [billCustomerPhone, setBillCustomerPhone] = useState('');
  const [billCustomerAddress, setBillCustomerAddress] = useState('Phaltan, Dist. Satara');
  const [billSoldBy, setBillSoldBy] = useState('Sushant Jadhav (Owner)');
  const [billSaleDate, setBillSaleDate] = useState(todayIso);
  const [billSaleDay, setBillSaleDay] = useState(() => getDayFromDateStr(todayIso));
  const [billPaymentMode, setBillPaymentMode] = useState<'UPI' | 'Cash' | 'Card'>('UPI');
  const [billDiscount, setBillDiscount] = useState<string>('0');
  const [billGstIncluded, setBillGstIncluded] = useState<boolean>(true);
  const [billGiftNote, setBillGiftNote] = useState('');
  const [billCustomerSig, setBillCustomerSig] = useState('');
  const [billOwnerSig, setBillOwnerSig] = useState('');
  const [cart, setCart] = useState<InvoiceItem[]>([]);
  const [customLineName, setCustomLineName] = useState('');
  const [customLinePrice, setCustomLinePrice] = useState('');

  // Inventory add phone & IMEI lookup state
  const [showAddPhone, setShowAddPhone] = useState(false);
  const [imeiQuery, setImeiQuery] = useState('');
  const [newPhone, setNewPhone] = useState({
    brand: 'Apple' as PhoneProduct['brand'],
    model: '',
    storage: '128 GB',
    color: 'Black',
    condition: 'Pre-Owned Certified' as PhoneCondition,
    batteryHealth: '92',
    warranty: '3 Months Shop Warranty',
    price: '',
    mrp: '',
    stock: '1',
    imei: '',
  });

  // Owner PIN update state
  const [newPinInput, setNewPinInput] = useState(shopState.ownerPin);
  const [pinSavedMsg, setPinSavedMsg] = useState(false);

  // KPI metrics
  const kpis = useMemo(() => {
    const activeRepairs = shopState.repairs.filter((r) => r.status !== 'delivered').length;
    const readyRepairs = shopState.repairs.filter((r) => r.status === 'ready').length;
    const totalSales = shopState.invoices.reduce((sum, inv) => sum + inv.total, 0);
    const pendingSellRequests = shopState.exchangeLeads.filter(
      (l) => l.status === 'Pending Review'
    ).length;
    const lowStock = shopState.accessories.filter((a) => a.stock <= a.minStock).length;
    return { activeRepairs, readyRepairs, totalSales, pendingSellRequests, lowStock };
  }, [shopState]);

  const filteredRepairs = useMemo(() => {
    return shopState.repairs.filter((r) => {
      const statusOk = repairFilter === 'all' || r.status === repairFilter;
      const q = repairSearch.trim().toLowerCase();
      const queryOk =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.phone.includes(q) ||
        r.deviceModel.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [shopState.repairs, repairFilter, repairSearch]);

  const filteredInventoryPhones = useMemo(() => {
    const q = imeiQuery.trim().toLowerCase();
    if (!q) return shopState.phones;
    return shopState.phones.filter(
      (p) =>
        p.model.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.imei && p.imei.toLowerCase().includes(q))
    );
  }, [shopState.phones, imeiQuery]);

  const handleCreateRepairJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRepair.customerName.trim() || !newRepair.deviceModel.trim()) return;
    const id = generateId(
      'SM',
      shopState.repairs.map((r) => r.id)
    );
    const job: RepairJob = {
      id,
      customerName: newRepair.customerName.trim(),
      phone: newRepair.phone.trim(),
      deviceBrand: newRepair.deviceBrand,
      deviceModel: newRepair.deviceModel.trim(),
      imei: newRepair.imei.trim() || undefined,
      passcodeNote: newRepair.passcodeNote.trim() || undefined,
      issue: newRepair.issue.trim() || 'Display / Hardware Service',
      checklist: ['Checked In at Shop Desk'],
      status: 'received',
      estimatedCost: Number(newRepair.estimatedCost) || 0,
      advancePaid: Number(newRepair.advancePaid) || 0,
      technicianNote: 'Device logged at shop counter.',
      createdAt: formatNow(),
      estimatedReady: newRepair.estimatedReady,
      warrantyDays: 90,
    };
    setShopState((prev) => ({ ...prev, repairs: [job, ...prev.repairs] }));
    setShowNewRepairForm(false);
    setNewRepair({
      customerName: '',
      phone: '',
      deviceBrand: 'Apple',
      deviceModel: '',
      imei: '',
      passcodeNote: '',
      issue: '',
      estimatedCost: '',
      advancePaid: '',
      estimatedReady: 'Today, 7:00 PM',
    });
    setPrintState({ mode: 'repair', repairJob: job });
  };

  const updateRepairStatus = (id: string, status: RepairStatus) => {
    setShopState((prev) => ({
      ...prev,
      repairs: prev.repairs.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
  };

  const updateRepairCostNote = (id: string, estimatedCost: number, technicianNote: string) => {
    setShopState((prev) => ({
      ...prev,
      repairs: prev.repairs.map((r) =>
        r.id === id ? { ...r, estimatedCost, technicianNote } : r
      ),
    }));
  };

  const sendRepairWhatsApp = (job: RepairJob) => {
    const balance = Math.max(0, job.estimatedCost - job.advancePaid);
    const statusLabel = isMr ? STATUS_LABELS[job.status].mr : STATUS_LABELS[job.status].en;
    const msg =
      job.status === 'ready'
        ? `नमस्कार ${job.customerName}, सुशांत मोबाईल (फलटण) मधून मेसेज! तुमचा ${job.deviceBrand} ${job.deviceModel} (Job ID: ${job.id}) रिपेअर होऊन तयार आहे. बाकी रक्कम: ${formatINR(balance)}. कृपया दुकान वेळेवर (10AM-9:30PM) घेऊन जा.`
        : `नमस्कार ${job.customerName}, सुशांत मोबाईल (फलटण) अपडेट — तुमचा ${job.deviceBrand} ${job.deviceModel} (Job ID: ${job.id}) सध्या "${statusLabel}" स्टेजवर आहे. अंदाजे वेळ: ${job.estimatedReady}.`;
    window.open(buildWhatsAppLink(msg, job.phone), '_blank', 'noopener,noreferrer');
  };

  // Billing cart helpers
  const addToCart = (item: Omit<InvoiceItem, 'id'>) => {
    setCart((prev) => {
      const existing = prev.find(
        (c) => c.refId && item.refId && c.refId === item.refId && c.kind === item.kind
      );
      if (existing) {
        return prev.map((c) =>
          c.id === existing.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [...prev, { ...item, id: `line-${Date.now()}-${Math.random()}` }];
    });
  };

  const cartSubtotal = cart.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const cartTotal = Math.max(0, cartSubtotal - (Number(billDiscount) || 0));
  const computedGst = billGstIncluded ? Math.round(cartTotal - cartTotal / 1.18) : 0;

  const handleFinalizeInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || !billCustomerName.trim()) return;
    const invId = generateId(
      'INV-2026',
      shopState.invoices.map((i) => i.id)
    );
    const newInvoice: Invoice = {
      id: invId,
      customerName: billCustomerName.trim(),
      customerPhone: billCustomerPhone.trim(),
      customerAddress: billCustomerAddress.trim() || undefined,
      soldBy: billSoldBy.trim() || 'Sushant Jadhav (Owner)',
      saleDate: billSaleDate,
      saleDay: billSaleDay,
      paymentMode: billPaymentMode,
      discount: Number(billDiscount) || 0,
      gstIncluded: billGstIncluded,
      gstAmount: computedGst,
      freeGiftNote: billGiftNote.trim() || undefined,
      customerSignature: billCustomerSig || undefined,
      ownerSignature: billOwnerSig || undefined,
      items: cart,
      total: cartTotal,
      createdAt: formatNow(),
    };

    setShopState((prev) => {
      const nextPhones = prev.phones.map((p) => {
        const soldQty = cart
          .filter((c) => c.kind === 'phone' && c.refId === p.id)
          .reduce((sum, c) => sum + c.qty, 0);
        if (soldQty <= 0) return p;
        const nextStock = Math.max(0, p.stock - soldQty);
        return { ...p, stock: nextStock, sold: nextStock === 0 ? true : p.sold };
      });
      const nextAccessories = prev.accessories.map((a) => {
        const soldQty = cart
          .filter((c) => c.kind === 'accessory' && c.refId === a.id)
          .reduce((sum, c) => sum + c.qty, 0);
        return soldQty > 0 ? { ...a, stock: Math.max(0, a.stock - soldQty) } : a;
      });
      return {
        ...prev,
        phones: nextPhones,
        accessories: nextAccessories,
        invoices: [newInvoice, ...prev.invoices],
      };
    });

    setCart([]);
    setBillCustomerName('');
    setBillCustomerPhone('');
    setBillDiscount('0');
    setBillCustomerSig('');
    setPrintState({ mode: 'invoice', invoice: newInvoice });
  };

  const handleAddPhoneStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhone.model.trim() || !newPhone.price) return;
    const id = generateId(
      'PH',
      shopState.phones.map((p) => p.id)
    );
    const created: PhoneProduct = {
      id,
      brand: newPhone.brand,
      model: newPhone.model.trim(),
      storage: newPhone.storage,
      color: newPhone.color,
      condition: newPhone.condition,
      batteryHealth: newPhone.brand === 'Apple' ? Number(newPhone.batteryHealth) || 90 : undefined,
      warranty: newPhone.warranty,
      price: Number(newPhone.price),
      mrp: Number(newPhone.mrp) || Number(newPhone.price),
      stock: Number(newPhone.stock) || 1,
      sold: false,
      imei: newPhone.imei.trim() || undefined,
      highlights: ['32-Point Tested', 'Shop Warranty', 'Exchange Welcome'],
      accentGradient: 'from-slate-800 via-slate-900 to-black',
    };
    setShopState((prev) => ({ ...prev, phones: [created, ...prev.phones] }));
    setShowAddPhone(false);
    setNewPhone({
      brand: 'Apple',
      model: '',
      storage: '128 GB',
      color: 'Black',
      condition: 'Pre-Owned Certified',
      batteryHealth: '92',
      warranty: '3 Months Shop Warranty',
      price: '',
      mrp: '',
      stock: '1',
      imei: '',
    });
  };

  const togglePhoneSold = (id: string) => {
    setShopState((prev) => ({
      ...prev,
      phones: prev.phones.map((p) => {
        if (p.id !== id) return p;
        const nextSold = !(Boolean(p.sold) || p.stock <= 0);
        return {
          ...p,
          sold: nextSold,
          stock: nextSold ? 0 : Math.max(1, p.stock),
        };
      }),
    }));
  };

  const removePhone = (id: string) => {
    setShopState((prev) => ({
      ...prev,
      phones: prev.phones.filter((p) => p.id !== id),
    }));
  };

  const updatePhonePrice = (id: string, price: number) => {
    setShopState((prev) => ({
      ...prev,
      phones: prev.phones.map((p) => (p.id === id ? { ...p, price } : p)),
    }));
  };

  const adjustPhoneStock = (id: string, delta: number) => {
    setShopState((prev) => ({
      ...prev,
      phones: prev.phones.map((p) => {
        if (p.id !== id) return p;
        const nextStock = Math.max(0, p.stock + delta);
        return { ...p, stock: nextStock, sold: nextStock === 0 };
      }),
    }));
  };

  const adjustAccStock = (id: string, delta: number) => {
    setShopState((prev) => ({
      ...prev,
      accessories: prev.accessories.map((a) =>
        a.id === id ? { ...a, stock: Math.max(0, a.stock + delta) } : a
      ),
    }));
  };

  const updateExchangeLeadStatus = (id: string, status: ExchangeLead['status']) => {
    setShopState((prev) => ({
      ...prev,
      exchangeLeads: prev.exchangeLeads.map((l) =>
        l.id === id ? { ...l, status } : l
      ),
    }));
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPinInput.trim().length < 4) return;
    setShopState((prev) => ({ ...prev, ownerPin: newPinInput.trim() }));
    setPinSavedMsg(true);
    setTimeout(() => setPinSavedMsg(false), 2500);
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(shopState, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sushant-mobile-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && Array.isArray(parsed.repairs) && Array.isArray(parsed.phones)) {
          setShopState(parsed);
        }
      } catch {
        // Ignore invalid file
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header & Sub-tabs */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
            {t.shopDeskHeading}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t.shopDeskSub}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'inventory', labelEn: 'Daily Stock & Sell Leads', labelMr: 'डेली स्टॉक व सेल कॉल्स', icon: Smartphone },
              { id: 'repairs', labelEn: 'Repair Desk', labelMr: 'रिपेअर डेस्क', icon: Wrench },
              { id: 'billing', labelEn: 'Billing / GST POS', labelMr: 'बिलिंग / POS', icon: Receipt },
              { id: 'offers', labelEn: 'Offers, PIN & Backup', labelMr: 'ऑफर्स, PIN व बॅकअप', icon: Gift },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = deskTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDeskTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-orange-500 text-white dark:text-slate-950 shadow-lg shadow-orange-500/20'
                    : 'border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                <Icon className="h-4 w-4" />
                {isMr ? tab.labelMr : tab.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/80 p-4 shadow-xs">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isMr ? 'ग्राहक विक्री / एक्सचेंज अर्ज' : 'Pending Sell Requests'}
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
              {kpis.pendingSellRequests}
            </span>
            <RefreshCw className="h-5 w-5 text-emerald-500/70" />
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/80 p-4 shadow-xs">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isMr ? 'सुरू असलेली रिपेअर्स' : 'Active Repair Jobs'}
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-3xl font-black text-sky-600 dark:text-sky-400">
              {kpis.activeRepairs}
            </span>
            <Wrench className="h-5 w-5 text-sky-500/70" />
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/80 p-4 shadow-xs">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isMr ? 'एकूण बिलिंग विक्री' : 'Recorded Sales'}
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-black text-orange-600 dark:text-orange-400">
              {formatINR(kpis.totalSales)}
            </span>
            <Receipt className="h-5 w-5 text-orange-500/70" />
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/80 p-4 shadow-xs">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isMr ? 'कमी स्टॉक अलर्ट' : 'Low Stock Alerts'}
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-3xl font-black text-amber-600 dark:text-amber-400">
              {kpis.lowStock}
            </span>
            <AlertTriangle className="h-5 w-5 text-amber-500/70" />
          </div>
        </div>
      </div>

      {/* TAB 1: DAILY STOCK, ADD/REMOVE/MARK SOLD & CUSTOMER SELL REQUESTS */}
      {deskTab === 'inventory' && (
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {isMr ? 'डेली मोबाईल स्टॉक (Add / Mark Sold / Remove)' : 'Daily Smartphone Stock Control'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isMr
                    ? 'येथील बदल थेट ग्राहक वेबसाईटवर दिसतात — नवीन फोन अ‍ॅड करा, किंमत बदला, SOLD करा किंवा काढून टाका.'
                    : 'Changes update the public Storefront immediately — add phones, edit price, mark SOLD, or delete.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={imeiQuery}
                    onChange={(e) => setImeiQuery(e.target.value)}
                    placeholder={isMr ? 'मॉडेल किंवा IMEI शोधा...' : 'Search Model or IMEI...'}
                    className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 py-2 pr-3 pl-8 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddPhone((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-extrabold text-white dark:text-slate-950 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  {isMr ? 'नवीन फोन अ‍ॅड करा' : 'Add Phone'}
                </button>
              </div>
            </div>

            {showAddPhone && (
              <form
                onSubmit={handleAddPhoneStock}
                className="grid gap-3 rounded-2xl border border-orange-300 dark:border-orange-500/35 bg-white dark:bg-slate-900 p-5 sm:grid-cols-4 shadow-sm"
              >
                <select
                  value={newPhone.brand}
                  onChange={(e) =>
                    setNewPhone({ ...newPhone, brand: e.target.value as PhoneProduct['brand'] })
                  }
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                >
                  <option value="Apple">Apple</option>
                  <option value="Samsung">Samsung</option>
                  <option value="OnePlus">OnePlus</option>
                  <option value="Vivo">Vivo</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Model (e.g. iPhone 14) *"
                  value={newPhone.model}
                  onChange={(e) => setNewPhone({ ...newPhone, model: e.target.value })}
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Storage (128 GB)"
                  value={newPhone.storage}
                  onChange={(e) => setNewPhone({ ...newPhone, storage: e.target.value })}
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Color"
                  value={newPhone.color}
                  onChange={(e) => setNewPhone({ ...newPhone, color: e.target.value })}
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <select
                  value={newPhone.condition}
                  onChange={(e) =>
                    setNewPhone({ ...newPhone, condition: e.target.value as PhoneCondition })
                  }
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                >
                  <option value="Pre-Owned Certified">Second-Hand Certified</option>
                  <option value="Like New (Open Box)">Like New (Open Box)</option>
                  <option value="Brand New">Brand New</option>
                </select>
                <input
                  type="text"
                  placeholder="IMEI Number (15 digits)"
                  value={newPhone.imei}
                  onChange={(e) => setNewPhone({ ...newPhone, imei: e.target.value })}
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  required
                  placeholder="Selling Price ₹ *"
                  value={newPhone.price}
                  onChange={(e) => setNewPhone({ ...newPhone, price: e.target.value })}
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  placeholder="MRP ₹"
                  value={newPhone.mrp}
                  onChange={(e) => setNewPhone({ ...newPhone, mrp: e.target.value })}
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  placeholder="Qty"
                  value={newPhone.stock}
                  onChange={(e) => setNewPhone({ ...newPhone, stock: e.target.value })}
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Battery % (for iPhone)"
                  value={newPhone.batteryHealth}
                  onChange={(e) => setNewPhone({ ...newPhone, batteryHealth: e.target.value })}
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Warranty"
                  value={newPhone.warranty}
                  onChange={(e) => setNewPhone({ ...newPhone, warranty: e.target.value })}
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 py-2 text-xs font-extrabold text-white cursor-pointer hover:bg-emerald-500"
                >
                  Publish to Storefront
                </button>
              </form>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              {filteredInventoryPhones.map((p) => {
                const isSold = Boolean(p.sold) || p.stock <= 0;
                return (
                  <div
                    key={p.id}
                    className={`rounded-2xl border p-4 space-y-3 shadow-xs ${
                      isSold
                        ? 'border-rose-200 dark:border-rose-500/25 bg-rose-50/40 dark:bg-rose-950/15'
                        : 'border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/75'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {p.model}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            ({p.storage}, {p.color})
                          </span>
                          {isSold && (
                            <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                              SOLD
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {p.condition} {p.imei ? `• IMEI: ${p.imei}` : ''}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => adjustPhoneStock(p.id, -1)}
                          className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-white/10 text-sm font-bold text-slate-800 dark:text-white cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-7 text-center text-sm font-black text-orange-600 dark:text-orange-400">
                          {p.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustPhoneStock(p.id, 1)}
                          className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-white/10 text-sm font-bold text-slate-800 dark:text-white cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-white/10 pt-2.5">
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-slate-500">₹</span>
                        <input
                          type="number"
                          value={p.price}
                          onChange={(e) => updatePhonePrice(p.id, Number(e.target.value) || 0)}
                          className="w-24 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-xs font-bold text-slate-900 dark:text-white"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {!isSold && (
                          <button
                            type="button"
                            onClick={() => {
                              addToCart({
                                name: `${p.model} (${p.storage}, ${p.color})`,
                                qty: 1,
                                unitPrice: p.price,
                                kind: 'phone',
                                refId: p.id,
                                imei: p.imei,
                              });
                              setDeskTab('billing');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-sky-500 cursor-pointer"
                          >
                            <Receipt className="h-3 w-3" />
                            {isMr ? 'सेल व बिल' : 'Sell & Bill'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => togglePhoneSold(p.id)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                            isSold
                              ? 'bg-emerald-600 text-white'
                              : 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          <Tag className="h-3 w-3" />
                          {isSold
                            ? isMr
                              ? 'पुन्हा उपलब्ध करा'
                              : 'Mark Available'
                            : isMr
                            ? 'SOLD मार्क करा'
                            : 'Mark Sold'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removePhone(p.id)}
                          className="rounded-lg bg-rose-100 dark:bg-rose-500/15 p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-200 cursor-pointer"
                          title="Remove from list"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Customer Sell / Exchange Inquiries (with Customer Asking Price) */}
          <div className="space-y-3">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-emerald-500" />
              {isMr
                ? 'ग्राहकांचे सेकंड-हँड मोबाईल सेल ऑफर्स (Asking Price)'
                : 'Customer Sell & Exchange Offers'}
            </h3>
            <div className="grid gap-3 md:grid-cols-2">
              {shopState.exchangeLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/75 p-4 space-y-2.5 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-orange-600 dark:text-orange-300">
                      {lead.id} • {lead.customerName} ({lead.phone})
                    </span>
                    <select
                      value={lead.status}
                      onChange={(e) =>
                        updateExchangeLeadStatus(
                          lead.id,
                          e.target.value as ExchangeLead['status']
                        )
                      }
                      className="rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 text-xs text-slate-900 dark:text-white"
                    >
                      <option value="Pending Review">Pending Review</option>
                      <option value="Counter-Offered">Counter-Offered</option>
                      <option value="Purchased / Done">Purchased / Done</option>
                      <option value="Declined">Declined</option>
                    </select>
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-300">
                    <strong>
                      {lead.brand} {lead.model}
                    </strong>{' '}
                    ({lead.storage}, {lead.condition}, Box/Bill:{' '}
                    {lead.hasBoxBill ? 'Yes' : 'No'})
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs">
                    <span className="rounded-lg bg-emerald-100 dark:bg-emerald-500/15 px-2.5 py-1 font-bold text-emerald-800 dark:text-emerald-300">
                      {isMr ? 'ग्राहकाची मागणी:' : 'Customer Asking:'}{' '}
                      {formatINR(lead.askingPrice)}
                    </span>
                    <span className="rounded-lg bg-slate-100 dark:bg-white/5 px-2.5 py-1 text-slate-600 dark:text-slate-300">
                      {lead.dealType}
                      {lead.targetPhone ? ` → ${lead.targetPhone}` : ''}
                    </span>
                  </div>
                  {lead.notes && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Note: {lead.notes}
                    </p>
                  )}
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="text-slate-400">{lead.createdAt}</span>
                    <a
                      href={buildWhatsAppLink(
                        `नमस्कार ${lead.customerName}, सुशांत मोबाईल (फलटण) मधून! तुम्ही ${lead.brand} ${lead.model} (${formatINR(lead.askingPrice)}) विकण्यासाठी विचारले होते. कृपया फोन घेऊन दुकानात या किंवा कॉल करा.`,
                        lead.phone
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp Customer
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Accessories Stock */}
          <div className="space-y-3">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {isMr ? 'अ‍ॅक्सेसरीज स्टॉक' : 'Accessories Stock'}
            </h3>
            <div className="grid gap-3 md:grid-cols-3">
              {shopState.accessories.map((a) => {
                const isLow = a.stock <= a.minStock;
                return (
                  <div
                    key={a.id}
                    className={`flex items-center justify-between rounded-2xl border p-4 ${
                      isLow
                        ? 'border-amber-300 dark:border-amber-500/45 bg-amber-50 dark:bg-amber-500/10'
                        : 'border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/75'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {isMr ? a.nameMr : a.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {formatINR(a.price)} {isLow && '• Low Stock!'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => adjustAccStock(a.id, -1)}
                        className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-white/10 text-xs font-bold text-slate-800 dark:text-white cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-7 text-center text-xs font-black text-slate-900 dark:text-white">
                        {a.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustAccStock(a.id, 1)}
                        className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-white/10 text-xs font-bold text-slate-800 dark:text-white cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: REPAIRS DESK */}
      {deskTab === 'repairs' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  type="text"
                  value={repairSearch}
                  onChange={(e) => setRepairSearch(e.target.value)}
                  placeholder={isMr ? 'Job ID, नाव किंवा फोन...' : 'Search Job ID, name, phone...'}
                  className="rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 py-2 pr-3 pl-9 text-xs text-slate-900 dark:text-white"
                />
              </div>
              {(['all', 'received', 'diagnosing', 'repairing', 'ready', 'delivered'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setRepairFilter(st)}
                    className={`rounded-xl px-3 py-2 text-xs font-bold transition cursor-pointer ${
                      repairFilter === st
                        ? 'bg-sky-600 text-white'
                        : 'border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {st === 'all'
                      ? isMr
                        ? 'सर्व'
                        : 'All'
                      : isMr
                      ? STATUS_LABELS[st].mr
                      : STATUS_LABELS[st].en}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowNewRepairForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-extrabold text-white dark:text-slate-950 hover:bg-orange-600 dark:hover:bg-orange-400 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              {isMr ? 'नवीन रिपेअर जॉब कार्ड' : 'New Repair Job Card'}
            </button>
          </div>

          {showNewRepairForm && (
            <form
              onSubmit={handleCreateRepairJob}
              className="grid gap-3 rounded-2xl border border-orange-300 dark:border-orange-500/35 bg-white dark:bg-slate-900 p-5 sm:grid-cols-3 shadow-sm"
            >
              <input
                type="text"
                required
                placeholder="Customer Name *"
                value={newRepair.customerName}
                onChange={(e) => setNewRepair({ ...newRepair, customerName: e.target.value })}
                className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <input
                type="tel"
                required
                placeholder="Mobile Number *"
                value={newRepair.phone}
                onChange={(e) => setNewRepair({ ...newRepair, phone: e.target.value })}
                className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <select
                value={newRepair.deviceBrand}
                onChange={(e) => setNewRepair({ ...newRepair, deviceBrand: e.target.value })}
                className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              >
                <option value="Apple">Apple</option>
                <option value="Samsung">Samsung</option>
                <option value="OnePlus">OnePlus</option>
                <option value="Vivo">Vivo</option>
                <option value="Other">Other</option>
              </select>
              <input
                type="text"
                required
                placeholder="Model (e.g. iPhone 14 Pro) *"
                value={newRepair.deviceModel}
                onChange={(e) => setNewRepair({ ...newRepair, deviceModel: e.target.value })}
                className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <input
                type="text"
                placeholder="IMEI / Serial (optional)"
                value={newRepair.imei}
                onChange={(e) => setNewRepair({ ...newRepair, imei: e.target.value })}
                className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <input
                type="text"
                placeholder="Passcode / Pattern note"
                value={newRepair.passcodeNote}
                onChange={(e) => setNewRepair({ ...newRepair, passcodeNote: e.target.value })}
                className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <input
                type="text"
                placeholder="Issue (Screen / Battery / IC...)"
                value={newRepair.issue}
                onChange={(e) => setNewRepair({ ...newRepair, issue: e.target.value })}
                className="sm:col-span-2 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <input
                type="text"
                placeholder="Est. Ready (e.g. Today, 7 PM)"
                value={newRepair.estimatedReady}
                onChange={(e) => setNewRepair({ ...newRepair, estimatedReady: e.target.value })}
                className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <input
                type="number"
                placeholder="Est. Cost ₹"
                value={newRepair.estimatedCost}
                onChange={(e) => setNewRepair({ ...newRepair, estimatedCost: e.target.value })}
                className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <input
                type="number"
                placeholder="Advance Paid ₹"
                value={newRepair.advancePaid}
                onChange={(e) => setNewRepair({ ...newRepair, advancePaid: e.target.value })}
                className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-500 cursor-pointer"
              >
                Create &amp; Print Job Slip
              </button>
            </form>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            {filteredRepairs.map((job) => {
              const balance = Math.max(0, job.estimatedCost - job.advancePaid);
              return (
                <div
                  key={job.id}
                  className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/75 p-5 space-y-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-orange-100 dark:bg-orange-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-orange-700 dark:text-orange-300">
                          {job.id}
                        </span>
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                          {job.deviceBrand} {job.deviceModel}
                        </h3>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {job.customerName} • {job.phone} • {job.createdAt}
                      </p>
                    </div>

                    <select
                      value={job.status}
                      onChange={(e) =>
                        updateRepairStatus(job.id, e.target.value as RepairStatus)
                      }
                      className="rounded-xl border border-sky-300 dark:border-sky-500/40 bg-sky-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-bold text-sky-800 dark:text-sky-300 focus:outline-none cursor-pointer"
                    >
                      {(Object.keys(STATUS_LABELS) as RepairStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {isMr ? STATUS_LABELS[st].mr : STATUS_LABELS[st].en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 p-3 text-xs space-y-2 border border-slate-200 dark:border-white/5">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {job.issue}
                    </div>
                    <div className="flex flex-wrap gap-3 text-slate-600 dark:text-slate-400">
                      <span>Est: {formatINR(job.estimatedCost)}</span>
                      <span>Adv: {formatINR(job.advancePaid)}</span>
                      <span className="text-orange-600 dark:text-orange-300 font-bold">
                        Bal: {formatINR(balance)}
                      </span>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={job.technicianNote}
                        onChange={(e) =>
                          updateRepairCostNote(job.id, job.estimatedCost, e.target.value)
                        }
                        placeholder="Technician note..."
                        className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200"
                      />
                      <input
                        type="number"
                        value={job.estimatedCost}
                        onChange={(e) =>
                          updateRepairCostNote(
                            job.id,
                            Number(e.target.value) || 0,
                            job.technicianNote
                          )
                        }
                        className="w-24 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => sendRepairWhatsApp(job)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {isMr ? 'ग्राहकाला WhatsApp' : 'WhatsApp Update'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrintState({ mode: 'repair', repairJob: job })}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 py-2 text-xs font-bold text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      {isMr ? 'जॉब स्लिप प्रिंट' : 'Print Job Slip'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: QUICK BILLING & GST INVOICE POS */}
      {deskTab === 'billing' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/75 p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-orange-500" />
                {isMr ? 'स्टॉकमधील मोबाईल बिलात जोडा' : 'Tap Smartphone to Add to Bill'}
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {shopState.phones
                  .filter((p) => !p.sold && p.stock > 0)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        addToCart({
                          name: `${p.model} (${p.storage}, ${p.color})`,
                          qty: 1,
                          unitPrice: p.price,
                          kind: 'phone',
                          refId: p.id,
                          imei: p.imei,
                        })
                      }
                      className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/75 p-3 text-left transition hover:border-orange-500 cursor-pointer"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {p.model}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {p.storage} • Stock: {p.stock}
                        </div>
                      </div>
                      <span className="text-xs font-black text-orange-600 dark:text-orange-400">
                        {formatINR(p.price)}
                      </span>
                    </button>
                  ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/75 p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Package className="h-4 w-4 text-sky-500" />
                {isMr ? 'अ‍ॅक्सेसरीज बिलात जोडा' : 'Accessories & Add-ons'}
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {shopState.accessories
                  .filter((a) => a.stock > 0)
                  .map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() =>
                        addToCart({
                          name: isMr ? a.nameMr : a.name,
                          qty: 1,
                          unitPrice: a.price,
                          kind: 'accessory',
                          refId: a.id,
                        })
                      }
                      className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/75 p-3 text-left transition hover:border-sky-500 cursor-pointer"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {isMr ? a.nameMr : a.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          Stock: {a.stock}
                        </div>
                      </div>
                      <span className="text-xs font-black text-sky-600 dark:text-sky-400">
                        {formatINR(a.price)}
                      </span>
                    </button>
                  ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/75 p-4 flex flex-wrap gap-2 shadow-xs">
              <input
                type="text"
                placeholder={isMr ? 'कस्टम सर्व्हिस / रिपेअर नाव' : 'Custom Repair / Service item'}
                value={customLineName}
                onChange={(e) => setCustomLineName(e.target.value)}
                className="flex-1 min-w-44 rounded-xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="number"
                placeholder="₹ Price"
                value={customLinePrice}
                onChange={(e) => setCustomLinePrice(e.target.value)}
                className="w-28 rounded-xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (!customLineName.trim() || !customLinePrice) return;
                  addToCart({
                    name: customLineName.trim(),
                    qty: 1,
                    unitPrice: Number(customLinePrice),
                    kind: 'repair',
                  });
                  setCustomLineName('');
                  setCustomLinePrice('');
                }}
                className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                + Add Line
              </button>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <form
              onSubmit={handleFinalizeInvoice}
              className="rounded-2xl border border-orange-300 dark:border-orange-500/35 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-sm"
            >
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {isMr ? 'प्रोफेशनल ई-बिल (E-Bill & PDF)' : 'Professional E-Bill & PDF Generator'}
              </h3>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder={isMr ? 'ग्राहकाचे नाव *' : 'Customer Name *'}
                  value={billCustomerName}
                  onChange={(e) => setBillCustomerName(e.target.value)}
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="tel"
                  placeholder={isMr ? 'मोबाईल नंबर' : 'Phone Number'}
                  value={billCustomerPhone}
                  onChange={(e) => setBillCustomerPhone(e.target.value)}
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  placeholder={isMr ? 'ग्राहकाचा पत्ता / गाव' : 'Customer City / Address'}
                  value={billCustomerAddress}
                  onChange={(e) => setBillCustomerAddress(e.target.value)}
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  placeholder={isMr ? 'विक्रेता (Sold By)' : 'Sold By'}
                  value={billSoldBy}
                  onChange={(e) => setBillSoldBy(e.target.value)}
                  className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <div>
                  <label className="mb-1 block text-[10px] font-semibold text-slate-500">
                    {isMr ? 'विक्री तारीख (Date)' : 'Sale Date'}
                  </label>
                  <input
                    type="date"
                    value={billSaleDate}
                    onChange={(e) => {
                      setBillSaleDate(e.target.value);
                      setBillSaleDay(getDayFromDateStr(e.target.value));
                    }}
                    className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold text-slate-500">
                    {isMr ? 'वार (Day)' : 'Day of Week'}
                  </label>
                  <input
                    type="text"
                    value={billSaleDay}
                    onChange={(e) => setBillSaleDay(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {cart.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  {isMr
                    ? 'डाव्या बाजूचे मोबाईल किंवा अ‍ॅक्सेसरी क्लिक करून बिलात जोडा.'
                    : 'Click any smartphone or accessory on the left to add it to this bill.'}
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-white/10 p-2.5 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-bold text-slate-900 dark:text-white">
                          {item.name}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400">
                          {item.qty} × {formatINR(item.unitPrice)}
                          {item.imei ? ` • IMEI: ${item.imei}` : ''}
                        </div>
                      </div>
                      <div className="font-bold text-orange-600 dark:text-orange-400">
                        {formatINR(item.qty * item.unitPrice)}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCart((prev) => prev.filter((c) => c.id !== item.id))
                        }
                        className="text-slate-400 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
                <div>
                  <label className="mb-1 block text-slate-500 dark:text-slate-400">
                    Payment Mode
                  </label>
                  <select
                    value={billPaymentMode}
                    onChange={(e) =>
                      setBillPaymentMode(e.target.value as 'UPI' | 'Cash' | 'Card')
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="UPI">UPI / GPay / PhonePe</option>
                    <option value="Cash">Cash</option>
                    <option value="Card">Card / EMI</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-slate-500 dark:text-slate-400">
                    Discount (₹)
                  </label>
                  <input
                    type="number"
                    value={billDiscount}
                    onChange={(e) => setBillDiscount(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <label className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs cursor-pointer">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Include 18% GST Breakdown (HSN 8517)
                </span>
                <input
                  type="checkbox"
                  checked={billGstIncluded}
                  onChange={(e) => setBillGstIncluded(e.target.checked)}
                  className="h-4 w-4 accent-orange-500"
                />
              </label>

              <input
                type="text"
                value={billGiftNote}
                onChange={(e) => setBillGiftNote(e.target.value)}
                placeholder="Complimentary note / accessory (optional)"
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-800 dark:text-orange-200"
              />

              {/* Digital Signatures (Customer & Owner Approval) */}
              <div className="grid gap-3 sm:grid-cols-2 pt-1">
                <SignaturePad
                  label={isMr ? 'ग्राहकाची सही (Sign)' : 'Customer Signature'}
                  value={billCustomerSig}
                  onChange={setBillCustomerSig}
                />
                <SignaturePad
                  label={isMr ? 'ओनर सही (Sushant)' : 'Owner Signature'}
                  value={billOwnerSig}
                  onChange={setBillOwnerSig}
                  defaultStampText="Sushant Jadhav"
                />
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 dark:border-white/10 pt-3">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  Grand Total
                </span>
                <span className="text-2xl font-black text-slate-900 dark:text-white">
                  {formatINR(cartTotal)}
                </span>
              </div>

              <button
                type="submit"
                disabled={cart.length === 0}
                className="w-full rounded-xl bg-orange-500 py-3 text-sm font-extrabold text-white dark:text-slate-950 transition hover:bg-orange-600 dark:hover:bg-orange-400 disabled:opacity-40 cursor-pointer"
              >
                {isMr ? 'सबमिट करून ई-बिल PDF तयार करा' : 'Submit & Create E-Bill PDF'}
              </button>
            </form>

            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/75 p-4 space-y-3 shadow-xs">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {isMr ? 'मागील बिले' : 'Recent Invoices'}
              </h4>
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {shopState.invoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10 p-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        {inv.id} • {inv.customerName}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400">
                        {inv.paymentMode} • {inv.createdAt}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-emerald-600 dark:text-emerald-400">
                        {formatINR(inv.total)}
                      </span>
                      {inv.customerPhone && (
                        <a
                          href={buildWhatsAppLink(
                            `नमस्कार ${inv.customerName}, सुशांत मोबाईल (फलटण) मधून धन्यवाद! तुमचे बिल ${inv.id} रक्कम ${formatINR(inv.total)} (${inv.paymentMode}) तयार आहे.`,
                            inv.customerPhone
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-emerald-100 dark:bg-emerald-500/20 p-1.5 text-emerald-700 dark:text-emerald-300"
                          title="Send on WhatsApp"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => downloadInvoicePdf(inv)}
                        className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-500 cursor-pointer"
                        title="Download PDF E-Bill"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrintState({ mode: 'invoice', invoice: inv })}
                        className="rounded-lg bg-slate-200 dark:bg-white/10 p-1.5 text-slate-800 dark:text-white hover:bg-slate-300 dark:hover:bg-white/20 cursor-pointer"
                        title="Preview / Print Invoice"
                      >
                        <Printer className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: OFFERS, OWNER PIN & BACKUP */}
      {deskTab === 'offers' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/75 p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {isMr ? 'स्टोअरफ्रंट लाईव्ह बॅनर बदला' : 'Live Storefront Banner'}
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={shopState.offerBanner.active}
                  onChange={(e) =>
                    setShopState((prev) => ({
                      ...prev,
                      offerBanner: { ...prev.offerBanner, active: e.target.checked },
                    }))
                  }
                  className="h-4 w-4 accent-orange-500"
                />
                Show Banner
              </label>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-slate-500 dark:text-slate-400">
                  Marathi Headline
                </label>
                <input
                  type="text"
                  value={shopState.offerBanner.titleMr}
                  onChange={(e) =>
                    setShopState((prev) => ({
                      ...prev,
                      offerBanner: { ...prev.offerBanner, titleMr: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-500 dark:text-slate-400">
                  English Headline
                </label>
                <input
                  type="text"
                  value={shopState.offerBanner.titleEn}
                  onChange={(e) =>
                    setShopState((prev) => ({
                      ...prev,
                      offerBanner: { ...prev.offerBanner, titleEn: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-500 dark:text-slate-400">
                  Highlights / Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={shopState.offerBanner.gifts.join(', ')}
                  onChange={(e) =>
                    setShopState((prev) => ({
                      ...prev,
                      offerBanner: {
                        ...prev.offerBanner,
                        gifts: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <form
              onSubmit={handleSavePin}
              className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/75 p-6 space-y-3 shadow-xs"
            >
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-orange-500" />
                {isMr ? 'ओनर लॉगिन PIN बदला' : 'Owner Login PIN'}
              </h3>
              <div className="flex gap-2">
                <input
                  type="password"
                  minLength={4}
                  value={newPinInput}
                  onChange={(e) => setNewPinInput(e.target.value)}
                  placeholder="Enter new 4+ digit PIN"
                  className="flex-1 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                >
                  Update PIN
                </button>
              </div>
              {pinSavedMsg && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> PIN updated!
                </p>
              )}
            </form>

            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/75 p-6 space-y-4 shadow-xs">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {isMr ? 'ग्राहक रिव्ह्यूज व्यवस्थापन' : 'Manage Customer Reviews'}
              </h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {(shopState.reviews ?? []).map((rev) => (
                  <div
                    key={rev.id}
                    className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10 p-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        {rev.customerName} ({rev.rating}★) • {rev.serviceTag}
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 line-clamp-2">
                        {rev.comment}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setShopState((prev) => ({
                          ...prev,
                          reviews: (prev.reviews ?? []).filter((r) => r.id !== rev.id),
                        }))
                      }
                      className="rounded-lg bg-rose-100 dark:bg-rose-500/15 p-1.5 text-rose-600 dark:text-rose-400 cursor-pointer"
                      title="Delete Review"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/75 p-6 space-y-4 shadow-xs">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {isMr ? 'डेटा बॅकअप व रिस्टोअर' : 'Shop Data Backup & Restore'}
              </h3>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  Export JSON Backup
                </button>
                <label className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-800 dark:text-white cursor-pointer">
                  <Upload className="h-4 w-4" />
                  Restore Backup
                  <input
                    type="file"
                    accept="application/json"
                    onChange={handleImportBackup}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={onResetDemo}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-300 dark:border-rose-500/35 bg-rose-50 dark:bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-700 dark:text-rose-300 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Demo Data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {printState && (
        <PrintSlipModal
          mode={printState.mode}
          repairJob={printState.repairJob}
          invoice={printState.invoice}
          onClose={() => setPrintState(null)}
        />
      )}
    </div>
  );
};
