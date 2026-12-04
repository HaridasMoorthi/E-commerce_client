import React, { useRef } from 'react';
import { ChevronRight, ChevronLeft, Sparkles } from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';

interface CelebrateCard {
  id: string;
  oneWord: string;
  subtitle: string;
  tag: string;
  badge: string;
  image: string;
  discount: string;
  category: string;
}

const CELEBRATE_ITEMS: CelebrateCard[] = [
  {
    id: 'cel-1',
    oneWord: 'Tuxedo',
    subtitle: 'Black-Tie Silk Grosgrain Tuxedos',
    tag: 'Black Tie Gala',
    badge: 'Luxe Bespoke',
    image: '/images/menswear/black-tie-tuxedo-portrait.jpg',
    discount: 'Up to 50% off',
    category: 'Suits & Tuxedos'
  },
  {
    id: 'cel-2',
    oneWord: 'Suiting',
    subtitle: 'Savile Row Super 150s Wool Suits',
    tag: 'Bespoke Tailoring',
    badge: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&auto=format&fit=crop&q=80',
    discount: 'Min 45% off',
    category: 'Suits & Tuxedos'
  },
  {
    id: 'cel-3',
    oneWord: 'Overcoats',
    subtitle: 'Double-Breasted Camel Chesterfields',
    tag: 'Sartorial Club',
    badge: 'New Season',
    image: '/images/menswear/camel-chesterfield-overcoat.jpg',
    discount: 'Up to 50% off',
    category: 'Knitwear & Sweaters'
  },
  {
    id: 'cel-4',
    oneWord: 'Cashmere',
    subtitle: 'Grade-A Mongolian Cable Knits',
    tag: 'Quiet Luxury',
    badge: 'Loro Piana',
    image: '/images/menswear/ivory-cashmere-sweater.jpg',
    discount: 'Min 40% off',
    category: 'Knitwear & Sweaters'
  },
  {
    id: 'cel-5',
    oneWord: 'Trousers',
    subtitle: 'Charcoal & Ivory Pleated Pants',
    tag: 'Sartorial Trousers',
    badge: 'Trending',
    image: '/images/menswear/charcoal-flannel-trousers.jpg',
    discount: 'Min 35% off',
    category: 'Trousers & Chinos'
  }
];

export const StylesToCelebrate: React.FC = () => {
  const { openCategory, storeContent } = useECommerce();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -350 : 350;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section
      className="py-12 bg-[#FAF8F4] border-b border-[#E5DFD3] relative group/celebrate"
      style={{ backgroundColor: storeContent.themeBgColor || '#FAF8F4' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Section Header */}
        <div className="flex items-end justify-between mb-7">
          <div>
            <span
              className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#9A7738] block mb-1"
              style={{ color: storeContent.themeAccentColor || '#9A7738' }}
            >
              {storeContent.stylesEyebrow || 'OCCASION EDIT'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-[#121316] tracking-tight">
              {storeContent.stylesTitle || 'Styles To Celebrate In'}
            </h2>
            <p className="text-xs sm:text-sm text-[#645E56] mt-1">
              {storeContent.stylesSubtitle || 'Curated Savile Row suiting, Chesterfield coats, pleated flannel trousers & black-tie eveningwear.'}
            </p>
          </div>

          <button
            onClick={() => openCategory('Suits & Tuxedos', 'men')}
            className="hidden sm:flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-[#121316] hover:text-[#9A7738] cursor-pointer transition-colors"
          >
            <span>VIEW ALL MENSWEAR</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Professional Full-Bleed Editorial Cards */}
        <div
          ref={scrollRef}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 overflow-x-auto pb-2 no-scrollbar"
        >
          {CELEBRATE_ITEMS.map((item) => (
            <div
              key={item.id}
              onClick={() => openCategory(item.category, 'men')}
              className="flex flex-col group cursor-pointer"
            >
              {/* Media Card */}
              <div className="relative aspect-[3/4] sm:aspect-[4/5] rounded-sm overflow-hidden bg-[#121316] shadow-2xs group-hover:shadow-xl transition-all duration-500 border border-[#E5DFD3]">
                <img
                  src={item.image}
                  alt={item.oneWord}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                  loading="lazy"
                />

                {/* Dark Luxury Gradient Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/25 transition-colors" />

                {/* Top Badge Overlay */}
                <div className="absolute top-3 inset-x-3 flex items-center justify-between z-10">
                  <span className="text-[9px] font-medium uppercase tracking-widest text-white/95 bg-black/50 backdrop-blur-md px-2 py-0.5 rounded-sm border border-white/15">
                    {item.tag}
                  </span>
                  <span className="text-[9px] font-semibold text-[#D8BD82] bg-black/65 backdrop-blur-md px-2 py-0.5 rounded-sm border border-[#D8BD82]/30 flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5 text-[#D8BD82]" />
                    <span>{item.badge}</span>
                  </span>
                </div>

                {/* Editorial Serif Headline Built on Top of Image */}
                <div className="absolute inset-x-0 bottom-0 p-4 text-center z-10 flex flex-col items-center justify-end">
                  <h3 className="font-serif font-semibold text-2xl sm:text-3xl tracking-wide text-white drop-shadow-lg leading-tight group-hover:text-[#D8BD82] transition-colors">
                    {item.oneWord}
                  </h3>

                  <p className="text-[11px] sm:text-xs text-white/90 font-normal tracking-wide mt-1 drop-shadow-md line-clamp-1">
                    {item.subtitle}
                  </p>

                  {/* Sleek CTA Pill */}
                  <div className="mt-2.5 inline-flex items-center gap-1 px-3 py-1 rounded-sm bg-[#FAF8F4] text-[#121316] font-semibold text-[11px] shadow-md group-hover:bg-[#D8BD82] transition-all">
                    <span>{item.discount}</span>
                    <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </div>

              {/* Text Below Card */}
              <div className="pt-2.5 text-center">
                <span className="text-xs sm:text-sm font-semibold text-[#121316] group-hover:text-[#9A7738] transition-colors block">
                  {item.discount}
                </span>
                <span className="text-[11px] text-[#645E56] font-normal block truncate mt-0.5">
                  {item.subtitle}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Scroll Arrows */}
        <button
          onClick={() => scroll('left')}
          className="hidden md:flex absolute -left-2 top-1/2 -translate-y-4 w-9 h-9 rounded-full bg-white shadow-lg border border-[#E5DFD3] text-[#26211D] hover:text-[#121316] items-center justify-center z-10 opacity-0 group-hover/celebrate:opacity-100 transition-opacity cursor-pointer"
          aria-label="Scroll Left"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={() => scroll('right')}
          className="hidden md:flex absolute -right-2 top-1/2 -translate-y-4 w-9 h-9 rounded-full bg-white shadow-lg border border-[#E5DFD3] text-[#26211D] hover:text-[#9A7738] items-center justify-center z-10 opacity-0 group-hover/celebrate:opacity-100 transition-opacity cursor-pointer"
          aria-label="Scroll Right"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
};
