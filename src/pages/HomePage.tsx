import React from 'react';
import { useECommerce } from '../context/ECommerceContext';
import { MenswearRailHero } from '../components/home/MenswearRailHero';
import { CategoryShowcase } from '../components/home/CategoryShowcase';

export const HomePage: React.FC = () => {
  const { storeContent } = useECommerce();

  return (
    <div className="flex flex-col">
      {/* 1. Interactive Menswear Curved Garment Rail Hero */}
      {storeContent.showHeroRail && <MenswearRailHero />}

      {/* 2. Distinct Shop-by-Category Department Strip */}
      {storeContent.showCategoryStrip && <CategoryShowcase />}
    </div>
  );
};
