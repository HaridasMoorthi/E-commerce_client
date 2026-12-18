import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Mail,
  MessageCircle,
  Printer,
  Receipt,
  X
} from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';
import { CartItem, ShippingAddress } from '../../types';

export interface InvoiceOrderInput {
  id?: string;
  orderId?: string;
  orderDate?: string;
  date?: string;
  totalAmount?: number;
  totalPaid?: number;
  customerName?: string;
  customerEmail?: string;
  contactEmail?: string;
  ownerEmail?: string;
  email?: string;
  customerPhone?: string;
  phone?: string;
  shippingAddress?: string;
  address?: ShippingAddress | string;
  city?: string;
  pincode?: string;
  paymentMethod?: string;
  paymentMode?: string;
  paymentStatus?: string;
  paymentReference?: string;
  carrier?: string;
  awbNumber?: string;
  status?: string;
  items?: CartItem[];
}

interface OrderInvoiceModalProps {
  order: InvoiceOrderInput | null;
  isOpen: boolean;
  onClose: () => void;
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen'
];

const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitWords(n: number): string {
  if (n === 0) return '';
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o > 0 ? `${TENS[t]} ${ONES[o]}` : TENS[t];
}

function numberToIndianWords(amount: number): string {
  const whole = Math.max(0, Math.round(amount));
  if (whole === 0) return 'Rupees Zero Only';

  const parts: string[] = [];
  const crore = Math.floor(whole / 10000000);
  const lakh = Math.floor((whole % 10000000) / 100000);
  const thousand = Math.floor((whole % 100000) / 1000);
  const hundred = Math.floor((whole % 1000) / 100);
  const rem = whole % 100;

  if (crore > 0) parts.push(`${twoDigitWords(crore)} Crore`);
  if (lakh > 0) parts.push(`${twoDigitWords(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${twoDigitWords(thousand)} Thousand`);
  if (hundred > 0) parts.push(`${ONES[hundred]} Hundred`);
  if (rem > 0) parts.push(twoDigitWords(rem));

  return `Rupees ${parts.join(' ')} Only`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatInrExact(value: number): string {
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function normalizePhoneDigits(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.startsWith('0') && digits.length === 11) return `91${digits.slice(1)}`;
  return digits;
}

export const OrderInvoiceModal: React.FC<OrderInvoiceModalProps> = ({ order, isOpen, onClose }) => {
  const { storeContent } = useECommerce();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !order) return null;

  const rawId = (order.id || order.orderId || 'OM-ORDER').replace(/^#/, '');
  const invoiceNumber = `INV-${rawId}`;
  const orderDateLabel =
    order.orderDate ||
    order.date ||
    new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const structuredAddress =
    typeof order.address === 'object' && order.address !== null ? order.address : undefined;
  const customerName = order.customerName || structuredAddress?.fullName || 'Client';
  const customerPhone =
    order.customerPhone || order.phone || structuredAddress?.phone || 'Not provided';
  const customerEmail =
    order.customerEmail || order.contactEmail || order.ownerEmail || order.email || '';
  const shippingAddress = order.shippingAddress
    ? order.shippingAddress
    : structuredAddress
      ? `${structuredAddress.addressLine}, ${structuredAddress.city}, ${structuredAddress.state} - ${structuredAddress.pincode}`
      : typeof order.address === 'string' && order.address.trim()
        ? `${order.address}${order.city ? `, ${order.city}` : ''}${order.pincode ? ` - ${order.pincode}` : ''}`
        : 'Hosur Store Collection';

  const items = Array.isArray(order.items) ? order.items : [];
  const grandTotal = Number(order.totalAmount ?? order.totalPaid ?? 0);

  const itemsSellingTotal = items.reduce((sum, item) => {
    const unit = Number(item.product?.price ?? 0);
    const qty = Math.max(1, Number(item.quantity ?? 1));
    return sum + unit * qty;
  }, 0);

  const itemsMrpTotal = items.reduce((sum, item) => {
    const mrp = Number(item.product?.mrp ?? item.product?.price ?? 0);
    const qty = Math.max(1, Number(item.quantity ?? 1));
    return sum + mrp * qty;
  }, 0);

  const catalogSavings = Math.max(0, itemsMrpTotal - itemsSellingTotal);
  const netAdjustment = Math.round((grandTotal - itemsSellingTotal) * 100) / 100;
  const promoDiscount = netAdjustment < -0.5 ? Math.abs(netAdjustment) : 0;
  const shippingCharge = netAdjustment > 0.5 ? netAdjustment : 0;

  // Retail MRP-inclusive 12% GST apparel breakup so Taxable + GST matches Grand Total to the paisa
  const taxableValue = Math.round((grandTotal / 1.12) * 100) / 100;
  const totalGst = Math.round((grandTotal - taxableValue) * 100) / 100;
  const normalizedAddr = shippingAddress.toLowerCase();
  const isIntraStateTn =
    normalizedAddr.includes('tamil nadu') ||
    normalizedAddr.includes('hosur') ||
    /\b635\d{3}\b/.test(normalizedAddr) ||
    /\b600\d{3}\b/.test(normalizedAddr);
  const cgst = isIntraStateTn ? Math.round((totalGst / 2) * 100) / 100 : 0;
  const sgst = isIntraStateTn ? Math.round((totalGst - cgst) * 100) / 100 : 0;
  const igst = isIntraStateTn ? 0 : totalGst;

  const paymentMethodUpper = (order.paymentMethod || order.paymentMode || 'COD').toUpperCase();
  const paymentStatusUpper = (
    order.paymentStatus ||
    (paymentMethodUpper === 'COD' ? 'PENDING' : 'PAID')
  ).toUpperCase();
  const isPaid = paymentStatusUpper === 'PAID';
  const paymentLabel =
    paymentMethodUpper === 'COD'
      ? 'Cash on Delivery'
      : paymentMethodUpper === 'UPI' || paymentMethodUpper === 'UPI_QR'
        ? 'UPI Instant Transfer'
        : 'Card / NetBanking';

  const sellerAddress =
    storeContent.contactAddress ||
    'Old Money Flagship Store, Bagalur Road, Hosur, Tamil Nadu - 635109';
  const sellerPhone = storeContent.contactPhone || '+91 1800-267-4444';
  const sellerEmail = storeContent.contactEmail || 'concierge@oldmoney.luxury';
  const sellerHub = storeContent.defaultShopLocation || 'Hosur, Tamil Nadu';

  const lineItemsText = items
    .map((item, idx) => {
      const qty = Math.max(1, Number(item.quantity ?? 1));
      const unit = Number(item.product?.price ?? 0);
      const lineTotal = unit * qty;
      return `${idx + 1}. ${item.product?.title || 'Garment'} (Size: ${item.selectedSize || '-'}, Qty: ${qty}) — Rs.${Math.round(lineTotal).toLocaleString('en-IN')}`;
    })
    .join('\n');

  const billSummaryText = [
    `OLD MONEY - TAX INVOICE / ORDER BILL`,
    `Invoice No: ${invoiceNumber} | Order ID: #${rawId}`,
    `Date: ${orderDateLabel}`,
    ``,
    `Billed To: ${customerName}`,
    `Phone: ${customerPhone}`,
    `Delivery Address: ${shippingAddress}`,
    ``,
    `Items:`,
    lineItemsText || '1. Menswear Garment Order',
    ``,
    `Taxable Value: Rs.${formatInrExact(taxableValue)}`,
    isIntraStateTn
      ? `CGST (6%) + SGST (6%): Rs.${formatInrExact(totalGst)}`
      : `IGST (12%): Rs.${formatInrExact(totalGst)}`,
    ...(promoDiscount > 0 ? [`Privilege Discount: -Rs.${formatInrExact(promoDiscount)}`] : []),
    ...(shippingCharge > 0 ? [`Shipping & Handling: Rs.${formatInrExact(shippingCharge)}`] : []),
    `GRAND TOTAL: Rs.${Math.round(grandTotal).toLocaleString('en-IN')}`,
    `Payment: ${paymentLabel} (${isPaid ? 'PAID IN FULL' : 'PAY ON DELIVERY'})`,
    ...(order.paymentReference ? [`Payment Ref / UTR: ${order.paymentReference}`] : []),
    ...(order.awbNumber ? [`Tracking / AWB: ${order.awbNumber} (${order.carrier || 'Blue Dart'})`] : []),
    ``,
    `Thank you for shopping with OLD MONEY (${sellerHub}).`
  ].join('\n');

  const phoneDigits = normalizePhoneDigits(customerPhone);
  const whatsappUrl =
    phoneDigits.length >= 10
      ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(billSummaryText)}`
      : `https://wa.me/?text=${encodeURIComponent(billSummaryText)}`;

  const emailHref = `mailto:${encodeURIComponent(customerEmail)}?subject=${encodeURIComponent(
    `Tax Invoice ${invoiceNumber} for Order #${rawId} - OLD MONEY`
  )}&body=${encodeURIComponent(billSummaryText)}`;

  const handleCopyBill = async () => {
    try {
      await navigator.clipboard.writeText(billSummaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked in non-HTTPS context
    }
  };

  const handleDownloadHtml = () => {
    const itemRowsHtml = items
      .map((item, index) => {
        const qty = Math.max(1, Number(item.quantity ?? 1));
        const unitPrice = Number(item.product?.price ?? 0);
        const unitMrp = Number(item.product?.mrp ?? unitPrice);
        const lineTotal = unitPrice * qty;
        const hsn = item.product?.category?.toLowerCase().includes('shoe') ? '6403' : '6203';
        return `<tr>
          <td>${index + 1}</td>
          <td><strong>${escapeHtml(item.product?.title || 'Garment')}</strong><br><small>${escapeHtml(
            `${item.product?.brand || 'OLD MONEY'} · Size: ${item.selectedSize || '-'} · Color: ${item.selectedColor || 'Classic'}`
          )}</small></td>
          <td>${hsn}</td>
          <td style="text-align:center;">${qty}</td>
          <td style="text-align:right;">&#8377;${escapeHtml(formatInrExact(unitMrp))}</td>
          <td style="text-align:right;">&#8377;${escapeHtml(formatInrExact(unitPrice))}</td>
          <td style="text-align:right;"><strong>&#8377;${escapeHtml(formatInrExact(lineTotal))}</strong></td>
        </tr>`;
      })
      .join('');

    const htmlDoc = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Tax Invoice ${escapeHtml(invoiceNumber)}</title>
<style>
  body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 28px; background: #fff; }
  .box { max-width: 820px; margin: 0 auto; border: 1px solid #d1d5db; padding: 28px; }
  .top { display: flex; justify-content: space-between; border-bottom: 2px solid #111827; padding-bottom: 16px; margin-bottom: 18px; }
  .brand { font-size: 22px; font-weight: 700; letter-spacing: 2px; }
  .grid { display: flex; justify-content: space-between; gap: 20px; margin-bottom: 20px; font-size: 13px; line-height: 1.5; }
  .panel { flex: 1; background: #f9fafb; border: 1px solid #e5e7eb; padding: 12px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 18px; }
  th, td { border: 1px solid #d1d5db; padding: 8px 10px; text-align: left; }
  th { background: #f3f4f6; text-transform: uppercase; font-size: 11px; }
  .totals { width: 320px; margin-left: auto; font-size: 13px; }
  .totals td { border: none; padding: 4px 6px; }
  .grand { border-top: 2px solid #111827 !important; font-size: 16px; font-weight: 700; padding-top: 8px !important; }
</style>
</head>
<body>
  <div class="box">
    <div class="top">
      <div>
        <div class="brand">OLD MONEY</div>
        <div style="font-size:12px;color:#4b5563;">${escapeHtml(sellerAddress)}</div>
        <div style="font-size:12px;color:#4b5563;">Phone: ${escapeHtml(sellerPhone)} | Email: ${escapeHtml(sellerEmail)}</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:18px;font-weight:700;">TAX INVOICE</div>
        <div style="font-size:13px;">Invoice No: <strong>${escapeHtml(invoiceNumber)}</strong></div>
        <div style="font-size:13px;">Order ID: #${escapeHtml(rawId)}</div>
        <div style="font-size:13px;">Date: ${escapeHtml(orderDateLabel)}</div>
      </div>
    </div>
    <div class="grid">
      <div class="panel">
        <strong>BILLED &amp; DELIVERED TO</strong><br/>
        <strong>${escapeHtml(customerName)}</strong><br/>
        ${escapeHtml(shippingAddress)}<br/>
        Phone: ${escapeHtml(customerPhone)}${customerEmail ? `<br/>Email: ${escapeHtml(customerEmail)}` : ''}
      </div>
      <div class="panel">
        <strong>PAYMENT &amp; DISPATCH DETAILS</strong><br/>
        Method: ${escapeHtml(paymentLabel)}<br/>
        Status: <strong>${isPaid ? 'PAID' : 'CASH DUE ON DELIVERY'}</strong><br/>
        Dispatch Hub: ${escapeHtml(sellerHub)}<br/>
        ${order.awbNumber ? `AWB / Courier: ${escapeHtml(order.awbNumber)} (${escapeHtml(order.carrier || 'Blue Dart')})` : ''}
      </div>
    </div>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Garment Description</th>
          <th>HSN</th>
          <th style="text-align:center;">Qty</th>
          <th style="text-align:right;">MRP</th>
          <th style="text-align:right;">Rate</th>
          <th style="text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>${itemRowsHtml}</tbody>
    </table>
    <table class="totals">
      <tr><td>Taxable Value (Excl. GST)</td><td style="text-align:right;">&#8377;${escapeHtml(formatInrExact(taxableValue))}</td></tr>
      ${
        isIntraStateTn
          ? `<tr><td>CGST (6%)</td><td style="text-align:right;">&#8377;${escapeHtml(formatInrExact(cgst))}</td></tr>
             <tr><td>SGST (6%)</td><td style="text-align:right;">&#8377;${escapeHtml(formatInrExact(sgst))}</td></tr>`
          : `<tr><td>IGST (12%)</td><td style="text-align:right;">&#8377;${escapeHtml(formatInrExact(igst))}</td></tr>`
      }
      <tr><td class="grand">Grand Total (Incl. Taxes)</td><td class="grand" style="text-align:right;">&#8377;${escapeHtml(formatInrExact(grandTotal))}</td></tr>
    </table>
    <p style="font-size:12px;"><strong>Amount in Words:</strong> ${escapeHtml(numberToIndianWords(grandTotal))}</p>
    <p style="font-size:11px;color:#6b7280;margin-top:24px;border-top:1px solid #e5e7eb;padding-top:10px;">
      Computer-generated retail tax invoice for Order #${escapeHtml(rawId)}. Eligible for 15-day size exchange at ${escapeHtml(sellerHub)}.
    </p>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${invoiceNumber}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5 overflow-y-auto invoice-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white rounded-xl shadow-2xl border border-stone-200 overflow-hidden my-auto max-h-[94vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar (hidden during print) */}
        <div className="no-print bg-stone-900 text-white px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <Receipt className="w-4 h-4 text-amber-400" />
            <div>
              <h2 id="invoice-modal-title" className="text-sm font-semibold tracking-wide">
                Retail Tax Invoice · {invoiceNumber}
              </h2>
              <p className="text-[11px] text-stone-300">
                Print, save as PDF, or send directly to the client on WhatsApp / Email
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-stone-900 hover:bg-stone-100 text-xs font-semibold rounded-md transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-md transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Send WhatsApp Bill</span>
            </a>

            <a
              href={emailHref}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-700 hover:bg-stone-600 text-white text-xs font-semibold rounded-md transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email Bill</span>
            </a>

            <button
              type="button"
              onClick={handleCopyBill}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 text-xs font-medium rounded-md transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Bill'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 text-xs font-medium rounded-md transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="p-1.5 text-stone-300 hover:text-white hover:bg-stone-800 rounded-md transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Tax Invoice Sheet */}
        <div className="overflow-y-auto p-4 sm:p-8 bg-stone-100 flex-1">
          <div
            id="invoice-printable-sheet"
            className="bg-white border border-stone-300 rounded-lg shadow-xs p-5 sm:p-8 text-stone-900 max-w-3xl mx-auto"
          >
            {/* Header Block */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-stone-900 pb-5 mb-5">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded bg-stone-900 text-white font-serif font-bold text-sm flex items-center justify-center">
                    OM
                  </div>
                  <div>
                    <h3 className="text-lg font-serif font-bold tracking-[0.22em] text-stone-900 uppercase">
                      OLD MONEY
                    </h3>
                    <p className="text-[11px] uppercase tracking-widest text-stone-500 font-semibold">
                      Menswear Store &amp; Retail Billing
                    </p>
                  </div>
                </div>
                <p className="text-xs text-stone-600 mt-2.5 max-w-sm leading-relaxed">{sellerAddress}</p>
                <p className="text-xs text-stone-600 mt-0.5">
                  Helpline: {sellerPhone} · {sellerEmail}
                </p>
              </div>

              <div className="sm:text-right">
                <span className="inline-block px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest bg-stone-900 text-white rounded-xs mb-2">
                  Tax Invoice / Retail Bill
                </span>
                <div className="text-xs space-y-1 text-stone-700">
                  <p>
                    <span className="text-stone-500">Invoice Number:</span>{' '}
                    <span className="font-bold text-stone-900 font-mono">{invoiceNumber}</span>
                  </p>
                  <p>
                    <span className="text-stone-500">Order Reference:</span>{' '}
                    <span className="font-semibold text-stone-900 font-mono">#{rawId}</span>
                  </p>
                  <p>
                    <span className="text-stone-500">Invoice Date:</span>{' '}
                    <span className="font-medium text-stone-900">{orderDateLabel}</span>
                  </p>
                  <p>
                    <span className="text-stone-500">Place of Supply:</span>{' '}
                    <span className="font-medium text-stone-900">
                      {isIntraStateTn ? 'Tamil Nadu (Code 33)' : 'Inter-State Supply'}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Client + Payment Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="border border-stone-200 bg-stone-50/70 rounded-md p-3.5 text-xs space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Billed &amp; Delivered To
                </p>
                <p className="font-bold text-sm text-stone-900">{customerName}</p>
                <p className="text-stone-700 leading-relaxed">{shippingAddress}</p>
                <p className="text-stone-700">
                  <span className="font-medium">Mobile:</span> {customerPhone}
                </p>
                {customerEmail && (
                  <p className="text-stone-700 break-all">
                    <span className="font-medium">Email:</span> {customerEmail}
                  </p>
                )}
              </div>

              <div className="border border-stone-200 bg-stone-50/70 rounded-md p-3.5 text-xs space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Billing &amp; Dispatch Details
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-stone-600">Payment Mode:</span>
                  <span className="font-semibold text-stone-900">{paymentLabel}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-stone-600">Payment Status:</span>
                  <span
                    className={`px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase tracking-wider ${
                      isPaid
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {isPaid ? 'PAID IN FULL' : 'PAY ON DELIVERY'}
                  </span>
                </div>
                {order.paymentReference && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-stone-600">UTR / Ref:</span>
                    <span className="font-mono font-medium text-stone-900">{order.paymentReference}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-stone-600">Dispatch Origin:</span>
                  <span className="font-medium text-stone-900">{sellerHub}</span>
                </div>
                {(order.awbNumber || order.carrier) && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-stone-600">Courier / AWB:</span>
                    <span className="font-mono text-stone-900">
                      {order.carrier || 'Blue Dart'}
                      {order.awbNumber ? ` · ${order.awbNumber}` : ''}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Line Items Table */}
            <div className="overflow-x-auto border border-stone-200 rounded-md mb-5">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-stone-100 border-b border-stone-200 text-[10px] font-bold uppercase tracking-wider text-stone-600">
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Item Description</th>
                    <th className="py-2.5 px-2.5 text-center">HSN</th>
                    <th className="py-2.5 px-2.5 text-center">Qty</th>
                    <th className="py-2.5 px-3 text-right">MRP</th>
                    <th className="py-2.5 px-3 text-right">Offer Rate</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {items.map((item, idx) => {
                    const qty = Math.max(1, Number(item.quantity ?? 1));
                    const rate = Number(item.product?.price ?? 0);
                    const mrp = Number(item.product?.mrp ?? rate);
                    const lineTotal = rate * qty;
                    const hsn = item.product?.category?.toLowerCase().includes('shoe') ? '6403' : '6203';
                    return (
                      <tr key={`${item.product?.id || idx}-${idx}`} className="align-top">
                        <td className="py-3 px-3 text-stone-500 font-medium">{idx + 1}</td>
                        <td className="py-3 px-3">
                          <p className="font-semibold text-stone-900">{item.product?.title || 'Garment Item'}</p>
                          <p className="text-[11px] text-stone-500 mt-0.5">
                            {item.product?.brand || 'OLD MONEY'} · Size: {item.selectedSize || 'Std'} · Color:{' '}
                            {item.selectedColor || 'Classic'}
                          </p>
                        </td>
                        <td className="py-3 px-2.5 text-center font-mono text-stone-600">{hsn}</td>
                        <td className="py-3 px-2.5 text-center font-semibold text-stone-900 tabular-nums">{qty}</td>
                        <td className="py-3 px-3 text-right text-stone-500 tabular-nums">
                          ₹{formatInrExact(mrp)}
                        </td>
                        <td className="py-3 px-3 text-right text-stone-800 font-medium tabular-nums">
                          ₹{formatInrExact(rate)}
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-stone-900 tabular-nums">
                          ₹{formatInrExact(lineTotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Bottom Summary + Amount in Words + Signatory */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end pt-1">
              <div className="md:col-span-7 space-y-3 text-xs">
                <div className="bg-stone-50 border border-stone-200 rounded-md p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                    Total Invoice Value (In Words)
                  </p>
                  <p className="font-semibold text-stone-900 mt-0.5">{numberToIndianWords(grandTotal)}</p>
                </div>

                {catalogSavings > 0 && (
                  <p className="text-[11px] text-emerald-700 font-medium">
                    Client Savings Applied: You saved ₹{Math.round(catalogSavings).toLocaleString('en-IN')} off Original MRP.
                  </p>
                )}

                <div className="text-[11px] text-stone-500 leading-relaxed space-y-0.5">
                  <p className="font-semibold text-stone-700">Terms &amp; Return Note:</p>
                  <p>1. Goods once sold can be exchanged within 15 days with original tags intact.</p>
                  <p>2. Tax rates shown reflect 12% GST inclusive retail menswear billing.</p>
                </div>
              </div>

              <div className="md:col-span-5 border border-stone-200 rounded-md p-4 bg-stone-50/70 text-xs space-y-2">
                <div className="flex justify-between text-stone-600">
                  <span>Items Subtotal (Incl. GST)</span>
                  <span className="tabular-nums font-medium">₹{formatInrExact(itemsSellingTotal)}</span>
                </div>
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Privilege Coupon / Discount</span>
                    <span className="tabular-nums font-medium">-₹{formatInrExact(promoDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-stone-600">
                  <span>Shipping &amp; Handling</span>
                  <span className="tabular-nums font-medium">
                    {shippingCharge > 0 ? `₹${formatInrExact(shippingCharge)}` : 'Complimentary'}
                  </span>
                </div>
                <div className="border-t border-stone-200 pt-2 flex justify-between text-stone-600">
                  <span>Taxable Value</span>
                  <span className="tabular-nums">₹{formatInrExact(taxableValue)}</span>
                </div>
                {isIntraStateTn ? (
                  <>
                    <div className="flex justify-between text-stone-600">
                      <span>CGST (6%)</span>
                      <span className="tabular-nums">₹{formatInrExact(cgst)}</span>
                    </div>
                    <div className="flex justify-between text-stone-600">
                      <span>SGST (6%)</span>
                      <span className="tabular-nums">₹{formatInrExact(sgst)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-stone-600">
                    <span>IGST (12%)</span>
                    <span className="tabular-nums">₹{formatInrExact(igst)}</span>
                  </div>
                )}
                <div className="border-t-2 border-stone-900 pt-2.5 flex justify-between items-baseline">
                  <span className="font-bold text-stone-900 uppercase tracking-wide text-[11px]">
                    Grand Total
                  </span>
                  <span className="text-lg font-bold text-stone-900 tabular-nums">
                    ₹{formatInrExact(grandTotal)}
                  </span>
                </div>
              </div>
            </div>

            {/* Signature Footer */}
            <div className="mt-7 pt-4 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-stone-500">
              <span>Computer-generated retail tax invoice · Valid without wet signature</span>
              <span className="font-semibold text-stone-800 uppercase tracking-wider">
                For OLD MONEY Menswear · Authorized Signatory
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
