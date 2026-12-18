import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, WishlistItem, Coupon, FilterState, ShippingAddress, Brand, Category } from '../types';
import { PRODUCTS } from '../data/products';
import { COUPONS } from '../data/coupons';
import { HERO_BANNERS, HeroBanner } from '../data/banners';
import { BRANDS, CATEGORIES } from '../data/categories';
import {
  apiGetOrders,
  apiCreateOrder,
  apiGetProfile,
  apiGetUsers,
  apiUpdateOrderStatus,
  clearAuthTokens
} from '../services/backendApi';

export interface RegisteredCustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  provider: 'email' | 'google';
  createdAt: string;
  ordersCount?: number;
  totalSpend?: number;
}

export interface NavMenuItem {
  id: string;
  label: string;
  categoryId: string;
  categoryName: string;
  gender: string;
  visible: boolean;
}

export interface StoreContent {
  showAnnouncementBar: boolean;
  announcementTicker: string;
  brandTagline: string;
  themeBgColor: string;
  themeAccentColor: string;
  navItems: NavMenuItem[];
  megaMenuBadge: string;
  megaMenuHeadline: string;
  megaMenuDescription: string;
  showHeroRail: boolean;
  railHeroEyebrowLeft: string;
  railHeroHeadline: string;
  railHeroHint: string;
  railHeroManifestoLine1: string;
  railHeroManifestoLine2: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroTag: string;
  heroButtonText: string;
  heroImage: string;
  showCategoryStrip: boolean;
  categoryStripEyebrow: string;
  categoryStripTitle: string;
  showSpotlight: boolean;
  spotlightEyebrow: string;
  spotlightTitle: string;
  spotlightSubtitle: string;
  showStyles: boolean;
  stylesEyebrow: string;
  stylesTitle: string;
  stylesSubtitle: string;
  showStylists: boolean;
  stylistsEyebrow: string;
  stylistsTitle: string;
  showLuxe: boolean;
  luxeTitle: string;
  luxeSubtitle: string;
  luxeButtonText: string;
  luxeBannerImage: string;
  showVault: boolean;
  showVaultTimer: boolean;
  vaultEyebrow: string;
  vaultTitle: string;
  vaultSubtitle: string;
  showAteliers: boolean;
  ateliersEyebrow: string;
  ateliersTitle: string;
  ateliersSubtitle: string;
  plpBackLabel: string;
  plpReturnHomeLabel: string;
  plpAllTitle: string;
  plpFilterTitle: string;
  plpFilterResetLabel: string;
  showFilterCategory: boolean;
  plpCategoryFilterTitle: string;
  showFilterBrand: boolean;
  plpBrandFilterTitle: string;
  showFilterPrice: boolean;
  plpPriceFilterTitle: string;
  plpMinPrice: number;
  plpMaxPrice: number;
  plpPriceStep: number;
  showFilterDiscount: boolean;
  plpDiscountFilterTitle: string;
  plpDiscountTiers: number[];
  showFilterLuxeOnly: boolean;
  plpLuxeToggleLabel: string;
  showPlpQuickTabs: boolean;
  plpSortLabel: string;
  plpLuxeBadgeLabel: string;
  plpBestsellerBadgeLabel: string;
  plpVaultBadgeLabel: string;
  plpCardViewLabel: string;
  showPlpPromoTile: boolean;
  plpPromoBadge: string;
  plpPromoHeadline: string;
  plpPromoSubtext: string;
  plpPromoCode: string;
  footerDescription: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  defaultShopLocation: string;
  copyrightText: string;
  termsTitle: string;
  termsContent: string;
  privacyTitle: string;
  privacyContent: string;
}

export const DEFAULT_NAV_ITEMS: NavMenuItem[] = [
  { id: 'nav-1', label: 'Suits', categoryId: 'c-suits', categoryName: 'Suits & Tuxedos', gender: 'men', visible: true },
  { id: 'nav-2', label: 'Shirts', categoryId: 'c-shirts', categoryName: 'Shirts & Polos', gender: 'men', visible: true },
  { id: 'nav-5', label: 'T-Shirts', categoryId: 'c-tshirts', categoryName: 'T-Shirts', gender: 'men', visible: true },
  { id: 'nav-3', label: 'Trousers', categoryId: 'c-trousers', categoryName: 'Trousers & Chinos', gender: 'men', visible: true },
  { id: 'nav-4', label: 'Knitwear', categoryId: 'c-knitwear', categoryName: 'Knitwear & Sweaters', gender: 'men', visible: true }
];

