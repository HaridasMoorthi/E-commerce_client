import React from 'react';
import { useECommerce } from '../../context/ECommerceContext';
import { RotateCcw } from 'lucide-react';

export const FilterSidebar: React.FC = () => {
  const { filters, setFilters, resetFilters, categories, brands, storeContent } = useECommerce();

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

  const handlePriceChange = (max: number) => {
    setFilters((prev) => ({ ...prev, priceRange: [0, max] }));
  };

  const minPriceCap = Number(storeContent.plpMinPrice) > 0 ? Number(storeContent.plpMinPrice) : 1000;
  const maxPriceCap = Number(storeContent.plpMaxPrice) > minPriceCap ? Number(storeContent.plpMaxPrice) : 50000;
  const priceStep = Number(storeContent.plpPriceStep) > 0 ? Number(storeContent.plpPriceStep) : 500;
  const activeMaxPrice = Math.max(minPriceCap, Math.min(filters.priceRange[1], maxPriceCap));
  const discountTiers = Array.isArray(storeContent.plpDiscountTiers) && storeContent.plpDiscountTiers.length > 0
    ? storeContent.plpDiscountTiers
    : [30, 40, 50, 60];

  return (
    <aside className="w-64 flex-shrink-0 bg-white border border-gray-200 rounded-lg p-5 space-y-6 self-start sticky top-28">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <h3 className="font-bold text-xs uppercase tracking-wider text-gray-900">
          {storeContent.plpFilterTitle || 'Filters'}
        </h3>
        <button
          onClick={resetFilters}
          className="flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-black hover:underline cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{storeContent.plpFilterResetLabel || 'Reset'}</span>
        </button>
      </div>

      {/* Category Filter */}
      {storeContent.showFilterCategory && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
            {storeContent.plpCategoryFilterTitle || 'Category'}
          </h4>
          <div className="space-y-1.5 max-h-48 overflow-y-auto text-xs text-gray-600 no-scrollbar">
            <label className="flex items-center gap-2 cursor-pointer hover:text-gray-900">
              <input
                type="radio"
                name="category"
                checked={!filters.category}
                onChange={() => setFilters((prev) => ({ ...prev, category: undefined }))}
                className="accent-gray-900 w-3.5 h-3.5"
              />
              <span>All Departments</span>
            </label>
            {categories.map((cat) => (
              <label key={cat.id} className="flex items-center gap-2 cursor-pointer hover:text-gray-900">
                <input
                  type="radio"
                  name="category"
                  checked={filters.category === cat.name}
                  onChange={() => setFilters((prev) => ({ ...prev, category: cat.name }))}
                  className="accent-gray-900 w-3.5 h-3.5"
                />
                <span>{cat.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Brand Multi-select */}
      {storeContent.showFilterBrand && (
        <div className="space-y-2 pt-2 border-t border-gray-100">
          <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
            {storeContent.plpBrandFilterTitle || 'Brand'}
          </h4>
          <div className="space-y-1.5 max-h-48 overflow-y-auto text-xs text-gray-600">
            {brands.map((brand) => (
              <label key={brand.id} className="flex items-center gap-2 cursor-pointer hover:text-gray-900">
                <input
                  type="checkbox"
                  checked={filters.brands.includes(brand.name)}
                  onChange={() => handleBrandToggle(brand.name)}
                  className="accent-gray-900 rounded w-3.5 h-3.5"
                />
                <span className="truncate">{brand.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Price Range Slider */}
      {storeContent.showFilterPrice && (
        <div className="space-y-2 pt-2 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
              {storeContent.plpPriceFilterTitle || 'Max Price'}
            </h4>
            <span className="text-xs font-bold text-gray-900 font-mono">
              ₹{activeMaxPrice.toLocaleString('en-IN')}
            </span>
          </div>
          <input
            type="range"
            min={minPriceCap}
            max={maxPriceCap}
            step={priceStep}
            value={activeMaxPrice}
            onChange={(e) => handlePriceChange(Number(e.target.value))}
            className="w-full accent-[#121316] cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-[#645E56] tabular-nums">
            <span>₹{minPriceCap.toLocaleString('en-IN')}</span>
            <span>₹{maxPriceCap.toLocaleString('en-IN')}</span>
          </div>
        </div>
      )}

      {/* Discount Filter */}
      {storeContent.showFilterDiscount && (
        <div className="space-y-2 pt-2 border-t border-gray-100">
          <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
            {storeContent.plpDiscountFilterTitle || 'Discount'}
          </h4>
          <div className="space-y-1.5 text-xs text-gray-600">
            {discountTiers.map((d) => (
              <label key={d} className="flex items-center gap-2 cursor-pointer hover:text-gray-900">
                <input
                  type="radio"
                  name="discount"
                  checked={filters.minDiscount === d}
                  onChange={() => handleDiscountChange(d)}
                  className="accent-gray-900 w-3.5 h-3.5"
                />
                <span>{d}% and above</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Luxe Toggle */}
      {storeContent.showFilterLuxeOnly && (
        <div className="pt-2 border-t border-gray-100">
          <label className="flex items-center gap-2 cursor-pointer bg-amber-50 p-2.5 rounded-md border border-amber-200">
            <input
              type="checkbox"
              checked={!!filters.isLuxeOnly}
              onChange={(e) => setFilters((prev) => ({ ...prev, isLuxeOnly: e.target.checked }))}
              className="accent-amber-600 w-4 h-4"
            />
            <span className="text-xs font-bold text-amber-900 uppercase">
              {storeContent.plpLuxeToggleLabel || 'Old Money Luxe Only'}
            </span>
          </label>
        </div>
      )}
    </aside>
  );
};
