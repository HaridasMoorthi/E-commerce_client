import React, { useState } from 'react';
import { Filter, Tag, X, Check } from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';
import { ProductCard } from '../card/ProductCard';
import { SortDropdown } from './SortDropdown';

export const ProductGrid: React.FC = () => {
  const {
    filteredProducts,
    filters,
    setFilters,
    resetFilters,
    searchQuery,
    setSearchQuery,
    categories,
    storeContent
  } = useECommerce();

  const [copiedPromo, setCopiedPromo] = useState(false);

  const quickCategories = ['All', ...categories.map((c) => c.name)];
  const maxPriceCap = Number(storeContent.plpMaxPrice) > 1000 ? Number(storeContent.plpMaxPrice) : 50000;

  const hasActiveChips =
    filters.brands.length > 0 ||
    filters.minDiscount > 0 ||
    filters.priceRange[1] < maxPriceCap ||
    Boolean(filters.isLuxeOnly) ||
    Boolean(filters.category);

  const handleCopyPromo = () => {
    const rawCode = (storeContent.plpPromoCode || 'LEGACY1000').replace(/^CODE:\s*/i, '').trim();
    navigator.clipboard.writeText(rawCode);
    setCopiedPromo(true);
    setTimeout(() => setCopiedPromo(false), 1800);
  };

  return (
    <div className="w-full flex-1 min-w-0">
      {/* Top Bar: Title, Count, Sort */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-[#E5DFD3]">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-[#121316]">
              {searchQuery
                ? `Results for "${searchQuery}"`
                : filters.category
                ? filters.category
                : storeContent.plpAllTitle || 'All Menswear Collections'}
            </h1>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[11px] font-semibold px-2.5 py-1 rounded-sm bg-[#F3EFE6] hover:bg-[#121316] text-[#26211D] hover:text-white border border-[#E5DFD3] transition-colors cursor-pointer"
              >
                Clear Search &times;
              </button>
            )}
          </div>
          <p className="text-xs text-[#645E56] mt-1">
            Showing <span className="font-semibold text-[#121316]">{filteredProducts.length}</span> curated garments &bull; Tap any piece for details or size
          </p>
        </div>

        <div className="flex items-center gap-3">
          <SortDropdown />
        </div>
      </div>

      {/* Quick Category Tabs */}
      {storeContent.showPlpQuickTabs && (
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-3 no-scrollbar">
          {quickCategories.map((cat) => {
            const isActive = cat === 'All' ? !filters.category : filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    category: cat === 'All' ? undefined : cat
                  }))
                }
                className={`text-xs font-medium px-3.5 py-1.5 rounded-full border transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#121316] text-white border-[#121316]'
                    : 'bg-white text-[#26211D] border-[#E5DFD3] hover:border-[#9A7738]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Active Filter Chips Bar (Clear one-tap removal instead of hunting in sidebar) */}
      {hasActiveChips && (
        <div className="flex flex-wrap items-center gap-1.5 mb-4 text-[11px]">
          <span className="text-stone-500 mr-1">Active:</span>
          {filters.category && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, category: undefined }))}
              className="inline-flex items-center gap-1 bg-white border border-[#E5DFD3] hover:border-[#121316] px-2.5 py-1 rounded-full text-stone-800 cursor-pointer"
            >
              <span>{filters.category}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.brands.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() =>
                setFilters((prev) => ({ ...prev, brands: prev.brands.filter((item) => item !== b) }))
              }
              className="inline-flex items-center gap-1 bg-white border border-[#E5DFD3] hover:border-[#121316] px-2.5 py-1 rounded-full text-stone-800 cursor-pointer"
            >
              <span>{b}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
          {filters.priceRange[1] < maxPriceCap && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, priceRange: [0, maxPriceCap] }))}
              className="inline-flex items-center gap-1 bg-white border border-[#E5DFD3] hover:border-[#121316] px-2.5 py-1 rounded-full text-stone-800 cursor-pointer"
            >
              <span>Under ₹{filters.priceRange[1].toLocaleString('en-IN')}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.minDiscount > 0 && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, minDiscount: 0 }))}
              className="inline-flex items-center gap-1 bg-white border border-[#E5DFD3] hover:border-[#121316] px-2.5 py-1 rounded-full text-stone-800 cursor-pointer"
            >
              <span>{filters.minDiscount}%+ Off</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.isLuxeOnly && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, isLuxeOnly: false }))}
              className="inline-flex items-center gap-1 bg-amber-50 border border-amber-300 px-2.5 py-1 rounded-full text-amber-900 cursor-pointer"
            >
              <span>Signature Only</span>
              <X className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={resetFilters}
            className="text-rose-700 hover:underline font-medium ml-1 cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Slim Clean Offer Strip Above Grid (No Broken Mid-Grid Card Hole) */}
      {storeContent.showPlpPromoTile && (
        <div className="mb-5 bg-[#121316] text-white rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Tag className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
            <span className="font-medium truncate">
              {storeContent.plpPromoHeadline || 'Enjoy Extra ₹1,000 OFF with Privilege Code LEGACY1000'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyPromo}
            className="bg-amber-200 hover:bg-amber-100 text-amber-950 font-semibold px-3 py-1 rounded-md text-[11px] inline-flex items-center gap-1 cursor-pointer flex-shrink-0"
          >
            {copiedPromo ? (
              <>
                <Check className="w-3 h-3" />
                <span>Copied!</span>
              </>
            ) : (
              <span>{storeContent.plpPromoCode || 'CODE: LEGACY1000'}</span>
            )}
          </button>
        </div>
      )}

      {/* Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center max-w-md mx-auto my-10 space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-full bg-gray-100 text-gray-800 flex items-center justify-center mx-auto">
            <Filter className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">No matching garments found</h3>
          <p className="text-xs text-gray-500">
            Try raising your price limit or clearing one of your active filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="bg-gray-900 hover:bg-black text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        /* Symmetrical Unbroken Responsive Product Grid */
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
