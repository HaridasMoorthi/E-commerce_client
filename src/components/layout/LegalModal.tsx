import React, { useEffect } from 'react';
import { X, ShieldCheck, FileText, Truck, RefreshCw } from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';

export const LegalModal: React.FC = () => {
  const { legalModal, openLegal, closeLegal, storeContent } = useECommerce();

  useEffect(() => {
    if (!legalModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLegal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [legalModal, closeLegal]);

  if (!legalModal) return null;

  const tabs = [
    { id: 'terms' as const, label: 'Terms of Service', icon: FileText },
    { id: 'privacy' as const, label: 'Privacy Policy', icon: ShieldCheck },
    { id: 'shipping' as const, label: 'Shipping Policy', icon: Truck },
    { id: 'returns' as const, label: 'Returns & Exchanges', icon: RefreshCw }
  ];

  const renderBody = () => {
    if (legalModal === 'terms') {
      return {
        title: storeContent.termsTitle || 'Terms of Service',
        paragraphs: (storeContent.termsContent || '')
          .split('\n\n')
          .map((p) => p.trim())
          .filter(Boolean)
      };
    }
    if (legalModal === 'privacy') {
      return {
        title: storeContent.privacyTitle || 'Privacy Policy',
        paragraphs: (storeContent.privacyContent || '')
          .split('\n\n')
          .map((p) => p.trim())
          .filter(Boolean)
      };
    }
    if (legalModal === 'shipping') {
      return {
        title: 'Shipping & Express Dispatch Timelines',
        paragraphs: [
          '1. Atelier Inspection & Boxing: All Savile Row tailored suits, dress shirts, trousers, knitwear, and Goodyear-welted shoes undergo quality inspection before leaving our Mumbai flagship dispatch vault.',
          '2. Complimentary Insured Delivery: Express domestic courier delivery is complimentary on all orders above ₹999 across India via Blue Dart Priority Air Express and Delhivery Luxury Express.',
          '3. Live Waybill Tracking: Every order receives a unique Air Waybill (AWB) and 5-stage milestone tracker (Confirmed, Packed, On the Way, Reaching Soon, Delivered) visible strictly inside your private account.'
        ]
      };
    }
    return {
      title: '15-Day Returns & Exchanges Policy',
      paragraphs: [
        '1. Return Eligibility: Unworn garments with original tags, cedar hangers, and woven seals may be exchanged or returned within 15 calendar days of delivery.',
        '2. Complimentary Size Exchange: Need a different collar, waist, or chest fit? Request a pickup from your signed-in order concierge and a replacement size is dispatched immediately upon quality check.',
        '3. Refunds: Approved returns are credited back to the original payment method (UPI, Card, or bank account) within 5–7 business days.'
      ]
    };
  };

  const doc = renderBody();

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
      onClick={closeLegal}
    >
      <div
        className="bg-white border border-[#E5DFD3] rounded-xl shadow-2xl max-w-2xl w-full max-h-[86vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E5DFD3] bg-[#FAF8F4] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A7738] block">
              OLD MONEY ATELIER &bull; CLIENT CHARTER
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#121316]">
              {doc.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeLegal}
            className="p-1.5 rounded-lg text-[#645E56] hover:text-[#121316] hover:bg-[#E5DFD3]/40 cursor-pointer"
            aria-label="Close legal dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 py-2.5 border-b border-[#E5DFD3] bg-white flex items-center gap-2 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = legalModal === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => openLegal(tab.id)}
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#121316] text-white'
                    : 'bg-[#FAF8F4] text-[#5A534A] hover:text-[#121316] border border-[#E5DFD3]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-[13px] text-[#26211D] leading-relaxed">
          {doc.paragraphs.map((para, i) => (
            <p key={i} className="whitespace-pre-line">
              {para}
            </p>
          ))}

          <div className="mt-4 p-4 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] text-xs space-y-1">
            <p className="font-semibold text-[#121316]">Client Concierge &amp; Data Protection Contact</p>
            <p className="text-[#5A534A]">
              Email: <span className="font-mono">{storeContent.contactEmail}</span> &bull; Phone: {storeContent.contactPhone}
            </p>
            <p className="text-[#645E56] text-[11px]">{storeContent.contactAddress}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#E5DFD3] bg-[#FAF8F4] flex items-center justify-between text-[11px] text-[#645E56]">
          <span>Effective Year: 2026 &bull; Applicable across Storefront &amp; Checkout</span>
          <button
            type="button"
            onClick={closeLegal}
            className="bg-[#121316] hover:bg-black text-white text-xs font-semibold px-4 py-1.5 rounded-md cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
