import React, { useState, useEffect, useMemo } from 'react';
import { Clock, ArrowRight } from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';
import { ProductCard } from '../card/ProductCard';

export const FlashDeals: React.FC = () => {
  const { products, categories, storeContent, openCategory } = useECommerce();
  const [activeDeptTab, setActiveDeptTab] = useState<string>('All');
  const [timeLeft, setTimeLeft] = useState({
    hours: 5,
    minutes: 42,
    seconds: 19
  });

  useEffect(() => {
    if (!storeContent.showVaultTimer) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [storeContent.showVaultTimer]);

  const deptTabs = useMemo(
    () => ['All', ...categories.map((c) => c.name)],
    [categories]
  );

  const visibleProducts = useMemo(() => {
    const mensOnly = products.filter((p) => p.gender === 'men' || p.gender === 'unisex');
    if (activeDeptTab === 'All') {
      return mensOnly.slice(0, 8);
    }
    return mensOnly.filter((p) => p.category === activeDeptTab);
  }, [products, activeDeptTab]);

  const formatNumber = (num: number) => num.toString().padStart(2, '0');

  return (
    <section
      className="py-12 bg-[#FAF8F4] border-b border-[#E5DFD3]"
      style={{ backgroundColor: storeContent.themeBgColor || '#FAF8F4' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editable Collection Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#E5DFD3]">
          <div>
            <span
              className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#9A7738] block mb-1"
              style={{ color: storeContent.themeAccentColor || '#9A7738' }}
            >
              {storeContent.vaultEyebrow || 'CURATED COLLECTION · MENSWEAR'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-medium text-[#121316] tracking-tight">
              {storeContent.vaultTitle || 'Shirts, Trousers, Suits & Tailoring'}
            </h2>
            <p className="text-xs sm:text-sm text-[#645E56] mt-1">
              {storeContent.vaultSubtitle ||
                'Switch department tabs below to explore shirts, pleated pants, blazers, knitwear, and footwear without clutter.'}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            {storeContent.showVaultTimer && (
              <div className="inline-flex items-center gap-3 bg-white px-4 py-2 rounded-sm border border-[#E5DFD3] flex-shrink-0">
                <Clock className="w-3.5 h-3.5 text-[#9A7738]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#645E56]">
                  Closes In
                </span>
                <span className="font-sans font-semibold tabular-nums text-xs text-[#121316] tracking-wider">
                  {formatNumber(timeLeft.hours)}h : {formatNumber(timeLeft.minutes)}m : {formatNumber(timeLeft.seconds)}s
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => openCategory(activeDeptTab === 'All' ? 'All' : activeDeptTab, 'men')}
              className="bg-[#121316] hover:bg-[#26211D] text-white text-xs font-medium px-4 py-2.5 rounded-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <span>View {activeDeptTab === 'All' ? 'All Menswear' : activeDeptTab}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Clean Department Filter Tabs — Clearly Separates Shirts, Pants, Suits, Knitwear */}
        <div className="flex items-center gap-2 overflow-x-auto pb-5 no-scrollbar">
          {deptTabs.map((tab) => {
            const count =
              tab === 'All'
                ? products.filter((p) => p.gender === 'men' || p.gender === 'unisex').length
                : products.filter((p) => p.category === tab).length;
            const active = activeDeptTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveDeptTab(tab)}
                className={`px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#121316] text-white border-[#121316] shadow-xs'
                    : 'bg-white text-[#26211D] border-[#DDD5C9] hover:border-[#9A7738]'
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
};
