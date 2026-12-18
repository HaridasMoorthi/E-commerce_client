import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Crown, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';

export const FilterSidebar: React.FC = () => {
  const { filters, setFilters, resetFilters, categories, brands, storeContent } = useECommerce();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [openBrandSection, setOpenBrandSection] = useState(true);

  const maxPriceCap = Number(storeContent.plpMaxPrice) > 1000 ? Number(storeContent.plpMaxPrice) : 50000;
  const activeMaxPrice = Math.min(filters.priceRange[1], maxPriceCap);
  const discountTiers =
    Array.isArray(storeContent.plpDiscountTiers) && storeContent.plpDiscountTiers.length > 0
      ? storeContent.plpDiscountTiers
      : [30, 40, 50, 60];

  const activeFilterCount =
    (filters.category ? 1 : 0) +
    filters.brands.length +
    (activeMaxPrice < maxPriceCap ? 1 : 0) +
    (filters.minDiscount > 0 ? 1 : 0) +
    (filters.isLuxeOnly ? 1 : 0);

  const handleBrandToggle = (brandName: string) => {
    setFilters((prev) => {
      const exists = prev.brands.includes(brandName);
      return {
        ...prev,
        brands: exists ? prev.brands.filter((b) => b !== brandName) : [...prev.brands, brandName]
      };
    });
  };

  const handleDiscountChange = (discount: number) => {
    setFilters((prev) => ({ ...prev, minDiscount: prev.minDiscount === discount ? 0 : discount }));
  };

  const visibleBrands = showAllBrands ? brands : brands.slice(0, 4);

  return (
    <aside className="w-full md:w-60 lg:w-64 flex-shrink-0 md:self-start md:sticky md:top-24">
      {/* Mobile Friendly Compact Filter Trigger */}
      <div className="md:hidden flex items-center justify-between gap-2 mb-3">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="flex-1 flex items-center justify-between bg-white border border-[#E5DFD3] rounded-lg px-3.5 py-2.5 text-xs font-semibold text-[#121316] shadow-2xs cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#9A7738]" />
            <span>{storeContent.plpFilterTitle || 'Filters'}</span>
            {activeFilterCount > 0 && (
              <span className="bg-[#121316] text-white text-[10px] px-1.5 py-0.5 rounded-full">
                {activeFilterCount}
              </span>
            )}
          </span>
          {mobileOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="px-3 py-2.5 bg-white border border-[#E5DFD3] rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {/* Short, Friendly Filter Panel */}
      <div
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } md:block bg-white border border-[#E5DFD3] rounded-xl p-4 space-y-4 shadow-2xs`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#9A7738]" />
            <h3 className="font-semibold text-xs text-[#121316]">
              {storeContent.plpFilterTitle || 'Filters'}
            </h3>
            {activeFilterCount > 0 && (
              <span className="text-[10px] font-semibold bg-[#F3EFE6] text-[#121316] px-1.5 py-0.5 rounded-full">
                {activeFilterCount}
              </span>
            )}
          </div>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="flex items-center gap-1 text-[11px] font-medium text-stone-500 hover:text-black cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{storeContent.plpFilterResetLabel || 'Clear all'}</span>
            </button>
          )}
        </div>

        {/* 1. Compact Category Pill Selector */}
        {storeContent.showFilterCategory && (
          <div className="space-y-2">
            <h4 className="text-[11px] font-semibold text-stone-700">
              {storeContent.plpCategoryFilterTitle || 'Department'}
            </h4>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, category: undefined }))}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  !filters.category
                    ? 'bg-[#121316] text-white border-[#121316]'
                    : 'bg-[#FAF8F4] text-stone-700 border-[#E5DFD3] hover:border-[#9A7738]'
                }`}
              >
                All
              </button>
              {categories.map((cat) => {
                const selected = filters.category === cat.name;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFilters((prev) => ({ ...prev, category: cat.name }))}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#121316] text-white border-[#121316]'
                        : 'bg-[#FAF8F4] text-stone-700 border-[#E5DFD3] hover:border-[#9A7738]'
                    }`}
                  >
                    {cat.name.split('&')[0].trim()}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. Compact Brand Multi-Select (Short Accordion with Show All Toggle) */}
        {storeContent.showFilterBrand && (
          <div className="space-y-2 pt-3 border-t border-stone-100">
            <button
              type="button"
              onClick={() => setOpenBrandSection((o) => !o)}
              className="w-full flex items-center justify-between text-left cursor-pointer"
            >
              <span className="text-[11px] font-semibold text-stone-700">
                {storeContent.plpBrandFilterTitle || 'Atelier / Brand'}
                {filters.brands.length > 0 && (
                  <span className="ml-1.5 text-[10px] font-semibold text-[#9A7738]">
                    ({filters.brands.length})
                  </span>
                )}
              </span>
              {openBrandSection ? (
                <ChevronUp className="w-3.5 h-3.5 text-stone-400" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
              )}
            </button>

            {openBrandSection && (
              <div className="space-y-1.5 text-xs text-stone-700">
                {visibleBrands.map((brand) => {
                  const checked = filters.brands.includes(brand.name);
                  return (
                    <label
                      key={brand.id}
                      className={`flex items-center justify-between gap-2 px-2 py-1 rounded-md cursor-pointer transition-colors ${
                        checked ? 'bg-[#FAF8F4] font-medium text-[#121316]' : 'hover:bg-stone-50'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleBrandToggle(brand.name)}
                          className="accent-[#121316] rounded w-3.5 h-3.5 cursor-pointer flex-shrink-0"
                        />
                        <span className="truncate text-[11px]">{brand.name}</span>
                      </span>
                    </label>
                  );
                })}

                {brands.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setShowAllBrands((s) => !s)}
                    className="text-[11px] font-medium text-[#9A7738] hover:text-[#121316] pl-1 pt-0.5 cursor-pointer"
                  >
                    {showAllBrands ? 'Show fewer brands' : `+ ${brands.length - 4} more brands`}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* 4. Compact 1-Row Discount Pills */}
        {storeContent.showFilterDiscount && (
          <div className="space-y-2 pt-3 border-t border-stone-100">
            <h4 className="text-[11px] font-semibold text-stone-700">
              {storeContent.plpDiscountFilterTitle || 'Minimum Savings'}
            </h4>
            <div className="grid grid-cols-4 gap-1.5">
              {discountTiers.map((d) => {
                const active = filters.minDiscount === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleDiscountChange(d)}
                    className={`py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#121316] text-white border-[#121316]'
                        : 'bg-[#FAF8F4] text-stone-700 border-[#E5DFD3] hover:border-[#9A7738]'
                    }`}
                  >
                    {d}%+
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. Compact Luxe Toggle */}
        {storeContent.showFilterLuxeOnly && (
          <div className="pt-3 border-t border-stone-100">
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, isLuxeOnly: !prev.isLuxeOnly }))}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${
                filters.isLuxeOnly
                  ? 'bg-amber-900 text-amber-50 border-amber-900'
                  : 'bg-amber-50/70 text-amber-950 border-amber-200 hover:bg-amber-100/70'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5" />
                <span>{storeContent.plpLuxeToggleLabel || 'Atelier Luxe Only'}</span>
              </span>
              <span className="text-[10px] opacity-80">{filters.isLuxeOnly ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
