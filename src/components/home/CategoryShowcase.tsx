import React, { useRef } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';

interface CategoryStripItem {
  name: string;
  image: string;
  category: string;
}

const CATEGORY_STRIP_ITEMS: CategoryStripItem[] = [
  {
    name: 'Dress Shirts',
    image: '/images/menswear/white-western-dress-shirt.jpg',
    category: 'Shirts & Polos'
  },
  {
    name: 'Western Shirts',
    image: '/images/menswear/western-indigo-overshirt.jpg',
    category: 'Shirts & Polos'
  },
  {
    name: 'Gurkha Trousers',
    image: '/images/menswear/ivory-gurkha-trousers.jpg',
    category: 'Trousers & Chinos'
  },
  {
    name: 'Flannel Trousers',
    image: '/images/menswear/charcoal-flannel-trousers.jpg',
    category: 'Trousers & Chinos'
  },
  {
    name: 'Pleated Chinos',
    image: '/images/menswear/khaki-pleated-chinos.jpg',
    category: 'Trousers & Chinos'
  },
  {
    name: 'Bespoke Suits',
    image: '/images/menswear/lake-como-riviera-blazer.jpg',
    category: 'Suits & Tuxedos'
  },
  {
    name: 'Black-Tie Tuxedos',
    image: '/images/menswear/black-tie-tuxedo-portrait.jpg',
    category: 'Suits & Tuxedos'
  },
  {
    name: 'Knitted Polos',
    image: '/images/menswear/navy-knit-polo.jpg',
    category: 'Shirts & Polos'
  },
  {
    name: 'Cashmere Knits',
    image: '/images/menswear/ivory-cashmere-sweater.jpg',
    category: 'Knitwear & Sweaters'
  },
  {
    name: 'Chesterfield Coats',
    image: '/images/menswear/camel-chesterfield-overcoat.jpg',
    category: 'Knitwear & Sweaters'
  },
  {
    name: 'Penny Loafers',
    image: '/images/menswear/oxblood-penny-loafers.jpg',
    category: 'Shoes & Accessories'
  }
];

export const CategoryShowcase: React.FC = () => {
  const { openCategory } = useECommerce();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -350 : 350;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="py-7 bg-[#FAF8F4] border-b border-[#E5DFD3] relative group/strip overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div
          ref={scrollRef}
          className="flex items-start gap-3.5 sm:gap-5 overflow-x-auto pb-2 no-scrollbar scroll-smooth"
        >
          {CATEGORY_STRIP_ITEMS.map((item, idx) => (
            <button
              key={idx}
              onClick={() => openCategory(item.category, 'men')}
              className="flex flex-col items-center flex-shrink-0 group cursor-pointer focus:outline-none"
            >
              {/* Rectangular Portrait Tile */}
              <div className="w-[100px] sm:w-[114px] aspect-[4/5] rounded-sm overflow-hidden bg-[#F3EFE6] border border-[#E5DFD3] shadow-2xs group-hover:border-[#9A7738] group-hover:shadow-md transition-all duration-300">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-500"
                  loading="lazy"
                />
              </div>

              {/* Label Centered Below Tile */}
              <span className="text-xs sm:text-[13px] font-medium text-[#26211D] group-hover:text-[#9A7738] mt-2 text-center transition-colors tracking-tight">
                {item.name}
              </span>
            </button>
          ))}
        </div>

        {/* Scroll Arrows */}
        <button
          onClick={() => scroll('left')}
          className="hidden md:flex absolute left-1 top-1/2 -translate-y-8 w-9 h-9 rounded-full bg-white shadow-lg border border-[#E5DFD3] text-[#26211D] hover:text-[#121316] items-center justify-center z-10 opacity-0 group-hover/strip:opacity-100 transition-opacity cursor-pointer"
          aria-label="Scroll Left"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={() => scroll('right')}
          className="hidden md:flex absolute right-1 top-1/2 -translate-y-8 w-9 h-9 rounded-full bg-white shadow-lg border border-[#E5DFD3] text-[#26211D] hover:text-[#9A7738] items-center justify-center z-10 opacity-0 group-hover/strip:opacity-100 transition-opacity cursor-pointer"
          aria-label="Scroll Right"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
};
