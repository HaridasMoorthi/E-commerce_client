import React from 'react';
import { ECommerceProvider, useECommerce } from './context/ECommerceContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { LegalModal } from './components/layout/LegalModal';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { LoginPage } from './pages/LoginPage';
import { TrackingPage } from './pages/TrackingPage';
import { ProductDetail } from './components/pdp/ProductDetail';
import { CartDrawer } from './components/cart/CartDrawer';
import { WishlistDrawer } from './components/wishlist/WishlistDrawer';
import { SearchModal } from './components/search/SearchModal';
import { CheckoutModal } from './components/checkout/CheckoutModal';
import { OrderSuccessModal } from './components/checkout/OrderSuccessModal';
import { AdminDashboard } from './components/admin/AdminDashboard';

const MainContent: React.FC = () => {
  const { currentView, selectedProduct } = useECommerce();

  // 1. Enterprise Admin Dashboard
  if (currentView === 'admin') {
    return <AdminDashboard />;
  }

  // 2. Dedicated Enterprise Login Page (Replaces Pop-up Modal)
  if (currentView === 'login') {
    return <LoginPage />;
  }

  // 3. Dedicated Full-Page Live Shipment Tracking (Replaces Pop-up Modal)
  if (currentView === 'tracking') {
    return <TrackingPage />;
  }

  return (
    <main className="min-h-screen">
      {/* 4. Homepage View */}
      {currentView === 'home' && <HomePage />}

      {/* 5. Product Listing Page (PLP) */}
      {currentView === 'plp' && <CatalogPage />}

      {/* 6. Product Detail Page (PDP) */}
      {currentView === 'pdp' && selectedProduct && (
        <ProductDetail product={selectedProduct} />
      )}
    </main>
  );
};

const AppShell: React.FC = () => {
  const { currentView, storeContent } = useECommerce();

  // Admin and Login portals render as dedicated standalone full pages (no customer header/footer)
  const isStandalonePage = currentView === 'admin' || currentView === 'login';

  return (
    <div
      style={!isStandalonePage ? { backgroundColor: storeContent.themeBgColor || '#FAF8F4' } : undefined}
      className="flex flex-col min-h-screen bg-[#FAF8F4] w-full max-w-full overflow-x-clip"
    >
      {!isStandalonePage && <Header />}
      <MainContent />
      {!isStandalonePage && <Footer />}

      {/* Global Shopping Overlays (Cart, Wishlist, Search, Checkout) */}
      <CartDrawer />
      <WishlistDrawer />
      <SearchModal />
      <CheckoutModal />
      <OrderSuccessModal />
      <LegalModal />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ECommerceProvider>
      <AppShell />
    </ECommerceProvider>
  );
};

export default App;