export const DEFAULT_STORE_CONTENT: StoreContent = {
  showAnnouncementBar: false,
  announcementTicker: 'OLD MONEY MENSWEAR: FREE EXPRESS DELIVERY ON ORDERS ABOVE ₹999',
  brandTagline: 'Classic Menswear.',
  themeBgColor: '#FAF8F4',
  themeAccentColor: '#9A7738',
  navItems: DEFAULT_NAV_ITEMS,
  megaMenuBadge: 'NEW SEASON',
  megaMenuHeadline: "Classic Men's Suits, Shirts & Tailored Trousers",
  megaMenuDescription: 'Wool suits, Egyptian cotton dress shirts, T-shirts, pleated trousers, knitwear & leather loafers.',
  showHeroRail: true,
  railHeroEyebrowLeft: 'NEW ARRIVALS',
  railHeroHeadline: 'Classic Menswear, Crafted Right.',
  railHeroHint: 'Drag or use arrows to browse · click any piece',
  railHeroManifestoLine1: 'Pure Italian wool & Supima cotton.',
  railHeroManifestoLine2: 'Tailored fits for everyday wear.',
  heroHeadline: 'The Black-Tie Evening Edit',
  heroSubheadline: 'Fine Super 150s wool dinner tuxedos, double-breasted suits & camel Chesterfield coats',
  heroTag: "MEN'S SHIRTS, TROUSERS & SUITS",
  heroButtonText: 'Shop Menswear',
  heroImage: '/images/menswear/hero-black-tie-tuxedo.jpg',
  showCategoryStrip: true,
  categoryStripEyebrow: 'MENSWEAR DEPARTMENTS',
  categoryStripTitle: 'Shop by Garment Category',
  showSpotlight: false,
  spotlightEyebrow: 'MENSWEAR BRANDS',
  spotlightTitle: 'In the Spotlight',
  spotlightSubtitle: 'Signature Menswear Brands & Tailoring',
  showStyles: false,
  stylesEyebrow: 'OCCASION EDIT',
  stylesTitle: 'Styles For Every Occasion',
  stylesSubtitle: 'Tailored wool suits, Chesterfield coats, pleated flannel trousers & black-tie eveningwear.',
  showStylists: false,
  stylistsEyebrow: 'SEASONAL HIGHLIGHTS',
  stylistsTitle: "Recommended Styles",
  showLuxe: false,
  luxeTitle: 'Signature Line',
  luxeSubtitle: 'Fine wool suiting, Chesterfield coats, pleated wool trousers & pure cashmere',
  luxeButtonText: 'VIEW COLLECTION',
  luxeBannerImage: '/images/menswear/camel-chesterfield-overcoat.jpg',
  showVault: true,
  showVaultTimer: false,
  vaultEyebrow: 'MENSWEAR STORE · ALL DEPARTMENTS',
  vaultTitle: 'Shirts, T-Shirts, Trousers & Suits',
  vaultSubtitle: 'Switch tabs below to browse shirts, T-shirts, pleated pants, blazers, sweaters, and footwear.',
  showAteliers: false,
  ateliersEyebrow: 'MENSWEAR BRANDS',
  ateliersTitle: 'Featured Menswear Brands',
  ateliersSubtitle: 'Tailored shirts, suits, trousers, and knitwear crafted with fine fabrics.',
  plpBackLabel: 'Back',
  plpReturnHomeLabel: 'Back to Home Page',
  plpAllTitle: 'All Menswear Collections',
  plpFilterTitle: 'Filters',
  plpFilterResetLabel: 'Reset',
  showFilterCategory: true,
  plpCategoryFilterTitle: 'Category',
  showFilterBrand: true,
  plpBrandFilterTitle: 'Brand',
  showFilterPrice: true,
  plpPriceFilterTitle: 'Max Price',
  plpMinPrice: 1000,
  plpMaxPrice: 50000,
  plpPriceStep: 500,
  showFilterDiscount: true,
  plpDiscountFilterTitle: 'Discount',
  plpDiscountTiers: [30, 40, 50, 60],
  showFilterLuxeOnly: true,
  plpLuxeToggleLabel: 'Signature Collection Only',
  showPlpQuickTabs: true,
  plpSortLabel: 'Sort By:',
  plpLuxeBadgeLabel: 'SIGNATURE',
  plpBestsellerBadgeLabel: 'BESTSELLER',
  plpVaultBadgeLabel: 'FEATURED OFFER',
  plpCardViewLabel: 'View',
  showPlpPromoTile: true,
  plpPromoBadge: 'SPECIAL OFFER',
  plpPromoHeadline: 'Enjoy Extra ₹1,000 OFF with Coupon Code LEGACY1000',
  plpPromoSubtext: 'Valid on orders above ₹3,999. Apply coupon at checkout.',
  plpPromoCode: 'CODE: LEGACY1000',
  footerDescription: 'Classic menswear shirts, T-shirts, trousers, suits, knitwear, and footwear from our Hosur flagship store.',
  contactPhone: '+91 1800-267-4444 (Toll Free)',
  contactEmail: 'concierge@oldmoney.luxury',
  contactAddress: 'Old Money Flagship Store, Bagalur Road, Hosur, Tamil Nadu - 635109',
  defaultShopLocation: 'Hosur, Tamil Nadu',
  copyrightText: '© 2026 OLD MONEY Menswear. All Rights Reserved.',
  termsTitle: 'Terms of Service',
  termsContent:
    '1. Customer Accounts: By creating an account or signing in with Google on OLD MONEY, you agree to provide accurate contact and delivery information and keep your account credentials secure.\n\n2. Orders, Pricing & Offers: All menswear suits, shirts, T-shirts, trousers, knitwear, and footwear prices are listed in Indian Rupees (INR). Applicable markdowns and promo codes (such as LEGACY1000) are calculated transparently before checkout confirmation.\n\n3. Delivery & Private Order Access: Each customer can only view, track, and manage orders placed under their own account email. Administrative staff access is strictly restricted to authorized store staff.\n\n4. Returns & Exchanges: Unworn garments with original store tags qualify for 15-day complimentary returns or size exchanges.\n\n5. Intellectual Property: All garment photography, product descriptions, and brand marks belong exclusively to OLD MONEY.',
  privacyTitle: 'Privacy Policy',
  privacyContent:
    '1. Data Collection: We collect only the information required to fulfill and deliver your menswear orders—including your full name, email address, delivery street address, pincode, and phone number for courier dispatch.\n\n2. Strictly Scoped Order Privacy: Customer accounts only display orders associated with that signed-in email address. Other shoppers cannot view your order history, garments, phone number, or shipping destination.\n\n3. Authentication Security: Passwords are encrypted and hashed on our backend with secure session token verification and server-side rate limiting. Google OAuth sign-in never exposes your password.\n\n4. Payment Protection: Checkout payments via UPI, Cards, or Cash on Delivery are processed safely without storing raw card numbers in your browser.\n\n5. Account & Deletion Requests: To update or erase your personal profile details, contact concierge@oldmoney.luxury.'
};

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'customer';
  avatar?: string;
}

export interface TrackingCheckpoint {
  id: string;
  title: string;
  location: string;
  note: string;
  timestamp: string;
}

export interface AdminOrder {
  id: string;
  customerName: string;
  phone: string;
  email?: string;
  accountEmail?: string;
  address: string;
  city: string;
  pincode?: string;
  itemsCount: number;
  items: CartItem[];
  totalAmount: number;
  paymentMode: string;
  paymentStatus?: string;
  paymentReference?: string;
  paymentIntentId?: string;
  status: 'PLACED' | 'CONFIRMED' | 'PACKED' | 'DISPATCHED' | 'REACHING_SOON' | 'DELIVERED';
  awbNumber: string;
  carrier: string;
  date: string;
  originCity?: string;
  currentLocation?: string;
  etaText?: string;
  progressPercent?: number;
  trackingUpdates?: TrackingCheckpoint[];
}

export interface PlaceOrderPaymentMeta {
  paymentIntentId?: string;
  paymentStatus?: string;
  paymentReference?: string;
  paymentMode?: string;
}

interface ECommerceContextType {
  // Navigation & Views
  currentView: 'home' | 'plp' | 'pdp' | 'admin' | 'login' | 'tracking';
  setCurrentView: (view: 'home' | 'plp' | 'pdp' | 'admin' | 'login' | 'tracking') => void;
  selectedProduct: Product | null;
  openProduct: (product: Product) => void;
  openCategory: (category: string, gender?: string) => void;
  goHome: () => void;
  goBack: () => void;
  openAdmin: () => void;
  openLogin: () => void;

  // Auth & Account
  currentUser: AdminUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  loginAsAdmin: () => void;
  loginAsCustomer: (name: string, phone: string, email?: string, redirectHome?: boolean) => void;
  logout: (redirectTo?: 'home' | 'login') => void;
  customerOrders: AdminOrder[];
  registeredUsers: RegisteredCustomerRecord[];
  recordRegisteredUser: (user: Omit<RegisteredCustomerRecord, 'id' | 'createdAt'>) => void;
  refreshAdminUsers: () => Promise<void>;
  legalModal: 'terms' | 'privacy' | 'shipping' | 'returns' | null;
  openLegal: (tab: 'terms' | 'privacy' | 'shipping' | 'returns') => void;
  closeLegal: () => void;

  // Products (Dynamic & Admin Managed)
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'slug' | 'rating' | 'ratingCount'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  bulkApplySale: (targetCategory: string, discountPercent: number) => void;

  // Brands Management (Admin Managed)
  brands: Brand[];
  addBrand: (brand: Omit<Brand, 'id' | 'slug'>) => void;
  updateBrand: (id: string, updates: Partial<Brand>) => void;
  deleteBrand: (id: string) => void;

