import React from 'react';
import { useECommerce } from '../context/ECommerceContext';
import { MenswearRailHero } from '../components/home/MenswearRailHero';
import { CategoryShowcase } from '../components/home/CategoryShowcase';
import { SpotlightSection } from '../components/home/SpotlightSection';
import { StylesToCelebrate } from '../components/home/StylesToCelebrate';
import { StylistsPicks } from '../components/home/StylistsPicks';
import { LuxeEditSection } from '../components/home/LuxeEditSection';
import { FlashDeals } from '../components/home/FlashDeals';
import { BrandsCarousel } from '../components/home/BrandsCarousel';

export const HomePage: React.FC = () => {
  const { storeContent } = useECommerce();

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Hero Bespoke Menswear Curved Rail Showcase */}
      <MenswearRailHero />

      {/* 2. Horizontal Category Strip */}
      {storeContent.showCategoryStrip && <CategoryShowcase />}

      {/* 3. In the Spotlight Brand Cards */}
      {storeContent.showSpotlight && <SpotlightSection />}

      {/* 4. Styles To Celebrate In */}
      {storeContent.showStyles && <StylesToCelebrate />}

      {/* 5. Stylists' Picks Editorial Cards */}
      {storeContent.showStylists && <StylistsPicks />}

      {/* 6. Luxe Bespoke Feature Section */}
      {storeContent.showLuxe && <LuxeEditSection />}

      {/* 7. Private Vault & Flash Deals */}
      {storeContent.showVault && <FlashDeals />}

      {/* 8. Official Brand Partners */}
      {storeContent.showAteliers && <BrandsCarousel />}
    </div>
  );
};
