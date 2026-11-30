import { SHOP_INFO } from '../data/initialData';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppLink(message: string, targetPhone?: string): string {
  const cleanDigits = (targetPhone || SHOP_INFO.whatsappNumber).replace(/\D/g, '');
  const phoneWithCountry =
    cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
  return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(message)}`;
}

export function generateId(prefix: string, existingIds: string[]): string {
  const nums = existingIds
    .map((id) => {
      const m = id.match(/(\d+)$/);
      return m ? parseInt(m[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length > 0 ? Math.max(...nums) : 1000) + 1;
  return `${prefix}-${next}`;
}

export function formatNow(): string {
  return new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
