import React from 'react';
import { useECommerce } from '../context/ECommerceContext';
import { MenswearRailHero } from '../components/home/MenswearRailHero';
import { CategoryShowcase } from '../components/home/CategoryShowcase';
import { FlashDeals } from '../components/home/FlashDeals';

export const HomePage: React.FC = () => {
  const { storeContent } = useECommerce();

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Interactive Menswear Curved Garment Rail Hero */}
      {storeContent.showHeroRail && <MenswearRailHero />}

      {/* 2. Distinct Shop-by-Category Department Strip */}
      {storeContent.showCategoryStrip && <CategoryShowcase />}

      {/* 3. Tabbed Menswear Essentials Grid (Shirts, Trousers, Suits, Knitwear) */}
      {storeContent.showVault && <FlashDeals />}
    </div>
  );
};
