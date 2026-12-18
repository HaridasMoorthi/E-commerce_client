import React, { useRef } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';

interface StylistPick {
  id: string;
  headline: string;
  subcaption: string;
  image: string;
  category: string;
}

const STYLISTS_PICKS: StylistPick[] = [
  {
    id: 'spk-1',
    headline: 'Lake Como Tailoring',
    subcaption: 'Unlined navy linen blazers & taupe pleated trousers',
    image: '/images/menswear/lake-como-riviera-blazer.jpg',
    category: 'Suits & Tuxedos'
  },
  {
    id: 'spk-2',
    headline: 'Cashmere Layering',
    subcaption: 'Mongolian cable-knit sweaters over sky Oxford collars',
    image: '/images/menswear/ivory-cashmere-sweater.jpg',
    category: 'Knitwear & Sweaters'
  },
  {
    id: 'spk-3',
    headline: 'Goodyear Loafers',
    subcaption: 'Hand-burnished oxblood cordovan & French calfskin',
    image: '/images/menswear/oxblood-penny-loafers.jpg',
    category: 'Shoes & Accessories'
  },
  {
    id: 'spk-4',
    headline: 'Riviera Knit Polos',
    subcaption: 'Biella 18-gauge silk-cotton spread-collar polos',
    image: '/images/menswear/navy-knit-polo.jpg',
    category: 'Shirts & Polos'
  },
  {
    id: 'spk-5',
    headline: 'Gurkha Tailoring',
    subcaption: 'High-waisted ivory twin-buckle & flannel trousers',
    image: '/images/menswear/ivory-gurkha-trousers.jpg',
    category: 'Trousers & Chinos'
  }
];

export const StylistsPicks: React.FC = () => {
  const { openCategory, storeContent } = useECommerce();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -350 : 350;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="py-12 bg-white border-b border-[#E5DFD3] relative group/stylists">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="mb-7">
          <span
            className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#9A7738] block mb-1"
            style={{ color: storeContent.themeAccentColor || '#9A7738' }}
          >
            {storeContent.stylistsEyebrow || 'SEASONAL HIGHLIGHTS'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-[#121316] tracking-tight">
            {storeContent.stylistsTitle || 'Recommended Styles'}
          </h2>
        </div>

        {/* Editorial Trends Grid / Carousel */}
        <div
          ref={scrollRef}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 overflow-x-auto pb-2 no-scrollbar"
        >
          {STYLISTS_PICKS.map((item) => (
            <div
              key={item.id}
              onClick={() => openCategory(item.category, 'men')}
              className="group relative aspect-[3/4] rounded-sm overflow-hidden bg-[#121316] cursor-pointer shadow-xs hover:shadow-xl transition-all duration-300 border border-[#E5DFD3]"
            >
              {/* Full-Bleed Photography */}
              <img
                src={item.image}
                alt={item.headline}
                className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                loading="lazy"
              />

              {/* Gradient Scrim for Contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-end p-4 text-center" />

              {/* Editorial Serif Overlay Typography */}
              <div className="absolute inset-x-0 bottom-0 p-4 text-center z-10 space-y-1">
                <h3 className="text-xl sm:text-2xl font-serif font-semibold text-white tracking-wide drop-shadow-md leading-tight group-hover:text-[#D8BD82] transition-colors">
                  {item.headline}
                </h3>
                <p className="text-[11px] sm:text-xs text-white/90 font-normal leading-snug drop-shadow line-clamp-2">
                  {item.subcaption}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Scroll Arrows */}
        <button
          onClick={() => scroll('left')}
          className="hidden md:flex absolute -left-2 top-1/2 -translate-y-4 w-9 h-9 rounded-full bg-white shadow-lg border border-[#E5DFD3] text-[#26211D] hover:text-[#121316] items-center justify-center z-10 opacity-0 group-hover/stylists:opacity-100 transition-opacity cursor-pointer"
          aria-label="Scroll Left"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={() => scroll('right')}
          className="hidden md:flex absolute -right-2 top-1/2 -translate-y-4 w-9 h-9 rounded-full bg-white shadow-lg border border-[#E5DFD3] text-[#26211D] hover:text-[#9A7738] items-center justify-center z-10 opacity-0 group-hover/stylists:opacity-100 transition-opacity cursor-pointer"
          aria-label="Scroll Right"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
};
