import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';

export const CategoryShowcase: React.FC = () => {
  const { categories, products, openCategory, storeContent } = useECommerce();

  return (
    <section
      className="py-10 bg-white border-b border-[#E5DFD3]"
      aria-label="Shop by Garment Category"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <span
              className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9A7738] block mb-1"
              style={{ color: storeContent.themeAccentColor || '#9A7738' }}
            >
              {storeContent.categoryStripEyebrow || 'MENSWEAR DEPARTMENTS'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-[#121316] tracking-tight">
              {storeContent.categoryStripTitle || 'Shop by Garment Category'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openCategory('All', 'men')}
            className="text-xs font-medium text-[#26211D] hover:text-[#9A7738] inline-flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            <span>Browse Full Catalog ({products.length} Pieces)</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Distinct Non-Repetitive Department Cards Driven Live from Admin Categories */}
        <div className={`grid grid-cols-2 sm:grid-cols-3 ${categories.length >= 6 ? 'lg:grid-cols-6' : 'lg:grid-cols-5'} gap-4`}>
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.name).length;
            const subNames = cat.subcategories.map((s) => s.name).slice(0, 2).join(' · ');
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => openCategory(cat.name, cat.gender)}
                className="group text-left bg-[#FAF7F2] hover:bg-white border border-[#E5DFD3] hover:border-[#9A7738] rounded-md p-3 transition-all duration-300 flex flex-col justify-between cursor-pointer shadow-2xs hover:shadow-md"
              >
                <div className="w-full aspect-[4/5] rounded-sm overflow-hidden bg-[#F6F1E7] mb-3 flex items-center justify-center">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#121316] group-hover:text-[#9A7738] transition-colors truncate">
                      {cat.name}
                    </span>
                    <span className="text-[10px] font-medium text-[#746A5E] flex-shrink-0">
                      {count}
                    </span>
                  </div>
                  {subNames && (
                    <span className="text-[11px] text-[#746A5E] block truncate mt-0.5">
                      {subNames}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
