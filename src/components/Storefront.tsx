import React, { useMemo, useState } from 'react';
import {
  Archive,
  Award,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Gift,
  Instagram,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import { REPAIR_SERVICES, SHOP_INFO } from '../data/initialData';
import { STATUS_LABELS, UI_COPY } from '../data/translations';
import {
  CustomerReview,
  ExchangeLead,
  Lang,
  PhoneProduct,
  RepairJob,
  ShopState,
} from '../types';
import { buildWhatsAppLink, formatINR, formatNow, generateId } from '../utils/shopUtils';
import { PhoneVisualMockup } from './PhoneVisualMockup';
import { SushantLogo } from './SushantLogo';

interface StorefrontProps {
  lang: Lang;
  shopState: ShopState;
  onAddRepairBooking: (job: RepairJob) => void;
  onAddExchangeLead: (lead: ExchangeLead) => void;
  onAddReview: (review: CustomerReview) => void;
}

const EXCHANGE_BASE_VALUES: Record<string, Record<string, number>> = {
  Apple: {
    'iPhone 15 / 15 Plus': 44000,
    'iPhone 14 / 14 Pro': 36000,
    'iPhone 13 / 13 Pro': 27500,
    'iPhone 12 / 12 Mini': 18500,
    'iPhone 11': 15000,
    'iPhone XR / XS': 10500,
  },
  Samsung: {
    'Galaxy S24 / S23 Series': 32000,
    'Galaxy S22 / S21 FE': 16000,
    'Galaxy A54 / A55': 14500,
    'Galaxy M / F Series': 7500,
  },
  OnePlus: {
    'OnePlus 12 / 12R': 26000,
    'OnePlus 11 / 11R': 19500,
    'OnePlus Nord CE 3 / 4': 12500,
  },
  Vivo: {
    'Vivo V30 / V29 Pro': 21000,
    'Vivo T3 / Y Series': 8500,
  },
};

export const Storefront: React.FC<StorefrontProps> = ({
  lang,
  shopState,
  onAddRepairBooking,
  onAddExchangeLead,
  onAddReview,
}) => {
  const t = UI_COPY[lang];
  const isMr = lang === 'mr';

  // Repair tracker state
  const [trackerQuery, setTrackerQuery] = useState('SM-1041');
  const [trackedJob, setTrackedJob] = useState<RepairJob | null>(
    shopState.repairs[0] ?? null
  );
  const [trackerSearched, setTrackerSearched] = useState(false);

  // Smartphone catalog filter
  const [brandFilter, setBrandFilter] = useState<string>('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'sold'>('all');
  const [phoneSearch, setPhoneSearch] = useState('');

  // Repair booking modal
  const [repairModalOpen, setRepairModalOpen] = useState(false);
  const [repairForm, setRepairForm] = useState({
    customerName: '',
    phone: '',
    deviceBrand: 'Apple',
    deviceModel: '',
    issue: '',
  });
  const [bookedRepairId, setBookedRepairId] = useState<string | null>(null);

  // Sell / Exchange form state
  const [exBrand, setExBrand] = useState<string>('Apple');
  const [exModel, setExModel] = useState<string>('iPhone 13');
  const [exStorage, setExStorage] = useState<string>('128 GB');
  const [exCondition, setExCondition] = useState<ExchangeLead['condition']>('Good');
  const [exHasBoxBill, setExHasBoxBill] = useState<boolean>(true);
  const [exDealType, setExDealType] = useState<ExchangeLead['dealType']>('Sell for Cash');
  const [exAskingPrice, setExAskingPrice] = useState<string>('28000');
  const [exCustomerName, setExCustomerName] = useState<string>('');
  const [exPhone, setExPhone] = useState<string>('');
  const [exTargetPhone, setExTargetPhone] = useState<string>('');
  const [exNotes, setExNotes] = useState<string>('');
  const [exSubmittedLead, setExSubmittedLead] = useState<ExchangeLead | null>(null);

  // Customer review state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revName, setRevName] = useState('');
  const [revCity, setRevCity] = useState('Phaltan');
  const [revService, setRevService] = useState('iPhone Purchase');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revSubmitted, setRevSubmitted] = useState(false);

  // Direct Complaint / Support WhatsApp state
  const [supportType, setSupportType] = useState('Complaint / Issue');
  const [supportName, setSupportName] = useState('');
  const [supportPhone, setSupportPhone] = useState('');
  const [supportMessage, setSupportMessage] = useState('');

  // Interactive Owner Showcase tab
  const [ownerTab, setOwnerTab] = useState<'sales' | 'repair' | 'exchange' | 'emi'>('sales');

  const filteredPhones = useMemo(() => {
    return shopState.phones.filter((p) => {
      const isSold = Boolean(p.sold) || p.stock <= 0;
      if (availabilityFilter === 'available' && isSold) return false;
      if (availabilityFilter === 'sold' && !isSold) return false;
      const matchesBrand = brandFilter === 'All' || p.brand === brandFilter;
      const q = phoneSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.model.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.storage.toLowerCase().includes(q);
      return matchesBrand && matchesQuery;
    });
  }, [shopState.phones, brandFilter, availabilityFilter, phoneSearch]);

  const handleTrackSearch = (customQuery?: string) => {
    const q = (customQuery ?? trackerQuery).trim().toLowerCase();
    if (customQuery !== undefined) setTrackerQuery(customQuery);
    setTrackerSearched(true);
    if (!q) {
      setTrackedJob(null);
      return;
    }
    const found = shopState.repairs.find(
      (r) =>
        r.id.toLowerCase() === q ||
        r.phone.replace(/\D/g, '').endsWith(q.replace(/\D/g, ''))
    );
    setTrackedJob(found ?? null);
  };

  const estimatedMarketGuide = useMemo(() => {
    const brandMap = EXCHANGE_BASE_VALUES[exBrand] || {};
    const matchedKey = Object.keys(brandMap).find((k) =>
      exModel.toLowerCase().includes(k.split(' ')[1]?.toLowerCase() || '')
    );
    const base = (matchedKey ? brandMap[matchedKey] : Object.values(brandMap)[0]) ?? 12000;
    const storageMult =
      exStorage === '512 GB' ? 1.15 : exStorage === '256 GB' ? 1.08 : exStorage === '64 GB' ? 0.9 : 1;
    const condMult =
      exCondition === 'Flawless'
        ? 1.05
        : exCondition === 'Good'
        ? 0.95
        : exCondition === 'Minor Scratches'
        ? 0.82
        : 0.6;
    const boxBonus = exHasBoxBill ? 1200 : 0;
    return Math.round((base * storageMult * condMult + boxBonus) / 100) * 100;
  }, [exBrand, exModel, exStorage, exCondition, exHasBoxBill]);

  const handleRepairSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repairForm.customerName.trim() || !repairForm.phone.trim() || !repairForm.deviceModel.trim()) {
      return;
    }
    const newId = generateId(
      'SM',
      shopState.repairs.map((r) => r.id)
    );
    const newJob: RepairJob = {
      id: newId,
      customerName: repairForm.customerName.trim(),
      phone: repairForm.phone.trim(),
      deviceBrand: repairForm.deviceBrand,
      deviceModel: repairForm.deviceModel.trim(),
      issue: repairForm.issue.trim() || 'General Diagnosis & Repair',
      checklist: ['Online Booking'],
      status: 'received',
      estimatedCost: 0,
      advancePaid: 0,
      technicianNote: 'Booked via Sushant Mobile Website — awaiting shop drop-off.',
      createdAt: formatNow(),
      estimatedReady: 'Pending Inspection',
      warrantyDays: 90,
    };
    onAddRepairBooking(newJob);
    setBookedRepairId(newId);
    setTrackerQuery(newId);
    setTrackedJob(newJob);

    // Directly open WhatsApp to notify Sushant Mobile
    const waMsg = isMr
      ? `नमस्कार सुशांत मोबाईल! मी ऑनलाईन रिपेअर बुकिंग केले आहे.\nJob ID: ${newId}\nनाव: ${newJob.customerName} (${newJob.phone})\nमोबाईल: ${newJob.deviceBrand} ${newJob.deviceModel}\nसमस्या: ${newJob.issue}`
      : `Hi Sushant Mobile! I booked a repair online.\nJob ID: ${newId}\nName: ${newJob.customerName} (${newJob.phone})\nDevice: ${newJob.deviceBrand} ${newJob.deviceModel}\nIssue: ${newJob.issue}`;
    window.open(buildWhatsAppLink(waMsg), '_blank', 'noopener,noreferrer');
  };

  const handleExchangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exCustomerName.trim() || !exPhone.trim() || !exModel.trim()) return;
    const leadId = generateId(
      'EX',
      shopState.exchangeLeads.map((l) => l.id)
    );
    const created: ExchangeLead = {
      id: leadId,
      customerName: exCustomerName.trim(),
      phone: exPhone.trim(),
      brand: exBrand,
      model: exModel.trim(),
      storage: exStorage,
      condition: exCondition,
      hasBoxBill: exHasBoxBill,
      askingPrice: Number(exAskingPrice) || estimatedMarketGuide,
      estimatedValue: estimatedMarketGuide,
      dealType: exDealType,
      targetPhone: exDealType === 'Exchange / Upgrade' ? exTargetPhone.trim() : undefined,
      notes: exNotes.trim() || undefined,
      status: 'Pending Review',
      createdAt: formatNow(),
    };
    onAddExchangeLead(created);
    setExSubmittedLead(created);

    const waMsg = isMr
      ? `नमस्कार सुशांत मोबाईल! माझ्याकडे ${created.brand} ${created.model} (${created.storage}, स्थिती: ${created.condition}, बॉक्स/बिल: ${created.hasBoxBill ? 'होय' : 'नाही'}) आहे.\nमला हा फोन ${formatINR(created.askingPrice)} ला ${created.dealType === 'Sell for Cash' ? 'विकायचा' : 'एक्सचेंज करायचा'} आहे.\nनाव: ${created.customerName} (${created.phone})`
      : `Hi Sushant Mobile! I want to ${created.dealType === 'Sell for Cash' ? 'sell' : 'exchange'} my ${created.brand} ${created.model} (${created.storage}, ${created.condition}).\nExpected Price: ${formatINR(created.askingPrice)}\nName: ${created.customerName} (${created.phone})`;
    window.open(buildWhatsAppLink(waMsg), '_blank', 'noopener,noreferrer');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    const id = generateId(
      'REV',
      (shopState.reviews ?? []).map((r) => r.id)
    );
    onAddReview({
      id,
      customerName: revName.trim(),
      city: revCity.trim() || 'Phaltan',
      rating: revRating,
      serviceTag: revService,
      comment: revComment.trim(),
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      verified: false,
    });
    setRevName('');
    setRevComment('');
    setRevSubmitted(true);
    setShowReviewForm(false);
  };

  const handleSupportWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;
    const msg = isMr
      ? `नमस्कार सुशांत मोबाईल! [${supportType}]\nनाव: ${supportName || 'ग्राहक'} (${supportPhone || 'N/A'})\nमेसेज: ${supportMessage}`
      : `Hi Sushant Mobile! [${supportType}]\nName: ${supportName || 'Customer'} (${supportPhone || 'N/A'})\nMessage: ${supportMessage}`;
    window.open(buildWhatsAppLink(msg), '_blank', 'noopener,noreferrer');
    setSupportMessage('');
  };

  const handlePhoneWhatsApp = (p: PhoneProduct) => {
    const msg = isMr
      ? `नमस्कार सुशांत मोबाईल! मला ${p.brand} ${p.model} (${p.storage}, ${p.color}) - ${formatINR(p.price)} या फोनबद्दल माहिती हवी आहे.`
      : `Hi Sushant Mobile! I am interested in ${p.brand} ${p.model} (${p.storage}, ${p.color}) listed at ${formatINR(p.price)}. Is it available?`;
    window.open(buildWhatsAppLink(msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-14 pb-20">
      {/* ACTIVE CURRENT SHOP RIBBON */}
      {shopState.offerBanner.active && (
        <section className="relative overflow-hidden rounded-2xl border border-orange-300 dark:border-orange-500/35 bg-gradient-to-r from-orange-50 via-amber-50 to-emerald-50 dark:from-orange-600/20 dark:via-slate-900 dark:to-emerald-600/20 p-4 sm:p-5 shadow-sm dark:shadow-lg">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-0.5 text-[11px] font-extrabold tracking-wider text-white uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                {isMr ? shopState.offerBanner.badgeMr : shopState.offerBanner.badgeEn}
              </span>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                {isMr ? shopState.offerBanner.titleMr : shopState.offerBanner.titleEn}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                {isMr ? shopState.offerBanner.subtitleMr : shopState.offerBanner.subtitleEn}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {shopState.offerBanner.gifts.map((gift) => (
                <span
                  key={gift}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-orange-200 dark:border-orange-400/30 bg-white dark:bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-orange-800 dark:text-orange-200 shadow-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-orange-500 dark:text-orange-400" />
                  {gift}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-white/10 bg-gradient-to-br from-white via-orange-50/40 to-sky-50/60 dark:from-slate-900 dark:via-[#0a0f1d] dark:to-black p-6 sm:p-10 lg:p-12 shadow-xl dark:shadow-2xl">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-orange-400/20 dark:bg-orange-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-sky-400/15 dark:bg-sky-500/15 blur-3xl" />

        <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <SushantLogo variant="banner" />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300 dark:border-sky-400/30 bg-sky-100/80 dark:bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-800 dark:text-sky-300">
                <BadgeCheck className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                {t.heroBadge}
              </span>
            </div>

            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              {t.heroTitle1}{' '}
              <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 dark:from-orange-400 dark:via-amber-400 dark:to-orange-500 bg-clip-text text-transparent">
                {t.heroTitle2}
              </span>{' '}
              {t.heroTitle3}
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {t.heroSub}
            </p>

            {/* Trust Pill Badges */}
            <div className="flex flex-wrap gap-2.5">
              {[t.trust1, t.trust2, t.trust3].map((pill) => (
                <div
                  key={pill}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white/85 dark:bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-xs"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  {pill}
                </div>
              ))}
            </div>

            {/* Primary CTAs */}
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#phones-catalog"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-sm font-bold text-white dark:text-slate-950 shadow-lg shadow-orange-500/25 transition hover:brightness-110"
              >
                <Smartphone className="h-4 w-4" />
                {t.browsePhones}
              </a>
              <a
                href="#sell-exchange-form"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-50 dark:bg-emerald-500/15 px-5 py-3 text-sm font-bold text-emerald-700 dark:text-emerald-300 transition hover:bg-emerald-100 dark:hover:bg-emerald-500/25"
              >
                <RefreshCw className="h-4 w-4" />
                {t.sellYourPhoneCta}
              </a>
              <button
                type="button"
                onClick={() => {
                  setBookedRepairId(null);
                  setRepairModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-sky-300 dark:border-sky-400/40 bg-sky-50 dark:bg-sky-500/15 px-5 py-3 text-sm font-bold text-sky-700 dark:text-sky-200 transition hover:bg-sky-100 dark:hover:bg-sky-500/25 cursor-pointer"
              >
                <Wrench className="h-4 w-4" />
                {t.bookRepair}
              </button>
            </div>
          </div>

          {/* Right Hero Card — Shop Snapshot */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl border border-slate-200 dark:border-white/15 bg-white/95 dark:bg-slate-950/80 p-5 backdrop-blur-xl shadow-xl dark:shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <SushantLogo variant="emblem" />
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      @sushant_mobile
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {isMr ? 'फलटण • सातारा' : 'Phaltan • Satara'}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  {isMr ? 'दुकान सुरू आहे' : 'Open Today'}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl bg-slate-50 dark:bg-white/5 p-3 border border-slate-100 dark:border-transparent">
                  <div className="text-lg font-black text-orange-600 dark:text-orange-400">
                    {shopState.phones.filter((p) => !p.sold && p.stock > 0).length}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    {isMr ? 'उपलब्ध मॉडेल्स' : 'Live Models'}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-white/5 p-3 border border-slate-100 dark:border-transparent">
                  <div className="text-lg font-black text-sky-600 dark:text-sky-400">45m</div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    {isMr ? 'फास्ट रिपेअर' : 'Fast Repair'}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-white/5 p-3 border border-slate-100 dark:border-transparent">
                  <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                    Spot ₹
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    {isMr ? 'सेकंड फोन खरेदी' : 'Used Phone Buy'}
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-orange-200 dark:border-orange-500/25 bg-gradient-to-br from-orange-50 to-amber-50/40 dark:from-orange-500/10 dark:to-transparent p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-orange-700 dark:text-orange-300">
                  <span>{isMr ? 'आजची खास डील' : 'Featured Today'}</span>
                  <Star className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      iPhone 13 • 128 GB
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Battery 91% • 3M Shop Warranty
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-black text-slate-900 dark:text-white">
                      ₹34,500
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 line-through">
                      ₹59,900
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <a
                  href={`tel:${SHOP_INFO.phone}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 dark:bg-white/10 py-2.5 text-xs font-bold text-slate-800 dark:text-white transition hover:bg-slate-200 dark:hover:bg-white/15"
                >
                  <Phone className="h-3.5 w-3.5 text-orange-500 dark:text-orange-400" />
                  {SHOP_INFO.phone}
                </a>
                <a
                  href={buildWhatsAppLink(
                    isMr
                      ? 'नमस्कार सुशांत मोबाईल, मला फोन / रिपेअरबद्दल चौकशी करायची आहे.'
                      : 'Hello Sushant Mobile, I have an inquiry!'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SMARTPHONE CATALOG (LIVE AVAILABLE & SOLD) */}
      <section id="phones-catalog" className="space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              {t.phonesTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.phonesSub}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                value={phoneSearch}
                onChange={(e) => setPhoneSearch(e.target.value)}
                placeholder={isMr ? 'मॉडेल शोधा...' : 'Search model...'}
                className="rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 py-2 pr-3 pl-9 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-orange-500 focus:outline-none"
              />
            </div>

            {(['all', 'available', 'sold'] as const).map((statusOpt) => (
              <button
                key={statusOpt}
                type="button"
                onClick={() => setAvailabilityFilter(statusOpt)}
                className={`rounded-xl px-3 py-2 text-xs font-bold transition cursor-pointer ${
                  availabilityFilter === statusOpt
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                {statusOpt === 'all'
                  ? isMr
                    ? 'सर्व'
                    : 'All'
                  : statusOpt === 'available'
                  ? isMr
                    ? 'उपलब्ध'
                    : 'Available'
                  : isMr
                  ? 'विक्री झालेले (Sold)'
                  : 'Sold'}
              </button>
            ))}

            {['All', 'Apple', 'Samsung', 'OnePlus', 'Vivo'].map((brand) => (
              <button
                key={brand}
                type="button"
                onClick={() => setBrandFilter(brand)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  brandFilter === brand
                    ? 'bg-orange-500 text-white dark:text-slate-950'
                    : 'border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                {brand}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPhones.map((phone) => {
            const isSold = Boolean(phone.sold) || phone.stock <= 0;
            const discountPct = Math.round(
              ((phone.mrp - phone.price) / phone.mrp) * 100
            );
            const approxEmi = Math.round(phone.price / 12);

            return (
              <div
                key={phone.id}
                className={`relative group flex flex-col justify-between rounded-2xl border p-4 shadow-sm transition ${
                  isSold
                    ? 'border-rose-200 dark:border-rose-500/25 bg-slate-50 dark:bg-slate-900/40 opacity-85'
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/75 hover:-translate-y-1 hover:border-orange-400 dark:hover:border-orange-500/45 hover:shadow-xl'
                }`}
              >
                <div>
                  <div className="relative">
                    <PhoneVisualMockup phone={phone} />
                    {isSold && (
                      <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/55 backdrop-blur-[1px]">
                        <span className="-rotate-12 rounded-xl border-2 border-rose-400 bg-rose-600/95 px-5 py-1.5 text-sm font-black tracking-widest text-white uppercase shadow-lg">
                          {isMr ? 'विक्री झाली • SOLD' : 'SOLD OUT'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-slate-100 dark:bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-slate-700 dark:text-slate-200">
                      {phone.condition}
                    </span>
                    {!isSold && discountPct > 0 && (
                      <span className="rounded-full bg-emerald-100 dark:bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                        Save {discountPct}%
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2.5 text-lg font-extrabold text-slate-900 dark:text-white">
                    {phone.model}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {phone.warranty} • {phone.storage} • {phone.color}
                  </p>

                  <ul className="mt-3 space-y-1">
                    {phone.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-orange-500 dark:text-orange-400" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 border-t border-slate-200 dark:border-white/10 pt-4 flex items-center justify-between">
                  <div>
                    <div className="text-xl font-black text-slate-900 dark:text-white">
                      {formatINR(phone.price)}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 dark:text-slate-500 line-through">
                        {formatINR(phone.mrp)}
                      </span>
                      {!isSold && (
                        <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400">
                          EMI ~{formatINR(approxEmi)}/mo
                        </span>
                      )}
                    </div>
                  </div>
                  {isSold ? (
                    <span className="rounded-xl border border-rose-300 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-3.5 py-2 text-xs font-extrabold text-rose-600 dark:text-rose-300">
                      {isMr ? 'विक्री झाली' : 'Sold'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handlePhoneWhatsApp(phone)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500 cursor-pointer"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {isMr ? 'बुक / चौकशी' : 'WhatsApp Buy'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SELL YOUR SECOND-HAND MOBILE TO SUSHANT MOBILE (CUSTOMER ASKING PRICE FORM) */}
      <section
        id="sell-exchange-form"
        className="rounded-3xl border border-emerald-200 dark:border-emerald-500/25 bg-gradient-to-br from-emerald-50/60 via-white to-orange-50/40 dark:from-slate-900 dark:via-[#111525] dark:to-slate-950 p-6 sm:p-8 shadow-sm"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <RefreshCw className="h-3.5 w-3.5" />
              {isMr ? 'सेकंड-हँड मोबाईल विक्री / एक्सचेंज' : 'Sell or Exchange Your Phone'}
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              {t.exchangeTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">{t.exchangeSub}</p>

            <div className="rounded-2xl border border-emerald-300 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                {isMr ? 'अंदाजे मार्केट गाईड किंमत' : 'Reference Market Guide'}
              </div>
              <div className="mt-1 text-3xl font-black text-slate-900 dark:text-white">
                ~ {formatINR(estimatedMarketGuide)}
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                {isMr
                  ? 'तुम्हाला हवी असलेली किंमत उजव्या बाजूच्या फॉर्ममध्ये टाका आणि थेट शॉप मालकाकडे पाठवा किंवा WhatsApp वर विचारा.'
                  : 'Enter your expected selling price on the right to send an offer directly to Sushant Mobile or ask on WhatsApp.'}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleExchangeSubmit}
            className="grid gap-3.5 sm:grid-cols-2 lg:col-span-7"
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isMr ? 'कंपनी (Brand)' : 'Brand'}
              </label>
              <select
                value={exBrand}
                onChange={(e) => setExBrand(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              >
                {['Apple', 'Samsung', 'OnePlus', 'Vivo', 'Oppo / Realme / Xiaomi'].map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isMr ? 'तुमचा मोबाईल मॉडेल *' : 'Exact Phone Model *'}
              </label>
              <input
                type="text"
                required
                value={exModel}
                onChange={(e) => setExModel(e.target.value)}
                placeholder={isMr ? 'उदा. iPhone 13 किंवा Galaxy S23' : 'e.g. iPhone 13 or Galaxy S23'}
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isMr ? 'स्टोरेज' : 'Storage'}
              </label>
              <select
                value={exStorage}
                onChange={(e) => setExStorage(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              >
                {['64 GB', '128 GB', '256 GB', '512 GB'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isMr ? 'फोनची स्थिती' : 'Condition'}
              </label>
              <select
                value={exCondition}
                onChange={(e) =>
                  setExCondition(e.target.value as ExchangeLead['condition'])
                }
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              >
                <option value="Flawless">Flawless (Like New)</option>
                <option value="Good">Good (Normal Use)</option>
                <option value="Minor Scratches">Minor Scratches</option>
                <option value="Screen Issue">Screen / Glass Cracked</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isMr ? 'तुम्हाला किती रुपयांना विकायचा आहे? (₹) *' : 'Your Expected Price (₹) *'}
              </label>
              <input
                type="number"
                required
                value={exAskingPrice}
                onChange={(e) => setExAskingPrice(e.target.value)}
                placeholder="e.g. 28000"
                className="w-full rounded-xl border border-emerald-400 dark:border-emerald-500/40 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm font-bold text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isMr ? 'कॅश विकायचा की एक्सचेंज?' : 'Deal Preference'}
              </label>
              <select
                value={exDealType}
                onChange={(e) => setExDealType(e.target.value as ExchangeLead['dealType'])}
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              >
                <option value="Sell for Cash">
                  {isMr ? 'फक्त विकायचा आहे (Cash / UPI)' : 'Sell for Cash / UPI'}
                </option>
                <option value="Exchange / Upgrade">
                  {isMr ? 'नवीन फोनसाठी एक्सचेंज करायचा आहे' : 'Exchange for Another Phone'}
                </option>
              </select>
            </div>

            {exDealType === 'Exchange / Upgrade' && (
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={exTargetPhone}
                  onChange={(e) => setExTargetPhone(e.target.value)}
                  placeholder={
                    isMr ? 'कोणता फोन घ्यायचा आहे? (उदा. iPhone 15 Pro)' : 'Which phone do you want to upgrade to?'
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
                />
              </div>
            )}

            <div className="sm:col-span-2 flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-950/70 px-3.5 py-2.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {isMr
                  ? 'ओरिजिनल बॉक्स आणि बिल उपलब्ध आहे का?'
                  : 'Original Box & Bill available?'}
              </span>
              <input
                type="checkbox"
                checked={exHasBoxBill}
                onChange={(e) => setExHasBoxBill(e.target.checked)}
                className="h-4 w-4 accent-orange-500 cursor-pointer"
              />
            </div>

            <input
              type="text"
              required
              value={exCustomerName}
              onChange={(e) => setExCustomerName(e.target.value)}
              placeholder={isMr ? 'तुमचे नाव *' : 'Your Name *'}
              className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
            />
            <input
              type="tel"
              required
              value={exPhone}
              onChange={(e) => setExPhone(e.target.value)}
              placeholder={isMr ? 'मोबाईल नंबर *' : 'Mobile Number *'}
              className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
            />

            <div className="sm:col-span-2">
              <input
                type="text"
                value={exNotes}
                onChange={(e) => setExNotes(e.target.value)}
                placeholder={
                  isMr
                    ? 'अतिरिक्त माहिती (बॅटरी हेल्थ %, वॉरंटी, स्क्रॅचेस इ.)'
                    : 'Extra details (Battery %, warranty remaining, scratches, etc.)'
                }
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white dark:text-slate-950 transition hover:bg-orange-600 dark:hover:bg-orange-400 cursor-pointer"
              >
                {isMr ? 'ओनरला सेल ऑफर पाठवा' : 'Send Offer to Shop Owner'}
              </button>
              <a
                href={buildWhatsAppLink(
                  isMr
                    ? `नमस्कार सुशांत मोबाईल! माझ्याकडे ${exBrand} ${exModel} (${exStorage}, स्थिती: ${exCondition}, बॉक्स/बिल: ${exHasBoxBill ? 'होय' : 'नाही'}) आहे. मला हा मोबाईल ${formatINR(Number(exAskingPrice) || estimatedMarketGuide)} ला ${exDealType === 'Sell for Cash' ? 'विकायचा' : 'एक्सचेंज करायचा'} आहे. तुम्ही घेणार का?`
                    : `Hi Sushant Mobile! I want to ${exDealType === 'Sell for Cash' ? 'sell' : 'exchange'} my ${exBrand} ${exModel} (${exStorage}, Condition: ${exCondition}, Box/Bill: ${exHasBoxBill ? 'Yes' : 'No'}). My expected price is ${formatINR(Number(exAskingPrice) || estimatedMarketGuide)}. Are you interested?`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                {isMr ? 'थेट WhatsApp वर विचारा' : 'Ask Directly on WhatsApp'}
              </a>
            </div>

            {exSubmittedLead && (
              <div className="sm:col-span-2 rounded-xl border border-emerald-300 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                {isMr
                  ? `तुमची ऑफर (${exSubmittedLead.id}) सुशांत मोबाईलकडे नोंदवली आहे! आम्ही लवकरच ${exSubmittedLead.phone} वर संपर्क करू.`
                  : `Your sell offer (${exSubmittedLead.id}) has been sent to the Shop Owner! We will contact ${exSubmittedLead.phone} shortly.`}
              </div>
            )}
          </form>
        </div>
      </section>

      {/* LIVE REPAIR STATUS TRACKER */}
      <section
        id="repair-tracker"
        className="rounded-3xl border border-sky-200 dark:border-sky-500/25 bg-white dark:bg-gradient-to-br dark:from-slate-900/95 dark:via-slate-950 dark:to-slate-900 p-6 sm:p-8 shadow-lg dark:shadow-xl"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 dark:bg-sky-500/15 px-3 py-1 text-xs font-bold text-sky-700 dark:text-sky-300">
              <Wrench className="h-3.5 w-3.5" />
              {isMr ? 'ग्राहक सेल्फ-सर्व्हिस' : 'Live Service Counter'}
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              {t.trackerTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">{t.trackerSub}</p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
              <span>{isMr ? 'उदाहरण पहा:' : 'Try Job IDs:'}</span>
              {shopState.repairs.slice(0, 4).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleTrackSearch(r.id)}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition cursor-pointer ${
                    trackedJob?.id === r.id
                      ? 'border-orange-500 bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300'
                      : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                  }`}
                >
                  {r.id}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleTrackSearch();
            }}
            className="flex w-full max-w-md gap-2"
          >
            <input
              type="text"
              value={trackerQuery}
              onChange={(e) => setTrackerQuery(e.target.value)}
              placeholder={t.trackerPlaceholder}
              className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-orange-500 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white dark:text-slate-950 transition hover:bg-orange-600 dark:hover:bg-orange-400 cursor-pointer"
            >
              {t.trackBtn}
            </button>
          </form>
        </div>

        {trackedJob ? (
          <div className="mt-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/80 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="rounded-lg bg-orange-100 dark:bg-orange-500/20 px-2.5 py-1 font-mono text-sm font-bold text-orange-700 dark:text-orange-300">
                    {trackedJob.id}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {trackedJob.deviceBrand} {trackedJob.deviceModel}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {trackedJob.customerName} • {trackedJob.issue}
                </p>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isMr ? 'अंदाजे तयार वेळ' : 'Estimated Ready'}
                </div>
                <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {trackedJob.estimatedReady}
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {(
                ['received', 'diagnosing', 'repairing', 'ready', 'delivered'] as const
              ).map((stepKey) => {
                const info = STATUS_LABELS[stepKey];
                const currentStep = STATUS_LABELS[trackedJob.status].step;
                const isDone = info.step <= currentStep;
                const isCurrent = info.step === currentStep;
                return (
                  <div
                    key={stepKey}
                    className={`rounded-xl border p-3 transition ${
                      isCurrent
                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-500/15'
                        : isDone
                        ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10'
                        : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        0{info.step}
                      </span>
                      <CheckCircle2
                        className={`h-4 w-4 ${
                          isCurrent
                            ? 'text-orange-500 dark:text-orange-400'
                            : isDone
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </div>
                    <div className="mt-1.5 text-xs font-bold text-slate-900 dark:text-white">
                      {isMr ? info.mr : info.en}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-transparent px-4 py-3 text-xs">
              <div className="text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {isMr ? 'टेक्निशियन नोट:' : 'Technician Note:'}
                </span>{' '}
                {trackedJob.technicianNote}
              </div>
              <div className="flex items-center gap-4 font-semibold">
                <span className="text-slate-600 dark:text-slate-300">
                  {isMr ? 'अंदाजे बिल:' : 'Est. Total:'}{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {trackedJob.estimatedCost > 0
                      ? formatINR(trackedJob.estimatedCost)
                      : isMr
                      ? 'तपासणीनंतर'
                      : 'After Diagnosis'}
                  </strong>
                </span>
                {trackedJob.estimatedCost > 0 && (
                  <span className="text-orange-600 dark:text-orange-300">
                    {isMr ? 'बाकी:' : 'Balance:'}{' '}
                    {formatINR(
                      Math.max(0, trackedJob.estimatedCost - trackedJob.advancePaid)
                    )}
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          trackerSearched && (
            <div className="mt-5 rounded-xl border border-amber-300 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
              {isMr
                ? 'या Job ID किंवा मोबाईल नंबरची माहिती सापडली नाही. कृपया पुन्हा तपासा किंवा 9689110602 वर कॉल करा.'
                : 'No repair ticket matched that Job ID or phone number. Please verify or call 9689110602.'}
            </div>
          )
        )}
      </section>

      {/* EXPERT REPAIR RATE CARD & ONLINE BOOKING */}
      <section id="repair-services" className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              {t.repairsTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.repairsSub}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setBookedRepairId(null);
              setRepairModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 dark:bg-sky-500 px-4 py-2.5 text-xs font-extrabold text-white dark:text-slate-950 transition hover:bg-sky-500 dark:hover:bg-sky-400 cursor-pointer"
          >
            <Wrench className="h-4 w-4" />
            {t.bookRepair}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {REPAIR_SERVICES.map((srv) => (
            <div
              key={srv.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/65 p-5 shadow-xs transition hover:border-sky-400"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 dark:bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-700 dark:text-sky-300">
                    <Clock className="h-3 w-3" />
                    {isMr ? srv.etaMr : srv.etaEn}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {srv.warranty} Warranty
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {isMr ? srv.titleMr : srv.titleEn}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {isMr ? srv.descMr : srv.descEn}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 dark:border-white/10 pt-3">
                <span className="text-sm font-extrabold text-orange-600 dark:text-orange-400">
                  {srv.priceRange}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setRepairForm((f) => ({
                      ...f,
                      issue: isMr ? srv.titleMr : srv.titleEn,
                    }));
                    setBookedRepairId(null);
                    setRepairModalOpen(true);
                  }}
                  className="text-xs font-bold text-sky-600 dark:text-sky-300 hover:underline cursor-pointer"
                >
                  {isMr ? 'बुक करा →' : 'Book Now →'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ACCESSORIES */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            {t.accessoriesTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t.accessoriesSub}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shopState.accessories.map((acc) => (
            <div
              key={acc.id}
              className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/70 p-4 shadow-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-orange-500 dark:text-orange-400" />
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {acc.category}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {isMr ? acc.nameMr : acc.name}
                </h3>
                <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {acc.stock > 0
                    ? `${acc.stock} ${isMr ? 'स्टॉकमध्ये उपलब्ध' : 'in stock'}`
                    : isMr
                    ? 'स्टॉक संपला'
                    : 'Out of stock'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-base font-black text-slate-900 dark:text-white">
                  {formatINR(acc.price)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT OWNER & SHOPFRONT SHOWCASE */}
      <section
        id="about-owner"
        className="overflow-hidden rounded-3xl border border-orange-200 dark:border-orange-500/25 bg-white dark:bg-slate-900/80 shadow-lg"
      >
        <div className="grid lg:grid-cols-12 lg:items-center">
          <div className="relative lg:col-span-5 bg-gradient-to-b from-slate-900 via-slate-950 to-black flex items-center justify-center p-3 sm:p-4">
            <div className="relative w-full max-w-[340px] lg:max-w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
              <img
                src="/images/sushant-owner-shop.jpg"
                alt="Sushant Jadhav outside Sushant Mobile shop in Phaltan"
                className="w-full h-auto block"
              />
              <div className="bg-gradient-to-t from-black via-black/90 to-black/70 px-4 py-3 text-white border-t border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-black leading-tight">Sushant Jadhav</h3>
                    <p className="text-[11px] text-slate-300">
                      Sushant Mobile • Near Bank of India, Phaltan
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white shrink-0">
                    <UserCheck className="h-3 w-3" />
                    {isMr ? 'ओनर' : 'Owner'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-7 lg:col-span-7 flex flex-col justify-between gap-4">
            {/* Top Brand & Reach Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-white/10 pb-3.5">
              <SushantLogo variant="compact" />
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-pink-50 dark:bg-pink-500/15 px-2.5 py-1 text-[11px] font-bold text-pink-700 dark:text-pink-300 border border-pink-200 dark:border-pink-500/30">
                  <Instagram className="h-3 w-3" />
                  56.7K+ Views
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 dark:bg-sky-500/15 px-2.5 py-1 text-[11px] font-bold text-sky-700 dark:text-sky-300">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {isMr ? 'विश्वासार्ह दुकान' : 'Verified Store'}
                </span>
              </div>
            </div>

            {/* Headline & Bio */}
            <div className="space-y-2">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                {isMr
                  ? 'सुशांत जाधव — तुमचा विश्वासू iPhone आणि रिपेअर एक्सपर्ट'
                  : 'Meet Sushant Jadhav — Your Trusted iPhone & Repair Specialist'}
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                {isMr
                  ? 'सुशांत मोबाईलमध्ये प्रत्येक ग्राहकाला १००% ओरिजिनल प्रोडक्ट्स, पारदर्शक रिपेअर सर्व्हिस आणि योग्य किंमत मिळते. नवे व सेकंड-हँड मोबाईल, Bajaj Finserv फायनान्स आणि स्पॉट एक्सचेंज एकाच छताखाली.'
                  : 'At Sushant Mobile, every smartphone is 32-point quality checked and repaired right in front of you with genuine parts, Bajaj Finserv EMI, and instant spot exchange.'}
              </p>
            </div>

            {/* Interactive Specialty Tabs + Visual iPhone Spotlight */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-950/75 p-4 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'sales', labelEn: 'iPhone & 5G Sales', labelMr: 'iPhone व 5G विक्री' },
                    { id: 'repair', labelEn: 'Expert Repair', labelMr: 'एक्सपर्ट रिपेअर' },
                    { id: 'exchange', labelEn: 'Spot Exchange', labelMr: 'स्पॉट एक्सचेंज' },
                    { id: 'emi', labelEn: 'Bajaj Finserv EMI', labelMr: 'Bajaj EMI फायनान्स' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setOwnerTab(tab.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                      ownerTab === tab.id
                        ? 'bg-orange-500 text-white shadow-xs'
                        : 'bg-white dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-orange-400'
                    }`}
                  >
                    {isMr ? tab.labelMr : tab.labelEn}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 p-3.5">
                {/* Stylized iPhone Pro Visual */}
                <div className="relative flex h-24 w-16 shrink-0 flex-col justify-between rounded-2xl border-2 border-slate-700 bg-gradient-to-br from-slate-800 via-zinc-900 to-black p-2 shadow-lg">
                  <div className="grid h-7 w-7 grid-cols-2 gap-0.5 rounded-lg border border-white/15 bg-black p-1">
                    <div className="rounded-full bg-slate-700" />
                    <div className="rounded-full bg-slate-700" />
                    <div className="rounded-full bg-slate-700" />
                    <div className="m-auto h-1.5 w-1.5 rounded-full bg-amber-300" />
                  </div>
                  <div className="text-center text-[7px] font-black tracking-widest text-orange-400 uppercase">
                    iPhone
                  </div>
                </div>

                <div className="flex-1 space-y-1 text-center sm:text-left">
                  {ownerTab === 'sales' && (
                    <>
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {isMr
                          ? 'नवे व सर्टिफाईड सेकंड-हँड iPhones & Androids'
                          : 'Brand New & Certified Pre-Owned iPhones & 5G Phones'}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {isMr
                          ? '३२-पॉइंट टेस्टेड, ओरिजिनल बॅटरी हेल्थ, बिल/बॉक्स आणि ३ ते १२ महिन्यांची खात्रीशीर वॉरंटी.'
                          : '32-point inspected devices with verified battery health, original accessories, and shop warranty.'}
                      </p>
                    </>
                  )}
                  {ownerTab === 'repair' && (
                    <>
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {isMr
                          ? '४५ मिनिटांत Express डिस्प्ले, बॅटरी व IC रिपेअर'
                          : '45-Min Express Display, Battery & Motherboard IC Repair'}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {isMr
                          ? 'True Tone डिस्प्ले, Face ID, बॅक ग्लास लेझर रिपेअर आणि पाण्यात पडलेल्या फोनची सुरक्षित दुरुस्ती.'
                          : 'True Tone programming, Face ID recovery, laser back-glass repair, and live online status tracking.'}
                      </p>
                    </>
                  )}
                  {ownerTab === 'exchange' && (
                    <>
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {isMr
                          ? 'जुन्या मोबाईलसाठी सर्वाधिक किंमत व त्वरित कॅश / अपग्रेड'
                          : 'Highest Spot Value for Your Old Smartphone'}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {isMr
                          ? 'फक्त ५ मिनिटांत तपासणी करून कॅश पेमेंट किंवा नवीन iPhone साठी थेट एक्सचेंज मिळवा.'
                          : '5-minute inspection at the counter — walk out with instant UPI/cash or upgrade to your dream iPhone.'}
                      </p>
                    </>
                  )}
                  {ownerTab === 'emi' && (
                    <>
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {isMr
                          ? 'Bajaj Finserv झिरो-डाउन आणि सोपे मासिक हप्ते'
                          : 'Bajaj Finserv Easy EMI & Zero-Down Finance'}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {isMr
                          ? 'आधार, पॅन आणि बँक तपशिलावर झटपट अप्रूव्हल — फलटणमधील ग्राहकांसाठी खास सुलभ EMI.'
                          : 'Instant paperless approval on Aadhaar & PAN card right inside Sushant Mobile, Phaltan.'}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Brands & Services Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px] font-bold">
              {[
                { label: 'Apple iPhone', sub: 'Specialist', color: 'text-slate-900 dark:text-white' },
                { label: 'Samsung & 5G', sub: 'Flagship Deals', color: 'text-sky-600 dark:text-sky-400' },
                { label: 'OnePlus & Vivo', sub: 'Best Exchange', color: 'text-emerald-600 dark:text-emerald-400' },
                { label: 'Genuine Parts', sub: 'Warranty Card', color: 'text-orange-600 dark:text-orange-400' },
              ].map((b) => (
                <div
                  key={b.label}
                  className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-2.5 py-2"
                >
                  <div className={b.color}>{b.label}</div>
                  <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    {b.sub}
                  </div>
                </div>
              ))}
            </div>

            {/* Compact Shop Location & Google Maps Card */}
            <div className="grid gap-3 sm:grid-cols-12 items-center rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/75 p-3">
              <div className="sm:col-span-7 h-36 w-full overflow-hidden rounded-xl border border-slate-200 dark:border-white/10 bg-slate-200 dark:bg-slate-900">
                <iframe
                  title="Sushant Mobile Phaltan Location"
                  src="https://maps.google.com/maps?q=Bank%20Of%20India%20Phaltan%20415523&t=&z=16&ie=UTF8&iwloc=&output=embed"
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <div className="sm:col-span-5 space-y-2 px-1">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                  <MapPin className="h-4 w-4 shrink-0 text-orange-500" />
                  {isMr ? 'दुकानाचा पत्ता (Phaltan)' : 'Shop Location (Phaltan)'}
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {isMr ? SHOP_INFO.addressMr : SHOP_INFO.addressEn}
                </p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Sushant+Mobile+Near+Bank+Of+India+Phaltan+415523"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-sky-500"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  {isMr ? 'Google Map वर पहा' : 'Open in Google Maps'}
                </a>
              </div>
            </div>

            {/* Direct Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <a
                href={buildWhatsAppLink(
                  isMr
                    ? 'नमस्कार सुशांत दादा! मला सुशांत मोबाईलमधून फोन / रिपेअर / EMI बद्दल विचारायचे आहे.'
                    : 'Hello Sushant! I visited your website and want to inquire about a phone / repair / EMI.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                {isMr ? 'ओनरशी WhatsApp वर बोला' : 'Chat with Owner on WhatsApp'}
              </a>
              <a
                href={`tel:${SHOP_INFO.phone}`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-5 py-2.5 text-xs font-bold text-slate-800 dark:text-white transition hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <Phone className="h-4 w-4 text-orange-500" />
                {SHOP_INFO.phone}
              </a>
              <a
                href="#phones-catalog"
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500/15 px-4 py-2.5 text-xs font-extrabold text-orange-700 dark:text-orange-300 transition hover:bg-orange-500/25"
              >
                <Smartphone className="h-4 w-4" />
                {isMr ? 'स्टॉक पहा' : 'View Live Stock'}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER REVIEWS SECTION */}
      <section id="customer-reviews" className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 dark:bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-800 dark:text-amber-300">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              {((shopState.reviews ?? []).reduce((s, r) => s + r.rating, 0) /
                Math.max(1, (shopState.reviews ?? []).length)).toFixed(1)}{' '}
              / 5.0 ({(shopState.reviews ?? []).length}{' '}
              {isMr ? 'रिव्ह्यूज' : 'Reviews'})
            </div>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              {t.reviewsTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t.reviewsSub}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setRevSubmitted(false);
              setShowReviewForm((v) => !v);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-extrabold text-white dark:text-slate-950 transition hover:bg-orange-600 cursor-pointer"
          >
            <Star className="h-4 w-4" />
            {isMr ? 'तुमचा रिव्ह्यू लिहा' : 'Write a Review'}
          </button>
        </div>

        {revSubmitted && (
          <div className="rounded-xl border border-emerald-300 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 p-3.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {isMr
              ? 'तुमच्या रिव्ह्यूसाठी धन्यवाद! तुमचा अभिप्राय पेजवर जोडला गेला आहे.'
              : 'Thank you for your review! It is now visible on Sushant Mobile.'}
          </div>
        )}

        {showReviewForm && (
          <form
            onSubmit={handleReviewSubmit}
            className="grid gap-3 rounded-2xl border border-orange-300 dark:border-orange-500/35 bg-white dark:bg-slate-900 p-5 sm:grid-cols-4 shadow-sm"
          >
            <input
              type="text"
              required
              value={revName}
              onChange={(e) => setRevName(e.target.value)}
              placeholder={isMr ? 'तुमचे नाव *' : 'Your Name *'}
              className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={revCity}
              onChange={(e) => setRevCity(e.target.value)}
              placeholder={isMr ? 'गाव / शहर (फलटण)' : 'City / Area'}
              className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <select
              value={revService}
              onChange={(e) => setRevService(e.target.value)}
              className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            >
              <option value="iPhone Purchase">iPhone / Phone Purchase</option>
              <option value="Repair Service">Repair Service</option>
              <option value="Old Phone Exchange">Old Phone Exchange</option>
              <option value="Accessories">Accessories</option>
            </select>
            <select
              value={revRating}
              onChange={(e) => setRevRating(Number(e.target.value))}
              className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            >
              <option value={5}>★★★★★ (5 Stars)</option>
              <option value={4}>★★★★☆ (4 Stars)</option>
              <option value={3}>★★★☆☆ (3 Stars)</option>
              <option value={2}>★★☆☆☆ (2 Stars)</option>
              <option value={1}>★☆☆☆☆ (1 Star)</option>
            </select>
            <textarea
              rows={2}
              required
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder={
                isMr
                  ? 'सुशांत मोबाईलची सर्व्हिस व क्वालिटी कशी वाटली ते लिहा...'
                  : 'Share your experience with Sushant Mobile...'
              }
              className="sm:col-span-3 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 py-2 text-xs font-extrabold text-white hover:bg-emerald-500 cursor-pointer"
            >
              {isMr ? 'रिव्ह्यू सबमिट करा' : 'Post Review'}
            </button>
          </form>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          {(shopState.reviews ?? []).map((rev) => (
            <div
              key={rev.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/75 p-5 space-y-3 shadow-xs"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <span className="rounded-full bg-sky-100 dark:bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                    {rev.serviceTag}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  “{rev.comment}”
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 dark:border-white/10 pt-3 text-xs">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                    {rev.customerName}
                    {rev.verified && (
                      <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {rev.city}
                  </div>
                </div>
                <span className="text-[11px] text-slate-400">{rev.createdAt}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* DIRECT COMPLAINT / SUPPORT / INQUIRY -> WHATSAPP */}
      <section className="rounded-3xl border border-emerald-200 dark:border-emerald-500/25 bg-emerald-50/50 dark:bg-emerald-950/15 p-6 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-2 lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-0.5 text-[11px] font-bold text-white">
              <MessageCircle className="h-3.5 w-3.5" />
              {isMr ? 'डायरेक्ट WhatsApp सपोर्ट' : 'Direct WhatsApp Desk'}
            </span>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
              {isMr
                ? 'कोणतीही तक्रार, वॉरंटी किंवा चौकशी? थेट WhatsApp वर पाठवा!'
                : 'Any Complaint, Warranty Help, or Question? Send Straight to WhatsApp!'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isMr
                ? 'सबमिट करताच तुमचा मेसेज थेट सुशांत मोबाईलच्या WhatsApp (9689110602) वर जातो.'
                : 'Submitting immediately opens WhatsApp directly to Sushant Mobile (9689110602) with your message.'}
            </p>
          </div>

          <form
            onSubmit={handleSupportWhatsApp}
            className="grid gap-3 sm:grid-cols-3 lg:col-span-7"
          >
            <select
              value={supportType}
              onChange={(e) => setSupportType(e.target.value)}
              className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2.5 text-xs text-slate-900 dark:text-white"
            >
              <option value="Complaint / Issue">
                {isMr ? 'तक्रार / सर्व्हिस इश्यू' : 'Complaint / Service Issue'}
              </option>
              <option value="Warranty Support">
                {isMr ? 'वॉरंटी मदत' : 'Warranty Support'}
              </option>
              <option value="Phone Availability">
                {isMr ? 'फोन उपलब्धता चौकशी' : 'Phone Availability'}
              </option>
              <option value="EMI / Finance Query">
                {isMr ? 'EMI / फायनान्स माहिती' : 'EMI / Finance Query'}
              </option>
            </select>
            <input
              type="text"
              value={supportName}
              onChange={(e) => setSupportName(e.target.value)}
              placeholder={isMr ? 'तुमचे नाव' : 'Your Name'}
              className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2.5 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="tel"
              value={supportPhone}
              onChange={(e) => setSupportPhone(e.target.value)}
              placeholder={isMr ? 'मोबाईल नंबर' : 'Phone Number'}
              className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2.5 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              required
              value={supportMessage}
              onChange={(e) => setSupportMessage(e.target.value)}
              placeholder={
                isMr
                  ? 'तुमची तक्रार किंवा प्रश्न येथे लिहा...'
                  : 'Write your complaint, warranty note, or question...'
              }
              className="sm:col-span-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2.5 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-500 cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              {isMr ? 'WhatsApp ला पाठवा' : 'Send on WhatsApp'}
            </button>
          </form>
        </div>
      </section>

      {/* PREVIOUS OFFERS ARCHIVE (Expired Festival Ads like Aug 15 & Diwali) */}
      <section
        id="previous-offers"
        className="rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-slate-900/50 p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-slate-200 dark:bg-white/10 p-2.5 text-slate-700 dark:text-slate-300">
            <Archive className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
              {t.previousOffersTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              {t.previousOffersSub}
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {shopState.previousOffers.map((prev) => (
            <div
              key={prev.id}
              className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-950/70 p-5 space-y-3 opacity-90"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 dark:bg-white/10 px-3 py-0.5 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  <Gift className="h-3.5 w-3.5 text-slate-500" />
                  {isMr ? prev.dateLabelMr : prev.dateLabelEn}
                </span>
                <span className="rounded-full bg-rose-100 dark:bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300 uppercase">
                  {isMr ? 'संपलेली ऑफर' : 'Ended'}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {isMr ? prev.titleMr : prev.titleEn}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {isMr ? prev.descriptionMr : prev.descriptionEn}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {prev.highlights.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SHOP FOOTER & LOCATION */}
      <footer className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/80 p-6 sm:p-8 shadow-sm">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <SushantLogo variant="emblem" />
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {SHOP_INFO.name}
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {isMr ? SHOP_INFO.taglineMr : SHOP_INFO.taglineEn}
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="font-bold text-slate-900 dark:text-white">
              {t.visitUsTitle}
            </div>
            <p className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-500 dark:text-orange-400" />
              {isMr ? SHOP_INFO.addressMr : SHOP_INFO.addressEn}
            </p>
            <p className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <Clock className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
              {isMr ? SHOP_INFO.hoursMr : SHOP_INFO.hoursEn}
            </p>
            <p className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <Award className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              {isMr
                ? 'खरेदी, विक्री, एक्सचेंज आणि एक्सपर्ट रिपेअर'
                : 'Buy • Sell • Exchange • Expert Chip-Level Repair'}
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {isMr ? 'थेट संपर्क करा' : 'Direct Connect'}
            </div>
            <a
              href={`tel:${SHOP_INFO.phone}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-extrabold text-white dark:text-slate-950 transition hover:bg-orange-600 dark:hover:bg-orange-400"
            >
              <Phone className="h-4 w-4" />
              {t.callNow}
            </a>
            <a
              href={`https://instagram.com/${SHOP_INFO.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-pink-300 dark:border-pink-500/30 bg-pink-50 dark:bg-pink-500/10 px-4 py-2.5 text-xs font-bold text-pink-700 dark:text-pink-300 transition hover:bg-pink-100 dark:hover:bg-pink-500/20"
            >
              <Instagram className="h-4 w-4" />
              @{SHOP_INFO.instagram}
            </a>
          </div>
        </div>
      </footer>

      {/* ONLINE REPAIR BOOKING MODAL */}
      {repairModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {isMr ? 'ऑनलाईन रिपेअर बुकिंग' : 'Book Express Repair'}
              </h3>
              <button
                type="button"
                onClick={() => setRepairModalOpen(false)}
                className="rounded-lg p-1 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {bookedRepairId ? (
              <div className="mt-5 space-y-4 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500 dark:text-emerald-400" />
                <h4 className="text-xl font-black text-slate-900 dark:text-white">
                  {isMr ? 'रिपेअर तिकीट तयार झाले!' : 'Repair Ticket Created!'}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Job ID:{' '}
                  <span className="rounded bg-orange-100 dark:bg-orange-500/20 px-2 py-0.5 font-mono font-bold text-orange-700 dark:text-orange-300">
                    {bookedRepairId}
                  </span>
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isMr
                    ? 'हा Job ID तुम्ही लाईव्ह ट्रॅकरमध्ये वापरू शकता आणि दुकान डेस्कवर पण सेव्ह झाला आहे.'
                    : 'Your ticket is now live in the Owner Desk and Repair Tracker.'}
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <a
                    href={buildWhatsAppLink(
                      `Hi Sushant Mobile, I booked repair Job ID ${bookedRepairId} for ${repairForm.deviceBrand} ${repairForm.deviceModel} (${repairForm.issue}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setRepairModalOpen(false)}
                    className="rounded-xl bg-slate-100 dark:bg-white/10 px-4 py-2.5 text-xs font-bold text-slate-800 dark:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRepairSubmit} className="mt-4 space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={repairForm.customerName}
                    onChange={(e) =>
                      setRepairForm({ ...repairForm, customerName: e.target.value })
                    }
                    placeholder={isMr ? 'ग्राहकाचे नाव' : 'Customer Name'}
                    className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-orange-500 focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    value={repairForm.phone}
                    onChange={(e) =>
                      setRepairForm({ ...repairForm, phone: e.target.value })
                    }
                    placeholder={isMr ? 'मोबाईल नंबर' : 'Phone Number'}
                    className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <select
                    value={repairForm.deviceBrand}
                    onChange={(e) =>
                      setRepairForm({ ...repairForm, deviceBrand: e.target.value })
                    }
                    className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
                  >
                    <option value="Apple">Apple iPhone</option>
                    <option value="Samsung">Samsung</option>
                    <option value="OnePlus">OnePlus</option>
                    <option value="Vivo">Vivo</option>
                    <option value="Other">Other Android</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={repairForm.deviceModel}
                    onChange={(e) =>
                      setRepairForm({ ...repairForm, deviceModel: e.target.value })
                    }
                    placeholder={isMr ? 'मॉडेल (उदा. iPhone 14)' : 'Model (e.g. iPhone 14)'}
                    className="rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <textarea
                  rows={3}
                  value={repairForm.issue}
                  onChange={(e) =>
                    setRepairForm({ ...repairForm, issue: e.target.value })
                  }
                  placeholder={
                    isMr
                      ? 'काय प्रॉब्लेम आहे ते लिहा (उदा. स्क्रीन क्रॅक, बॅटरी, चार्जिंग...)'
                      : 'Describe the issue (screen cracked, battery drain, charging, water damage...)'
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-orange-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-orange-500 py-3 text-sm font-extrabold text-white dark:text-slate-950 transition hover:bg-orange-600 dark:hover:bg-orange-400 cursor-pointer"
                >
                  {isMr ? 'रिपेअर तिकीट कन्फर्म करा' : 'Confirm Repair Ticket'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
