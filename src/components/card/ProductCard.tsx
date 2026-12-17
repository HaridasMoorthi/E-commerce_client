import React, { useState } from 'react';
import { Heart, Star, Crown } from 'lucide-react';
import { Product } from '../../types';
import { useECommerce } from '../../context/ECommerceContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { openProduct, toggleWishlist, isInWishlist, addToCart, storeContent } = useECommerce();
  const [isHovered, setIsHovered] = useState(false);
  const isSaved = isInWishlist(product.id);

  const displayImage = product.images[0];

  return (
    <div
      className="group relative bg-white border border-[#E5DFD3] rounded-sm overflow-hidden hover:border-[#9A7738] hover:shadow-xl transition-all duration-300 flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Media Image Container (Signature 3:4 portrait ratio) */}
      <div
        onClick={() => openProduct(product)}
        className="relative w-full aspect-[3/4] bg-[#F3EFE6] overflow-hidden cursor-pointer"
      >
        <img
          src={displayImage}
          alt={product.title}
          className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          loading="lazy"
        />

        {/* Badges Overlay */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 pointer-events-none">
          {product.isLuxe && (
            <span className="inline-flex items-center gap-1 bg-[#121316]/90 backdrop-blur-md text-[#D8BD82] font-cinzel font-semibold text-[9px] uppercase tracking-widest px-2.5 py-1 rounded-sm border border-[#D8BD82]/40 shadow-sm">
              <Crown className="w-2.5 h-2.5 text-[#D8BD82]" />
              <span>{storeContent.plpLuxeBadgeLabel || 'ATELIER LUXE'}</span>
            </span>
          )}
          {product.isBestseller && !product.isLuxe && (
            <span className="bg-[#121316]/85 backdrop-blur-md text-white font-semibold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-sm shadow-sm">
              {storeContent.plpBestsellerBadgeLabel || 'BESTSELLER'}
            </span>
          )}
          {product.isDealOfTheDay && (
            <span className="bg-[#4A121F]/90 backdrop-blur-md text-[#FAF8F4] border border-white/20 font-semibold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-sm shadow-sm">
              {storeContent.plpVaultBadgeLabel || 'PRIVATE VAULT'}
            </span>
          )}
        </div>

        {/* Wishlist Heart Toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product);
          }}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 shadow-md z-10 cursor-pointer backdrop-blur-md ${
            isSaved
              ? 'bg-[#4A121F] text-white scale-105'
              : 'bg-white/90 text-[#26211D] hover:text-[#4A121F] hover:bg-white border border-[#E5DFD3]'
          }`}
          aria-label="Wishlist"
        >
          <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-white stroke-white' : ''}`} />
        </button>

        {/* Clean Light Quick-Add Size Bar on Desktop Hover */}
        <div
          className={`absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-md px-3 py-2.5 transition-all duration-300 z-10 border-t border-[#E5DFD3] ${
            isHovered ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-[9px] font-semibold tracking-[0.18em] text-[#9A7738] text-center uppercase mb-1.5">
            Select Size to Add to Bag
          </div>
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            {product.sizes.map((size) => {
              const inStock = (product.stockPerSize[size] ?? 1) > 0;
              return (
                <button
                  key={size}
                  disabled={!inStock}
                  onClick={() => addToCart(product, size, product.colors[0]?.name || 'Standard')}
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-sm border transition-all cursor-pointer ${
                    inStock
                      ? 'border-[#E5DFD3] bg-[#FAF8F4] text-[#121316] hover:border-[#121316] hover:bg-[#121316] hover:text-white'
                      : 'border-stone-200 text-stone-300 line-through cursor-not-allowed bg-stone-50'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Product Details Section */}
      <div className="p-3.5 flex flex-col flex-1 justify-between bg-white">
        <div>
          {/* Brand & Rating Row */}
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#9A7738] truncate">
              {product.brand}
            </span>
            <div className="flex items-center gap-1 bg-[#FAF8F4] border border-[#E5DFD3] px-1.5 py-0.5 rounded-sm text-[10px] font-semibold text-[#121316] flex-shrink-0">
              <span>{product.rating}</span>
              <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
            </div>
          </div>

          {/* Product Title */}
          <h3
            onClick={() => openProduct(product)}
            className="text-sm text-[#121316] font-serif font-semibold line-clamp-2 min-h-[2.4rem] hover:text-[#9A7738] cursor-pointer transition-colors leading-snug"
            title={product.title}
          >
            {product.title}
          </h3>
        </div>

        {/* Pricing + Quick View Action */}
        <div className="mt-2.5 pt-2.5 border-t border-[#E5DFD3]/70 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm sm:text-base font-sans font-semibold tabular-nums text-[#121316]">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.mrp > product.price && (
              <span className="text-xs text-[#645E56] line-through tabular-nums">
                ₹{product.mrp.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          <button
            onClick={() => openProduct(product)}
            className="text-[10px] font-semibold uppercase tracking-wider text-[#121316] hover:text-[#9A7738] border border-[#E5DFD3] hover:border-[#9A7738] px-2 py-1 rounded-sm transition-colors cursor-pointer"
          >
            {storeContent.plpCardViewLabel || 'View'}
          </button>
        </div>
      </div>
    </div>
  );
};