  // Categories & Sections Management (Admin Managed)
  categories: Category[];
  addCategory: (cat: Category) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  addSubcategory: (catId: string, subName: string) => void;
  updateSubcategory: (catId: string, subId: string, updates: { name?: string; items?: string[] }) => void;
  deleteSubcategory: (catId: string, subId: string) => void;

  // Banners & Announcement Ticker (Admin Managed)
  banners: HeroBanner[];
  updateBanner: (id: string, updates: Partial<HeroBanner>) => void;
  tickerText: string;
  setTickerText: (text: string) => void;
  storeContent: StoreContent;
  updateStoreContent: (updates: Partial<StoreContent>) => void;
  resetStorefrontContent: () => void;

  // Orders Management (Admin & Customer)
  adminOrders: AdminOrder[];
  updateOrderStatus: (orderId: string, status: AdminOrder['status'], awb?: string) => void;
  updateOrderTracking: (orderId: string, updates: Partial<AdminOrder>) => void;
  applyDefaultShopLocation: (location: string) => void;
  addTrackingCheckpoint: (orderId: string, checkpoint: Omit<TrackingCheckpoint, 'id'>) => void;
  deleteTrackingCheckpoint: (orderId: string, checkpointId: string) => void;

  // Cart / Bag
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, size: string, color: string, quantity?: number, openDrawer?: boolean) => void;
  removeFromCart: (index: number) => void;
  updateQuantity: (index: number, quantity: number) => void;
  moveToWishlist: (index: number) => void;

  // Wishlist
  wishlist: WishlistItem[];
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;

  // Coupons & Pricing
  coupons: Coupon[];
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  addCoupon: (coupon: Coupon) => void;
  deleteCoupon: (code: string) => void;
  cartTotals: {
    totalMrp: number;
    productDiscount: number;
    couponDiscount: number;
    shippingFee: number;
    finalTotal: number;
    freeShippingThreshold: number;
    amountNeededForFreeShipping: number;
  };

  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  performSearch: (query: string, category?: string) => void;

  // Filters & PLP
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  filteredProducts: Product[];

  // Checkout & Orders
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  isOrderSuccessOpen: boolean;
  setIsOrderSuccessOpen: (open: boolean) => void;
  lastOrderDetails: any | null;
  placeOrder: (
    shippingAddress: ShippingAddress,
    paymentMethod: string,
    contactEmail?: string,
    paymentMeta?: PlaceOrderPaymentMeta
  ) => void;

  // Order Tracking
  isTrackingOpen: boolean;
  setIsTrackingOpen: (open: boolean) => void;
  activeTrackingId: string;
  openTracking: (orderId?: string) => void;
}

const initialFilters: FilterState = {
  gender: 'all',
  brands: [],
  sizes: [],
  colors: [],
  priceRange: [0, 50000],
  minDiscount: 0,
  sortBy: 'relevance'
};

// Demo seed orders removed — only real placed & database orders are shown
const INITIAL_ORDERS: AdminOrder[] = [];
const DEMO_ORDER_IDS = new Set([
  'OM-842910',
  'OM-751924',
  'OM-629401',
  'OM-512039',
  'OM-394812',
  'OM-410367',
  'OM-459033'
]);
const DEMO_USER_EMAILS = new Set([
  'v.oberoi@mayfair.co.in',
  'aarav.m@outlook.com',
  'kabir.singhania@heritage.org',
  'rohan.varma@techbangalore.in',
  'devendra.rao@chennaiclub.com',
  'royal.client@luxury.com',
  'verifyclient@oldmoney.luxury'
]);

const ECommerceContext = createContext<ECommerceContextType | undefined>(undefined);

const resolveViewFromHash = (): 'home' | 'plp' | 'tracking' | 'login' | 'admin' => {
  if (typeof window === 'undefined') return 'home';
  const h = window.location.hash.toLowerCase();
  if (h === '#admin') return 'admin';
  if (h === '#login') return 'login';
  if (h === '#tracking') return 'tracking';
  if (h === '#plp') return 'plp';
  return 'home';
};

