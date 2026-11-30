import { useEffect, useState } from 'react';
import {
  Globe,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Moon,
  Phone,
  Store,
  Sun,
  X,
} from 'lucide-react';
import { ShopDesk } from './components/ShopDesk';
import { Storefront } from './components/Storefront';
import { SushantLogo } from './components/SushantLogo';
import { INITIAL_SHOP_STATE, SHOP_INFO } from './data/initialData';
import { UI_COPY } from './data/translations';
import {
  CustomerReview,
  ExchangeLead,
  Lang,
  RepairJob,
  ShopState,
  Theme,
} from './types';
import { buildWhatsAppLink } from './utils/shopUtils';

const STORAGE_KEY = 'sushant_mobile_shop_v2';
const THEME_KEY = 'sushant_mobile_theme';

export function App() {
  const [lang, setLang] = useState<Lang>('mr');
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  const [isOwnerAuthenticated, setIsOwnerAuthenticated] = useState(false);
  const [activeMode, setActiveMode] = useState<'storefront' | 'desk'>('storefront');
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const [shopState, setShopState] = useState<ShopState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ShopState>;
        return {
          ...INITIAL_SHOP_STATE,
          ...parsed,
          reviews: parsed.reviews ?? INITIAL_SHOP_STATE.reviews,
          previousOffers: parsed.previousOffers ?? INITIAL_SHOP_STATE.previousOffers,
        };
      }
    } catch {
      // Fallback
    }
    return INITIAL_SHOP_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(shopState));
    } catch {
      // ignore
    }
  }, [shopState]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const t = UI_COPY[lang];
  const isMr = lang === 'mr';

  const handleAddRepairBooking = (job: RepairJob) => {
    setShopState((prev) => ({
      ...prev,
      repairs: [job, ...prev.repairs],
    }));
  };

  const handleAddExchangeLead = (lead: ExchangeLead) => {
    setShopState((prev) => ({
      ...prev,
      exchangeLeads: [lead, ...prev.exchangeLeads],
    }));
  };

  const handleAddReview = (review: CustomerReview) => {
    setShopState((prev) => ({
      ...prev,
      reviews: [review, ...(prev.reviews ?? [])],
    }));
  };

  const handleResetDemo = () => {
    setShopState(INITIAL_SHOP_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleOwnerLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === (shopState.ownerPin || '1234')) {
      setIsOwnerAuthenticated(true);
      setActiveMode('desk');
      setLoginModalOpen(false);
      setPinInput('');
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleLogout = () => {
    setIsOwnerAuthenticated(false);
    setActiveMode('storefront');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#060913] dark:text-slate-100 transition-colors duration-200">
      {/* Top Sticky Navbar */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#060913]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveMode('storefront')}
            className="text-left cursor-pointer"
          >
            <SushantLogo variant="compact" />
          </button>

          {/* Navigation: Public sees Storefront + Owner Login; Logged-in Owner sees Storefront + Owner Desk */}
          <div className="flex items-center gap-2">
            {isOwnerAuthenticated ? (
              <nav className="flex items-center rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-900/90 p-1">
                <button
                  type="button"
                  onClick={() => setActiveMode('storefront')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    activeMode === 'storefront'
                      ? 'bg-orange-500 text-white dark:text-slate-950 shadow'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Store className="h-3.5 w-3.5" />
                  <span>{t.storefrontTab}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMode('desk')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    activeMode === 'desk'
                      ? 'bg-sky-600 text-white shadow'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>{t.ownerDeskTab}</span>
                </button>
              </nav>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPinError(false);
                  setLoginModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 transition hover:border-orange-500 hover:text-orange-600 dark:hover:text-orange-400 cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5 text-orange-500" />
                {t.ownerLoginBtn}
              </button>
            )}
          </div>

          {/* Right Controls: Theme Toggle, Language Toggle, Call / Logout */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 transition hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              title="Toggle Light / Dark Theme"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-slate-700" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Light</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'mr' ? 'en' : 'mr'))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 transition hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              title="Switch Marathi / English"
            >
              <Globe className="h-3.5 w-3.5 text-orange-500" />
              {lang === 'mr' ? 'EN' : 'मराठी'}
            </button>

            {isOwnerAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 dark:bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-200 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.logoutBtn}</span>
              </button>
            ) : (
              <a
                href={`tel:${SHOP_INFO.phone}`}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-orange-500"
              >
                <Phone className="h-3.5 w-3.5 text-orange-400" />
                {SHOP_INFO.phone}
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:pt-8">
        {activeMode === 'desk' && isOwnerAuthenticated ? (
          <ShopDesk
            lang={lang}
            shopState={shopState}
            setShopState={setShopState}
            onResetDemo={handleResetDemo}
          />
        ) : (
          <Storefront
            lang={lang}
            shopState={shopState}
            onAddRepairBooking={handleAddRepairBooking}
            onAddExchangeLead={handleAddExchangeLead}
            onAddReview={handleAddReview}
          />
        )}
      </main>

      {/* FLOATING WHATSAPP DIRECT CHAT BUTTON (Public Storefront) */}
      {activeMode === 'storefront' && (
        <a
          href={buildWhatsAppLink(
            isMr
              ? 'नमस्कार सुशांत मोबाईल! मला मोबाईल खरेदी / रिपेअर / एक्सचेंज बद्दल माहिती हवी आहे.'
              : 'Hello Sushant Mobile! I need assistance regarding a phone / repair / exchange.'
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="no-print fixed right-4 bottom-4 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-xs font-extrabold text-white shadow-xl shadow-emerald-600/30 transition hover:scale-105 hover:bg-emerald-500"
          aria-label="WhatsApp Sushant Mobile"
        >
          <MessageCircle className="h-4 w-4" />
          <span>{isMr ? 'WhatsApp मदत' : 'WhatsApp Shop'}</span>
        </a>
      )}

      {/* OWNER LOGIN MODAL */}
      {loginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-orange-500" />
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {isMr ? 'सुशांत मोबाईल — ओनर लॉगिन' : 'Sushant Mobile — Owner Login'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLoginModalOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleOwnerLoginSubmit} className="mt-4 space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {isMr
                  ? 'रोजचा मोबाईल स्टॉक अपडेट करण्यासाठी, SOLD मार्क करण्यासाठी व बिलिंगसाठी ओनर PIN टाका.'
                  : 'Enter your Owner PIN to add/remove daily phones, mark SOLD, manage repairs & generate bills.'}
              </p>
              <input
                type="password"
                autoFocus
                required
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
                placeholder={isMr ? 'ओनर PIN टाका' : 'Enter Owner PIN'}
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-center text-lg font-bold tracking-widest text-slate-900 dark:text-white focus:border-orange-500 focus:outline-none"
              />
              {pinError && (
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 text-center">
                  {isMr ? 'चुकीचा PIN! पुन्हा प्रयत्न करा.' : 'Incorrect PIN. Please try again.'}
                </p>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-orange-500 py-3 text-sm font-extrabold text-white transition hover:bg-orange-600 cursor-pointer"
              >
                {isMr ? 'ओनर डेस्क उघडा' : 'Unlock Owner Desk'}
              </button>
              <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
                Demo PIN: <code className="font-mono font-bold text-orange-600 dark:text-orange-400">1234</code> (can be changed inside Owner Desk)
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
