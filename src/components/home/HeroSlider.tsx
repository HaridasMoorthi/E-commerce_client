import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';

export const HeroSlider: React.FC = () => {
  const { openCategory, banners } = useECommerce();
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (banners.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) return null;

  const banner = banners[currentSlide] || banners[0];

  return (
    <section className="relative w-full h-[420px] sm:h-[490px] lg:h-[540px] bg-[#121316] overflow-hidden group">
      {/* Background Hero Banner */}
      <img
        src={banner.desktopImage}
        alt={banner.title}
        {...(currentSlide === 0 ? { fetchpriority: 'high' } as any : {})}
        className="w-full h-full object-cover object-center transition-transform duration-1000 transform scale-100 group-hover:scale-[1.015]"
      />

      {/* Editorial Atmospheric Vignette — Keeps Subject Unobstructed on Right */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0d0e11]/90 via-[#0d0e11]/55 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0d0e11]/50 via-transparent to-black/20" />

      {/* Old Money Editorial Content */}
      <div className="absolute inset-0 flex items-center px-14 sm:px-16 lg:px-20 max-w-7xl mx-auto">
        <div className="max-w-xl text-left text-white space-y-4">
          <div className="inline-flex items-center gap-2.5">
            <span className="h-px w-6 bg-[#D8BD82]" />
            <span className="text-[#D8BD82] text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.26em] font-cinzel">
              {banner.tag}
            </span>
          </div>

          <h1
            className="font-serif font-semibold text-white tracking-[0.015em] leading-[1.06] drop-shadow-sm"
            style={{ fontSize: 'clamp(2.15rem, 1.35rem + 2.8vw, 3.85rem)' }}
          >
            {banner.title}
          </h1>

          <p className="text-sm sm:text-base font-normal text-stone-200/90 leading-relaxed max-w-md font-sans">
            {banner.subtitle}
          </p>

          <div className="pt-2">
            <button
              onClick={() => openCategory(banner.ctaCategory || 'Suits & Tuxedos', 'men')}
              className="inline-flex items-center gap-2.5 bg-[#FAF8F4] text-[#121316] hover:bg-[#D8BD82] hover:text-[#121316] px-6 py-3 rounded-sm text-[11px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 shadow-lg cursor-pointer font-sans border border-white/20"
            >
              <span>{banner.linkText}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Nav Arrows */}
      <button
        onClick={() => setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length)}
        className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/45 hover:bg-white text-white hover:text-[#121316] border border-white/20 backdrop-blur-sm flex items-center justify-center transition-all shadow-md cursor-pointer z-20"
        aria-label="Previous Slide"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        onClick={() => setCurrentSlide((prev) => (prev + 1) % banners.length)}
        className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/45 hover:bg-white text-white hover:text-[#121316] border border-white/20 backdrop-blur-sm flex items-center justify-center transition-all shadow-md cursor-pointer z-20"
        aria-label="Next Slide"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-4 inset-x-0 flex justify-center gap-2 z-20">
        {banners.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
              idx === currentSlide ? 'w-7 bg-[#D8BD82]' : 'w-2 bg-white/40 hover:bg-white/70'
            }`}
            aria-label={`Slide ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
};
