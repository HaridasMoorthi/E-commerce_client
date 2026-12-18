import React from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { useECommerce } from '../context/ECommerceContext';
import { FilterSidebar } from '../components/plp/FilterSidebar';
import { ProductGrid } from '../components/plp/ProductGrid';

export const CatalogPage: React.FC = () => {
  const { goBack, goHome, filters, searchQuery, storeContent } = useECommerce();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Top Back Button & Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-[#E5DFD3]">
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={goBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-white hover:bg-[#121316] text-[#121316] hover:text-white border border-[#E5DFD3] hover:border-[#121316] text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{storeContent.plpBackLabel || 'Back'}</span>
          </button>

          <nav className="flex items-center gap-1.5 text-xs text-[#645E56]">
            <button
              onClick={goHome}
              className="hover:text-[#121316] font-medium underline-offset-2 hover:underline cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#9A7738]" />
            <span className="font-semibold text-[#121316]">
              {searchQuery
                ? `Search: "${searchQuery}"`
                : filters.category
                ? filters.category
                : storeContent.plpAllTitle || 'All Menswear'}
            </span>
          </nav>
        </div>

        <button
          onClick={goHome}
          className="text-xs font-semibold text-[#9A7738] hover:text-[#121316] transition-colors cursor-pointer"
        >
          {storeContent.plpReturnHomeLabel || 'Back to Home Page'}
        </button>
      </div>

      <div className="w-full flex flex-col md:flex-row gap-5 lg:gap-6 md:items-start">
        <FilterSidebar />
        <ProductGrid />
      </div>
    </div>
  );
};