export const ECommerceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialHashView = resolveViewFromHash();
  const [currentView, setCurrentView] = useState<'home' | 'plp' | 'pdp' | 'admin' | 'login' | 'tracking'>(initialHashView);
  const [viewHistory, setViewHistory] = useState<Array<'home' | 'plp' | 'pdp' | 'admin' | 'login' | 'tracking'>>([initialHashView]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Authentication State
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Dynamic Products, Brands, Categories State (v3 loads fresh classic-western menswear photography & rail cutouts)
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const savedV3 = localStorage.getItem('om_products_v4') || localStorage.getItem('om_products_v3');
      if (savedV3) {
        const parsed: Product[] = JSON.parse(savedV3);
        if (Array.isArray(parsed) && parsed.length > 0) {
          let normalized = parsed.map((p) => {
            if (p.id === 'prod-11' && p.images?.[0] === '/images/menswear/black-tie-tuxedo-portrait.jpg') {
              return {
                ...p,
                railCutout: '/images/menswear/cutouts/blazer-navy.png',
                images: ['/images/menswear/lake-como-riviera-blazer.jpg', ...(p.images.slice(1))]
              };
            }
            if (p.id === 'prod-14' && (!p.railCutout || p.railCutout === '/images/menswear/supima-crew-tshirt.jpg')) {
              return {
                ...p,
                brand: p.brand === 'Loro Piana Atelier' ? 'Old Money Essentials' : p.brand,
                railCutout: '/images/menswear/cutouts/tshirt-supima.png'
              };
            }
            const cleanBrand =
              p.brand === 'Savile Row Bespoke'
                ? 'Old Money Tailoring'
                : p.brand === 'Loro Piana Atelier'
                  ? 'Old Money Essentials'
                  : p.brand === 'Huntsman Savile Row'
                    ? 'Huntsman London'
                    : p.brand;
            return cleanBrand !== p.brand ? { ...p, brand: cleanBrand } : p;
          });
          const seedTee = PRODUCTS.find((p) => p.id === 'prod-14');
          if (seedTee && !normalized.some((p) => p.id === 'prod-14') && !localStorage.getItem('om_tshirts_migrated_v1')) {
            normalized = [...normalized, seedTee];
          }
          return normalized;
        }
      }
      const savedV2 = localStorage.getItem('om_products_v2');
      if (savedV2) {
        const parsedV2: Product[] = JSON.parse(savedV2);
        const customAdminAdded = Array.isArray(parsedV2)
          ? parsedV2.filter((p) => !PRODUCTS.some((dp) => dp.id === p.id))
          : [];
        return [...customAdminAdded, ...PRODUCTS];
      }
    } catch {}
    return PRODUCTS;
  });
  const [brands, setBrands] = useState<Brand[]>(() => {
    try {
      const saved = localStorage.getItem('om_brands_v4');
      if (saved) {
        const parsed: Brand[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return BRANDS;
  });
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredCustomerRecord[]>(() => {
    try {
      const savedV2 = localStorage.getItem('om_registered_users_v2') || localStorage.getItem('om_registered_users_v1');
      if (savedV2) {
        const parsed: any[] = JSON.parse(savedV2);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
            .filter((u) => !DEMO_USER_EMAILS.has(String(u.email || '').trim().toLowerCase()))
            .map(({ password: _stripped, ...rest }) => rest as RegisteredCustomerRecord);
        }
      }
    } catch {}
    return [
      {
        id: 'seed-admin-1',
        name: 'Old Money Administrator',
        email: 'admin@oldmoney.luxury',
        phone: '+91 1800-267-4444',
        role: 'admin',
        provider: 'email',
        createdAt: 'Dec 2026'
      }
    ];
  });
  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem('om_categories_v4') || localStorage.getItem('om_categories_v3');
      if (saved) {
        const parsed: Category[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const tshirtsCat = CATEGORIES.find((c) => c.id === 'c-tshirts');
          if (tshirtsCat && !parsed.some((c) => c.id === 'c-tshirts' || c.name === 'T-Shirts') && !localStorage.getItem('om_tshirts_migrated_v1')) {
            const shirtIdx = parsed.findIndex((c) => c.id === 'c-shirts');
            const copy = [...parsed];
            copy.splice(shirtIdx >= 0 ? shirtIdx + 1 : 2, 0, tshirtsCat);
            return copy;
          }
          return parsed;
        }
      }
    } catch {}
    return CATEGORIES;
  });

  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | 'shipping' | 'returns' | null>(null);
  const openLegal = (tab: 'terms' | 'privacy' | 'shipping' | 'returns') => setLegalModal(tab);
  const closeLegal = () => setLegalModal(null);

  // Dynamic Banners & Ticker State
  const [banners, setBanners] = useState<HeroBanner[]>(() => {
    try {
      const saved = localStorage.getItem('om_banners_v4');
      if (saved) return JSON.parse(saved);
    } catch {}
    return HERO_BANNERS;
  });
  const [tickerText, setTickerText] = useState(
    'OLD MONEY MENSWEAR: FREE EXPRESS DELIVERY ON ORDERS ABOVE ₹999'
  );

  // Dynamic Storefront Content (v4 replaces generic template copy cleanly)
  const [storeContent, setStoreContent] = useState<StoreContent>(() => {
    try {
      const saved = localStorage.getItem('om_store_content_v4');
      if (saved) {
        const parsed = JSON.parse(saved);
        const merged = { ...DEFAULT_STORE_CONTENT, ...parsed };
        if (
          Array.isArray(merged.navItems) &&
          !merged.navItems.some((n: NavMenuItem) => n.categoryId === 'c-tshirts' || n.label === 'T-Shirts') &&
          !localStorage.getItem('om_tshirts_migrated_v1')
        ) {
          const tshirtNav = DEFAULT_NAV_ITEMS.find((n) => n.id === 'nav-5');
          if (tshirtNav) {
            const idx = merged.navItems.findIndex((n: NavMenuItem) => n.categoryId === 'c-shirts');
            const copy = [...merged.navItems];
            copy.splice(idx >= 0 ? idx + 1 : 2, 0, tshirtNav);
            merged.navItems = copy;
          }
        }
        return merged;
      }
    } catch (e) {
      console.warn('Error reading stored storeContent:', e);
    }
    return DEFAULT_STORE_CONTENT;
  });

  useEffect(() => {
    try {
      localStorage.setItem('om_tshirts_migrated_v1', '1');
      localStorage.setItem('om_categories_v4', JSON.stringify(categories));
    } catch {}
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem('om_brands_v4', JSON.stringify(brands));
    } catch {}
  }, [brands]);

  useEffect(() => {
    try {
      localStorage.setItem('om_registered_users_v2', JSON.stringify(registeredUsers));
      localStorage.removeItem('om_registered_users_v1');
    } catch {}
  }, [registeredUsers]);

  useEffect(() => {
    try {
      localStorage.setItem('om_products_v4', JSON.stringify(products));
    } catch {}
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('om_banners_v4', JSON.stringify(banners));
    } catch {}
  }, [banners]);

  const updateStoreContent = (updates: Partial<StoreContent>) => {
    setStoreContent((prev) => {
      const updated = { ...prev, ...updates };
      try {
        localStorage.setItem('om_store_content_v4', JSON.stringify(updated));
        localStorage.setItem('om_store_content_v3', JSON.stringify(updated));
      } catch (e) {
        console.warn('Error saving storeContent:', e);
      }
      return updated;
    });

    // Also sync hero banner slide 0 if hero headline/image was updated via top-level fields
    if (updates.heroHeadline || updates.heroImage || updates.heroSubheadline || updates.heroTag || updates.heroButtonText) {
      setBanners((prev) => {
        if (!prev.length) return prev;
        const newBanners = [...prev];
        newBanners[0] = {
          ...newBanners[0],
          title: updates.heroHeadline ?? newBanners[0].title,
          subtitle: updates.heroSubheadline ?? newBanners[0].subtitle,
          tag: updates.heroTag ?? newBanners[0].tag,
          linkText: updates.heroButtonText ?? newBanners[0].linkText,
          desktopImage: updates.heroImage ?? newBanners[0].desktopImage,
          mobileImage: updates.heroImage ?? newBanners[0].mobileImage
        };
        return newBanners;
      });
    }

    if (updates.announcementTicker !== undefined) {
      setTickerText(updates.announcementTicker);
    }
  };

  const resetStorefrontContent = () => {
    setStoreContent(DEFAULT_STORE_CONTENT);
    setCategories(CATEGORIES);
    setBrands(BRANDS);
    setBanners(HERO_BANNERS);
    setTickerText(DEFAULT_STORE_CONTENT.announcementTicker);
    try {
      localStorage.removeItem('om_store_content_v4');
      localStorage.removeItem('om_store_content_v3');
      localStorage.removeItem('om_store_content_v2');
      localStorage.removeItem('om_store_content');
      localStorage.removeItem('om_categories_v4');
      localStorage.removeItem('om_categories_v3');
      localStorage.removeItem('om_brands_v4');
      localStorage.removeItem('om_brands_v3');
      localStorage.removeItem('om_banners_v4');
      localStorage.removeItem('om_banners_v3');
    } catch {}
  };

  // Dynamic Coupons State
  const [coupons, setCoupons] = useState<Coupon[]>(COUPONS);

  // Real Orders State (no demo seed orders — syncs from database)
  const [adminOrders, setAdminOrders] = useState<AdminOrder[]>(() => {
    try {
      const saved = localStorage.getItem('om_admin_orders_v3') || localStorage.getItem('om_admin_orders_v2');
      localStorage.removeItem('om_admin_orders_v2');
      if (saved) {
        const parsed: AdminOrder[] = JSON.parse(saved);
        return parsed
          .filter((order) => order?.id && !DEMO_ORDER_IDS.has(order.id))
          .map((order) => ({
            ...order,
            originCity:
              storeContent.defaultShopLocation ||
              (!order.originCity || order.originCity.toLowerCase().includes('mumbai')
                ? 'Hosur, Tamil Nadu'
                : order.originCity),
            currentLocation:
              order.currentLocation && !order.currentLocation.toLowerCase().includes('mumbai')
                ? order.currentLocation
                : `${order.city}`,
            etaText: order.etaText || '2–3 Business Days',
            progressPercent: order.progressPercent ?? 25,
            trackingUpdates: (order.trackingUpdates || []).map((cp) => ({
              ...cp,
              note: (cp.note || '').replace(/white-glove\s*/gi, 'express ')
            }))
          }));
      }
    } catch {}
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('om_admin_orders_v3', JSON.stringify(adminOrders));
    } catch {}
  }, [adminOrders]);

  // Cart
  const [cart, setCart] = useState<CartItem[]>(() => {
    return [
      { product: PRODUCTS[0], selectedSize: '40R', selectedColor: 'Midnight Obsidian', quantity: 1 }
    ];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Wishlist
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    return [
      { product: PRODUCTS[1], addedAt: new Date().toISOString() }
    ];
  });
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Coupon
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(COUPONS[0]);

  // Filters
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  // Checkout
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrderSuccessOpen, setIsOrderSuccessOpen] = useState(false);
  const [lastOrderDetails, setLastOrderDetails] = useState<any | null>(null);

  // Order Tracking
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [activeTrackingId, setActiveTrackingId] = useState('');

  // Auth Helpers
  const loginAsAdmin = () => {
    setCurrentUser({
      id: 'usr-admin-1',
      name: 'Old Money Administrator',
      email: 'admin@oldmoney.luxury',
      role: 'admin'
    });
    setIsAuthModalOpen(false);
    setCurrentView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginAsCustomer = (name: string, phone: string = '', email?: string, redirectHome = true) => {
    const cleanPhone = phone ? phone.replace(/\D/g, '') : '';
    const cleanEmail = email ? email.trim().toLowerCase() : '';
    const resolvedName = name.trim() || 'Valued Client';
    const resolvedEmail = cleanEmail || (cleanPhone ? `client.${cleanPhone}@customer.luxury` : '');
    const resolvedPhone = phone ? phone.trim() : '';

    setCurrentUser({
      id: 'usr-cust-' + (cleanEmail ? cleanEmail.replace(/\W/g, '') : cleanPhone || Date.now()),
      name: resolvedName,
      phone: resolvedPhone,
      email: resolvedEmail,
      role: 'customer'
    });
    setIsAuthModalOpen(false);
    if (redirectHome) {
      setCurrentView('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const recordRegisteredUser = (user: Omit<RegisteredCustomerRecord, 'id' | 'createdAt'>) => {
    const normalizedEmail = user.email.trim().toLowerCase();
    if (!normalizedEmail) return;
    setRegisteredUsers((prev) => {
      const existing = prev.find((u) => u.email.trim().toLowerCase() === normalizedEmail);
      if (existing) {
        return prev.map((u) =>
          u.email.trim().toLowerCase() === normalizedEmail
            ? {
                ...u,
                name: user.name || u.name,
                phone: user.phone || u.phone,
                provider: user.provider || u.provider
              }
            : u
        );
      }
      return [
        {
          id: 'reg-' + Date.now(),
          name: user.name,
          email: normalizedEmail,
          phone: user.phone || '',
          role: 'customer',
          provider: user.provider || 'email',
          createdAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
        },
        ...prev
      ];
    });
  };

  const refreshAdminUsers = async () => {
    if (currentUser?.role !== 'admin') return;
    try {
      const res = await apiGetUsers();
      if (res.success && res.data?.users) {
        setRegisteredUsers((prev) => {
          const prevMap = new Map<string, RegisteredCustomerRecord>();
          prev.forEach((u) => prevMap.set(u.email.trim().toLowerCase(), u));
          return res.data!.users
            .filter((bu) => !DEMO_USER_EMAILS.has(bu.email.trim().toLowerCase()))
            .map((bu) => {
              const key = bu.email.trim().toLowerCase();
              const existing = prevMap.get(key);
              return {
                id: bu.id,
                name: bu.name,
                email: key,
                phone: bu.phone || existing?.phone || '',
                role: bu.role,
                provider: existing?.provider || 'email',
                createdAt: bu.created_at
                  ? new Date(bu.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                  : existing?.createdAt || 'Active',
                ordersCount: bu.orders_count,
                totalSpend: bu.total_spend
              };
            });
        });
      }
    } catch {}
  };

  // Strictly scoped like Amazon / Flipkart: each logged-in customer ONLY sees orders placed by their own account email
  const customerOrders = currentUser?.role === 'customer'
    ? adminOrders.filter((o) => {
        const userEmail = currentUser.email ? currentUser.email.trim().toLowerCase() : '';
        if (!userEmail) return false;
        const orderAccountEmail = o.accountEmail ? o.accountEmail.trim().toLowerCase() : '';
        const orderEmail = o.email ? o.email.trim().toLowerCase() : '';
        return orderAccountEmail === userEmail || orderEmail === userEmail;
      })
    : [];

  const logout = (redirectTo: 'home' | 'login' = 'home') => {
    clearAuthTokens();
    setCurrentUser(null);
    setAdminOrders([]);
    setLastOrderDetails(null);
    setActiveTrackingId('');
    if (redirectTo === 'login') {
      setCurrentView('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (currentView === 'admin' || currentView === 'login' || currentView === 'tracking') {
      setCurrentView('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Sync authenticated profile from PostgreSQL on Mount
  useEffect(() => {
    const token = localStorage.getItem('om_access_token');
    if (token) {
      apiGetProfile().then((res) => {
        if (res.success && res.data?.user) {
          const u = res.data.user;
          setCurrentUser({
            id: u.id,
            name: u.name,
            phone: u.phone,
            email: u.email,
            role: u.role
          });
        }
      }).catch(err => console.warn('PostgreSQL JWT profile sync notice:', err));
    }
  }, []);

  // Load persisted orders & users from database for the signed-in Admin or Customer
  useEffect(() => {
    if (!currentUser) return;
    const isAdminUser = currentUser.role === 'admin';
    if (isAdminUser) {
      refreshAdminUsers();
    }
    apiGetOrders(
      isAdminUser ? undefined : currentUser.email,
      isAdminUser ? undefined : currentUser.phone
    ).then((res) => {
      if (res.success && Array.isArray(res.data)) {
        setAdminOrders((prev) => {
          const prevMap = new Map(prev.map((p) => [p.id, p]));
          const dbOrders: AdminOrder[] = res.data!.map((o) => {
            const existing = prevMap.get(o.order_id);
            const formattedDate = o.created_at
              ? new Date(o.created_at).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })
              : existing?.date || 'Recent';

            return {
              id: o.order_id,
              customerName: o.customer_name,
              phone: o.customer_phone,
              email: o.customer_email,
              accountEmail: o.customer_email || currentUser.email,
              address: o.street_address,
              city: o.city,
              pincode: o.pincode,
              itemsCount: o.items ? o.items.length : 1,
              items: o.items || [],
              totalAmount: Number(o.total_amount),
              paymentMode: o.payment_mode,
              paymentStatus: existing?.paymentStatus || o.payment_status,
              paymentReference: o.payment_reference,
              paymentIntentId: o.payment_intent_id,
              status: existing?.status || o.status,
              awbNumber: o.awb_number,
              carrier: o.carrier,
              date: formattedDate,
              originCity: storeContent.defaultShopLocation || existing?.originCity || 'Hosur, Tamil Nadu',
              currentLocation:
                existing?.currentLocation ||
                (o.status === 'DELIVERED'
                  ? `${o.street_address}, ${o.city}`
                  : o.status === 'DISPATCHED'
                  ? `In Transit to ${o.city}`
                  : `${o.city}`),
              etaText:
                existing?.etaText ||
                (o.status === 'DELIVERED' ? 'Delivered & Signed' : '2–3 Business Days'),
              progressPercent:
                existing?.progressPercent ??
                (o.status === 'DELIVERED' ? 100 : o.status === 'DISPATCHED' ? 60 : o.status === 'PACKED' ? 35 : 18),
              trackingUpdates: existing?.trackingUpdates || []
            };
          });
          return dbOrders;
        });
      }
    }).catch(err => console.warn('Database orders sync notice:', err));
  }, [currentUser?.id, currentUser?.role, currentUser?.email]);

  useEffect(() => {
    try {
      const startView = resolveViewFromHash();
      if (!window.history.state || !window.history.state.omView) {
        const targetUrl = startView === 'home' ? window.location.pathname : `${window.location.pathname}#${startView}`;
        window.history.replaceState({ omView: startView }, '', targetUrl);
      }
    } catch {}

    const handleHashChange = () => {
      const target = resolveViewFromHash();
      setCurrentView(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handlePopState = (event: PopStateEvent) => {
      const targetView = (event.state?.omView as 'home' | 'plp' | 'pdp' | 'admin' | 'login' | 'tracking') || resolveViewFromHash();
      setCurrentView(targetView);
      if (targetView === 'plp' && event.state?.category) {
        setFilters((prev) => ({
          ...prev,
          category: event.state.category,
          gender: event.state.gender || 'all'
        }));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigateWithHistory = (
    nextView: 'home' | 'plp' | 'pdp' | 'admin' | 'login' | 'tracking',
    extraState: Record<string, any> = {}
  ) => {
    setViewHistory((prev) => [...prev, nextView]);
    setCurrentView(nextView);
    try {
      const targetHash = nextView === 'home' ? window.location.pathname : `#${nextView}`;
      window.history.pushState({ omView: nextView, ...extraState }, '', targetHash);
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLogin = () => {
    if (currentUser) {
      if (currentUser.role === 'admin') {
        navigateWithHistory('admin');
        return;
      } else {
        navigateWithHistory('home');
        return;
      }
    }
    navigateWithHistory('login');
  };

  // Navigation Helpers
  const openProduct = (product: Product) => {
    setSelectedProduct(product);
    navigateWithHistory('pdp', { productId: product.id });
  };

  const openCategory = (category: string, gender?: string) => {
    setFilters({
      ...initialFilters,
      priceRange: [0, storeContent.plpMaxPrice || 50000],
      category: category,
      gender: (gender as any) || 'all'
    });
    navigateWithHistory('plp', { category, gender: gender || 'all' });
  };

  const goHome = () => {
    setFilters({
      ...initialFilters,
      priceRange: [0, storeContent.plpMaxPrice || 50000]
    });
    setSearchQuery('');
    navigateWithHistory('home');
  };

  const goBack = () => {
    if (viewHistory.length > 1) {
      const trimmed = viewHistory.slice(0, -1);
      const prevView = trimmed[trimmed.length - 1] || 'home';
      setViewHistory(trimmed);
      setCurrentView(prevView);
      try {
        const targetHash = prevView === 'home' ? window.location.pathname : `#${prevView}`;
        window.history.replaceState({ omView: prevView }, '', targetHash);
      } catch {}
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      goHome();
    }
  };

  const openAdmin = () => {
    if (!currentUser || currentUser.role !== 'admin') {
      navigateWithHistory('login');
    } else {
      navigateWithHistory('admin');
    }
  };

  const performSearch = (query: string, category?: string) => {
    setSearchQuery(query);
    setFilters({
      ...initialFilters,
      category: category && category !== 'All' ? category : undefined
    });
    setIsSearchOpen(false);
    navigateWithHistory('plp', { searchQuery: query, category });
  };

  const openTracking = (orderId?: string) => {
    if (orderId) {
      setActiveTrackingId(orderId);
    }
    setIsTrackingOpen(false);
    if (!currentUser) {
      navigateWithHistory('login');
    } else {
      navigateWithHistory('tracking');
    }
  };

  // ADMIN ACTIONS - PRODUCTS
  const addProduct = (newProdData: Omit<Product, 'id' | 'slug' | 'rating' | 'ratingCount'>) => {
    const newId = 'prod-' + Date.now();
    const slug = newProdData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const newProduct: Product = {
      ...newProdData,
      id: newId,
      slug,
      rating: 4.9,
      ratingCount: 1
    };
    setProducts((prev) => [newProduct, ...prev]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, ...updates };
          if (updates.price !== undefined || updates.mrp !== undefined) {
            const mrp = updates.mrp ?? p.mrp;
            const price = updates.price ?? p.price;
            updated.discountPercentage = mrp > 0 ? Math.max(0, Math.round(((mrp - price) / mrp) * 100)) : 0;
          }
          return updated;
        }
        return p;
      })
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const bulkApplySale = (targetCategory: string, discountPercent: number) => {
    const pct = Math.max(0, Math.min(90, Math.round(Number(discountPercent) || 0)));
    setProducts((prev) =>
      prev.map((p) => {
        const matchesCategory =
          targetCategory === 'all' ||
          p.category.toLowerCase() === targetCategory.toLowerCase() ||
          p.subCategory.toLowerCase() === targetCategory.toLowerCase() ||
          (targetCategory === 'dresses' && (p.category.toLowerCase().includes('dress') || p.subCategory.toLowerCase().includes('dress')));

        if (matchesCategory) {
          const newPrice = Math.round(p.mrp * (1 - pct / 100));
          return {
            ...p,
            price: newPrice,
            discountPercentage: pct,
            isDealOfTheDay: pct > 0
          };
        }
        return p;
      })
    );

    const label = targetCategory === 'all' ? 'ALL COLLECTIONS' : targetCategory.toUpperCase();
    setTickerText(
      pct > 0
        ? `SPECIAL PRIVILEGE OFFER: FLAT ${pct}% OFF ON ${label} — APPLIED IN CART!`
        : DEFAULT_STORE_CONTENT.announcementTicker
    );
  };

  // ADMIN ACTIONS - BRANDS
  const addBrand = (newBrand: Omit<Brand, 'id' | 'slug'>) => {
    const slug = newBrand.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setBrands((prev) => [...prev, { ...newBrand, id: 'b-' + Date.now(), slug }]);
  };

  const updateBrand = (id: string, updates: Partial<Brand>) => {
    setBrands((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              ...updates,
              slug: updates.name ? updates.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : b.slug
            }
          : b
      )
    );
  };

  const deleteBrand = (id: string) => {
    setBrands((prev) => prev.filter((b) => b.id !== id));
  };

  // ADMIN ACTIONS - CATEGORIES
  const addCategory = (cat: Category) => {
    setCategories((prev) => [...prev, cat]);
  };

  const updateCategory = (id: string, updates: Partial<Category>) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const addSubcategory = (catId: string, subName: string) => {
    if (!subName.trim()) return;
    const newSub = {
      id: 'sub-' + Date.now(),
      name: subName.trim(),
      slug: subName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      items: []
    };
    setCategories((prev) =>
      prev.map((c) => (c.id === catId ? { ...c, subcategories: [...c.subcategories, newSub] } : c))
    );
  };

  const updateSubcategory = (
    catId: string,
    subId: string,
    updates: { name?: string; items?: string[] }
  ) => {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === catId
          ? {
              ...c,
              subcategories: c.subcategories.map((sub) =>
                sub.id === subId
                  ? {
                      ...sub,
                      ...updates,
                      slug: updates.name
                        ? updates.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                        : sub.slug
                    }
                  : sub
              )
            }
          : c
      )
    );
  };

  const deleteSubcategory = (catId: string, subId: string) => {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === catId
          ? { ...c, subcategories: c.subcategories.filter((s) => s.id !== subId) }
          : c
      )
    );
  };

  // ADMIN ACTIONS - BANNERS & ORDERS
  const updateBanner = (id: string, updates: Partial<HeroBanner>) => {
    setBanners((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
    );
  };

  const updateOrderStatus = (orderId: string, status: AdminOrder['status'], awb?: string) => {
    const defaultProgress =
      status === 'DELIVERED'
        ? 100
        : status === 'REACHING_SOON'
        ? 88
        : status === 'DISPATCHED'
        ? 64
        : status === 'PACKED'
        ? 35
        : 15;
    setAdminOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              awbNumber: awb || o.awbNumber,
              progressPercent: defaultProgress
            }
          : o
      )
    );

    if (currentUser?.role === 'admin') {
      apiUpdateOrderStatus(orderId, {
        status,
        ...(awb ? { awb_number: awb } : {})
      }).catch(() => {});
    }
  };

  const updateOrderTracking = (orderId: string, updates: Partial<AdminOrder>) => {
    setAdminOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, ...updates } : o))
    );
  };

  const applyDefaultShopLocation = (location: string) => {
    const cleaned = location.trim() || 'Hosur, Tamil Nadu';
    setStoreContent((prev) => ({
      ...prev,
      defaultShopLocation: cleaned,
    }));
    setAdminOrders((prev) =>
      prev.map((o) => ({
        ...o,
        originCity: cleaned,
      }))
    );
  };

  const addTrackingCheckpoint = (orderId: string, checkpoint: Omit<TrackingCheckpoint, 'id'>) => {
    const newCheckpoint: TrackingCheckpoint = {
      ...checkpoint,
      id: 'cp-' + Date.now()
    };
    setAdminOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              currentLocation: checkpoint.location || o.currentLocation,
              trackingUpdates: [...(o.trackingUpdates || []), newCheckpoint]
            }
          : o
      )
    );
  };

  const deleteTrackingCheckpoint = (orderId: string, checkpointId: string) => {
    setAdminOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              trackingUpdates: (o.trackingUpdates || []).filter((cp) => cp.id !== checkpointId)
            }
          : o
      )
    );
  };

  const addCoupon = (newCoupon: Coupon) => {
    setCoupons((prev) => [newCoupon, ...prev]);
  };

  const deleteCoupon = (code: string) => {
    setCoupons((prev) => prev.filter((c) => c.code !== code));
  };

  // Cart Logic
  const addToCart = (product: Product, size: string, color: string, quantity = 1, openDrawer = true) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedSize === size && item.selectedColor === color
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      }
      return [...prev, { product, selectedSize: size, selectedColor: color, quantity }];
    });
    if (openDrawer) {
      setIsCartOpen(true);
    }
  };

  const removeFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const updateQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(index);
      return;
    }
    setCart((prev) => {
      const updated = [...prev];
      updated[index].quantity = quantity;
      return updated;
    });
  };

  const moveToWishlist = (index: number) => {
    const item = cart[index];
    if (item) {
      toggleWishlist(item.product);
      removeFromCart(index);
    }
  };

  // Wishlist Logic
  const toggleWishlist = (product: Product) => {
    setWishlist((prev) => {
      const exists = prev.some((item) => item.product.id === product.id);
      if (exists) {
        return prev.filter((item) => item.product.id !== product.id);
      } else {
        return [{ product, addedAt: new Date().toISOString() }, ...prev];
      }
    });
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some((item) => item.product.id === productId);
  };

  // Coupons
  const applyCoupon = (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    const found = coupons.find((c) => c.code === cleanCode);
    if (!found) {
      return { success: false, message: 'Invalid coupon code. Try OLDMONEY15 or FESTIVE500' };
    }
    setAppliedCoupon(found);
    return { success: true, message: `Coupon ${found.code} applied successfully!` };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  // Cart Calculations
  const FREE_SHIPPING_THRESHOLD = 999;
  const totalMrp = cart.reduce((sum, item) => sum + item.product.mrp * item.quantity, 0);
  const cartSellingSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const productDiscount = totalMrp - cartSellingSubtotal;

  let couponDiscount = 0;
  if (appliedCoupon && cartSellingSubtotal >= appliedCoupon.minOrderAmount) {
    if (appliedCoupon.discountType === 'percentage') {
      const calculated = (cartSellingSubtotal * appliedCoupon.discountValue) / 100;
      couponDiscount = appliedCoupon.maxDiscount ? Math.min(calculated, appliedCoupon.maxDiscount) : calculated;
    } else {
      couponDiscount = appliedCoupon.discountValue;
    }
  }

  const shippingFee = cartSellingSubtotal >= FREE_SHIPPING_THRESHOLD || cart.length === 0 ? 0 : 99;
  const finalTotal = Math.max(0, cartSellingSubtotal - couponDiscount + shippingFee);
  const amountNeededForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSellingSubtotal);

  // Filtered Products using stateful products
  const filteredProducts = products.filter((product) => {
    if (searchQuery.trim()) {
      const tokens = searchQuery.toLowerCase().trim().split(/\s+/);
      const searchableText = [
        product.title,
        product.brand,
        product.category,
        product.subCategory,
        product.description,
        ...product.tags
      ]
        .join(' ')
        .toLowerCase();
      if (!tokens.every((token) => searchableText.includes(token))) return false;
    }

    if (filters.gender && filters.gender !== 'all') {
      if (product.gender !== filters.gender && product.gender !== 'unisex') return false;
    }

    if (filters.category && filters.category !== 'All') {
      if (product.category.toLowerCase() !== filters.category.toLowerCase()) return false;
    }

    if (filters.subCategory) {
      if (product.subCategory.toLowerCase() !== filters.subCategory.toLowerCase()) return false;
    }

    if (filters.brands.length > 0) {
      if (!filters.brands.includes(product.brand)) return false;
    }

    if (product.price < filters.priceRange[0] || product.price > filters.priceRange[1]) return false;

    if (product.discountPercentage < filters.minDiscount) return false;

    if (filters.isLuxeOnly && !product.isLuxe) return false;

    return true;
  }).sort((a, b) => {
    if (filters.sortBy === 'price-asc') return a.price - b.price;
    if (filters.sortBy === 'price-desc') return b.price - a.price;
    if (filters.sortBy === 'discount') return b.discountPercentage - a.discountPercentage;
    if (filters.sortBy === 'rating') return b.rating - a.rating;
    return b.ratingCount - a.ratingCount;
  });

  const resetFilters = () => {
    setFilters({
      ...initialFilters,
      priceRange: [0, storeContent.plpMaxPrice || 50000]
    });
    setSearchQuery('');
  };

  const placeOrder = (
    shippingAddress: ShippingAddress,
    paymentMethod: string,
    contactEmail?: string,
    paymentMeta?: PlaceOrderPaymentMeta
  ) => {
    const newOrderId = 'OM-' + Math.floor(100000 + Math.random() * 900000);
    const resolvedMode = (paymentMeta?.paymentMode || paymentMethod).toUpperCase();
    const orderData = {
      orderId: newOrderId,
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      items: [...cart],
      totalPaid: finalTotal,
      address: shippingAddress,
      paymentMethod: resolvedMode,
      estimatedDelivery: '3-4 business days'
    };

    // Add to admin order management list (tagged strictly to the signed-in account email or checkout email)
    const ownerEmail = (currentUser?.email || contactEmail || '').trim().toLowerCase();
    const newAdminOrder: AdminOrder = {
      id: newOrderId,
      customerName: shippingAddress.fullName,
      phone: shippingAddress.phone,
      email: ownerEmail || 'guest@oldmoney.luxury',
      accountEmail: ownerEmail,
      address: shippingAddress.addressLine,
      city: shippingAddress.city,
      pincode: shippingAddress.pincode,
      itemsCount: cart.reduce((sum, i) => sum + i.quantity, 0),
      items: [...cart],
      totalAmount: finalTotal,
      paymentMode: resolvedMode,
      paymentStatus: paymentMeta?.paymentStatus || (resolvedMode === 'COD' ? 'COD_DUE' : 'PENDING'),
      paymentReference: paymentMeta?.paymentReference || '',
      paymentIntentId: paymentMeta?.paymentIntentId || '',
      status: 'CONFIRMED',
      awbNumber: 'OM-' + Math.floor(100000000 + Math.random() * 900000000),
      carrier: 'Blue Dart Priority Air Express',
      date: 'Just now',
      originCity: storeContent.defaultShopLocation || 'Hosur, Tamil Nadu',
      currentLocation: `${shippingAddress.city} Delivery`,
      etaText: 'Reaching in 3–4 Business Days',
      progressPercent: 18,
      trackingUpdates: [
        {
          id: 'cp-' + Date.now(),
          title: 'Order Confirmed & Logged',
          location: storeContent.defaultShopLocation || 'Hosur, Tamil Nadu',
          note: paymentMeta?.paymentReference
            ? `Payment reference ${paymentMeta.paymentReference} attached via HMAC-SHA256 verified gateway.`
            : 'Order received and scheduled for packing and dispatch.',
          timestamp: new Date().toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
        }
      ]
    };
    setAdminOrders((prev) => [newAdminOrder, ...prev]);

    // Persist order to PostgreSQL Database via Django REST API
    apiCreateOrder({
      order_id: newOrderId,
      customer_name: shippingAddress.fullName,
      customer_phone: shippingAddress.phone,
      customer_email: ownerEmail || 'client@customer.com',
      street_address: shippingAddress.addressLine,
      city: shippingAddress.city,
      pincode: shippingAddress.pincode,
      total_amount: finalTotal,
      payment_mode: resolvedMode,
      payment_intent_id: paymentMeta?.paymentIntentId || '',
      status: 'CONFIRMED',
      awb_number: newAdminOrder.awbNumber,
      carrier: newAdminOrder.carrier,
      items: cart.map(i => ({
        product: {
          title: i.product.title,
          brand: i.product.brand,
          price: i.product.price,
          images: i.product.images
        },
        selectedSize: i.selectedSize,
        selectedColor: i.selectedColor,
        quantity: i.quantity
      }))
    }).catch(err => console.warn('PostgreSQL order persist notice:', err));

    setActiveTrackingId(newOrderId);
    setLastOrderDetails({
      ...orderData,
      awbNumber: newAdminOrder.awbNumber,
      carrier: newAdminOrder.carrier,
      paymentStatus: newAdminOrder.paymentStatus,
      paymentReference: newAdminOrder.paymentReference,
      contactEmail: ownerEmail
    });
    setCart([]);
    setIsCheckoutOpen(false);
    setIsOrderSuccessOpen(true);
  };

  return (
    <ECommerceContext.Provider
      value={{
        currentView,
        setCurrentView,
        selectedProduct,
        openProduct,
        openCategory,
        goHome,
        goBack,
        openAdmin,
        openLogin,
        currentUser,
        isAuthenticated: !!currentUser,
        isAdmin: currentUser?.role === 'admin',
        isAuthModalOpen,
        setIsAuthModalOpen,
        loginAsAdmin,
        loginAsCustomer,
        logout,
        customerOrders,
        registeredUsers,
        recordRegisteredUser,
        refreshAdminUsers,
        legalModal,
        openLegal,
        closeLegal,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        bulkApplySale,
        brands,
        addBrand,
        updateBrand,
        deleteBrand,
        categories,
        addCategory,
        updateCategory,
        deleteCategory,
        addSubcategory,
        updateSubcategory,
        deleteSubcategory,
        banners,
        updateBanner,
        tickerText,
        setTickerText,
        storeContent,
        updateStoreContent,
        resetStorefrontContent,
        adminOrders,
        updateOrderStatus,
        updateOrderTracking,
        applyDefaultShopLocation,
        addTrackingCheckpoint,
        deleteTrackingCheckpoint,
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        moveToWishlist,
        wishlist,
        isWishlistOpen,
        setIsWishlistOpen,
        toggleWishlist,
        isInWishlist,
        coupons,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        addCoupon,
        deleteCoupon,
        cartTotals: {
          totalMrp,
          productDiscount,
          couponDiscount,
          shippingFee,
          finalTotal,
          freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
          amountNeededForFreeShipping
        },
        searchQuery,
        setSearchQuery,
        isSearchOpen,
        setIsSearchOpen,
        performSearch,
        filters,
        setFilters,
        resetFilters,
        filteredProducts,
        isCheckoutOpen,
        setIsCheckoutOpen,
        isOrderSuccessOpen,
        setIsOrderSuccessOpen,
        lastOrderDetails,
        placeOrder,
        isTrackingOpen,
        setIsTrackingOpen,
        activeTrackingId,
        openTracking
      }}
    >
      {children}
    </ECommerceContext.Provider>
  );
};

export const useECommerce = () => {
  const context = useContext(ECommerceContext);
  if (!context) throw new Error('useECommerce must be used within an ECommerceProvider');
  return context;
};
