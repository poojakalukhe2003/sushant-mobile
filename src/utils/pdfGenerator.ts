import { jsPDF } from 'jspdf';
import { SHOP_INFO } from '../data/initialData';
import { Invoice, RepairJob } from '../types';
import { formatINR } from './shopUtils';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates an A4 E-Bill PDF using high-DPI Canvas rendering (preserves English & Marathi text + digital signatures cleanly).
 */
export async function downloadInvoicePdf(invoice: Invoice): Promise<void> {
  const width = 1240;
  const height = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // White background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Header Banner
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, width, 220);

  ctx.fillStyle = '#f97316';
  ctx.fillRect(0, 220, width, 8);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 48px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SUSHANT MOBILE', 64, 92);

  ctx.fillStyle = '#fb923c';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('iPhone & Android Specialist  •  Buy | Sell | Exchange | Repair', 64, 132);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${SHOP_INFO.addressEn}  |  Mob: +91 ${SHOP_INFO.phone}`, 64, 174);

  // Badge on right of header
  ctx.fillStyle = '#f97316';
  drawRoundedRect(ctx, width - 350, 56, 286, 98, 16);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(invoice.gstIncluded ? 'TAX E-INVOICE' : 'RETAIL E-BILL', width - 207, 98);
  ctx.font = '700 20px monospace';
  ctx.fillText(invoice.id, width - 207, 134);
  ctx.textAlign = 'left';

  // Meta Info Boxes (Date, Day, Sold By, Payment)
  let y = 268;
  ctx.fillStyle = '#f8fafc';
  drawRoundedRect(ctx, 64, y, width - 128, 140, 18);
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.stroke();

  const col1 = 92;
  const col2 = 470;
  const col3 = 860;

  ctx.fillStyle = '#64748b';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('BILLED TO CUSTOMER', col1, y + 36);
  ctx.fillText('SALE DATE & DAY', col2, y + 36);
  ctx.fillText('SOLD BY / PAYMENT', col3, y + 36);

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 24px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
  ctx.fillText(invoice.customerName, col1, y + 72);
  ctx.fillText(`${invoice.saleDate || invoice.createdAt}`, col2, y + 72);
  ctx.fillText(invoice.soldBy || 'Sushant Jadhav', col3, y + 72);

  ctx.fillStyle = '#475569';
  ctx.font = '600 19px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
  ctx.fillText(
    `${invoice.customerPhone || 'Walk-in'}${invoice.customerAddress ? ` • ${invoice.customerAddress}` : ''}`,
    col1,
    y + 108
  );
  ctx.fillText(invoice.saleDay || 'Shop Counter Sale', col2, y + 108);
  ctx.fillText(`Paid via: ${invoice.paymentMode}`, col3, y + 108);

  // Items Table
  y += 180;
  ctx.fillStyle = '#0f172a';
  drawRoundedRect(ctx, 64, y, width - 128, 56, 12);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('#', 88, y + 35);
  ctx.fillText('ITEM DESCRIPTION & IMEI / SERIAL', 140, y + 35);
  ctx.textAlign = 'center';
  ctx.fillText('QTY', 790, y + 35);
  ctx.textAlign = 'right';
  ctx.fillText('RATE', 970, y + 35);
  ctx.fillText('AMOUNT', width - 92, y + 35);
  ctx.textAlign = 'left';

  y += 72;
  invoice.items.forEach((item, idx) => {
    const rowH = item.imei ? 86 : 64;
    ctx.fillStyle = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
    ctx.fillRect(64, y, width - 128, rowH);
    ctx.strokeStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(64, y + rowH);
    ctx.lineTo(width - 64, y + rowH);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${idx + 1}`, 88, y + 38);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 22px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
    ctx.fillText(item.name.slice(0, 52), 140, y + 36);

    if (item.imei) {
      ctx.fillStyle = '#64748b';
      ctx.font = '600 17px monospace';
      ctx.fillText(`IMEI: ${item.imei}`, 140, y + 66);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(String(item.qty), 790, y + 38);

    ctx.textAlign = 'right';
    ctx.fillText(formatINR(item.unitPrice), 970, y + 38);
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(formatINR(item.unitPrice * item.qty), width - 92, y + 38);
    ctx.textAlign = 'left';

    y += rowH;
  });

  // Totals Summary Box
  y += 36;
  ctx.fillStyle = '#fff7ed';
  drawRoundedRect(ctx, width - 560, y, 496, 210, 18);
  ctx.fill();
  ctx.strokeStyle = '#fed7aa';
  ctx.stroke();

  let ty = y + 46;
  const rx = width - 92;
  const lx = width - 530;

  if (invoice.discount > 0) {
    ctx.fillStyle = '#047857';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Shop Discount', lx, ty);
    ctx.textAlign = 'right';
    ctx.fillText(`-${formatINR(invoice.discount)}`, rx, ty);
    ctx.textAlign = 'left';
    ty += 38;
  }

  if (invoice.gstIncluded && invoice.gstAmount !== undefined) {
    ctx.fillStyle = '#475569';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Incl. 18% GST (HSN 8517)', lx, ty);
    ctx.textAlign = 'right';
    ctx.fillText(formatINR(invoice.gstAmount), rx, ty);
    ctx.textAlign = 'left';
    ty += 38;
  }

  if (invoice.freeGiftNote) {
    ctx.fillStyle = '#c2410c';
    ctx.font = '700 18px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
    ctx.fillText(`Note: ${invoice.freeGiftNote.slice(0, 38)}`, lx, ty);
    ty += 38;
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = '900 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('GRAND TOTAL', lx, y + 178);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ea580c';
  ctx.fillText(formatINR(invoice.total), rx, y + 178);
  ctx.textAlign = 'left';

  // Signatures Row
  const sigY = 1320;
  ctx.strokeStyle = '#cbd5e1';
  drawRoundedRect(ctx, 64, sigY, 520, 210, 16);
  ctx.stroke();
  drawRoundedRect(ctx, width - 584, sigY, 520, 210, 16);
  ctx.stroke();

  if (invoice.customerSignature) {
    try {
      const custImg = await loadImage(invoice.customerSignature);
      ctx.drawImage(custImg, 130, sigY + 26, 380, 110);
    } catch {
      // ignore
    }
  }
  if (invoice.ownerSignature) {
    try {
      const ownImg = await loadImage(invoice.ownerSignature);
      ctx.drawImage(ownImg, width - 518, sigY + 26, 380, 110);
    } catch {
      // ignore
    }
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.font = 'italic 700 34px Georgia, serif';
    ctx.fillText('Sushant Jadhav', width - 455, sigY + 95);
  }

  ctx.fillStyle = '#475569';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Customer Signature & Approval', 175, sigY + 180);
  ctx.fillText('Authorized Owner Signature (Sushant Mobile)', width - 535, sigY + 180);

  // Footer Bar
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, height - 120, width, 120);
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 20px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'Thank you for choosing Sushant Mobile, Phaltan!  •  चांगला मोबाईल | चांगली सर्व्हिस | योग्य किंमत',
    width / 2,
    height - 65
  );
  ctx.fillStyle = '#64748b';
  ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `Instagram: @${SHOP_INFO.instagram}  |  WhatsApp & Call: +91 ${SHOP_INFO.phone}`,
    width / 2,
    height - 32
  );

  const imgData = canvas.toDataURL('image/jpeg', 0.94);
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
  pdf.save(`SushantMobile-${invoice.id}.pdf`);
}

