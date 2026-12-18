import React, { Suspense, lazy } from 'react';
import { ECommerceProvider, useECommerce } from './context/ECommerceContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { CartDrawer } from './components/cart/CartDrawer';
import { WishlistDrawer } from './components/wishlist/WishlistDrawer';
import { SearchModal } from './components/search/SearchModal';

// Code-split secondary views and heavy Admin / Checkout / Payment modules for fast homepage TTI
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const TrackingPage = lazy(() => import('./pages/TrackingPage').then((m) => ({ default: m.TrackingPage })));
const CatalogPage = lazy(() => import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage })));
const ProductDetail = lazy(() =>
  import('./components/pdp/ProductDetail').then((m) => ({ default: m.ProductDetail }))
);
const CheckoutModal = lazy(() =>
  import('./components/checkout/CheckoutModal').then((m) => ({ default: m.CheckoutModal }))
);
const OrderSuccessModal = lazy(() =>
  import('./components/checkout/OrderSuccessModal').then((m) => ({ default: m.OrderSuccessModal }))
);
const LegalModal = lazy(() =>
  import('./components/layout/LegalModal').then((m) => ({ default: m.LegalModal }))
);

const ViewFallback: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF8F4] text-xs tracking-widest uppercase text-[#746A5E]">
    Loading Atelier View...
  </div>
);

const MainContent: React.FC = () => {
  const { currentView, selectedProduct } = useECommerce();

  // 1. Enterprise Admin Dashboard (lazy-loaded on demand)
  if (currentView === 'admin') {
    return (
      <Suspense fallback={<ViewFallback />}>
        <AdminDashboard />
      </Suspense>
    );
  }

  // 2. Dedicated Enterprise Login Page
  if (currentView === 'login') {
    return (
      <Suspense fallback={<ViewFallback />}>
        <LoginPage />
      </Suspense>
    );
  }

  // 3. Dedicated Full-Page Live Shipment Tracking
  if (currentView === 'tracking') {
    return (
      <Suspense fallback={<ViewFallback />}>
        <TrackingPage />
      </Suspense>
    );
  }

  return (
    <main className="min-h-screen">
      {/* 4. Homepage View */}
      {currentView === 'home' && <HomePage />}

      {/* 5. Product Listing Page (PLP) */}
      {currentView === 'plp' && (
        <Suspense fallback={<ViewFallback />}>
          <CatalogPage />
        </Suspense>
      )}

      {/* 6. Product Detail Page (PDP) */}
      {currentView === 'pdp' && selectedProduct && (
        <Suspense fallback={<ViewFallback />}>
          <ProductDetail product={selectedProduct} />
        </Suspense>
      )}
    </main>
  );
};

const AppShell: React.FC = () => {
  const {
    currentView,
    storeContent,
    isCheckoutOpen,
    isOrderSuccessOpen,
    legalModal,
  } = useECommerce();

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

      {/* Global Shopping Overlays */}
      <CartDrawer />
      <WishlistDrawer />
      <SearchModal />
      {isCheckoutOpen && (
        <Suspense fallback={null}>
          <CheckoutModal />
        </Suspense>
      )}
      {isOrderSuccessOpen && (
        <Suspense fallback={null}>
          <OrderSuccessModal />
        </Suspense>
      )}
      {legalModal && (
        <Suspense fallback={null}>
          <LegalModal />
        </Suspense>
      )}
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
