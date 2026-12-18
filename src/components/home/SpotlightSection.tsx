import React, { useRef } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';

interface SpotlightBrand {
  id: string;
  brandName: string;
  logoText: string;
  image: string;
  discount: string;
  subtitle: string;
  category: string;
}

const SPOTLIGHT_BRANDS: SpotlightBrand[] = [
  {
    id: 'sp-1',
    brandName: 'Old Money Tailoring',
    logoText: 'OLD MONEY TAILORING',
    image: '/images/menswear/camel-chesterfield-overcoat.jpg',
    discount: 'Up to 50% off',
    subtitle: 'Camel Chesterfield Overcoats & Three-Piece Suits',
    category: 'Suits & Tuxedos'
  },
  {
    id: 'sp-2',
    brandName: 'Brioni Milano',
    logoText: 'BRIONI MILANO',
    image: '/images/menswear/lake-como-riviera-blazer.jpg',
    discount: 'Up to 50% off',
    subtitle: 'Lake Como Unlined Blazers & Pleated Trousers',
    category: 'Suits & Tuxedos'
  },
  {
    id: 'sp-3',
    brandName: 'Ralph Lauren',
    logoText: 'PURPLE LABEL',
    image: '/images/menswear/ivory-gurkha-trousers.jpg',
    discount: 'Min 40% off',
    subtitle: 'High-Waisted Ivory Twin-Buckle Gurkha Trousers',
    category: 'Trousers & Chinos'
  },
  {
    id: 'sp-4',
    brandName: 'Tom Ford',
    logoText: 'TOM FORD',
    image: '/images/menswear/black-tie-tuxedo-portrait.jpg',
    discount: 'Min 45% off',
    subtitle: 'Double-Breasted Black-Tie Silk Grosgrain Tuxedos',
    category: 'Suits & Tuxedos'
  },
  {
    id: 'sp-5',
    brandName: 'Loro Piana',
    logoText: 'LORO PIANA',
    image: '/images/menswear/ivory-cashmere-sweater.jpg',
    discount: 'Up to 40% off',
    subtitle: 'Grade-A Mongolian Cashmere Cable Crewnecks',
    category: 'Knitwear & Sweaters'
  }
];

export const SpotlightSection: React.FC = () => {
  const { openCategory, storeContent } = useECommerce();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -350 : 350;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="py-12 bg-white border-b border-[#E5DFD3] relative group/spotlight">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="mb-7">
          <span
            className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#9A7738] block mb-1"
            style={{ color: storeContent.themeAccentColor || '#9A7738' }}
          >
            {storeContent.spotlightEyebrow || 'HERITAGE HOUSES'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-[#121316] tracking-tight">
            {storeContent.spotlightTitle || 'In the Spotlight'}
          </h2>
          {storeContent.spotlightSubtitle && (
            <p className="text-xs sm:text-sm text-[#645E56] mt-1">{storeContent.spotlightSubtitle}</p>
          )}
        </div>

        {/* Brand Spotlight Grid / Scroll */}
        <div
          ref={scrollRef}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 overflow-x-auto pb-2 no-scrollbar"
        >
          {SPOTLIGHT_BRANDS.map((item) => (
            <div
              key={item.id}
              onClick={() => openCategory(item.category, 'men')}
              className="flex flex-col group cursor-pointer"
            >
              {/* Media Card */}
              <div className="relative aspect-[4/5] rounded-sm overflow-hidden bg-[#F3EFE6] border border-[#E5DFD3] shadow-2xs group-hover:shadow-lg transition-all duration-300">
                <img
                  src={item.image}
                  alt={item.brandName}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                  loading="lazy"
                />

                {/* Bottom Gradient Overlay for Logo */}
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex items-end p-4">
                  <div className="text-white">
                    <span className="font-cinzel font-semibold text-base tracking-[0.14em] uppercase drop-shadow-md">
                      {item.logoText}
                    </span>
                  </div>
                </div>
              </div>

              {/* Text Below Card */}
              <div className="pt-2.5 text-left">
                <span className="block text-sm font-semibold text-[#121316] group-hover:text-[#9A7738] transition-colors leading-tight">
                  {item.discount}
                </span>
                <span className="block text-xs text-[#645E56] mt-0.5 font-normal truncate">
                  {item.subtitle}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Scroll Arrows */}
        <button
          onClick={() => scroll('left')}
          className="hidden md:flex absolute -left-2 top-1/2 -translate-y-4 w-9 h-9 rounded-full bg-white shadow-lg border border-[#E5DFD3] text-[#26211D] hover:text-[#121316] items-center justify-center z-10 opacity-0 group-hover/spotlight:opacity-100 transition-opacity cursor-pointer"
          aria-label="Scroll Left"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={() => scroll('right')}
          className="hidden md:flex absolute -right-2 top-1/2 -translate-y-4 w-9 h-9 rounded-full bg-white shadow-lg border border-[#E5DFD3] text-[#26211D] hover:text-[#9A7738] items-center justify-center z-10 opacity-0 group-hover/spotlight:opacity-100 transition-opacity cursor-pointer"
          aria-label="Scroll Right"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
};