/**
 * Generates an A4 Repair Job Slip PDF for quick WhatsApp sharing or download.
 */
export function downloadRepairSlipPdf(job: RepairJob): void {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  pdf.setFillColor(15, 23, 42);
  pdf.rect(0, 0, 210, 34, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(20);
  pdf.text('SUSHANT MOBILE - REPAIR JOB CARD', 14, 16);
  pdf.setFontSize(10);
  pdf.text(`${SHOP_INFO.addressEn} | Ph: ${SHOP_INFO.phone}`, 14, 25);

  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(13);
  pdf.text(`Job ID: ${job.id}`, 14, 48);
  pdf.text(`Date: ${job.createdAt}`, 130, 48);

  pdf.setFontSize(11);
  pdf.text(`Customer: ${job.customerName} (${job.phone})`, 14, 62);
  pdf.text(`Device: ${job.deviceBrand} ${job.deviceModel}`, 14, 70);
  pdf.text(`IMEI: ${job.imei || 'Checked at Desk'}`, 14, 78);
  pdf.text(`Issue: ${job.issue}`, 14, 88, { maxWidth: 180 });
  pdf.text(`Status: ${job.status.toUpperCase()}`, 14, 106);
  pdf.text(`Estimated Cost: Rs. ${job.estimatedCost}`, 14, 116);
  pdf.text(`Advance Paid: Rs. ${job.advancePaid}`, 14, 124);
  pdf.text(
    `Balance Due: Rs. ${Math.max(0, job.estimatedCost - job.advancePaid)}`,
    14,
    132
  );
  pdf.text(`Warranty: ${job.warrantyDays} Days on replaced part`, 14, 144);

  pdf.save(`SushantMobile-Job-${job.id}.pdf`);
}
