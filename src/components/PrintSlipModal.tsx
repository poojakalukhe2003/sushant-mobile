import React, { useState } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { SHOP_INFO } from '../data/initialData';
import { Invoice, RepairJob } from '../types';
import { downloadInvoicePdf, downloadRepairSlipPdf } from '../utils/pdfGenerator';
import { formatINR } from '../utils/shopUtils';
import { SushantLogo } from './SushantLogo';

interface PrintSlipModalProps {
  mode: 'repair' | 'invoice';
  repairJob?: RepairJob | null;
  invoice?: Invoice | null;
  onClose: () => void;
}

export const PrintSlipModal: React.FC<PrintSlipModalProps> = ({
  mode,
  repairJob,
  invoice,
  onClose,
}) => {
  const [downloading, setDownloading] = useState(false);

  if (mode === 'repair' && !repairJob) return null;
  if (mode === 'invoice' && !invoice) return null;

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      if (mode === 'invoice' && invoice) {
        await downloadInvoicePdf(invoice);
      } else if (mode === 'repair' && repairJob) {
        downloadRepairSlipPdf(repairJob);
      }
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="my-auto w-full max-w-xl rounded-2xl bg-white text-slate-900 shadow-2xl overflow-hidden print-sheet">
        {/* Action Bar (hidden when printing) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100 px-5 py-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
            {mode === 'repair'
              ? 'Repair Job Card Slip'
              : invoice?.gstIncluded
              ? 'E-Bill Tax Invoice (HSN 8517)'
              : 'Digital Retail E-Bill'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-60 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              {downloading ? 'Creating PDF...' : 'Download PDF E-Bill'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-orange-500 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-6 space-y-5 text-sm">
          <div className="flex items-start justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <SushantLogo variant="emblem" />
              <div>
                <h2 className="text-lg font-black tracking-tight text-slate-950">
                  SUSHANT MOBILE
                </h2>
                <p className="text-[11px] font-semibold text-orange-600">
                  iPhone &amp; Android Specialist • Buy | Sell | Exchange | Repair
                </p>
                <p className="mt-1 text-[11px] text-slate-600">
                  {SHOP_INFO.addressEn}
                </p>
                <p className="text-[11px] font-semibold text-slate-700">
                  Mob: +91 {SHOP_INFO.phone} | IG: @{SHOP_INFO.instagram}
                </p>
              </div>
            </div>
          </div>

          {mode === 'repair' && repairJob && (
            <>
              <div className="flex items-center justify-between rounded-xl bg-slate-100 px-4 py-2.5">
                <div>
                  <div className="text-[11px] font-semibold text-slate-500 uppercase">
                    Repair Job ID
                  </div>
                  <div className="font-mono text-base font-black text-slate-950">
                    {repairJob.id}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase">
                    Date / Time
                  </div>
                  <div className="text-xs font-bold text-slate-800">
                    {repairJob.createdAt}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-slate-200 p-3">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">
                    Customer
                  </div>
                  <div className="mt-0.5 font-bold text-slate-900">
                    {repairJob.customerName}
                  </div>
                  <div className="text-slate-600">{repairJob.phone}</div>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">
                    Device
                  </div>
                  <div className="mt-0.5 font-bold text-slate-900">
                    {repairJob.deviceBrand} {repairJob.deviceModel}
                  </div>
                  <div className="text-slate-600">
                    {repairJob.imei ? `IMEI: ${repairJob.imei}` : 'IMEI: Checked at Desk'}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 p-3 text-xs space-y-1">
                <div className="text-[10px] font-bold text-slate-400 uppercase">
                  Reported Issue &amp; Service
                </div>
                <div className="font-semibold text-slate-900">{repairJob.issue}</div>
                {repairJob.technicianNote && (
                  <div className="text-slate-600">Note: {repairJob.technicianNote}</div>
                )}
              </div>

              <div className="rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-600">Estimated Service Charge</span>
                  <span className="font-bold text-slate-900">
                    {repairJob.estimatedCost > 0
                      ? formatINR(repairJob.estimatedCost)
                      : 'After Diagnosis'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Advance Paid</span>
                  <span className="font-bold text-emerald-700">
                    {formatINR(repairJob.advancePaid)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-1.5 text-sm font-black">
                  <span>Balance Due</span>
                  <span>
                    {repairJob.estimatedCost > 0
                      ? formatINR(
                          Math.max(0, repairJob.estimatedCost - repairJob.advancePaid)
                        )
                      : 'TBD'}
                  </span>
                </div>
              </div>

              <p className="text-[10px] leading-relaxed text-slate-500">
                * Please bring this job slip at pickup. Service warranty ({repairJob.warrantyDays} days) covers only the replaced part; physical or liquid damage voids warranty.
              </p>
            </>
          )}

          {mode === 'invoice' && invoice && (
            <>
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-100 px-4 py-3 text-xs">
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase">
                    E-Bill / Invoice No.
                  </div>
                  <div className="font-mono text-base font-black text-slate-950">
                    {invoice.id}
                  </div>
                  <div className="mt-1 text-slate-700 font-semibold">
                    Sold By: {invoice.soldBy || 'Sushant Jadhav'}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">
                    Date &amp; Day ({invoice.paymentMode})
                  </div>
                  <div className="font-bold text-slate-900">
                    {invoice.saleDate || invoice.createdAt}
                  </div>
                  <div className="text-slate-600 font-semibold">
                    {invoice.saleDay || ''}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs">
                <span className="font-bold text-slate-500 uppercase">Customer: </span>
                <span className="font-bold text-slate-900">{invoice.customerName}</span>
                {invoice.customerPhone && (
                  <span className="text-slate-600"> • {invoice.customerPhone}</span>
                )}
                {invoice.customerAddress && (
                  <span className="text-slate-500"> • {invoice.customerAddress}</span>
                )}
              </div>

              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-300 text-left text-slate-500 uppercase text-[10px]">
                    <th className="py-2">Item / IMEI</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Price</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item) => (
                    <tr key={item.id} className="border-b border-slate-100">
                      <td className="py-2">
                        <div className="font-semibold text-slate-900">{item.name}</div>
                        {item.imei && (
                          <div className="font-mono text-[10px] text-slate-500">
                            IMEI: {item.imei}
                          </div>
                        )}
                      </td>
                      <td className="py-2 text-center text-slate-700">{item.qty}</td>
                      <td className="py-2 text-right text-slate-700">
                        {formatINR(item.unitPrice)}
                      </td>
                      <td className="py-2 text-right font-bold text-slate-900">
                        {formatINR(item.unitPrice * item.qty)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="space-y-1 rounded-xl bg-slate-50 p-3.5 text-xs border border-slate-200">
                {invoice.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Shop Discount</span>
                    <span>-{formatINR(invoice.discount)}</span>
                  </div>
                )}
                {invoice.gstIncluded && invoice.gstAmount !== undefined && (
                  <div className="flex justify-between text-slate-600">
                    <span>Includes 18% GST (CGST 9% + SGST 9% • HSN 8517)</span>
                    <span>{formatINR(invoice.gstAmount)}</span>
                  </div>
                )}
                {invoice.freeGiftNote && (
                  <div className="flex justify-between text-orange-700 font-semibold">
                    <span>Note / Complimentary</span>
                    <span>{invoice.freeGiftNote}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200 pt-1.5 text-base font-black text-slate-950">
                  <span>Grand Total</span>
                  <span>{formatINR(invoice.total)}</span>
                </div>
              </div>

              {/* Digital Signatures Preview */}
              <div className="grid grid-cols-2 gap-4 pt-2 text-center text-[11px]">
                <div className="rounded-xl border border-slate-200 p-2.5">
                  <div className="flex h-12 items-center justify-center">
                    {invoice.customerSignature ? (
                      <img
                        src={invoice.customerSignature}
                        alt="Customer Signature"
                        className="max-h-12 object-contain"
                      />
                    ) : (
                      <span className="text-slate-300 italic">Walk-in Approved</span>
                    )}
                  </div>
                  <div className="border-t border-slate-200 pt-1 font-semibold text-slate-600">
                    Customer Signature
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 p-2.5">
                  <div className="flex h-12 items-center justify-center">
                    {invoice.ownerSignature ? (
                      <img
                        src={invoice.ownerSignature}
                        alt="Owner Signature"
                        className="max-h-12 object-contain"
                      />
                    ) : (
                      <span className="font-serif text-base italic font-bold text-slate-800">
                        Sushant Jadhav
                      </span>
                    )}
                  </div>
                  <div className="border-t border-slate-200 pt-1 font-semibold text-slate-600">
                    Owner Signature (Sushant Mobile)
                  </div>
                </div>
              </div>

              <p className="text-center text-[11px] font-semibold text-slate-600">
                Thank you for shopping at Sushant Mobile, Phaltan! • चांगला मोबाईल | चांगली सर्व्हिस | योग्य किंमत
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
