import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';
import { ProductCard } from '../card/ProductCard';

export const FlashDeals: React.FC = () => {
  const { products, storeContent } = useECommerce();
  const [timeLeft, setTimeLeft] = useState({
    hours: 5,
    minutes: 42,
    seconds: 19
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const deals = products
    .filter((p) => ['prod-4', 'prod-9', 'prod-3', 'prod-7'].includes(p.id) || p.isDealOfTheDay)
    .slice(0, 4);

  const formatNumber = (num: number) => num.toString().padStart(2, '0');

  return (
    <section
      className="py-14 bg-[#FAF8F4] border-b border-[#E5DFD3]"
      style={{ backgroundColor: storeContent.themeBgColor || '#FAF8F4' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Clean Borderless Editorial Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-5 border-b border-[#E5DFD3]">
          <div>
            <span
              className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#9A7738] block mb-1"
              style={{ color: storeContent.themeAccentColor || '#9A7738' }}
            >
              {storeContent.vaultEyebrow || 'PRIVATE VAULT · SEASONAL ALLOCATION'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-medium text-[#121316] tracking-tight">
              {storeContent.vaultTitle || 'Private Vault Selections'}
            </h2>
            <p className="text-xs sm:text-sm text-[#645E56] mt-1">
              {storeContent.vaultSubtitle || 'Private privilege reductions on Gurkha & flannel dress trousers, Chesterfield coats, and two-ply cashmere.'}
            </p>
          </div>

          <div className="inline-flex items-center gap-3 bg-white px-4 py-2 rounded-sm border border-[#E5DFD3] flex-shrink-0 self-start sm:self-auto">
            <Clock className="w-3.5 h-3.5 text-[#9A7738]" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#645E56]">
              Closes In
            </span>
            <span className="font-sans font-semibold tabular-nums text-xs text-[#121316] tracking-wider">
              {formatNumber(timeLeft.hours)}h : {formatNumber(timeLeft.minutes)}m : {formatNumber(timeLeft.seconds)}s
            </span>
          </div>
        </div>

        {/* Deals Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {deals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
};
