import React, { useState } from 'react';
import { Search, X, ArrowUpRight, Star } from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';

export const SearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, performSearch, products, openProduct } = useECommerce();
  const [localQuery, setLocalQuery] = useState('');

  if (!isSearchOpen) return null;

  const popularSearches = [
    'Gurkha Trousers',
    'Dress Shirts',
    'Savile Row Suits',
    'Black-Tie Tuxedos',
    'Cashmere Sweaters',
    'Penny Loafers'
  ];

  const suggestedProducts = localQuery.trim()
    ? products
        .filter((p) => {
          const tokens = localQuery.toLowerCase().trim().split(/\s+/);
          const hay = [p.title, p.brand, p.category, p.subCategory, ...p.tags].join(' ').toLowerCase();
          return tokens.every((t) => hay.includes(t));
        })
        .slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (localQuery.trim()) {
      performSearch(localQuery.trim());
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 p-4 sm:p-6 bg-black/50 backdrop-blur-[1px] flex items-start justify-center pt-16 sm:pt-20 animate-fadeIn"
      onClick={() => setIsSearchOpen(false)}
    >
      <div
        className="bg-white rounded-md shadow-2xl max-w-2xl w-full overflow-hidden border border-[#D6D3D1]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Amazon-Style Unified Input Bar */}
        <form onSubmit={handleSearchSubmit} className="flex items-stretch h-11 border-b border-[#E5DFD3]">
          <input
            type="text"
            autoFocus
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Search shirts, Gurkha trousers, suits, loafers..."
            className="flex-1 px-4 text-sm text-[#121316] placeholder-[#78716C] focus:outline-none"
          />
          {localQuery && (
            <button
              type="button"
              onClick={() => setLocalQuery('')}
              className="px-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            className="bg-[#121316] hover:bg-black text-[#D8BD82] px-4 flex items-center justify-center cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* Suggestions List */}
        <div className="divide-y divide-[#F3EFE6] max-h-[65vh] overflow-y-auto">
          {!localQuery.trim() ? (
            <div className="py-1.5">
              <div className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#78716C]">
                Trending Menswear Searches
              </div>
              {popularSearches.map((term) => (
                <button
                  key={term}
                  onClick={() => performSearch(term)}
                  className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-[#FAF8F4] text-xs font-medium text-[#121316] cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Search className="w-3.5 h-3.5 text-[#78716C]" />
                    {term}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#A8A29E]" />
                </button>
              ))}
            </div>
          ) : (
            <div className="py-1.5">
              {suggestedProducts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    openProduct(p);
                    setIsSearchOpen(false);
                  }}
                  className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#FAF8F4] text-left cursor-pointer"
                >
                  <img
                    src={p.images[0]}
                    alt={p.title}
                    className="w-10 h-12 object-cover rounded border border-[#E5DFD3]"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-semibold uppercase text-[#9A7738] block truncate">
                      {p.brand}
                    </span>
                    <div className="text-xs font-medium text-[#121316] truncate">{p.title}</div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[#121316] tabular-nums">
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[10px] text-[#645E56]">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        {p.rating}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
              <button
                onClick={() => performSearch(localQuery.trim())}
                className="w-full px-4 py-2.5 bg-[#FAF8F4] hover:bg-[#F3EFE6] text-xs font-semibold text-[#121316] text-center cursor-pointer"
              >
                See all results for &quot;{localQuery.trim()}&quot; &rarr;
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
