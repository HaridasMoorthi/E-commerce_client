import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard,
  Package,
  Users,
  Image as ImageIcon,
  TrendingUp,
  Search,
  CheckCircle2,
  Truck,
  Phone,
  Copy,
  Check,
  Eye,
  LogOut,
  Plus,
  Trash2,
  Edit2,
  Save,
  ArrowRight,
  ExternalLink,
  Tag,
  Radio,
  Menu,
  X,
  Compass,
  ShieldCheck,
  Percent,
  Layers,
  ArrowUpRight,
  DollarSign,
  ShoppingBag,
  HelpCircle,
  Settings,
  Download,
  MapPin,
  Navigation,
  Upload,
  RotateCcw,
  Palette,
  Sliders,
  Clock,
  CreditCard,
  Landmark,
  RefreshCw,
  Store
} from 'lucide-react';
import QRCode from 'qrcode';
import { useECommerce, AdminOrder } from '../../context/ECommerceContext';
import { Product, Coupon } from '../../types';
import { GoogleRouteMap } from '../tracking/GoogleRouteMap';
import {
  AdminPaymentConfig,
  AdminPaymentTransaction,
  apiAdminGetPaymentConfig,
  apiAdminUpdatePaymentConfig,
  apiAdminListPaymentTransactions,
  apiAdminSettlePayment,
} from '../../services/backendApi';
import { Receipt as AdminInvoiceIcon } from 'lucide-react';
import { OrderInvoiceModal, InvoiceOrderInput } from '../invoice/OrderInvoiceModal';
import { processUploadedGarmentImage, removeBackgroundFromImageSource } from '../../utils/removeBackground';

const MENSWEAR_PRESET_IMAGES = [
  { label: 'White Western Shirt', url: '/images/menswear/white-western-dress-shirt.jpg', cutout: '/images/menswear/cutouts/shirt-white.png' },
  { label: 'Supima T-Shirt', url: '/images/menswear/supima-crew-tshirt.jpg', cutout: '/images/menswear/cutouts/tshirt-supima.png' },
  { label: 'Indigo Western Shirt', url: '/images/menswear/western-indigo-overshirt.jpg', cutout: '/images/menswear/cutouts/shirt-western-indigo.png' },
  { label: 'Navy Knit Polo', url: '/images/menswear/navy-knit-polo.jpg', cutout: '/images/menswear/cutouts/polo-navy.png' },
  { label: 'Gurkha Trousers', url: '/images/menswear/ivory-gurkha-trousers.jpg', cutout: '/images/menswear/cutouts/trousers-ivory.png' },
  { label: 'Flannel Trousers', url: '/images/menswear/charcoal-flannel-trousers.jpg', cutout: '/images/menswear/cutouts/trousers-charcoal.png' },
  { label: 'Taupe Chinos', url: '/images/menswear/khaki-pleated-chinos.jpg', cutout: '/images/menswear/cutouts/trousers-khaki.png' },
  { label: 'Navy Blazer', url: '/images/menswear/lake-como-riviera-blazer.jpg', cutout: '/images/menswear/cutouts/blazer-navy.png' },
  { label: 'Black Tuxedo', url: '/images/menswear/black-tie-tuxedo-portrait.jpg', cutout: '/images/menswear/cutouts/tuxedo-black.png' },
  { label: 'Camel Overcoat', url: '/images/menswear/camel-chesterfield-overcoat.jpg', cutout: '/images/menswear/cutouts/overcoat-camel.png' },
  { label: 'Cashmere Knit', url: '/images/menswear/ivory-cashmere-sweater.jpg', cutout: '/images/menswear/cutouts/sweater-cashmere.png' },
  { label: 'Penny Loafers', url: '/images/menswear/oxblood-penny-loafers.jpg' }
];

const resolveRailCutout = (imgUrl: string): string | undefined =>
  MENSWEAR_PRESET_IMAGES.find((p) => p.url === imgUrl)?.cutout;

const GARMENT_TEMPLATES = [
  {
    key: 'shirt',
    label: 'Shirt / Polo',
    category: 'Shirts & Polos',
    subCategory: 'Dress Shirts',
    defaultTitle: 'Egyptian Giza Cotton Classic-Western Spread Shirt',
    defaultPrice: '4499',
    defaultMrp: '6999',
    defaultSizes: ['38', '40', '42', '44'],
    defaultImage: '/images/menswear/white-western-dress-shirt.jpg'
  },
  {
    key: 'tshirt',
    label: 'T-Shirt',
    category: 'T-Shirts',
    subCategory: 'Crewneck & Pima T-Shirts',
    defaultTitle: 'Heavyweight Supima Cotton Crewneck T-Shirt',
    defaultPrice: '2499',
    defaultMrp: '4499',
    defaultSizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultImage: '/images/menswear/supima-crew-tshirt.jpg'
  },
  {
    key: 'pant',
    label: 'Pant / Trouser',
    category: 'Trousers & Chinos',
    subCategory: 'Tailored Trousers',
    defaultTitle: 'High-Waisted Double-Pleated Wool Trouser',
    defaultPrice: '5999',
    defaultMrp: '9999',
    defaultSizes: ['30', '32', '34', '36', '38'],
    defaultImage: '/images/menswear/ivory-gurkha-trousers.jpg'
  },
  {
    key: 'suit',
    label: 'Suit / Tuxedo',
    category: 'Suits & Tuxedos',
    subCategory: 'Formal Suits',
    defaultTitle: 'Savile Row Super 150s Double-Breasted Coat',
    defaultPrice: '18999',
    defaultMrp: '26999',
    defaultSizes: ['38R', '40R', '42R', '44R'],
    defaultImage: '/images/menswear/lake-como-riviera-blazer.jpg'
  },
  {
    key: 'knit',
    label: 'Sweater / Coat',
    category: 'Knitwear & Sweaters',
    subCategory: 'Cashmere & Wool',
    defaultTitle: 'Two-Ply Pure Cashmere Polo Sweater',
    defaultPrice: '7999',
    defaultMrp: '11999',
    defaultSizes: ['S', 'M', 'L', 'XL'],
    defaultImage: '/images/menswear/ivory-cashmere-sweater.jpg'
  },
  {
    key: 'shoes',
    label: 'Footwear / Belt',
    category: 'Shoes & Accessories',
    subCategory: 'Fine Footwear',
    defaultTitle: 'Hand-Burnished Boxcalf Penny Loafers',
    defaultPrice: '11499',
    defaultMrp: '15999',
    defaultSizes: ['7 UK', '8 UK', '9 UK', '10 UK', '11 UK'],
    defaultImage: '/images/menswear/oxblood-penny-loafers.jpg'
  }
];

export type AdminModule =
  | 'dashboard'
  | 'pipeline'
  | 'orders'
  | 'tracking-hub'
  | 'products'
  | 'add-product'
  | 'markdown'
  | 'categories'
  | 'cms-hero'
  | 'cms-nav'
  | 'cms-plp'
  | 'cms-ticker'
  | 'cms-sections'
  | 'cms-contact'
  | 'customers'
  | 'coupons'
  | 'payments'
  | 'system-health';

export const AdminDashboard: React.FC = () => {
  const {
    currentUser,
    openLogin,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    bulkApplySale,
    brands,
    addBrand,
    updateBrand,
    deleteBrand,
    adminOrders,
    updateOrderStatus,
    updateOrderTracking,
    applyDefaultShopLocation,
    addTrackingCheckpoint,
    deleteTrackingCheckpoint,
    storeContent,
    updateStoreContent,
    resetStorefrontContent,
    categories,
    updateCategory,
    addCategory,
    deleteCategory,
    addSubcategory,
    updateSubcategory,
    deleteSubcategory,
    banners,
    updateBanner,
    coupons,
    addCoupon,
    deleteCoupon,
    registeredUsers,
    refreshAdminUsers,
    goHome,
    openTracking,
    logout
  } = useECommerce();

  // Active Sidebar Module
  const [activeModule, setActiveModule] = useState<AdminModule>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Module 1: Sales Curve Analytics Period
  const [chartPeriod, setChartPeriod] = useState<'7d' | '30d' | 'year'>('30d');
  const [hoveredPoint, setHoveredPoint] = useState<{ label: string; amount: number; x: number; y: number } | null>(null);

  // Module 2: Unified Orders & Route Tracking State
  const [orderQuery, setOrderQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    'ALL' | 'PLACED' | 'CONFIRMED' | 'PACKED' | 'DISPATCHED' | 'REACHING_SOON' | 'DELIVERED'
  >('ALL');
  const [selectedOrderDetailId, setSelectedOrderDetailId] = useState<string | null>(null);
  const [orderInspectorTab, setOrderInspectorTab] = useState<'route' | 'items' | 'scans'>('route');
  const [pipelineStageFilter, setPipelineStageFilter] = useState<
    'ALL' | 'CONFIRMED' | 'PACKED' | 'DISPATCHED' | 'REACHING_SOON' | 'DELIVERED'
  >('ALL');
  const [copiedAWB, setCopiedAWB] = useState<string | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<InvoiceOrderInput | null>(null);

  // Default Shop Dispatch Location (saved once -> applied to all orders)
  const [defaultShopDraft, setDefaultShopDraft] = useState<string>(
    storeContent.defaultShopLocation || 'Hosur, Tamil Nadu'
  );
  useEffect(() => {
    setDefaultShopDraft(storeContent.defaultShopLocation || 'Hosur, Tamil Nadu');
  }, [storeContent.defaultShopLocation]);

  // Manual Route & Live Tracking State
  const [selectedTrackOrderId, setSelectedTrackOrderId] = useState<string>(adminOrders[0]?.id || 'OM-842910');
  const [checkpointTitle, setCheckpointTitle] = useState('');
  const [checkpointLocation, setCheckpointLocation] = useState('');
  const [checkpointNote, setCheckpointNote] = useState('');
  const [trackingSaveToast, setTrackingSaveToast] = useState<string | null>(null);

  // Module 3: Products Search, Category Filter & Inline Edit Modal
  const [productQuery, setProductQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editProdTitle, setEditProdTitle] = useState('');
  const [editProdBrand, setEditProdBrand] = useState('');
  const [editProdCategory, setEditProdCategory] = useState('Suits & Tuxedos');
  const [editProdPrice, setEditProdPrice] = useState('');
  const [editProdMrp, setEditProdMrp] = useState('');
  const [editProdImage, setEditProdImage] = useState('');
  const [editProdSizes, setEditProdSizes] = useState('');
  const [editProdDeal, setEditProdDeal] = useState(false);
  const [editProdShowHeroRail, setEditProdShowHeroRail] = useState(true);
  const [productToast, setProductToast] = useState<string | null>(null);

  // Module 4: Add New Product Form State
  const [selectedTemplateKey, setSelectedTemplateKey] = useState<string>('shirt');
  const [newTitle, setNewTitle] = useState('');
  const [newBrand, setNewBrand] = useState('Old Money Store');
  const [newCategory, setNewCategory] = useState('Shirts & Polos');
  const [newSubCategory, setNewSubCategory] = useState('Dress Shirts');
  const [newPrice, setNewPrice] = useState('4499');
  const [newMrp, setNewMrp] = useState('6999');
  const [newSizes, setNewSizes] = useState<string[]>(['38', '40', '42', '44']);
  const [newDescription, setNewDescription] = useState(
    'Tailored cotton menswear garment designed for crisp fit and everyday structured wear.'
  );
  const [newImage, setNewImage] = useState('/images/menswear/white-western-dress-shirt.jpg');
  const [autoRemoveBg, setAutoRemoveBg] = useState(true);
  const [bgProcessing, setBgProcessing] = useState(false);
  const [newFeaturedOffer, setNewFeaturedOffer] = useState(true);
  const [newShowHeroRail, setNewShowHeroRail] = useState(true);
  const [quickRailTitle, setQuickRailTitle] = useState('');
  const [quickRailPrice, setQuickRailPrice] = useState('5499');
  const [quickRailCategory, setQuickRailCategory] = useState('Shirts & Polos');
  const [quickRailImage, setQuickRailImage] = useState('/images/menswear/white-western-dress-shirt.jpg');
  const [railToast, setRailToast] = useState<string | null>(null);
  const [newNavLabel, setNewNavLabel] = useState('');
  const [newNavCatId, setNewNavCatId] = useState('c-shirts');
  const [newSubInputs, setNewSubInputs] = useState<Record<string, string>>({});
  const [newCatName, setNewCatName] = useState('');
  const [newBrandNameInput, setNewBrandNameInput] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');

  // Module 5: Offer Price & Manual Discount State
  const [markdownCategory, setMarkdownCategory] = useState<string>('all');
  const [markdownDiscount, setMarkdownDiscount] = useState<number>(20);
  const [offerSearchQuery, setOfferSearchQuery] = useState<string>('');
  const [manualPriceDrafts, setManualPriceDrafts] = useState<Record<string, { price: string; mrp: string }>>({});
  const [markdownNotice, setMarkdownNotice] = useState<string | null>(null);

  // Module 6: Complete CMS Storefront Editor State (synced with storeContent)
  const [cmsDraft, setCmsDraft] = useState(storeContent);
  const [cmsSaveSuccess, setCmsSaveSuccess] = useState(false);

  useEffect(() => {
    setCmsDraft(storeContent);
  }, [storeContent]);

  useEffect(() => {
    if (currentUser?.role === 'admin' && activeModule === 'customers') {
      refreshAdminUsers();
    }
  }, [currentUser?.role, activeModule]);

  // Module 9: High-Security Personal Bank & Payment Gateway State
  const [paymentCfg, setPaymentCfg] = useState<AdminPaymentConfig>({
    merchant_name: 'Old Money Atelier',
    upi_vpa: 'oldmoneyatelier@okicici',
    settlement_bank_name: 'Personal Settlement Bank Account (UPI)',
    settlement_account_mask: '•••• 4821',
    enable_upi_qr: true,
    enable_razorpay: true,
    enable_cod: true,
    require_manual_utr_review: true,
    razorpay_configured: false,
    razorpay_key_id: '',
    security_protocol: 'HMAC-SHA256 + Single-Use Nonce + UTR Anti-Replay',
  });
  const [paymentTxs, setPaymentTxs] = useState<AdminPaymentTransaction[]>([]);
  const [paymentsSubTab, setPaymentsSubTab] = useState<'list' | 'settings'>('list');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<'ALL' | 'UPI' | 'COD' | 'CARD' | 'PENDING'>('ALL');
  const [paymentQuery, setPaymentQuery] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentSaving, setPaymentSaving] = useState(false);
  const [paymentToast, setPaymentToast] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [adminTestQrUrl, setAdminTestQrUrl] = useState<string>('');

  const loadPaymentGatewayData = async () => {
    setPaymentLoading(true);
    setPaymentError(null);
    const [cfgRes, txRes] = await Promise.all([
      apiAdminGetPaymentConfig(),
      apiAdminListPaymentTransactions(),
    ]);
    if (cfgRes.success && cfgRes.data) {
      setPaymentCfg(cfgRes.data);
    } else if (cfgRes.error) {
      setPaymentError(cfgRes.error);
    }
    if (txRes.success && txRes.data) {
      setPaymentTxs(txRes.data);
    }
    setPaymentLoading(false);
  };

  useEffect(() => {
    if (currentUser?.role === 'admin' && activeModule === 'payments') {
      loadPaymentGatewayData();
    }
  }, [currentUser?.role, activeModule]);

  useEffect(() => {
    if (activeModule === 'payments' && paymentCfg.upi_vpa && paymentCfg.upi_vpa.includes('@')) {
      const sampleUri = `upi://pay?pa=${encodeURIComponent(paymentCfg.upi_vpa)}&pn=${encodeURIComponent(
        paymentCfg.merchant_name || 'Old Money Atelier'
      )}&am=1.00&cu=INR&tn=${encodeURIComponent('Merchant UPI Verification Test')}`;
      QRCode.toDataURL(sampleUri, { width: 164, margin: 1, color: { dark: '#0F172A', light: '#FFFFFF' } })
        .then(setAdminTestQrUrl)
        .catch(() => setAdminTestQrUrl(''));
    }
  }, [activeModule, paymentCfg.upi_vpa, paymentCfg.merchant_name]);

  const handleSavePaymentConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentSaving(true);
    setPaymentError(null);
    const res = await apiAdminUpdatePaymentConfig({
      merchant_name: paymentCfg.merchant_name,
      upi_vpa: paymentCfg.upi_vpa,
      settlement_bank_name: paymentCfg.settlement_bank_name,
      settlement_account_mask: paymentCfg.settlement_account_mask,
      enable_upi_qr: paymentCfg.enable_upi_qr,
      enable_razorpay: paymentCfg.enable_razorpay,
      enable_cod: paymentCfg.enable_cod,
      require_manual_utr_review: paymentCfg.require_manual_utr_review,
    });
    setPaymentSaving(false);
    if (!res.success || !res.data) {
      setPaymentError(res.error || 'Could not save payment settings.');
      return;
    }
    setPaymentCfg(res.data);
    setPaymentToast('Personal Bank UPI & Gateway configuration saved securely.');
    setTimeout(() => setPaymentToast(null), 3500);
  };

  const handleAdminSettle = async (intentId: string, action: 'APPROVE' | 'REJECT') => {
    const res = await apiAdminSettlePayment(intentId, action);
    if (res.success && res.data) {
      setPaymentTxs((prev) => prev.map((t) => (t.intent_id === intentId ? res.data! : t)));
      if (action === 'APPROVE') {
        const linked = adminOrders.find(
          (o) => o.id === res.data!.order_code || o.paymentIntentId === intentId
        );
        if (linked) {
          updateOrderTracking(linked.id, { paymentStatus: 'PAID' });
        }
      }
      setPaymentToast(
        action === 'APPROVE'
          ? `Payment confirmed for ${intentId}. Order marked Paid.`
          : `Payment ${intentId} rejected & flagged.`
      );
      setTimeout(() => setPaymentToast(null), 3500);
    }
  };

  type UnifiedPaymentRow = {
    rowKey: string;
    orderId: string;
    intentId?: string;
    customerName: string;
    customerSub: string;
    methodType: 'UPI' | 'COD' | 'CARD';
    methodLabel: string;
    proofRef: string;
    amount: number;
    status: 'PAID' | 'PENDING_VERIFY' | 'COD_DUE' | 'REJECTED';
    date: string;
    linkedOrder?: AdminOrder;
  };

  const unifiedPayments = useMemo<UnifiedPaymentRow[]>(() => {
    const txByOrderCode = new Map<string, AdminPaymentTransaction>();
    paymentTxs.forEach((tx) => {
      if (tx.order_code) txByOrderCode.set(tx.order_code.replace(/^#/, ''), tx);
    });

    const rows: UnifiedPaymentRow[] = adminOrders.map((order) => {
      const cleanId = order.id.replace(/^#/, '');
      const matchedTx =
        txByOrderCode.get(cleanId) ||
        (order.paymentIntentId ? paymentTxs.find((t) => t.intent_id === order.paymentIntentId) : undefined);

      const modeUpper = `${order.paymentMode || ''} ${matchedTx?.gateway_mode || ''}`.toUpperCase();
      const methodType: 'UPI' | 'COD' | 'CARD' =
        modeUpper.includes('COD') || modeUpper.includes('CASH')
          ? 'COD'
          : modeUpper.includes('UPI') || modeUpper.includes('QR') || modeUpper.includes('GPAY')
          ? 'UPI'
          : 'CARD';

      let status: UnifiedPaymentRow['status'] = 'PAID';
      if (matchedTx) {
        if (matchedTx.status === 'PENDING_VERIFICATION') status = 'PENDING_VERIFY';
        else if (matchedTx.status === 'FAILED' || matchedTx.status === 'EXPIRED') status = 'REJECTED';
        else if (matchedTx.status === 'COD_DUE') status = order.paymentStatus === 'PAID' ? 'PAID' : 'COD_DUE';
        else status = 'PAID';
      } else if (methodType === 'COD') {
        status = order.paymentStatus === 'PAID' || order.status === 'DELIVERED' ? 'PAID' : 'COD_DUE';
      } else if (order.paymentStatus === 'VERIFICATION_PENDING') {
        status = 'PENDING_VERIFY';
      }

      const proofRef =
        matchedTx?.upi_utr ||
        matchedTx?.razorpay_payment_id ||
        order.paymentReference ||
        (methodType === 'COD' ? 'Pay cash on delivery' : 'Verified online');

      return {
        rowKey: `ord-${order.id}`,
        orderId: order.id,
        intentId: matchedTx?.intent_id || order.paymentIntentId,
        customerName: order.customerName,
        customerSub: `${order.phone}${order.city ? ` • ${order.city}` : ''}`,
        methodType,
        methodLabel: methodType === 'UPI' ? 'UPI' : methodType === 'COD' ? 'Cash on Delivery (COD)' : order.paymentMode || 'Card',
        proofRef,
        amount: Number(order.totalAmount || 0),
        status,
        date: order.date || 'Recent',
        linkedOrder: order
      };
    });

    // Include any standalone gateway intents not yet linked to an adminOrder
    const coveredIntents = new Set(rows.map((r) => r.intentId).filter(Boolean));
    paymentTxs.forEach((tx) => {
      if (coveredIntents.has(tx.intent_id)) return;
      const gwUpper = (tx.gateway_mode || '').toUpperCase();
      const methodType: 'UPI' | 'COD' | 'CARD' =
        gwUpper === 'COD' ? 'COD' : gwUpper === 'UPI_QR' ? 'UPI' : 'CARD';
      const status: UnifiedPaymentRow['status'] =
        tx.status === 'VERIFIED_PAID'
          ? 'PAID'
          : tx.status === 'PENDING_VERIFICATION'
          ? 'PENDING_VERIFY'
          : tx.status === 'COD_DUE'
          ? 'COD_DUE'
          : 'REJECTED';
      rows.unshift({
        rowKey: `tx-${tx.intent_id}`,
        orderId: tx.order_code || tx.intent_id,
        intentId: tx.intent_id,
        customerName: tx.customer_name || 'Guest Client',
        customerSub: tx.customer_phone || tx.customer_email || '',
        methodType,
        methodLabel: methodType === 'UPI' ? 'UPI' : methodType === 'COD' ? 'Cash on Delivery (COD)' : 'Card / Online',
        proofRef: tx.upi_utr || tx.razorpay_payment_id || (methodType === 'COD' ? 'Pay cash on delivery' : 'Gateway Intent'),
        amount: Number(tx.amount || 0),
        status,
        date: 'Gateway',
        linkedOrder: undefined
      });
    });

    return rows;
  }, [adminOrders, paymentTxs]);

  // Module 8: Coupons Creator
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState('15');

  const selectedTrackOrder: AdminOrder | undefined = useMemo(
    () => adminOrders.find((o) => o.id === selectedTrackOrderId) || adminOrders[0],
    [adminOrders, selectedTrackOrderId]
  );

  // Helper: Upload local device image file with optional automatic background removal (transparent PNG for Hero Rail)
  const handleLocalImageUpload = async (
    file: File | undefined,
    onLoaded: (dataUrl: string) => void,
    removeBackground = false
  ) => {
    if (!file) return;
    setBgProcessing(true);
    try {
      const processed = await processUploadedGarmentImage(file, removeBackground, 900);
      if (processed) onLoaded(processed);
    } finally {
      setBgProcessing(false);
    }
  };

  const handleCleanCurrentBackground = async (src: string, onCleaned: (dataUrl: string) => void) => {
    if (!src) return;
    setBgProcessing(true);
    try {
      const cleaned = await removeBackgroundFromImageSource(src);
      if (cleaned) onCleaned(cleaned);
    } catch {
      // Keep original if cross-origin external URL blocks pixel read
    } finally {
      setBgProcessing(false);
    }
  };

  // Save Storefront Changes to Context & LocalStorage
  const handleSaveStorefront = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    updateStoreContent(cmsDraft);
    setCmsSaveSuccess(true);
    setTimeout(() => setCmsSaveSuccess(false), 3200);
  };

  // Copy AWB
  const handleCopyAWB = (awb: string) => {
    navigator.clipboard.writeText(awb);
    setCopiedAWB(awb);
    setTimeout(() => setCopiedAWB(null), 2000);
  };

  // Apply Manual % Discount across a category (or reset at 0%)
  const handleRunBulkMarkdown = () => {
    const pct = Math.max(0, Math.min(90, Math.round(Number(markdownDiscount) || 0)));
    setMarkdownDiscount(pct);
    bulkApplySale(markdownCategory, pct);
    setManualPriceDrafts({});
    setMarkdownNotice(
      pct > 0
        ? `Applied ${pct}% offer across ${markdownCategory === 'all' ? 'all store collections' : markdownCategory}. Live storefront prices updated.`
        : `Cleared offer discount across ${markdownCategory === 'all' ? 'all store collections' : markdownCategory} (reset to MRP).`
    );
    setTimeout(() => setMarkdownNotice(null), 3500);
  };

  // Save manual MRP & Offer Price for a single product row
  const handleSaveManualProductOffer = (p: Product) => {
    const draft = manualPriceDrafts[p.id];
    const nextMrp = Math.max(1, Number(draft?.mrp ?? p.mrp) || p.mrp);
    const nextPrice = Math.max(1, Math.min(nextMrp, Number(draft?.price ?? p.price) || p.price));
    updateProduct(p.id, {
      mrp: nextMrp,
      price: nextPrice,
      isDealOfTheDay: nextMrp > nextPrice
    });
    setManualPriceDrafts((prev) => {
      const copy = { ...prev };
      delete copy[p.id];
      return copy;
    });
    const pct = nextMrp > nextPrice ? Math.round(((nextMrp - nextPrice) / nextMrp) * 100) : 0;
    setMarkdownNotice(`Saved "${p.title}": Offer ₹${nextPrice.toLocaleString('en-IN')} / MRP ₹${nextMrp.toLocaleString('en-IN')} (${pct}% OFF).`);
    setTimeout(() => setMarkdownNotice(null), 3200);
  };

  // Apply quick product template (Shirt / T-Shirt / Pant / Suit / Knitwear / Shoes)
  const applyGarmentTemplate = (tplKey: string) => {
    const tpl = GARMENT_TEMPLATES.find((t) => t.key === tplKey);
    if (!tpl) return;
    setSelectedTemplateKey(tplKey);
    setNewCategory(tpl.category);
    setNewSubCategory(tpl.subCategory);
    setNewTitle(tpl.defaultTitle);
    setNewPrice(tpl.defaultPrice);
    setNewMrp(tpl.defaultMrp);
    setNewSizes(tpl.defaultSizes);
    setNewImage(tpl.defaultImage);
  };

  // Add Product Submit
  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const priceNum = Math.max(1, Number(newPrice) || 4999);
    const mrpNum = Math.max(priceNum, Number(newMrp) || priceNum);
    const calcDiscount = mrpNum > priceNum ? Math.round(((mrpNum - priceNum) / mrpNum) * 100) : 0;
    const stockMap: Record<string, number> = {};
    (newSizes.length > 0 ? newSizes : ['M', 'L', 'XL']).forEach((s) => {
      stockMap[s] = 12;
    });

    const resolvedImg = newImage.trim() || '/images/menswear/white-western-dress-shirt.jpg';
    addProduct({
      title: newTitle.trim(),
      brand: newBrand.trim() || 'Old Money Store',
      brandId: 'b-oldmoney',
      gender: 'men',
      category: newCategory,
      subCategory: newSubCategory,
      price: priceNum,
      mrp: mrpNum,
      discountPercentage: calcDiscount,
      isDealOfTheDay: newFeaturedOffer && calcDiscount > 0,
      showInHeroRail: newShowHeroRail,
      railCutout: resolveRailCutout(resolvedImg) || resolvedImg,
      images: [resolvedImg],
      sizes: newSizes.length > 0 ? newSizes : ['M', 'L', 'XL'],
      stockPerSize: stockMap,
      colors: [
        { name: 'Charcoal Obsidian', hex: '#262626', imageIndex: 0 },
        { name: 'Midnight Navy', hex: '#0f172a', imageIndex: 0 },
        { name: 'Ivory Cream', hex: '#F3EFE6', imageIndex: 0 }
      ],
      description: newDescription.trim(),
      fabricCare: ['Dry clean or gentle cold wash', 'Low steam press'],
      specifications: { Material: 'Tailored Natural Blend', Department: newCategory },
      tags: ['Menswear', newCategory, newSubCategory]
    });

    setNewTitle('');
    setProductToast(`Published "${newTitle.trim()}" to the public storefront.`);
    setTimeout(() => setProductToast(null), 4000);
    setActiveModule('products');
  };

  // Open Inline Edit Product Modal
  const openEditProductModal = (p: Product) => {
    setEditingProduct(p);
    setEditProdTitle(p.title);
    setEditProdBrand(p.brand);
    setEditProdCategory(p.category);
    setEditProdPrice(String(p.price));
    setEditProdMrp(String(p.mrp));
    setEditProdImage(p.images[0] || '');
    setEditProdSizes(p.sizes.join(', '));
    setEditProdDeal(Boolean(p.isDealOfTheDay));
    setEditProdShowHeroRail(p.showInHeroRail !== false);
  };

  const handleSaveEditedProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const priceNum = Math.max(1, Number(editProdPrice) || editingProduct.price);
    const mrpNum = Math.max(priceNum, Number(editProdMrp) || editingProduct.mrp);
    const parsedSizes = editProdSizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const trimmedImg = editProdImage.trim();
    const imgChanged = Boolean(trimmedImg && trimmedImg !== editingProduct.images[0]);
    const nextRailCutout = trimmedImg
      ? resolveRailCutout(trimmedImg) || (imgChanged ? trimmedImg : editingProduct.railCutout || trimmedImg)
      : editingProduct.railCutout;

    updateProduct(editingProduct.id, {
      title: editProdTitle.trim() || editingProduct.title,
      brand: editProdBrand.trim() || editingProduct.brand,
      category: editProdCategory,
      price: priceNum,
      mrp: mrpNum,
      isDealOfTheDay: editProdDeal,
      showInHeroRail: editProdShowHeroRail,
      railCutout: nextRailCutout,
      images: trimmedImg ? [trimmedImg, ...editingProduct.images.slice(1)] : editingProduct.images,
      sizes: parsedSizes.length > 0 ? parsedSizes : editingProduct.sizes
    });
    setProductToast(`Updated garment & offer price for "${editProdTitle.trim()}".`);
    setTimeout(() => setProductToast(null), 3500);
    setEditingProduct(null);
  };

  const handleSaveDefaultShopLocation = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = defaultShopDraft.trim() || 'Hosur, Tamil Nadu';
    applyDefaultShopLocation(cleaned);
    setDefaultShopDraft(cleaned);
    setTrackingSaveToast(`Default shop location "${cleaned}" saved and applied to all orders.`);
    setTimeout(() => setTrackingSaveToast(null), 3500);
  };

  const handleAddManualCheckpoint = (e: React.FormEvent, targetOrderId?: string) => {
    e.preventDefault();
    const order =
      (targetOrderId ? adminOrders.find((o) => o.id === targetOrderId) : undefined) ||
      selectedTrackOrder;
    if (!order || !checkpointTitle.trim()) return;
    addTrackingCheckpoint(order.id, {
      title: checkpointTitle.trim(),
      location: checkpointLocation.trim() || `${order.city}`,
      note: checkpointNote.trim() || 'Tracking update added by store administrator.',
      timestamp: new Date().toLocaleString('en-IN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    });
    setCheckpointTitle('');
    setCheckpointLocation('');
    setCheckpointNote('');
    setTrackingSaveToast(`Scan update added to #${order.id}.`);
    setTimeout(() => setTrackingSaveToast(null), 3000);
  };

  // Create Coupon
  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;
    addCoupon({
      code: newCouponCode.trim().toUpperCase(),
      description: `Special ${newCouponDiscount}% Discount on Luxury Menswear`,
      discountType: 'percentage',
      discountValue: Number(newCouponDiscount) || 15,
      minOrderAmount: 2999,
      maxDiscount: 5000
    });
    setNewCouponCode('');
  };

  const [storeSettingsToast, setStoreSettingsToast] = useState<string | null>(null);

  // CSV Safe Cell Escaper for Store Order Exports
  const escapeCsvCell = (val: unknown) => {
    const str = String(val ?? '').replace(/\r?\n/g, ' ');
    const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const handleExportOrdersCsv = () => {
    const headers = ['Order ID', 'Date', 'Customer Name', 'Phone', 'Email', 'Delivery Address', 'City', 'Pincode', 'Payment Mode', 'Status', 'Total Amount (INR)'];
    const rows = adminOrders.map((o) =>
      [
        o.id,
        o.date,
        o.customerName,
        o.phone,
        o.email || '',
        o.address,
        o.city,
        o.pincode || '',
        o.paymentMode,
        o.status,
        o.totalAmount
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `store-client-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setStoreSettingsToast(`Downloaded CSV for ${adminOrders.length} client order(s).`);
    setTimeout(() => setStoreSettingsToast(null), 3200);
  };

  // ─────────────────────────────────────────────────────────────
  // REAL CLIENT ORDERS REVENUE & CHART DATA (NO DEMO INFLATION)
  // ─────────────────────────────────────────────────────────────
  const liveOrdersRevenue = useMemo(
    () => adminOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0),
    [adminOrders]
  );

  const onlineRevenueTotal = useMemo(
    () =>
      adminOrders
        .filter((o) => !(o.paymentMode || '').toUpperCase().includes('COD'))
        .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0),
    [adminOrders]
  );

  const codRevenueTotal = useMemo(
    () =>
      adminOrders
        .filter((o) => (o.paymentMode || '').toUpperCase().includes('COD'))
        .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0),
    [adminOrders]
  );

  const registeredClientCount = useMemo(
    () => registeredUsers.filter((u) => u.role !== 'admin').length,
    [registeredUsers]
  );

  const salesGraphData = useMemo(() => {
    if (adminOrders.length === 0) {
      return [
        { label: 'Start', amount: 0 },
        { label: 'Today', amount: 0 }
      ];
    }

    const chronological = [...adminOrders].reverse();
    if (chartPeriod === '7d') {
      const pts = chronological.map((o) => ({
        label: `#${o.id.replace(/^#/, '')} (${o.customerName.split(' ')[0]})`,
        amount: Number(o.totalAmount || 0)
      }));
      return pts.length === 1 ? [{ label: 'Opening', amount: 0 }, ...pts] : pts;
    }

    let runningTotal = 0;
    const cumulativePts = chronological.map((o) => {
      runningTotal += Number(o.totalAmount || 0);
      return {
        label: `#${o.id.replace(/^#/, '')} · ${o.customerName.split(' ')[0]}`,
        amount: runningTotal
      };
    });
    return [{ label: 'Start', amount: 0 }, ...cumulativePts];
  }, [adminOrders, chartPeriod]);

  const formatShortINR = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)}Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(1)}k`;
    return `₹${Math.round(val)}`;
  };

  const graphWidth = 680;
  const graphHeight = 235;
  const paddingLeft = 58;
  const paddingRight = 24;
  const paddingY = 30;

  const rawMin = Math.min(...salesGraphData.map((d) => d.amount));
  const rawMax = Math.max(...salesGraphData.map((d) => d.amount));
  const minAmount = Math.max(0, rawMin === rawMax ? 0 : Math.floor(rawMin * 0.8));
  const maxAmount = Math.max(minAmount + 1000, Math.ceil(rawMax * 1.15));
  const amountRange = Math.max(1, maxAmount - minAmount);

  const points = salesGraphData.map((d, i) => {
    const denom = Math.max(1, salesGraphData.length - 1);
    const x = paddingLeft + (i / denom) * (graphWidth - paddingLeft - paddingRight);
    const y = graphHeight - paddingY - ((d.amount - minAmount) / amountRange) * (graphHeight - paddingY * 2);
    return { x, y, label: d.label, amount: d.amount };
  });

  const linePath = points.reduce((acc, point, i, arr) => {
    if (i === 0) return `M ${point.x} ${point.y}`;
    const prev = arr[i - 1];
    const cp1x = prev.x + (point.x - prev.x) / 2;
    const cp1y = prev.y;
    const cp2x = prev.x + (point.x - prev.x) / 2;
    const cp2y = point.y;
    return `${acc} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${point.x} ${point.y}`;
  }, '');

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${graphHeight - paddingY} L ${points[0].x} ${graphHeight - paddingY} Z`;

  const periodTotalDisplay = `₹${liveOrdersRevenue.toLocaleString('en-IN')}`;

  // Filtered Orders + Order & Revenue Metrics
  const filteredOrders = adminOrders.filter(o => {
    const q = orderQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.city.toLowerCase().includes(q) ||
      (o.address || '').toLowerCase().includes(q) ||
      (o.email || '').toLowerCase().includes(q) ||
      (o.awbNumber || '').toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q) ||
      (o.items || []).some((it: any) => (it.product?.title || '').toLowerCase().includes(q));
    const matchesStatus =
      orderStatusFilter === 'ALL' ||
      o.status === orderStatusFilter ||
      (orderStatusFilter === 'CONFIRMED' && o.status === 'PLACED');
    return matchesSearch && matchesStatus;
  });

  const inspectedOrder: AdminOrder | undefined =
    (selectedOrderDetailId ? filteredOrders.find((o) => o.id === selectedOrderDetailId) : undefined) ||
    filteredOrders[0] ||
    adminOrders[0];

  const filteredOrdersRevenue = useMemo(
    () => filteredOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0),
    [filteredOrders]
  );

  const avgOrderValue = adminOrders.length > 0 ? Math.round(liveOrdersRevenue / adminOrders.length) : 0;

  const orderFinancialStats = useMemo(() => {
    const codOrders = adminOrders.filter((o) => (o.paymentMode || '').toUpperCase().includes('COD'));
    const prepaidOrders = adminOrders.filter((o) => !(o.paymentMode || '').toUpperCase().includes('COD'));
    const deliveredOrders = adminOrders.filter((o) => o.status === 'DELIVERED');
    const activeOrders = adminOrders.filter((o) => o.status !== 'DELIVERED');
    return {
      codTotal: codOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0),
      codCount: codOrders.length,
      prepaidTotal: prepaidOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0),
      prepaidCount: prepaidOrders.length,
      deliveredValue: deliveredOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0),
      deliveredCount: deliveredOrders.length,
      activeValue: activeOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0),
      activeCount: activeOrders.length
    };
  }, [adminOrders]);

  const getOrderStageMeta = (status: AdminOrder['status']) => {
    switch (status) {
      case 'DELIVERED':
        return { label: 'Delivered', pill: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500' };
      case 'REACHING_SOON':
        return { label: 'Reaching Soon', pill: 'bg-teal-50 text-teal-800 border-teal-200', dot: 'bg-teal-500' };
      case 'DISPATCHED':
        return { label: 'On the Way', pill: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500' };
      case 'PACKED':
        return { label: 'Packed', pill: 'bg-indigo-50 text-indigo-800 border-indigo-200', dot: 'bg-indigo-500' };
      case 'CONFIRMED':
      case 'PLACED':
      default:
        return { label: 'Confirmed', pill: 'bg-slate-100 text-slate-800 border-slate-200', dot: 'bg-slate-500' };
    }
  };

  // Filtered Products
  const filteredProducts = products.filter(p => {
    const matchesSearch =
      p.title.toLowerCase().includes(productQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(productQuery.toLowerCase());
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // Friendly Breadcrumb Titles
  const moduleTitles: Record<AdminModule, { category: string; title: string }> = {
    'dashboard': { category: 'Overview', title: 'Store Sales & Summary' },
    'pipeline': { category: 'Orders & Tracking', title: 'Order Stage View (5 Steps)' },
    'orders': { category: 'Orders & Tracking', title: 'All Orders & Route Tracker' },
    'tracking-hub': { category: 'Orders & Tracking', title: 'All Orders & Route Tracker' },
    'products': { category: 'Products & Pricing', title: 'All Garments & Stock' },
    'add-product': { category: 'Products & Pricing', title: 'Add New Product' },
    'markdown': { category: 'Products & Pricing', title: 'Discounts & Offer Pricing' },
    'categories': { category: 'Products & Pricing', title: 'Store Categories' },
    'cms-hero': { category: 'Website Editor', title: 'Home Banner & Clothes' },
    'cms-nav': { category: 'Website Editor', title: 'Top Navigation & MegaMenu' },
    'cms-plp': { category: 'Website Editor', title: 'Catalog & Filter Sidebar' },
    'cms-ticker': { category: 'Website Editor', title: 'Theme Colors & Top Bar' },
    'cms-sections': { category: 'Website Editor', title: 'Home Page Sections' },
    'cms-contact': { category: 'Website Editor', title: 'Footer & Contact Details' },
    'customers': { category: 'Customers', title: 'Registered Customers' },
    'coupons': { category: 'Promo Codes', title: 'Discount Coupons' },
    'payments': { category: 'Payments & Bank', title: 'Customer Payments (UPI & COD)' },
    'system-health': { category: 'Store Settings', title: 'Store Details & Business Preferences' }
  };

  const isOrdersSection = activeModule === 'orders' || activeModule === 'pipeline' || activeModule === 'tracking-hub';
  const isProductsSection = activeModule === 'products' || activeModule === 'add-product' || activeModule === 'markdown' || activeModule === 'categories';
  const isWebsiteSection = activeModule === 'cms-hero' || activeModule === 'cms-nav' || activeModule === 'cms-plp' || activeModule === 'cms-ticker' || activeModule === 'cms-sections' || activeModule === 'cms-contact';

  // Strict Role Authorization Guard: only authenticated Administrators may view Admin controls & PII
  if (currentUser?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#F4F5F7] flex items-center justify-center p-4 font-sans">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl shadow-lg p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 text-amber-300 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
              Restricted Area · Admin Only
            </span>
            <h2 className="text-xl font-bold text-slate-900 pt-1">Administrator Authorization Required</h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Only authorized store administrators can access all customer accounts, full order history, analytics, and website editor controls.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              onClick={openLogin}
              className="flex-1 bg-slate-900 hover:bg-black text-white text-xs font-semibold py-2.5 px-4 rounded-xl cursor-pointer"
            >
              Sign In as Admin
            </button>
            <button
              onClick={goHome}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold py-2.5 px-4 rounded-xl cursor-pointer"
            >
              Return to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navBtnClass = (isActive: boolean) =>
    `w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-all cursor-pointer ${
      isActive
        ? 'bg-slate-900 text-white font-semibold shadow-xs'
        : 'text-slate-600 font-medium hover:bg-slate-100 hover:text-slate-900'
    }`;

  const navIconClass = (isActive: boolean) =>
    `w-4 h-4 flex-shrink-0 ${isActive ? 'text-sky-400' : 'text-slate-400'}`;

  return (
    <div
      style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}
      className="min-h-screen md:h-screen md:overflow-hidden bg-[#F4F5F7] text-slate-900 flex flex-col md:flex-row antialiased"
    >
      
      {/* Mobile Backdrop */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/40 z-30 md:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* ─────────────────────────────────────────────────────────────
          FIXED LEFT SIDEBAR (ENTERPRISE WORKSPACE RAIL)
          ───────────────────────────────────────────────────────────── */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40
        w-64 bg-white border-r border-slate-200
        flex flex-col justify-between flex-shrink-0
        transition-transform duration-200 ease-in-out
        ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        shadow-xl md:shadow-none h-screen
      `}>
        
        {/* Brand Header */}
        <div className="px-4 h-16 border-b border-slate-200 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center p-1">
              <img src="/om-monogram-light-clean.png" alt="OM" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="font-semibold text-[13px] text-slate-900 block leading-tight tracking-[-0.01em]">
                OLD MONEY
              </span>
              <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                Commerce Admin
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsMobileSidebarOpen(false)}
            className="md:hidden text-slate-500 hover:text-slate-900 p-1 cursor-pointer"
            aria-label="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Clean 7-Item Client-Friendly Navigation (Zero Sidebar Scrolling Needed) */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <button
            onClick={() => {
              setActiveModule('dashboard');
              setIsMobileSidebarOpen(false);
            }}
            className={navBtnClass(activeModule === 'dashboard')}
          >
            <div className="flex items-center gap-3">
              <LayoutDashboard className={navIconClass(activeModule === 'dashboard')} />
              <span>Dashboard</span>
            </div>
          </button>

          <button
            onClick={() => {
              setActiveModule('orders');
              setIsMobileSidebarOpen(false);
            }}
            className={navBtnClass(isOrdersSection)}
          >
            <div className="flex items-center gap-3">
              <Truck className={navIconClass(isOrdersSection)} />
              <span>Orders &amp; Tracking</span>
            </div>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums ${
              isOrdersSection ? 'bg-white/15 text-[#D8BD82]' : 'bg-[#F3EFE6] text-[#57534E]'
            }`}>
              {adminOrders.length}
            </span>
          </button>

          <button
            onClick={() => {
              setActiveModule('products');
              setIsMobileSidebarOpen(false);
            }}
            className={navBtnClass(isProductsSection)}
          >
            <div className="flex items-center gap-3">
              <Package className={navIconClass(isProductsSection)} />
              <span>Products &amp; Pricing</span>
            </div>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums ${
              isProductsSection ? 'bg-white/15 text-[#D8BD82]' : 'bg-[#F3EFE6] text-[#57534E]'
            }`}>
              {products.length}
            </span>
          </button>

          <button
            onClick={() => {
              setActiveModule('cms-hero');
              setIsMobileSidebarOpen(false);
            }}
            className={navBtnClass(isWebsiteSection)}
          >
            <div className="flex items-center gap-3">
              <Edit2 className={navIconClass(isWebsiteSection)} />
              <span>Website Editor</span>
            </div>
          </button>

          <button
            onClick={() => {
              setActiveModule('customers');
              setIsMobileSidebarOpen(false);
            }}
            className={navBtnClass(activeModule === 'customers')}
          >
            <div className="flex items-center gap-3">
              <Users className={navIconClass(activeModule === 'customers')} />
              <span>Customers</span>
            </div>
          </button>

          <button
            onClick={() => {
              setActiveModule('coupons');
              setIsMobileSidebarOpen(false);
            }}
            className={navBtnClass(activeModule === 'coupons')}
          >
            <div className="flex items-center gap-3">
              <Tag className={navIconClass(activeModule === 'coupons')} />
              <span>Promo Codes</span>
            </div>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums ${
              activeModule === 'coupons' ? 'bg-white/15 text-[#D8BD82]' : 'bg-[#F3EFE6] text-[#57534E]'
            }`}>
              {coupons.length}
            </span>
          </button>

          <button
            onClick={() => {
              setActiveModule('payments');
              setIsMobileSidebarOpen(false);
            }}
            className={navBtnClass(activeModule === 'payments')}
          >
            <div className="flex items-center gap-3">
              <CreditCard className={navIconClass(activeModule === 'payments')} />
              <span>Payments &amp; Bank</span>
            </div>
            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded uppercase ${
              activeModule === 'payments' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-emerald-50 text-emerald-700'
            }`}>
              Live
            </span>
          </button>

          <button
            onClick={() => {
              setActiveModule('system-health');
              setIsMobileSidebarOpen(false);
            }}
            className={navBtnClass(activeModule === 'system-health')}
          >
            <div className="flex items-center gap-3">
              <Settings className={navIconClass(activeModule === 'system-health')} />
              <span>Store Settings</span>
            </div>
          </button>
        </nav>

        {/* Single Clean Footer: View Storefront + Sign Out */}
        <div className="p-3.5 border-t border-slate-200 space-y-1.5 bg-slate-50/70 flex-shrink-0">
          <button
            onClick={goHome}
            className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium py-2 px-3 rounded-lg transition-all cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
            <span>View Live Storefront</span>
          </button>

          <button
            onClick={() => logout('home')}
            className="w-full flex items-center justify-center gap-2 text-xs font-medium text-rose-700 hover:bg-rose-50 py-2 px-3 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

      </aside>

      {/* ─────────────────────────────────────────────────────────────
          RIGHT SCROLLABLE WORKSPACE (SCROLLS INDEPENDENTLY)
          ───────────────────────────────────────────────────────────── */}
      <div className="flex-1 min-w-0 flex flex-col md:h-screen md:overflow-y-auto">
        
        {/* Top Header Bar */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-20 flex-shrink-0">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            
            {/* Hamburger on Mobile + Breadcrumb */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                className="md:hidden p-2 text-slate-600 hover:text-slate-900 cursor-pointer flex-shrink-0"
                aria-label="Open Navigation"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 text-xs min-w-0">
                <span className="text-slate-500 font-medium hidden sm:inline whitespace-nowrap">
                  {moduleTitles[activeModule].category}
                </span>
                <span className="text-slate-300 hidden sm:inline">/</span>
                <h1 className="text-sm font-semibold text-slate-900 tracking-[-0.01em] truncate">
                  {moduleTitles[activeModule].title}
                </h1>
              </div>
            </div>

            {/* Clean Connection Status & Admin Identity */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                API Connected
              </span>

              <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-slate-200">
                <div className="w-7 h-7 rounded-full bg-slate-900 text-white text-[11px] font-semibold flex items-center justify-center uppercase flex-shrink-0">
                  {currentUser?.name?.charAt(0) || 'A'}
                </div>
                <div className="leading-tight">
                  <div className="text-[12px] font-semibold text-slate-900 whitespace-nowrap">
                    {currentUser?.name || 'Administrator'}
                  </div>
                  <div className="text-[10px] text-slate-500 whitespace-nowrap">
                    {storeContent.defaultShopLocation || 'Hosur, Tamil Nadu'}
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Easy-to-Use Sub-Tabs Bar for Grouped Modules */}
          {isOrdersSection && (
            <div className="px-4 sm:px-6 lg:px-8 py-2 bg-slate-50 border-t border-slate-200 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {[
                { id: 'orders', label: `All Orders & Route Tracker (${adminOrders.length})` },
                { id: 'pipeline', label: 'Stage View (5 Steps)' }
              ].map((tab) => {
                const isTabActive =
                  tab.id === 'orders'
                    ? activeModule === 'orders' || activeModule === 'tracking-hub'
                    : activeModule === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveModule(tab.id as AdminModule)}
                    className={`text-xs font-medium px-3 py-1.5 rounded-md transition-all whitespace-nowrap cursor-pointer ${
                      isTabActive
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}

          {isProductsSection && (
            <div className="px-4 sm:px-6 lg:px-8 py-2 bg-slate-50 border-t border-slate-200 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {[
                { id: 'products', label: `All Products (${products.length})` },
                { id: 'add-product', label: '+ Add Product' },
                { id: 'markdown', label: 'Offer Price & Discounts' },
                { id: 'categories', label: 'Categories' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveModule(tab.id as AdminModule)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-md transition-all whitespace-nowrap cursor-pointer ${
                    activeModule === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {isWebsiteSection && (
            <div className="px-4 sm:px-6 lg:px-8 py-2 bg-slate-50 border-t border-slate-200 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {[
                { id: 'cms-hero', label: 'Home Banner & Clothes' },
                { id: 'cms-nav', label: 'Top Nav & MegaMenu' },
                { id: 'cms-plp', label: 'Catalog & Filter Sidebar' },
                { id: 'cms-sections', label: 'Home Page Sections' },
                { id: 'cms-ticker', label: 'Theme Colors & Ticker' },
                { id: 'cms-contact', label: 'Footer & Contact' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveModule(tab.id as AdminModule)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-md transition-all whitespace-nowrap cursor-pointer ${
                    activeModule === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
          {activeModule === 'payments' && (
            <div className="px-4 sm:px-6 lg:px-8 py-2 bg-slate-50 border-t border-slate-200 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {[
                { id: 'list' as const, label: `Customer Payments (${unifiedPayments.length})` },
                { id: 'settings' as const, label: 'UPI & Bank Settings' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPaymentsSubTab(tab.id)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-md transition-all whitespace-nowrap cursor-pointer ${
                    paymentsSubTab === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </header>

        {/* Dynamic Content View */}
        <main className="p-4 sm:p-6 lg:p-8 flex-1 space-y-6">

          {/* ═══════════════════════════════════════════════════════════
              1. OVERVIEW: ENTERPRISE ANALYTICS & COLLECTIONS
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'dashboard' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Dashboard Header + Quick Admin Actions */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Store Overview &amp; Revenue Telemetry
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Real-time monthly and annual collections, parcel route status, and direct catalog/CMS controls.
                  </p>
                </div>

                {/* Quick Admin Shortcut Bar */}
                <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => {
                      setOrderInspectorTab('route');
                      setActiveModule('orders');
                    }}
                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>Orders &amp; Route Map</span>
                  </button>
                  <button
                    onClick={() => setActiveModule('markdown')}
                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Percent className="w-3.5 h-3.5 text-slate-500" />
                    <span>Launch Discount</span>
                  </button>
                  <button
                    onClick={() => setActiveModule('cms-sections')}
                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>Edit Website Pages</span>
                  </button>
                </div>
              </div>

              {/* 4 Real Business KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Real Client Orders Total Revenue */}
                <div className="bg-slate-900 text-white border border-slate-800 rounded-xl p-5 shadow-xs relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Client Orders Total
                    </span>
                    <span className="text-[11px] font-medium text-emerald-300 bg-emerald-950/90 px-2 py-0.5 rounded-md border border-emerald-800/60 tabular-nums">
                      {adminOrders.length} {adminOrders.length === 1 ? 'Order' : 'Orders'}
                    </span>
                  </div>
                  <div className="text-2xl sm:text-[28px] font-semibold tabular-nums tracking-[-0.02em] text-white mt-2">
                    ₹{liveOrdersRevenue.toLocaleString('en-IN')}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5 tabular-nums">
                    Real order total from {adminOrders.length} placed order{adminOrders.length === 1 ? '' : 's'}
                  </p>
                </div>

                {/* 2. Online UPI vs Cash on Delivery */}
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      Online &amp; COD Split
                    </span>
                    <button
                      onClick={() => setActiveModule('payments')}
                      className="text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      Payments &rarr;
                    </button>
                  </div>
                  <div className="text-2xl sm:text-[28px] font-semibold tabular-nums tracking-[-0.02em] text-slate-900 mt-2">
                    ₹{codRevenueTotal.toLocaleString('en-IN')}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5 tabular-nums">
                    COD: ₹{codRevenueTotal.toLocaleString('en-IN')} &bull; Online: ₹{onlineRevenueTotal.toLocaleString('en-IN')}
                  </p>
                </div>

                {/* 3. Active Orders & Delivery */}
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      Client Orders
                    </span>
                    <button
                      onClick={() => setActiveModule('orders')}
                      className="text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      View All &rarr;
                    </button>
                  </div>
                  <div className="text-2xl sm:text-[28px] font-semibold tabular-nums tracking-[-0.02em] text-slate-900 mt-2">
                    {adminOrders.length} Orders
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5 tabular-nums">
                    {adminOrders.filter(o => o.status !== 'DELIVERED').length} In Progress &bull; {adminOrders.filter(o => o.status === 'DELIVERED').length} Delivered
                  </p>
                </div>

                {/* 4. Products & Real Registered Clients */}
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      Catalog &amp; Clients
                    </span>
                    <button
                      onClick={() => setActiveModule('products')}
                      className="text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      Inventory &rarr;
                    </button>
                  </div>
                  <div className="text-2xl sm:text-[28px] font-semibold tabular-nums tracking-[-0.02em] text-slate-900 mt-2">
                    {products.length} Items
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5 tabular-nums">
                    {registeredClientCount} registered client{registeredClientCount === 1 ? '' : 's'}
                  </p>
                </div>
              </div>

              {/* 12-COLUMN MAIN ANALYTICS + ORDER STAGE OVERVIEW */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                
                {/* Left 8 Cols: Enterprise Sales Curve Graph */}
                <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-600" />
                        <h3 className="text-sm font-semibold text-slate-900 tracking-[-0.01em]">
                          Client Orders Revenue
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Total Real Orders Value:{' '}
                        <strong className="text-slate-900 font-semibold tabular-nums">
                          {periodTotalDisplay}
                        </strong>
                      </p>
                    </div>

                    <div className="flex items-center bg-slate-100 border border-slate-200 p-1 rounded-lg text-xs font-medium text-slate-600 self-start sm:self-auto">
                      {([
                        { id: '30d' as const, label: 'Cumulative Total' },
                        { id: '7d' as const, label: 'Per Order Amount' }
                      ]).map((p) => (
                        <button
                          key={p.id}
                          onClick={() => setChartPeriod(p.id)}
                          className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                            chartPeriod === p.id
                              ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                              : 'hover:text-slate-900'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Real Order Breakdown Summary Pills */}
                  <div className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-200/80 rounded-lg p-3 text-xs">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium block">Real Orders Total</span>
                      <strong className="text-sm font-semibold tabular-nums text-emerald-700">₹{liveOrdersRevenue.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="border-l border-slate-200 pl-3">
                      <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium block">Cash on Delivery</span>
                      <strong className="text-sm font-semibold tabular-nums text-slate-900">₹{codRevenueTotal.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="border-l border-slate-200 pl-3">
                      <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium block">Paid Online / UPI</span>
                      <strong className="text-sm font-semibold tabular-nums text-slate-900">₹{onlineRevenueTotal.toLocaleString('en-IN')}</strong>
                    </div>
                  </div>

                  {/* SVG Smooth Curve Graph with Clear Y-Axis Labels */}
                  <div className="relative w-full overflow-x-auto pt-2">
                    <svg viewBox={`0 0 ${graphWidth} ${graphHeight}`} className="w-full h-56 sm:h-64 overflow-visible">
                      <defs>
                        <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#059669" stopOpacity="0.24" />
                          <stop offset="70%" stopColor="#9A7738" stopOpacity="0.06" />
                          <stop offset="100%" stopColor="#059669" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {[0.25, 0.5, 0.75, 1.0].map((pct, idx) => {
                        const y = graphHeight - paddingY - pct * (graphHeight - paddingY * 2);
                        const tickAmount = minAmount + pct * (maxAmount - minAmount);
                        return (
                          <g key={idx}>
                            <line
                              x1={paddingLeft}
                              y1={y}
                              x2={graphWidth - paddingRight}
                              y2={y}
                              stroke="#E5DFD3"
                              strokeDasharray="4 4"
                              strokeWidth="1"
                            />
                            <text
                              x={paddingLeft - 8}
                              y={y + 3}
                              textAnchor="end"
                              className="text-[10px] fill-[#78716C] font-medium"
                            >
                              {formatShortINR(tickAmount)}
                            </text>
                          </g>
                        );
                      })}

                      <path d={areaPath} fill="url(#salesGrad)" />
                      <path d={linePath} fill="none" stroke="#059669" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />

                      {points.map((pt, idx) => {
                        const isLast = idx === points.length - 1;
                        return (
                          <g key={idx} className="cursor-pointer group">
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={isLast ? 6 : 4.5}
                              fill={isLast ? '#059669' : '#ffffff'}
                              stroke={isLast ? '#121316' : '#059669'}
                              strokeWidth="2.5"
                              onMouseEnter={() => setHoveredPoint(pt)}
                              onMouseLeave={() => setHoveredPoint(null)}
                            />
                            {isLast && (
                              <text
                                x={pt.x}
                                y={pt.y - 11}
                                textAnchor="middle"
                                className="text-[10px] fill-[#121316] font-semibold"
                              >
                                {formatShortINR(pt.amount)}
                              </text>
                            )}
                            <text
                              x={pt.x}
                              y={graphHeight - 8}
                              textAnchor="middle"
                              className={`text-[11px] font-medium ${isLast ? 'fill-[#121316] font-semibold' : 'fill-[#78716C]'}`}
                            >
                              {pt.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>

                    {hoveredPoint && (
                      <div
                        className="absolute bg-[#121316] text-white text-xs px-3 py-1.5 rounded-lg shadow-xl pointer-events-none transform -translate-x-1/2 -translate-y-full -mt-2 animate-fadeIn border border-[#D8BD82]/30"
                        style={{ left: `${(hoveredPoint.x / graphWidth) * 100}%`, top: `${(hoveredPoint.y / graphHeight) * 100}%` }}
                      >
                        <span className="font-semibold text-[#D8BD82] tabular-nums">₹{hoveredPoint.amount.toLocaleString('en-IN')}</span>
                        <span className="text-[10px] text-stone-300 block">{hoveredPoint.label}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right 4 Cols: 5-Stage Shipment Breakdown */}
                <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">Fulfillment Breakdown</h3>
                        <p className="text-[11px] text-slate-500">Live parcels across 5 stages</p>
                      </div>
                      <button
                        onClick={() => setActiveModule('pipeline')}
                        className="text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        Stage View &rarr;
                      </button>
                    </div>

                    <div className="space-y-3 text-xs">
                      {[
                        {
                          label: '1. Confirmed',
                          count: adminOrders.filter(o => o.status === 'CONFIRMED' || o.status === 'PLACED').length,
                          bar: 'bg-slate-600'
                        },
                        {
                          label: '2. Packed',
                          count: adminOrders.filter(o => o.status === 'PACKED').length,
                          bar: 'bg-indigo-600'
                        },
                        {
                          label: '3. On the Way',
                          count: adminOrders.filter(o => o.status === 'DISPATCHED').length,
                          bar: 'bg-amber-500'
                        },
                        {
                          label: '4. Reaching Soon',
                          count: adminOrders.filter(o => o.status === 'REACHING_SOON').length,
                          bar: 'bg-teal-600'
                        },
                        {
                          label: '5. Delivered',
                          count: adminOrders.filter(o => o.status === 'DELIVERED').length,
                          bar: 'bg-emerald-600'
                        }
                      ].map((stage) => {
                        const pct = adminOrders.length > 0 ? Math.round((stage.count / adminOrders.length) * 100) : 0;
                        return (
                          <div key={stage.label} className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-slate-700">{stage.label}</span>
                              <span className="font-semibold tabular-nums text-slate-900">
                                {stage.count} {stage.count === 1 ? 'Order' : 'Orders'}
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${stage.bar}`} style={{ width: `${Math.max(pct, 6)}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Summary / CTA */}
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Live Orders Revenue</span>
                      <strong className="font-semibold tabular-nums text-slate-900">
                        ₹{liveOrdersRevenue.toLocaleString('en-IN')}
                      </strong>
                    </div>
                    <button
                      onClick={() => {
                        setOrderInspectorTab('route');
                        setActiveModule('orders');
                      }}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium py-2 rounded-lg transition-colors cursor-pointer"
                    >
                      Open Orders &amp; Route Tracker
                    </button>
                  </div>
                </div>

              </div>

              {/* Recent Orders with Direct Inline Status Control */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">Recent Customer Orders</h3>
                    <p className="text-[11px] text-slate-500">Quick status update or open any order in the route tracker.</p>
                  </div>
                  <button
                    onClick={() => setActiveModule('orders')}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Manage All ({adminOrders.length}) &rarr;
                  </button>
                </div>

                <div className="space-y-2">
                  {adminOrders.slice(0, 5).map((order) => (
                    <div
                      key={order.id}
                      className="p-3.5 bg-slate-50/70 hover:bg-slate-100/70 border border-slate-200/80 rounded-lg flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-semibold text-slate-900">#{order.id}</span>
                          <span className="text-slate-900 font-semibold">{order.customerName}</span>
                          <span className="text-[11px] text-slate-600 truncate max-w-[320px]">
                            &bull; {order.address ? `${order.address}, ${order.city}` : order.city}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {order.carrier} &bull; AWB: <span className="font-mono">{order.awbNumber}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
                        <span className="font-semibold tabular-nums text-slate-900 text-sm mr-1">
                          ₹{order.totalAmount.toLocaleString('en-IN')}
                        </span>
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value as any)}
                          className="bg-white border border-slate-300 rounded-md px-2.5 py-1.5 text-[11px] font-medium text-slate-800 focus:outline-none focus:border-slate-900 cursor-pointer"
                        >
                          <option value="CONFIRMED">Confirmed</option>
                          <option value="PACKED">Packed</option>
                          <option value="DISPATCHED">On the Way</option>
                          <option value="REACHING_SOON">Reaching Soon</option>
                          <option value="DELIVERED">Delivered</option>
                        </select>
                        <button
                          onClick={() => {
                            setSelectedOrderDetailId(order.id);
                            setSelectedTrackOrderId(order.id);
                            setOrderInspectorTab('route');
                            setActiveModule('orders');
                          }}
                          className="bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-medium px-3 py-1.5 rounded-md cursor-pointer transition-colors"
                        >
                          Track &amp; Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              1.1 ORDER STAGE VIEW (5 STEPS - CLEAN & EASY)
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'pipeline' && (
            <div className="space-y-5 animate-fadeIn">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                  Order Stage View
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click a stage to focus, advance orders in one click, or open any order in the route tracker.
                </p>
              </div>

              {(() => {
                const stageGroups = [
                  {
                    id: 'CONFIRMED' as const,
                    title: '1. Confirmed',
                    dot: 'bg-slate-600',
                    badge: 'bg-slate-100 text-slate-700 border-slate-200',
                    orders: adminOrders.filter(o => o.status === 'CONFIRMED' || o.status === 'PLACED'),
                    nextStatus: 'PACKED' as const,
                    nextLabel: 'Move to Packed',
                    nextClass: 'bg-slate-900 hover:bg-black text-white'
                  },
                  {
                    id: 'PACKED' as const,
                    title: '2. Packed',
                    dot: 'bg-indigo-500',
                    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                    orders: adminOrders.filter(o => o.status === 'PACKED'),
                    nextStatus: 'DISPATCHED' as const,
                    nextLabel: 'Mark On the Way',
                    nextClass: 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  },
                  {
                    id: 'DISPATCHED' as const,
                    title: '3. On the Way',
                    dot: 'bg-amber-500',
                    badge: 'bg-amber-50 text-amber-800 border-amber-200',
                    orders: adminOrders.filter(o => o.status === 'DISPATCHED'),
                    nextStatus: 'REACHING_SOON' as const,
                    nextLabel: 'Mark Reaching Soon',
                    nextClass: 'bg-amber-600 hover:bg-amber-700 text-white'
                  },
                  {
                    id: 'REACHING_SOON' as const,
                    title: '4. Reaching Soon',
                    dot: 'bg-teal-500',
                    badge: 'bg-teal-50 text-teal-800 border-teal-200',
                    orders: adminOrders.filter(o => o.status === 'REACHING_SOON'),
                    nextStatus: 'DELIVERED' as const,
                    nextLabel: 'Mark Delivered',
                    nextClass: 'bg-teal-600 hover:bg-teal-700 text-white'
                  },
                  {
                    id: 'DELIVERED' as const,
                    title: '5. Delivered',
                    dot: 'bg-emerald-500',
                    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    orders: adminOrders.filter(o => o.status === 'DELIVERED'),
                    nextStatus: null,
                    nextLabel: '',
                    nextClass: ''
                  }
                ];

                const visibleGroups =
                  pipelineStageFilter === 'ALL'
                    ? stageGroups
                    : stageGroups.filter((g) => g.id === pipelineStageFilter);

                return (
                  <div className="space-y-4">
                    {/* Clickable 5-Stage Counter Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPipelineStageFilter('ALL')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          pipelineStageFilter === 'ALL'
                            ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className={`text-[11px] font-medium ${pipelineStageFilter === 'ALL' ? 'text-slate-300' : 'text-slate-500'}`}>
                          All Stages
                        </div>
                        <div className="text-lg font-bold tabular-nums mt-0.5">{adminOrders.length}</div>
                      </button>

                      {stageGroups.map((g) => {
                        const isSelected = pipelineStageFilter === g.id;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => setPipelineStageFilter(isSelected ? 'ALL' : g.id)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              <span className={`w-2 h-2 rounded-full ${g.dot}`} />
                              <span className={`text-[11px] font-medium truncate ${isSelected ? 'text-slate-200' : 'text-slate-600'}`}>
                                {g.title}
                              </span>
                            </div>
                            <div className="text-lg font-bold tabular-nums mt-0.5">{g.orders.length}</div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Clean Horizontal Stage Lists (No Narrow Crammed Columns) */}
                    <div className="space-y-4">
                      {visibleGroups.map((col) => (
                        <div key={col.title} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                          <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                              <h4 className="font-semibold text-xs text-slate-900">{col.title}</h4>
                            </div>
                            <span className={`text-[11px] font-semibold tabular-nums px-2.5 py-0.5 rounded-full border ${col.badge}`}>
                              {col.orders.length} {col.orders.length === 1 ? 'Order' : 'Orders'}
                            </span>
                          </div>

                          {col.orders.length === 0 ? (
                            <div className="px-4 py-6 text-center text-xs text-slate-400">
                              No orders currently in {col.title}
                            </div>
                          ) : (
                            <div className="divide-y divide-slate-100">
                              {col.orders.map((order) => (
                                <div
                                  key={order.id}
                                  className="px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors text-xs"
                                >
                                  <div className="min-w-0 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                                        #{order.id}
                                      </span>
                                      <strong className="text-slate-900 font-semibold">{order.customerName}</strong>
                                      <span className="text-slate-400">&bull;</span>
                                      <span className="text-slate-500 font-mono text-[11px]">{order.phone}</span>
                                      <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                        {order.paymentMode}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
                                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                      <span className="truncate">
                                        Client Delivery Address: <strong className="font-medium text-slate-800">{order.address ? `${order.address}, ` : ''}{order.city}{order.pincode ? ` - ${order.pincode}` : ''}</strong>
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2.5 shrink-0">
                                    <span className="font-bold tabular-nums text-slate-900 text-sm mr-1">
                                      ₹{order.totalAmount.toLocaleString('en-IN')}
                                    </span>
                                    {col.nextStatus && (
                                      <button
                                        type="button"
                                        onClick={() => updateOrderStatus(order.id, col.nextStatus!)}
                                        className={`${col.nextClass} text-[11px] font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap`}
                                      >
                                        {col.nextLabel} &rarr;
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedOrderDetailId(order.id);
                                        setSelectedTrackOrderId(order.id);
                                        setOrderInspectorTab('route');
                                        setActiveModule('orders');
                                      }}
                                      className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                                    >
                                      Open Route
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              2. UNIFIED ORDERS, CLIENT ADDRESSES & ROUTE TRACKER
              ═══════════════════════════════════════════════════════════ */}
          {(activeModule === 'orders' || activeModule === 'tracking-hub') && (
            <div className="space-y-4 animate-fadeIn">
              {/* 1. Single Default Shop Dispatch Location Bar (Applies to ALL orders) */}
              <form
                onSubmit={handleSaveDefaultShopLocation}
                className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-2xs"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-900 text-amber-300 flex items-center justify-center shrink-0">
                    <Store className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      Default Shop Location (Dispatch Origin for All Orders)
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Enter your shop location once here to set it automatically across every order route map. Order cards below display only each client&apos;s delivery address.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 lg:min-w-[420px]">
                  <input
                    type="text"
                    value={defaultShopDraft}
                    onChange={(e) => setDefaultShopDraft(e.target.value)}
                    placeholder="e.g. Hosur, Tamil Nadu"
                    className="flex-1 bg-slate-50 border border-slate-300 focus:bg-white rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                  />
                  <button
                    type="submit"
                    className="bg-slate-900 hover:bg-black text-white text-xs font-medium px-4 py-2 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    Set for All Orders
                  </button>
                </div>
              </form>

              {trackingSaveToast && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{trackingSaveToast}</span>
                </div>
              )}

              {/* 2. Compact Search & Stage Filter Toolbar */}
              <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-lg">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={orderQuery}
                      onChange={(e) => setOrderQuery(e.target.value)}
                      placeholder="Search Order ID, client name, delivery address, city, or phone..."
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-lg pl-10 pr-8 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
                    />
                    {orderQuery && (
                      <button
                        type="button"
                        onClick={() => setOrderQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-800 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 self-start lg:self-auto">
                    <span className="text-slate-500">Showing:</span>
                    <strong className="text-slate-900 tabular-nums">
                      {filteredOrders.length} {filteredOrders.length === 1 ? 'Order' : 'Orders'}
                    </strong>
                    <span className="text-slate-300">|</span>
                    <strong className="text-emerald-700 font-mono tabular-nums">
                      ₹{filteredOrdersRevenue.toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
                  {([
                    { key: 'ALL', label: 'All Orders', count: adminOrders.length },
                    { key: 'CONFIRMED', label: 'Confirmed', count: adminOrders.filter((o) => o.status === 'CONFIRMED' || o.status === 'PLACED').length },
                    { key: 'PACKED', label: 'Packed', count: adminOrders.filter((o) => o.status === 'PACKED').length },
                    { key: 'DISPATCHED', label: 'On the Way', count: adminOrders.filter((o) => o.status === 'DISPATCHED').length },
                    { key: 'REACHING_SOON', label: 'Reaching Soon', count: adminOrders.filter((o) => o.status === 'REACHING_SOON').length },
                    { key: 'DELIVERED', label: 'Delivered', count: adminOrders.filter((o) => o.status === 'DELIVERED').length }
                  ] as const).map((st) => (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => setOrderStatusFilter(st.key)}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                        orderStatusFilter === st.key
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <span>{st.label}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                          orderStatusFilter === st.key ? 'bg-white/20 text-white' : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        {st.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Balanced 2-Column Workspace (Sticky Inspector + Client-Address Order List) */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                {/* LEFT COLUMN: Clean Order List (Client Delivery Address Only) */}
                <div className="xl:col-span-5 xl:sticky xl:top-20 space-y-2.5 xl:max-h-[720px] xl:overflow-y-auto pr-0.5">
                  {filteredOrders.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2 text-xs text-slate-500">
                      <Package className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="font-semibold text-slate-800">No orders match this filter</p>
                      <button
                        type="button"
                        onClick={() => {
                          setOrderQuery('');
                          setOrderStatusFilter('ALL');
                        }}
                        className="mt-1 px-4 py-1.5 rounded-lg bg-slate-900 text-white font-medium cursor-pointer"
                      >
                        Show All Orders
                      </button>
                    </div>
                  ) : (
                    filteredOrders.map((order) => {
                      const stage = getOrderStageMeta(order.status);
                      const isSelected = inspectedOrder?.id === order.id;
                      const firstItem = order.items?.[0];
                      const isCOD = (order.paymentMode || '').toUpperCase().includes('COD');

                      return (
                        <button
                          key={order.id}
                          type="button"
                          onClick={() => {
                            setSelectedOrderDetailId(order.id);
                            setSelectedTrackOrderId(order.id);
                          }}
                          className={`w-full text-left bg-white rounded-xl border p-3.5 cursor-pointer transition-all space-y-2 ${
                            isSelected
                              ? 'border-slate-900 ring-1 ring-slate-900 shadow-xs'
                              : 'border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                                #{order.id}
                              </span>
                              <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${stage.pill}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${stage.dot}`} />
                                {stage.label}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded border ${
                                  isCOD
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                }`}
                              >
                                {order.paymentMode}
                              </span>
                              <span className="text-sm font-bold text-slate-900 tabular-nums">
                                ₹{order.totalAmount.toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 text-xs">
                            <strong className="text-slate-900 font-semibold truncate">{order.customerName}</strong>
                            <span className="text-slate-500 font-mono text-[11px] shrink-0">{order.phone}</span>
                          </div>

                          <div className="flex items-start gap-1.5 text-[11px] text-slate-600">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span className="line-clamp-1">
                              {order.address ? `${order.address}, ` : ''}{order.city}{order.pincode ? ` - ${order.pincode}` : ''}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-500 truncate pt-1 border-t border-slate-100">
                            {firstItem
                              ? `${firstItem.quantity}x ${firstItem.product?.title || 'Garment'} (${firstItem.selectedSize})`
                              : `${order.itemsCount} Item(s)`}
                            {(order.items?.length || 0) > 1 && ` + ${(order.items?.length || 0) - 1} more`}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>

                {/* RIGHT COLUMN: Simple Tabbed Order & Route Panel */}
                <div className="xl:col-span-7">
                  {inspectedOrder ? (
                    <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden text-xs">
                      {/* Header */}
                      <div className="p-4 sm:p-5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sm text-white">#{inspectedOrder.id}</span>
                            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-white/15 text-amber-300 font-semibold">
                              {getOrderStageMeta(inspectedOrder.status).label}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300">
                            {inspectedOrder.date} &bull; AWB:{' '}
                            <span className="font-mono text-white">{inspectedOrder.awbNumber}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="text-right mr-2">
                            <div className="text-[10px] text-slate-400">Order Total</div>
                            <div className="text-base font-bold font-mono tabular-nums text-white">
                              ₹{inspectedOrder.totalAmount.toLocaleString('en-IN')}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setInvoiceOrder(inspectedOrder)}
                            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                          >
                            <AdminInvoiceIcon className="w-3.5 h-3.5" />
                            <span>Tax Invoice / Bill</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openTracking(inspectedOrder.id)}
                            className="px-3 py-1.5 rounded-lg bg-white text-slate-900 hover:bg-amber-50 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                          >
                            <span>Client View</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="p-4 sm:p-5 space-y-4">
                        {/* Client Delivery Destination Banner (Client Address Only) */}
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                              Client Delivery Address
                            </span>
                            <div className="font-semibold text-slate-900 text-xs">
                              {inspectedOrder.customerName} &bull; <span className="font-mono font-normal text-slate-600">{inspectedOrder.phone}</span>
                            </div>
                            <p className="text-slate-700 text-xs">
                              {inspectedOrder.address}, {inspectedOrder.city}
                              {inspectedOrder.pincode ? ` - ${inspectedOrder.pincode}` : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyAWB(inspectedOrder.awbNumber)}
                            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-center shrink-0"
                          >
                            {copiedAWB === inspectedOrder.awbNumber ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Copied AWB</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy AWB</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* 1-Click 5-Stage Updater */}
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block">
                            1-Click Stage Update
                          </span>
                          <div className="grid grid-cols-5 gap-1.5">
                            {(
                              [
                                { id: 'CONFIRMED', label: '1. Confirmed', progress: 18, eta: 'Confirmed · Preparing Dispatch' },
                                { id: 'PACKED', label: '2. Packed', progress: 35, eta: 'Packed · Ready for Pickup' },
                                { id: 'DISPATCHED', label: '3. On Way', progress: 65, eta: 'On the Way · 1–2 Days' },
                                { id: 'REACHING_SOON', label: '4. Soon', progress: 88, eta: 'Reaching Soon Today' },
                                { id: 'DELIVERED', label: '5. Delivered', progress: 100, eta: 'Delivered & Signed' }
                              ] as const
                            ).map((st) => {
                              const active =
                                inspectedOrder.status === st.id ||
                                (st.id === 'CONFIRMED' && inspectedOrder.status === 'PLACED');
                              const originLabel = storeContent.defaultShopLocation || 'Hosur, Tamil Nadu';
                              return (
                                <button
                                  key={st.id}
                                  type="button"
                                  onClick={() => {
                                    const nextTransit =
                                      st.id === 'DELIVERED'
                                        ? `${inspectedOrder.address}, ${inspectedOrder.city}`
                                        : st.id === 'REACHING_SOON'
                                        ? `${inspectedOrder.city} Delivery Hub`
                                        : st.id === 'DISPATCHED'
                                        ? `En Route to ${inspectedOrder.city}`
                                        : originLabel;
                                    updateOrderStatus(inspectedOrder.id, st.id);
                                    updateOrderTracking(inspectedOrder.id, {
                                      originCity: originLabel,
                                      progressPercent: st.progress,
                                      etaText: st.eta,
                                      currentLocation: nextTransit
                                    });
                                  }}
                                  className={`py-2 px-1 rounded-lg text-[10px] font-semibold transition-all cursor-pointer text-center truncate ${
                                    active
                                      ? 'bg-slate-900 text-white shadow-xs'
                                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                                  }`}
                                >
                                  {st.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Clean 3-Tab Inspector Switcher */}
                        <div className="border-b border-slate-200 flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
                          {[
                            { id: 'route' as const, label: `Route & Live Map (${inspectedOrder.progressPercent ?? 45}%)` },
                            { id: 'items' as const, label: `Items & Payment (${inspectedOrder.items?.length || inspectedOrder.itemsCount || 1})` },
                            { id: 'scans' as const, label: `Scan Updates (${(inspectedOrder.trackingUpdates || []).length})` }
                          ].map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setOrderInspectorTab(t.id)}
                              className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                                orderInspectorTab === t.id
                                  ? 'border-slate-900 text-slate-900'
                                  : 'border-transparent text-slate-500 hover:text-slate-800'
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>

                        {/* TAB 1: ROUTE & LIVE GOOGLE MAP */}
                        {orderInspectorTab === 'route' && (
                          <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                              <div className="space-y-1">
                                <label className="font-medium text-slate-700 block">
                                  Current Transit Hub (Optional)
                                </label>
                                <input
                                  type="text"
                                  value={inspectedOrder.currentLocation || ''}
                                  onChange={(e) =>
                                    updateOrderTracking(inspectedOrder.id, { currentLocation: e.target.value })
                                  }
                                  placeholder="e.g. Bengaluru Transit Hub"
                                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="font-medium text-slate-700 block">Customer ETA Note</label>
                                <input
                                  type="text"
                                  value={inspectedOrder.etaText || ''}
                                  onChange={(e) => updateOrderTracking(inspectedOrder.id, { etaText: e.target.value })}
                                  placeholder="e.g. Reaching Soon · Today 6 PM"
                                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="font-medium text-slate-700 block">Courier Carrier</label>
                                <input
                                  type="text"
                                  value={inspectedOrder.carrier}
                                  onChange={(e) => updateOrderTracking(inspectedOrder.id, { carrier: e.target.value })}
                                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="font-medium text-slate-700 block">Air Waybill (AWB)</label>
                                <input
                                  type="text"
                                  value={inspectedOrder.awbNumber}
                                  onChange={(e) => updateOrderTracking(inspectedOrder.id, { awbNumber: e.target.value })}
                                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900"
                                />
                              </div>
                            </div>

                            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-medium text-slate-700">
                                  Route Progress ({storeContent.defaultShopLocation || 'Hosur, Tamil Nadu'} &rarr; {inspectedOrder.city})
                                </span>
                                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                                  {inspectedOrder.progressPercent ?? 45}%
                                </span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={inspectedOrder.progressPercent ?? 45}
                                onChange={(e) =>
                                  updateOrderTracking(inspectedOrder.id, { progressPercent: Number(e.target.value) })
                                }
                                className="w-full accent-slate-900 cursor-pointer"
                              />
                            </div>

                            <GoogleRouteMap
                              originName={storeContent.defaultShopLocation || inspectedOrder.originCity || 'Hosur, Tamil Nadu'}
                              currentLocation={inspectedOrder.currentLocation}
                              destAddress={inspectedOrder.address}
                              destCity={inspectedOrder.city}
                              progressPercent={inspectedOrder.progressPercent ?? 45}
                              statusLabel={getOrderStageMeta(inspectedOrder.status).label}
                              compact
                            />
                          </div>
                        )}

                        {/* TAB 2: ORDERED GARMENTS & PAYMENT BREAKDOWN */}
                        {orderInspectorTab === 'items' && (
                          <div className="space-y-4">
                            <div className="space-y-2 max-h-60 overflow-y-auto pr-0.5">
                              {(inspectedOrder.items || []).map((item: any, idx: number) => (
                                <div
                                  key={idx}
                                  className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 bg-white"
                                >
                                  <div className="w-11 h-14 rounded bg-[#FAF7F2] border border-[#E5DFD3] overflow-hidden shrink-0">
                                    <img
                                      src={item.product?.images?.[0] || '/images/menswear/black-tie-tuxedo-portrait.jpg'}
                                      alt={item.product?.title || 'Garment'}
                                      className="w-full h-full object-contain p-0.5"
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-slate-900 text-xs line-clamp-1">
                                      {item.product?.title || 'Garment'}
                                    </p>
                                    <p className="text-[11px] text-slate-500 mt-0.5">
                                      Size: <strong className="text-slate-800">{item.selectedSize}</strong> &bull; Qty:{' '}
                                      <strong className="text-slate-800">{item.quantity}</strong>
                                    </p>
                                  </div>
                                  <span className="font-mono font-bold text-slate-900 shrink-0 tabular-nums">
                                    ₹{((item.product?.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-slate-600">Payment Mode</span>
                                <span className="font-semibold text-slate-900">{inspectedOrder.paymentMode}</span>
                              </div>
                              {inspectedOrder.paymentReference && (
                                <div className="flex items-center justify-between">
                                  <span className="font-medium text-slate-600">UTR / Ref</span>
                                  <span className="font-mono font-semibold text-slate-900">{inspectedOrder.paymentReference}</span>
                                </div>
                              )}
                              <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-sm font-bold text-slate-900">
                                <span>Total Amount</span>
                                <span className="font-mono tabular-nums">₹{inspectedOrder.totalAmount.toLocaleString('en-IN')}</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* TAB 3: SCAN UPDATES */}
                        {orderInspectorTab === 'scans' && (
                          <div className="space-y-4">
                            <form
                              onSubmit={(e) => handleAddManualCheckpoint(e, inspectedOrder.id)}
                              className="space-y-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl p-3.5"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <input
                                  type="text"
                                  value={checkpointTitle}
                                  onChange={(e) => setCheckpointTitle(e.target.value)}
                                  placeholder="Update title (e.g. Dispatched from courier hub)"
                                  required
                                  className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                                />
                                <input
                                  type="text"
                                  value={checkpointLocation}
                                  onChange={(e) => setCheckpointLocation(e.target.value)}
                                  placeholder={`City / Hub (default: ${inspectedOrder.city})`}
                                  className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                                />
                              </div>
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="text"
                                  value={checkpointNote}
                                  onChange={(e) => setCheckpointNote(e.target.value)}
                                  placeholder="Optional note visible to client"
                                  className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                                />
                                <button
                                  type="submit"
                                  className="bg-slate-900 hover:bg-black text-white text-xs font-medium px-4 py-2 rounded-lg cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>Add Update</span>
                                </button>
                              </div>
                            </form>

                            <div className="space-y-2 max-h-60 overflow-y-auto pr-0.5">
                              {(inspectedOrder.trackingUpdates || []).length === 0 ? (
                                <p className="text-xs text-slate-400 text-center py-6">
                                  No scan updates recorded for this order yet.
                                </p>
                              ) : (
                                [...(inspectedOrder.trackingUpdates || [])].reverse().map((cp) => (
                                  <div
                                    key={cp.id}
                                    className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-start justify-between gap-3 text-xs"
                                  >
                                    <div className="space-y-0.5">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <strong className="text-slate-900 font-semibold">{cp.title}</strong>
                                        <span className="text-[10px] font-medium bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-600">
                                          {cp.location}
                                        </span>
                                        <span className="text-[10px] font-mono text-slate-400">{cp.timestamp}</span>
                                      </div>
                                      <p className="text-[11px] text-slate-600">
                                        {(cp.note || '').replace(/white-glove\s*/gi, 'express ')}
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => deleteTrackingCheckpoint(inspectedOrder.id, cp.id)}
                                      className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded cursor-pointer shrink-0"
                                      title="Remove update"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
                      Select an order on the left to view client address, update stage, or check route map.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Unified Orders & Tracking handles both 'orders' and 'tracking-hub' modules above */}

          {/* ═══════════════════════════════════════════════════════════
              4. PRODUCTS & STOCK CATALOG
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'products' && (
            <div className="space-y-5 animate-fadeIn">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                  Products &amp; Inventory Catalog
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage shirts, T-shirts, pants, suits, knitwear, and footwear. Edit selling price, MRP, and stock anytime.
                </p>
              </div>

              {productToast && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{productToast}</span>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={productQuery}
                      onChange={(e) => setProductQuery(e.target.value)}
                      placeholder="Search garments by title or brand..."
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-lg pl-10 pr-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
                    />
                  </div>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    <option value="All">All Categories ({products.length})</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name} ({products.filter((p) => p.category === cat.name).length})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quick Department Tabs */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('All')}
                    className={`px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                      selectedCategory === 'All'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    All ({products.length})
                  </button>
                  {categories.map((cat) => {
                    const count = products.filter((p) => p.category === cat.name).length;
                    const active = selectedCategory === cat.name;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.name)}
                        className={`px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        {cat.name} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-medium text-[11px]">
                      <tr>
                        <th className="py-3 px-4">Garment &amp; Sizes</th>
                        <th className="py-3 px-4">Brand &amp; Department</th>
                        <th className="py-3 px-4">Offer Price (₹)</th>
                        <th className="py-3 px-4">MRP &amp; Savings</th>
                        <th className="py-3 px-4">Offer Tag</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img src={p.images[0]} alt={p.title} className="w-10 h-12 rounded-md object-contain bg-[#FAF7F2] p-0.5 border border-[#E5DFD3] flex-shrink-0" />
                              <div className="min-w-0 max-w-xs">
                                <strong className="text-slate-900 block font-medium truncate">{p.title}</strong>
                                <span className="text-[11px] text-slate-400">Sizes: {p.sizes.join(', ')}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-slate-700 uppercase text-[10px] block">{p.brand}</span>
                            <span className="text-slate-500 text-xs">{p.category}</span>
                          </td>
                          <td className="py-3 px-4">
                            <strong className="text-slate-900 font-semibold tabular-nums text-sm">₹{p.price.toLocaleString('en-IN')}</strong>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-slate-400 line-through text-xs tabular-nums block">₹{p.mrp.toLocaleString('en-IN')}</span>
                            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 tabular-nums">
                              {p.discountPercentage}% OFF
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {p.isDealOfTheDay ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                                Featured Offer
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                Standard
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => openEditProductModal(p)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-md cursor-pointer transition-colors text-[11px] font-medium"
                                title="Edit Garment & Offer Price"
                              >
                                <Edit2 className="w-3 h-3" />
                                <span>Edit</span>
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Delete garment "${p.title}"?`)) {
                                    deleteProduct(p.id);
                                  }
                                }}
                                className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-md cursor-pointer transition-colors"
                                title="Delete Product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* INLINE EDIT PRODUCT & OFFER PRICING MODAL */}
              {editingProduct && (
                <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4">
                  <div className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
                    <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">Edit Garment &amp; Offer Price</h3>
                        <p className="text-[11px] text-slate-500">Updates reflect immediately across the public catalog.</p>
                      </div>
                      <button
                        onClick={() => setEditingProduct(null)}
                        className="p-1 text-slate-400 hover:text-slate-800 cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <form onSubmit={handleSaveEditedProduct} className="p-5 space-y-4 text-xs">
                      <div className="space-y-1">
                        <label className="font-medium text-slate-700 block">Garment Title</label>
                        <input
                          type="text"
                          value={editProdTitle}
                          onChange={(e) => setEditProdTitle(e.target.value)}
                          required
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="font-medium text-slate-700 block">Brand / House</label>
                          <input
                            type="text"
                            list="admin-brands-list"
                            value={editProdBrand}
                            onChange={(e) => setEditProdBrand(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                          />
                          <datalist id="admin-brands-list">
                            {brands.map((b) => (
                              <option key={b.id} value={b.name} />
                            ))}
                          </datalist>
                        </div>
                        <div className="space-y-1">
                          <label className="font-medium text-slate-700 block">Department / Category</label>
                            <select
                            value={editProdCategory}
                            onChange={(e) => setEditProdCategory(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium"
                          >
                            {categories.map((c) => (
                              <option key={c.id} value={c.name}>{c.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Offer Price + MRP Live Discount Calculator */}
                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="font-medium text-slate-700 block">Offer Selling Price (₹)</label>
                            <input
                              type="number"
                              value={editProdPrice}
                              onChange={(e) => setEditProdPrice(e.target.value)}
                              required
                              className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold tabular-nums"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-medium text-slate-700 block">Original MRP (₹)</label>
                            <input
                              type="number"
                              value={editProdMrp}
                              onChange={(e) => setEditProdMrp(e.target.value)}
                              required
                              className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold tabular-nums"
                            />
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <div className="flex flex-wrap items-center gap-4">
                            <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                              <input
                                type="checkbox"
                                checked={editProdDeal}
                                onChange={(e) => setEditProdDeal(e.target.checked)}
                                className="rounded border-slate-300"
                              />
                              Feature in Offer Grid
                            </label>
                            <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                              <input
                                type="checkbox"
                                checked={editProdShowHeroRail}
                                onChange={(e) => setEditProdShowHeroRail(e.target.checked)}
                                className="rounded border-slate-300"
                              />
                              Show on Home Banner Rail
                            </label>
                          </div>
                          <span className="font-semibold text-emerald-700 tabular-nums">
                            {Number(editProdMrp) > Number(editProdPrice)
                              ? `${Math.round(((Number(editProdMrp) - Number(editProdPrice)) / Number(editProdMrp)) * 100)}% OFF`
                              : '0% OFF'}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="font-medium text-slate-700 block">Available Sizes (comma separated)</label>
                        <input
                          type="text"
                          value={editProdSizes}
                          onChange={(e) => setEditProdSizes(e.target.value)}
                          placeholder="e.g. 38, 40, 42, 44"
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono"
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <label className="font-medium text-slate-700 block">Garment Photo URL or Device Upload</label>
                          <button
                            type="button"
                            disabled={bgProcessing}
                            onClick={() => handleCleanCurrentBackground(editProdImage, setEditProdImage)}
                            className="text-[11px] font-semibold text-amber-800 hover:text-amber-950 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-md cursor-pointer disabled:opacity-50"
                          >
                            {bgProcessing ? 'Removing BG...' : 'Remove Background'}
                          </button>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={editProdImage}
                            onChange={(e) => setEditProdImage(e.target.value)}
                            className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono"
                          />
                          <label className="bg-white hover:bg-slate-100 border border-slate-300 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleLocalImageUpload(e.target.files?.[0], setEditProdImage, true)}
                            />
                          </label>
                        </div>
                        <div className="grid grid-cols-6 gap-1.5 pt-1">
                          {MENSWEAR_PRESET_IMAGES.slice(0, 6).map((img) => (
                            <button
                              key={img.url}
                              type="button"
                              onClick={() => setEditProdImage(img.url)}
                              className={`h-12 rounded-md overflow-hidden border cursor-pointer bg-[#FAF7F2] ${
                                editProdImage === img.url ? 'ring-2 ring-slate-900 border-slate-900' : 'border-slate-200 opacity-80 hover:opacity-100'
                              }`}
                              title={img.label}
                            >
                              <img src={img.url} alt={img.label} className="w-full h-full object-contain p-0.5" />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(null)}
                          className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2 rounded-lg font-medium cursor-pointer"
                        >
                          Save Garment Changes
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              4.1 OFFER PRICE & MANUAL DISCOUNTS (SHOPIFY-STYLE)
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'markdown' && (
            <div className="space-y-5 animate-fadeIn max-w-6xl">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                  Offer Price &amp; Discounts
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Enter any custom discount % for a category, or edit individual product MRP and Selling Price manually below.
                </p>
              </div>

              {markdownNotice && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{markdownNotice}</span>
                </div>
              )}

              {/* Compact Department + Manual % Bar */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                    Select Department
                  </span>
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    {[
                      { id: 'all', label: 'All Collections' },
                      ...categories.map((c) => ({ id: c.name, label: c.name }))
                    ].map((cat) => {
                      const count = products.filter((p) => cat.id === 'all' || p.category === cat.id).length;
                      const active = markdownCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setMarkdownCategory(cat.id)}
                          className={`px-3 py-1.5 rounded-lg border font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {cat.label} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5">
                      <label htmlFor="manual-discount-pct" className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                        Manual % Off:
                      </label>
                      <input
                        id="manual-discount-pct"
                        type="number"
                        min={0}
                        max={90}
                        value={markdownDiscount}
                        onChange={(e) => setMarkdownDiscount(Math.max(0, Math.min(90, Number(e.target.value) || 0)))}
                        className="w-16 bg-white border border-slate-300 rounded-md px-2 py-1 text-xs font-bold text-slate-900 text-center tabular-nums focus:outline-none focus:border-slate-900"
                      />
                      <span className="text-xs font-bold text-slate-500">%</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      {[0, 10, 15, 20, 25, 30, 40, 50].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setMarkdownDiscount(pct)}
                          className={`px-2.5 py-1.5 rounded-md border font-semibold cursor-pointer transition-colors ${
                            markdownDiscount === pct
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {pct === 0 ? '0% Clear' : `${pct}%`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleRunBulkMarkdown}
                    className="bg-slate-900 hover:bg-black text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Percent className="w-3.5 h-3.5 text-emerald-400" />
                    <span>
                      {markdownDiscount === 0
                        ? `Clear Offer on ${markdownCategory === 'all' ? 'All Products' : markdownCategory}`
                        : `Apply ${markdownDiscount}% Off to ${markdownCategory === 'all' ? 'All Products' : markdownCategory}`}
                    </span>
                  </button>
                </div>
              </div>

              {/* Manual Per-Product Offer Price Editor */}
              {(() => {
                const q = offerSearchQuery.trim().toLowerCase();
                const matchingProducts = products.filter((p) => {
                  const catOk = markdownCategory === 'all' || p.category === markdownCategory;
                  const searchOk =
                    !q ||
                    p.title.toLowerCase().includes(q) ||
                    p.brand.toLowerCase().includes(q) ||
                    p.category.toLowerCase().includes(q);
                  return catOk && searchOk;
                });

                return (
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          Manual Product Offer Pricing ({matchingProducts.length})
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Edit any item&apos;s Selling Price or Original MRP directly and click Save.
                        </p>
                      </div>
                      <div className="relative w-full sm:w-64">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={offerSearchQuery}
                          onChange={(e) => setOfferSearchQuery(e.target.value)}
                          placeholder="Search products..."
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                        />
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                          <tr>
                            <th className="py-2.5 px-4">Product</th>
                            <th className="py-2.5 px-3">Original MRP (₹)</th>
                            <th className="py-2.5 px-3">Manual Offer Price (₹)</th>
                            <th className="py-2.5 px-3">Live Discount</th>
                            <th className="py-2.5 px-4 text-right">Save</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {matchingProducts.map((p) => {
                            const draft = manualPriceDrafts[p.id];
                            const mrpStr = draft?.mrp ?? String(p.mrp);
                            const priceStr = draft?.price ?? String(p.price);
                            const mrpNum = Number(mrpStr) || 0;
                            const priceNum = Number(priceStr) || 0;
                            const calcPct =
                              mrpNum > 0 && mrpNum > priceNum
                                ? Math.round(((mrpNum - priceNum) / mrpNum) * 100)
                                : 0;
                            const isDirty = Boolean(
                              draft && (draft.price !== String(p.price) || draft.mrp !== String(p.mrp))
                            );

                            return (
                              <tr key={p.id} className="hover:bg-slate-50/70">
                                <td className="py-2.5 px-4">
                                  <div className="flex items-center gap-3 min-w-[200px]">
                                    <img
                                      src={p.images[0]}
                                      alt={p.title}
                                      className="w-9 h-11 rounded object-contain bg-[#FAF7F2] p-0.5 border border-[#E5DFD3] shrink-0"
                                    />
                                    <div className="min-w-0 max-w-xs">
                                      <strong className="text-slate-900 font-semibold block truncate">{p.title}</strong>
                                      <span className="text-[11px] text-slate-500">
                                        {p.category} &bull; {p.brand}
                                      </span>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-2.5 px-3">
                                  <input
                                    type="number"
                                    min={1}
                                    value={mrpStr}
                                    onChange={(e) =>
                                      setManualPriceDrafts((prev) => ({
                                        ...prev,
                                        [p.id]: {
                                          mrp: e.target.value,
                                          price: prev[p.id]?.price ?? String(p.price)
                                        }
                                      }))
                                    }
                                    aria-label={`MRP for ${p.title}`}
                                    className="w-24 bg-white border border-slate-300 rounded-md px-2.5 py-1.5 text-xs font-mono text-slate-800 tabular-nums focus:outline-none focus:border-slate-900"
                                  />
                                </td>
                                <td className="py-2.5 px-3">
                                  <input
                                    type="number"
                                    min={1}
                                    value={priceStr}
                                    onChange={(e) =>
                                      setManualPriceDrafts((prev) => ({
                                        ...prev,
                                        [p.id]: {
                                          price: e.target.value,
                                          mrp: prev[p.id]?.mrp ?? String(p.mrp)
                                        }
                                      }))
                                    }
                                    aria-label={`Offer Price for ${p.title}`}
                                    className="w-24 bg-white border border-slate-300 rounded-md px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900 tabular-nums focus:outline-none focus:border-slate-900"
                                  />
                                </td>
                                <td className="py-2.5 px-3 whitespace-nowrap">
                                  {calcPct > 0 ? (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
                                      {calcPct}% OFF (Save ₹{(mrpNum - priceNum).toLocaleString('en-IN')})
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                                      No Offer
                                    </span>
                                  )}
                                </td>
                                <td className="py-2.5 px-4 text-right whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => handleSaveManualProductOffer(p)}
                                    className={`px-3 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                                      isDirty
                                        ? 'bg-slate-900 hover:bg-black text-white shadow-2xs'
                                        : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-300'
                                    }`}
                                  >
                                    {isDirty ? 'Save' : 'Update'}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              4.2 COLLECTIONS & CATEGORIES BREAKDOWN
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'categories' && (
            <div className="space-y-5 animate-fadeIn max-w-5xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Menswear Collections &amp; Departments
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Browse each menswear department, inspect live SKU counts, or edit labels &amp; subcategories in Top Nav &amp; MegaMenu.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModule('cms-nav')}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg cursor-pointer self-start sm:self-auto"
                >
                  Edit Nav Menus &amp; Subcategories &rarr;
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((cat) => {
                  const matchingCount = products.filter((p) => p.category === cat.name).length;
                  const subList = cat.subcategories.map((s) => s.name).join(' · ');
                  return (
                    <div key={cat.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between">
                      <div>
                        <div className="h-36 relative overflow-hidden bg-[#FAF7F2]">
                          <img src={cat.image} alt={cat.name} className="w-full h-full object-contain p-2" />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent flex items-end p-4">
                            <div>
                              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-white/90 text-slate-900">
                                {cat.subcategories.length} Subsections
                              </span>
                              <h3 className="text-white font-semibold text-sm mt-1">{cat.name}</h3>
                            </div>
                          </div>
                        </div>
                        <div className="p-4 space-y-2">
                          <p className="text-xs text-slate-500 leading-relaxed truncate">
                            {subList || 'Custom Menswear Department'}
                          </p>
                          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                            <span className="text-slate-500">SKUs in Department:</span>
                            <strong className="font-semibold tabular-nums text-slate-900">{matchingCount} Items</strong>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 pt-0 flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedCategory(cat.name);
                            setActiveModule('products');
                          }}
                          className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium py-2 rounded-lg transition-colors cursor-pointer"
                        >
                          View Items
                        </button>
                        <button
                          onClick={() => {
                            setNewCategory(cat.name);
                            setActiveModule('add-product');
                          }}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium px-3 py-2 rounded-lg transition-colors cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              5. ADD NEW PRODUCT (SHOPIFY-STYLE REAL E-COMMERCE EDITOR)
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'add-product' && (
            <form
              id="add-product-form"
              onSubmit={handleCreateProduct}
              className="space-y-5 animate-fadeIn max-w-6xl"
            >
              {/* Top Action Header (Cancel & Publish Immediately Accessible) */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Add New Product
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pick a garment type (including T-Shirt), enter title and price, and publish straight to your store.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveModule('products')}
                    className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-slate-900 hover:bg-black text-white text-xs font-semibold px-5 py-2 rounded-lg cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Publish Product</span>
                  </button>
                </div>
              </div>

              {/* Clean 1-Click Product Type Selector (Includes T-Shirt) */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                  Quick Product Templates
                </span>
                <div className="flex flex-wrap gap-2">
                  {GARMENT_TEMPLATES.map((tpl) => {
                    const active = selectedTemplateKey === tpl.key || newCategory === tpl.category;
                    return (
                      <button
                        key={tpl.key}
                        type="button"
                        onClick={() => applyGarmentTemplate(tpl.key)}
                        className={`px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        + {tpl.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Real E-Commerce 2-Column Workspace */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start text-xs">
                {/* LEFT 8 COLUMNS: Structured Shopify-Style Cards */}
                <div className="lg:col-span-8 space-y-5">
                  {/* Card 1: Product Title, Category & Details */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                    <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2.5">
                      Product Information
                    </h3>

                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-700 block">Product Title</label>
                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="e.g. Heavyweight Supima Crewneck T-Shirt or Cotton Dress Shirt"
                        required
                        className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-semibold text-slate-700 block">Department / Category</label>
                        <select
                          value={newCategory}
                          onChange={(e) => {
                            const val = e.target.value;
                            setNewCategory(val);
                            const match = GARMENT_TEMPLATES.find((t) => t.category === val);
                            if (match) setSelectedTemplateKey(match.key);
                          }}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs font-medium text-slate-900 cursor-pointer focus:outline-none focus:border-slate-900"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-semibold text-slate-700 block">Brand Name</label>
                        <input
                          type="text"
                          list="admin-brands-list"
                          value={newBrand}
                          onChange={(e) => setNewBrand(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-700 block">Product Description</label>
                      <textarea
                        rows={3}
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs text-slate-900 leading-relaxed focus:outline-none focus:border-slate-900"
                      />
                    </div>
                  </div>

                  {/* Card 2: Pricing & Store Visibility */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                      <h3 className="text-sm font-semibold text-slate-900">Pricing &amp; Visibility</h3>
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
                        {Number(newMrp) > Number(newPrice)
                          ? `${Math.round(((Number(newMrp) - Number(newPrice)) / Number(newMrp)) * 100)}% OFF · Save ₹${Math.max(0, Number(newMrp) - Number(newPrice)).toLocaleString('en-IN')}`
                          : 'No Discount (0% OFF)'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-semibold text-slate-700 block">Selling Price (₹)</label>
                        <input
                          type="number"
                          value={newPrice}
                          onChange={(e) => setNewPrice(e.target.value)}
                          required
                          className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:border-slate-900"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-semibold text-slate-700 block">Compare-at MRP (₹)</label>
                        <input
                          type="number"
                          value={newMrp}
                          onChange={(e) => setNewMrp(e.target.value)}
                          required
                          className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:border-slate-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <label className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newFeaturedOffer}
                          onChange={(e) => setNewFeaturedOffer(e.target.checked)}
                          className="rounded border-slate-300 w-4 h-4 accent-slate-900"
                        />
                        <span>Feature in Store Catalog Highlights</span>
                      </label>
                      <label className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newShowHeroRail}
                          onChange={(e) => setNewShowHeroRail(e.target.checked)}
                          className="rounded border-slate-300 w-4 h-4 accent-slate-900"
                        />
                        <span>Show on Home Page Top Rail</span>
                      </label>
                    </div>
                  </div>

                  {/* Card 3: Sizes Selection */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <h3 className="text-sm font-semibold text-slate-900">Available Sizes</h3>
                      <span className="text-[11px] text-slate-500">Selected: {newSizes.length}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {['XS', 'S', 'M', 'L', 'XL', 'XXL', '30', '32', '34', '36', '38', '40', '42', '44', '38R', '40R', '42R', '7 UK', '8 UK', '9 UK', '10 UK'].map((sz) => {
                        const selected = newSizes.includes(sz);
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              setNewSizes((prev) =>
                                prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz]
                              )
                            }
                            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                              selected
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* RIGHT 4 COLUMNS: Compact Media Uploader + Live Store Card Preview */}
                <div className="lg:col-span-4 space-y-5">
                  {/* Product Image Card */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">Product Image</h3>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={bgProcessing}
                          onClick={() => handleCleanCurrentBackground(newImage, setNewImage)}
                          className="bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors disabled:opacity-50"
                        >
                          {bgProcessing ? 'Cleaning...' : 'Remove BG'}
                        </button>
                        <label className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-black text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg cursor-pointer transition-colors">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleLocalImageUpload(e.target.files?.[0], setNewImage, autoRemoveBg)}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="h-48 w-full rounded-xl overflow-hidden border border-[#E5DFD3] bg-[#FAF7F2] flex items-center justify-center p-2 relative">
                      <img src={newImage} alt="Preview" className="w-full h-full object-contain" />
                      {bgProcessing && (
                        <div className="absolute inset-0 bg-white/80 flex items-center justify-center text-xs font-semibold text-slate-900">
                          Removing background...
                        </div>
                      )}
                    </div>

                    <label className="flex items-center gap-2 text-[11px] font-medium text-slate-700 cursor-pointer bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2">
                      <input
                        type="checkbox"
                        checked={autoRemoveBg}
                        onChange={(e) => setAutoRemoveBg(e.target.checked)}
                        className="rounded border-slate-300 accent-slate-900"
                      />
                      <span>Auto-remove plain photo background (Recommended for top rack)</span>
                    </label>

                    <div className="bg-amber-50/60 border border-amber-200/80 rounded-lg p-3 text-[11px] text-stone-700 space-y-1">
                      <p className="font-semibold text-stone-900">How to upload product photos cleanly:</p>
                      <p>1. Use a straight front photo on a <strong>plain white or single-color background</strong> (on a wooden hanger looks best).</p>
                      <p>2. Keep <strong>Auto-remove background</strong> ticked above and click <strong>Upload Photo</strong> — the background is stripped automatically with no white box.</p>
                      <p>3. You can also upload a transparent <strong>.PNG</strong> file directly or click <strong>Remove BG</strong> anytime.</p>
                    </div>

                    <input
                      type="text"
                      value={newImage}
                      onChange={(e) => setNewImage(e.target.value)}
                      placeholder="Image URL..."
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-[11px] font-mono text-slate-700"
                    />

                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block mb-1.5">
                        Studio Presets ({MENSWEAR_PRESET_IMAGES.length})
                      </span>
                      <div className="grid grid-cols-6 gap-1.5">
                        {MENSWEAR_PRESET_IMAGES.map((img) => (
                          <button
                            key={img.url}
                            type="button"
                            onClick={() => setNewImage(img.url)}
                            className={`h-11 rounded-md overflow-hidden border cursor-pointer bg-[#FAF7F2] ${
                              newImage === img.url ? 'ring-2 ring-slate-900 border-slate-900' : 'border-slate-200 opacity-80 hover:opacity-100'
                            }`}
                            title={img.label}
                          >
                            <img src={img.url} alt={img.label} className="w-full h-full object-contain p-0.5" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Live Storefront Card Preview */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block">
                      Live Store Card Preview
                    </span>
                    <div className="border border-[#E5DFD3] rounded-lg overflow-hidden bg-white">
                      <div className="h-44 bg-[#FAF7F2] relative flex items-center justify-center p-2">
                        <img src={newImage} alt="Card Preview" className="w-full h-full object-contain" />
                        {Number(newMrp) > Number(newPrice) && (
                          <span className="absolute top-2 left-2 bg-[#121316] text-white text-[10px] font-semibold px-2 py-0.5 rounded">
                            {Math.round(((Number(newMrp) - Number(newPrice)) / Number(newMrp)) * 100)}% OFF
                          </span>
                        )}
                      </div>
                      <div className="p-3 space-y-1">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-semibold uppercase tracking-wider text-[#9A7738] truncate">
                            {newBrand || 'Old Money Store'}
                          </span>
                          <span className="text-slate-500 truncate ml-2">{newCategory}</span>
                        </div>
                        <div className="font-semibold text-slate-900 text-xs line-clamp-2 min-h-[2rem]">
                          {newTitle.trim() || 'Enter product title to preview...'}
                        </div>
                        <div className="flex items-baseline gap-2 pt-1">
                          <span className="text-sm font-bold text-slate-900 tabular-nums">
                            ₹{(Number(newPrice) || 0).toLocaleString('en-IN')}
                          </span>
                          {Number(newMrp) > Number(newPrice) && (
                            <span className="text-xs text-slate-400 line-through tabular-nums">
                              ₹{Number(newMrp).toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-slate-900 hover:bg-black text-white text-xs font-semibold py-2.5 rounded-lg cursor-pointer"
                    >
                      Save &amp; Publish Product
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* ═══════════════════════════════════════════════════════════
              6. WEBSITE EDITOR: HOME BANNER & FEATURED CLOTHES
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'cms-hero' && (
            <div className="space-y-5 animate-fadeIn max-w-6xl">
              {/* Clean Top Action Bar */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Home Top Banner &amp; Featured Clothes
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update banner text and pick which garments appear across the top of your homepage.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cmsDraft.showHeroRail}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, showHeroRail: e.target.checked })}
                      className="rounded border-slate-300 w-3.5 h-3.5 accent-slate-900"
                    />
                    <span>Show on Home Page</span>
                  </label>

                  <button
                    type="button"
                    onClick={goHome}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium cursor-pointer"
                  >
                    Preview Storefront &rarr;
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveStorefront}
                    className="bg-slate-900 hover:bg-black text-white text-xs font-semibold px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>

              {cmsSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Home banner text saved live to the storefront.</span>
                </div>
              )}

              {/* Live Visual Strip Showing Heading + Real Hanging Clothes Preview */}
              <div className="rounded-xl border border-[#DDD5C9] bg-[#FAF7F2] p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5DFD3] pb-3">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#746A5E] block">
                      {cmsDraft.railHeroEyebrowLeft || 'NEW ARRIVALS'} &bull; {cmsDraft.heroTag || "MEN'S SHIRTS, TROUSERS & SUITS"}
                    </span>
                    <div className="text-xl sm:text-2xl font-serif font-semibold text-[#1A1716] mt-0.5">
                      {cmsDraft.railHeroHeadline || 'Classic Menswear, Crafted Right.'}
                    </div>
                  </div>
                  <div className="text-xs text-[#5A5148] sm:text-right">
                    <span className="block text-[11px]">
                      {cmsDraft.railHeroManifestoLine1 || 'Pure Italian wool & Supima cotton.'} {cmsDraft.railHeroManifestoLine2 || 'Tailored fits for everyday wear.'}
                    </span>
                    <span className="inline-block font-semibold text-[#1A1716] border-b border-[#1A1716] mt-1">
                      {cmsDraft.heroButtonText || 'Shop Menswear'} &rarr;
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                  {products
                    .filter((p) => p.showInHeroRail ?? (!p.category.toLowerCase().includes('shoe') && !p.category.toLowerCase().includes('footwear')))
                    .slice(0, 7)
                    .map((p) => (
                      <div
                        key={p.id}
                        className="w-20 shrink-0 bg-white border border-[#E5DFD3] rounded-lg p-1.5 text-center space-y-1 shadow-2xs"
                      >
                        <div className="h-20 bg-[#FAF8F4] rounded overflow-hidden flex items-center justify-center">
                          <img
                            src={p.railCutout || p.images[0]}
                            alt={p.title}
                            className="w-full h-full object-contain p-0.5"
                          />
                        </div>
                        <div className="text-[10px] font-semibold text-slate-900 tabular-nums">
                          ₹{p.price.toLocaleString('en-IN')}
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Clean 2-Column Workspace: Banner Text Left (5 Cols) | Featured Clothes Right (7 Cols) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start text-xs">
                {/* LEFT 5 COLUMNS: Clean Plain-English Banner Text Controls */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                  <div className="border-b border-slate-100 pb-2.5">
                    <h3 className="text-sm font-semibold text-slate-900">Banner Text &amp; Labels</h3>
                    <p className="text-[11px] text-slate-500">Edit the text shown at the top of the home page.</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-700 block">Main Heading</label>
                    <input
                      type="text"
                      value={cmsDraft.railHeroHeadline}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, railHeroHeadline: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:border-slate-900"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Top Small Label</label>
                      <input
                        type="text"
                        value={cmsDraft.railHeroEyebrowLeft}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, railHeroEyebrowLeft: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Brand Tagline</label>
                      <input
                        type="text"
                        value={cmsDraft.heroTag}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, heroTag: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-700 block">Short Subtext Line 1</label>
                    <input
                      type="text"
                      value={cmsDraft.railHeroManifestoLine1}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, railHeroManifestoLine1: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-700 block">Short Subtext Line 2</label>
                    <input
                      type="text"
                      value={cmsDraft.railHeroManifestoLine2}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, railHeroManifestoLine2: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Button Text</label>
                      <input
                        type="text"
                        value={cmsDraft.heroButtonText}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, heroButtonText: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Browse Hint Note</label>
                      <input
                        type="text"
                        value={cmsDraft.railHeroHint}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, railHeroHint: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveStorefront}
                    className="w-full bg-slate-900 hover:bg-black text-white text-xs font-semibold py-2.5 rounded-lg cursor-pointer"
                  >
                    Save Banner Text
                  </button>
                </div>

                {/* RIGHT 7 COLUMNS: Quick Add Photo + Featured Clothes Controls */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Featured Clothes on Home Banner ({products.length})
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Upload a new product straight to the home rack or toggle/replace photos below.
                      </p>
                    </div>
                  </div>

                  {railToast && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{railToast}</span>
                    </div>
                  )}

                  {/* Quick Add Item Directly to Home Banner */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <span className="font-semibold text-slate-800 block">
                      + Add New Item Directly to Home Banner
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={quickRailTitle}
                        onChange={(e) => setQuickRailTitle(e.target.value)}
                        placeholder="Item name (e.g. Cotton Crew T-Shirt)"
                        className="sm:col-span-4 bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                      />
                      <input
                        type="number"
                        value={quickRailPrice}
                        onChange={(e) => setQuickRailPrice(e.target.value)}
                        placeholder="Price ₹"
                        className="sm:col-span-2 bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-900"
                      />
                      <select
                        value={quickRailCategory}
                        onChange={(e) => setQuickRailCategory(e.target.value)}
                        className="sm:col-span-3 bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-xs cursor-pointer"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                      <div className="sm:col-span-3 flex items-center gap-1.5">
                        <label className="flex-1 bg-white hover:bg-slate-100 border border-slate-300 px-2.5 py-2 rounded-lg text-[11px] font-semibold text-slate-800 cursor-pointer inline-flex items-center justify-center gap-1 whitespace-nowrap">
                          <Upload className="w-3 h-3" />
                          <span>Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleLocalImageUpload(e.target.files?.[0], setQuickRailImage, true)}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const title = quickRailTitle.trim();
                            if (!title) return;
                            const priceNum = Math.max(1, Number(quickRailPrice) || 5499);
                            const mrpNum = Math.round(priceNum * 1.4);
                            addProduct({
                              title,
                              brand: brands[0]?.name || 'Old Money Store',
                              brandId: brands[0]?.id || 'b1',
                              gender: 'men',
                              category: quickRailCategory,
                              subCategory: 'Featured',
                              mrp: mrpNum,
                              price: priceNum,
                              discountPercentage: Math.round(((mrpNum - priceNum) / mrpNum) * 100),
                              isLuxe: true,
                              isNewArrival: true,
                              showInHeroRail: true,
                              railCutout: resolveRailCutout(quickRailImage) || quickRailImage,
                              images: [quickRailImage],
                              sizes: ['S', 'M', 'L', 'XL'],
                              stockPerSize: { 'S': 8, 'M': 12, 'L': 10, 'XL': 6 },
                              colors: [{ name: 'Default', hex: '#121316', imageIndex: 0 }],
                              description: `${title} — featured on home banner and catalog.`,
                              fabricCare: ['Gentle wash or dry clean'],
                              specifications: { Department: quickRailCategory },
                              tags: [quickRailCategory]
                            });
                            setQuickRailTitle('');
                            setRailToast(`Added "${title}" to the home banner & catalog.`);
                            setTimeout(() => setRailToast(null), 4000);
                          }}
                          className="bg-slate-900 hover:bg-black text-white px-3 py-2 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Product Toggles List */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[480px] overflow-y-auto pr-0.5">
                    {products.map((p) => {
                      const currentRailImg = p.railCutout || p.images[0];
                      const isVisibleOnRail = p.showInHeroRail ?? (!p.category.toLowerCase().includes('shoe') && !p.category.toLowerCase().includes('footwear'));
                      return (
                        <div
                          key={p.id}
                          className={`p-3 rounded-xl border flex gap-3 items-start ${
                            isVisibleOnRail ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-200/70 opacity-75'
                          }`}
                        >
                          <div className="w-14 h-16 rounded-lg bg-[#FAF7F2] border border-[#E5DFD3] overflow-hidden shrink-0 flex items-center justify-center">
                            <img
                              src={currentRailImg}
                              alt={p.title}
                              className="w-full h-full object-contain p-1"
                            />
                          </div>
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-slate-900 line-clamp-1">{p.title}</span>
                              <span className="font-mono font-bold text-slate-800 shrink-0 tabular-nums">
                                ₹{p.price.toLocaleString('en-IN')}
                              </span>
                            </div>
                            <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isVisibleOnRail}
                                onChange={(e) => updateProduct(p.id, { showInHeroRail: e.target.checked })}
                                className="rounded border-slate-300 accent-slate-900"
                              />
                              <span>Show on Home Banner</span>
                            </label>
                            <div className="flex items-center gap-1.5">
                              <label className="bg-slate-900 hover:bg-black text-white px-2.5 py-1 rounded text-[10px] font-medium cursor-pointer inline-flex items-center gap-1">
                                <Upload className="w-3 h-3" />
                                <span>Change Photo</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) =>
                                    handleLocalImageUpload(
                                      e.target.files?.[0],
                                      (dataUrl) => {
                                        updateProduct(p.id, {
                                          railCutout: dataUrl,
                                          images: [dataUrl, ...p.images.slice(1)],
                                          showInHeroRail: true
                                        });
                                        setRailToast(`Updated image & removed background for "${p.title}".`);
                                        setTimeout(() => setRailToast(null), 3500);
                                      },
                                      true
                                    )
                                  }
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => openEditProductModal(p)}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-2.5 py-1 rounded text-[10px] font-medium cursor-pointer"
                              >
                                Edit
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              6B. CMS: TOP NAVBAR LINKS (SUITS, SHIRTS, TROUSERS, KNITWEAR) & MEGAMENU SUBSECTIONS
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'cms-nav' && (
            <div className="space-y-6 animate-fadeIn max-w-5xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Top Navigation Bar &amp; Dropdown Subsections
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Edit every top menu link (Suits, Shirts, Trousers, Knitwear), add new links, and customize every dropdown subsection &amp; garment item inside each category.
                  </p>
                </div>
                <button
                  onClick={handleSaveStorefront}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Save className="w-3.5 h-3.5 text-sky-400" />
                  <span>Save Navbar Changes</span>
                </button>
              </div>

              {cmsSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Top Navigation &amp; MegaMenu changes are saved live across Header, Home Page &amp; Footer!</span>
                </div>
              )}

              {/* Part 1: Top Header Nav Items Editor */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">1. Top Bar Navigation Links (Header Menu)</h3>
                    <p className="text-[11px] text-slate-500">These labels appear next to the OLD MONEY logo at the top of the website.</p>
                  </div>
                </div>

                {/* Live Top Nav Preview */}
                <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg px-4 py-3 flex items-center gap-5 overflow-x-auto">
                  <span className="font-serif font-bold tracking-widest text-xs text-[#121316]">OLD MONEY</span>
                  <div className="flex items-center gap-4">
                    {(cmsDraft.navItems || []).filter((n) => n.visible !== false).map((n) => (
                      <span key={n.id} className="text-xs font-medium text-[#26211D] whitespace-nowrap">
                        {n.label} &#9662;
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {(cmsDraft.navItems || []).map((navItem, idx) => (
                    <div
                      key={navItem.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center p-3 rounded-lg bg-slate-50 border border-slate-200"
                    >
                      <div className="sm:col-span-4">
                        <label className="text-[10px] font-medium text-slate-500 block mb-0.5">Nav Label #{idx + 1}</label>
                        <input
                          type="text"
                          value={navItem.label}
                          onChange={(e) => {
                            const updated = (cmsDraft.navItems || []).map((item) =>
                              item.id === navItem.id ? { ...item, label: e.target.value } : item
                            );
                            setCmsDraft({ ...cmsDraft, navItems: updated });
                          }}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-900"
                        />
                      </div>

                      <div className="sm:col-span-5">
                        <label className="text-[10px] font-medium text-slate-500 block mb-0.5">Linked Department / Dropdown</label>
                        <select
                          value={navItem.categoryId}
                          onChange={(e) => {
                            const cat = categories.find((c) => c.id === e.target.value);
                            if (!cat) return;
                            const updated = (cmsDraft.navItems || []).map((item) =>
                              item.id === navItem.id
                                ? { ...item, categoryId: cat.id, categoryName: cat.name, gender: String(cat.gender) }
                                : item
                            );
                            setCmsDraft({ ...cmsDraft, navItems: updated });
                          }}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs cursor-pointer"
                        >
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-3 flex items-center justify-end gap-3 pt-3 sm:pt-4">
                        <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 font-medium">
                          <input
                            type="checkbox"
                            checked={navItem.visible !== false}
                            onChange={(e) => {
                              const updated = (cmsDraft.navItems || []).map((item) =>
                                item.id === navItem.id ? { ...item, visible: e.target.checked } : item
                              );
                              setCmsDraft({ ...cmsDraft, navItems: updated });
                            }}
                            className="rounded border-slate-300"
                          />
                          Show
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = (cmsDraft.navItems || []).filter((item) => item.id !== navItem.id);
                            setCmsDraft({ ...cmsDraft, navItems: updated });
                          }}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-md cursor-pointer"
                          title="Delete Nav Item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add New Top Nav Tab */}
                <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                  <input
                    type="text"
                    value={newNavLabel}
                    onChange={(e) => setNewNavLabel(e.target.value)}
                    placeholder="New top nav tab name (e.g. Footwear or Western)"
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  />
                  <select
                    value={newNavCatId}
                    onChange={(e) => setNewNavCatId(e.target.value)}
                    className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const label = newNavLabel.trim();
                      if (!label) return;
                      const cat = categories.find((c) => c.id === newNavCatId) || categories[0];
                      const next = [
                        ...(cmsDraft.navItems || []),
                        {
                          id: 'nav-' + Date.now(),
                          label,
                          categoryId: cat?.id || 'c-shirts',
                          categoryName: cat?.name || 'Shirts & Polos',
                          gender: String(cat?.gender || 'men'),
                          visible: true
                        }
                      ];
                      setCmsDraft({ ...cmsDraft, navItems: next });
                      updateStoreContent({ ...cmsDraft, navItems: next });
                      setNewNavLabel('');
                    }}
                    className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg font-medium cursor-pointer whitespace-nowrap"
                  >
                    + Add Top Nav Tab
                  </button>
                </div>
              </div>

              {/* Part 2: Edit Category Names, Photos & All MegaMenu Subsections (e.g. inside Suits, Shirts, Trousers, Knitwear) */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">2. All Category Sections &amp; Dropdown Submenus (Live Instant Update)</h3>
                    <p className="text-[11px] text-slate-500">
                      Edit any department name, cover photo, subsection heading (e.g. &quot;Dress Shirts&quot;, &quot;Knitted Polos&quot;), or list of submenu links shown inside Shirts, Suits, Trousers, and Knitwear.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="New department name..."
                      className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const title = newCatName.trim();
                        if (!title) return;
                        addCategory({
                          id: 'c-' + Date.now(),
                          name: title,
                          slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                          gender: 'men',
                          image: '/images/menswear/white-western-dress-shirt.jpg',
                          subcategories: [
                            { id: 'sub-' + Date.now(), name: 'Signature Styles', slug: 'signature-styles', items: ['New Arrival Edit', 'Classic Tailoring'] }
                          ]
                        });
                        setNewCatName('');
                      }}
                      className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg font-medium cursor-pointer whitespace-nowrap"
                    >
                      + Add Category
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {categories.map((cat) => (
                    <div key={cat.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-12 h-14 rounded bg-[#FAF7F2] border border-slate-200 overflow-hidden shrink-0">
                            <img src={cat.image} alt={cat.name} className="w-full h-full object-contain p-1" />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1">
                            <div>
                              <label className="text-[10px] font-medium text-slate-500 block mb-0.5">Category Title</label>
                              <input
                                type="text"
                                value={cat.name}
                                onChange={(e) => updateCategory(cat.id, { name: e.target.value })}
                                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-medium text-slate-500 block mb-0.5">Department Photo URL / Upload</label>
                              <div className="flex gap-1.5">
                                <input
                                  type="text"
                                  value={cat.image}
                                  onChange={(e) => updateCategory(cat.id, { image: e.target.value })}
                                  className="flex-1 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] font-mono"
                                />
                                <label className="bg-white hover:bg-slate-100 border border-slate-300 px-2.5 py-1.5 rounded-lg cursor-pointer inline-flex items-center">
                                  <Upload className="w-3 h-3" />
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) =>
                                      handleLocalImageUpload(e.target.files?.[0], (url) => updateCategory(cat.id, { image: url }))
                                    }
                                  />
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>
                        {categories.length > 1 && (
                          <button
                            type="button"
                            onClick={() => deleteCategory(cat.id)}
                            className="text-rose-600 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg font-medium inline-flex items-center gap-1 self-end sm:self-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>

                      {/* Subsections inside this Department (e.g. Dress Shirts, Knitted Polos...) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {cat.subcategories.map((sub) => (
                          <div key={sub.id} className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={sub.name}
                                onChange={(e) => updateSubcategory(cat.id, sub.id, { name: e.target.value })}
                                className="flex-1 bg-slate-50 border border-slate-300 rounded px-2.5 py-1 text-xs font-semibold text-slate-900"
                                placeholder="Subsection heading"
                              />
                              <button
                                type="button"
                                onClick={() => deleteSubcategory(cat.id, sub.id)}
                                className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                                title="Remove subsection"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div>
                              <label className="text-[10px] text-slate-500 block mb-0.5">
                                Dropdown Items (comma separated)
                              </label>
                              <input
                                type="text"
                                value={(sub.items || []).join(', ')}
                                onChange={(e) =>
                                  updateSubcategory(cat.id, sub.id, {
                                    items: e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                                  })
                                }
                                className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-[11px] text-slate-700"
                                placeholder="Item 1, Item 2, Item 3..."
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Add New Subsection inside this category */}
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          value={newSubInputs[cat.id] || ''}
                          onChange={(e) => setNewSubInputs({ ...newSubInputs, [cat.id]: e.target.value })}
                          placeholder={`Add subsection inside ${cat.name} (e.g. Western Shirts)`}
                          className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const val = (newSubInputs[cat.id] || '').trim();
                            if (!val) return;
                            addSubcategory(cat.id, val);
                            setNewSubInputs({ ...newSubInputs, [cat.id]: '' });
                          }}
                          className="bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-lg font-medium cursor-pointer"
                        >
                          + Add Subsection
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Part 3: MegaMenu Featured Promo Copy */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-xs">
                <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
                  3. Dropdown Featured Editorial Card Text
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-medium text-slate-700 block mb-1">Badge Text</label>
                    <input
                      type="text"
                      value={cmsDraft.megaMenuBadge}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, megaMenuBadge: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-slate-700 block mb-1">Editorial Card Headline</label>
                    <input
                      type="text"
                      value={cmsDraft.megaMenuHeadline}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, megaMenuHeadline: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="font-medium text-slate-700 block mb-1">Editorial Card Description</label>
                  <input
                    type="text"
                    value={cmsDraft.megaMenuDescription}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, megaMenuDescription: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleSaveStorefront}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-5 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    Save Navbar &amp; Dropdown Text Live
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              7. CMS: GLOBAL THEME DESIGN, COLORS & TOP ANNOUNCEMENT BAR
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'cms-ticker' && (
            <div className="space-y-5 animate-fadeIn max-w-3xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Theme Colors, Branding &amp; Top Announcement Bar
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Customize the storefront palette, brand tagline, and optional top announcement marquee.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={resetStorefrontContent}
                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-medium px-3 py-2 rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Defaults</span>
                  </button>
                  <button
                    onClick={handleSaveStorefront}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5 text-sky-400" />
                    <span>Publish Changes</span>
                  </button>
                </div>
              </div>

              {cmsSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Theme design &amp; top bar updated across the storefront!</span>
                </div>
              )}

              {/* Global Theme Palette */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-slate-600" />
                    <h3 className="text-sm font-semibold text-slate-900">Storefront Theme &amp; Color System</h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-medium text-slate-700 block">Page Surface Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={cmsDraft.themeBgColor}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, themeBgColor: e.target.value })}
                        className="w-9 h-9 rounded border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={cmsDraft.themeBgColor}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, themeBgColor: e.target.value })}
                        className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 font-mono text-xs"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-medium text-slate-700 block">Luxury Accent Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={cmsDraft.themeAccentColor}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, themeAccentColor: e.target.value })}
                        className="w-9 h-9 rounded border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={cmsDraft.themeAccentColor}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, themeAccentColor: e.target.value })}
                        className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 font-mono text-xs"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-medium text-slate-700 block">Brand Tagline (Header)</label>
                    <input
                      type="text"
                      value={cmsDraft.brandTagline}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, brandTagline: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    { name: 'Classic Ivory & Brass', bg: '#FAF8F4', acc: '#9A7738' },
                    { name: 'Studio White & Navy', bg: '#FFFFFF', acc: '#1E293B' },
                    { name: 'Warm Sand & British Green', bg: '#F5F2EB', acc: '#14532D' },
                    { name: 'Silver Linen & Bordeaux', bg: '#F8FAFC', acc: '#6B1D2F' }
                  ].map((pal) => (
                    <button
                      key={pal.name}
                      type="button"
                      onClick={() => setCmsDraft({ ...cmsDraft, themeBgColor: pal.bg, themeAccentColor: pal.acc })}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-400 bg-slate-50 text-[11px] font-medium cursor-pointer"
                    >
                      <span className="w-3 h-3 rounded-full border border-slate-300" style={{ backgroundColor: pal.bg }} />
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: pal.acc }} />
                      <span>{pal.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Announcement Ticker */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <h3 className="text-sm font-semibold text-slate-900">Top Announcement Ticker Bar</h3>
                  <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={cmsDraft.showAnnouncementBar}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, showAnnouncementBar: e.target.checked })}
                      className="rounded border-slate-300"
                    />
                    Show on Top of Storefront
                  </label>
                </div>

                <textarea
                  rows={2}
                  value={cmsDraft.announcementTicker}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, announcementTicker: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-xs text-slate-900"
                />

                <div
                  className="p-2.5 rounded-lg text-[11px] font-medium tracking-wide text-center text-white truncate"
                  style={{ backgroundColor: '#121316', color: cmsDraft.themeAccentColor }}
                >
                  {cmsDraft.showAnnouncementBar ? cmsDraft.announcementTicker : '(Hidden on storefront)'}
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={handleSaveStorefront}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-5 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    Save Theme &amp; Announcement Bar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              8. CMS: STREAMLINED HOME PAGE SECTIONS & VISIBILITY CONTROLS
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'cms-sections' && (
            <div className="space-y-5 animate-fadeIn max-w-4xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Home Page Sections &amp; Visibility Controls
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Toggle homepage sections ON/OFF and edit every eyebrow, heading, and subtitle shown on the storefront.
                  </p>
                </div>
                <button
                  onClick={handleSaveStorefront}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Save className="w-3.5 h-3.5 text-sky-400" />
                  <span>Save All Sections</span>
                </button>
              </div>

              {cmsSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>All homepage sections saved live!</span>
                </div>
              )}

              <div className="space-y-4 text-xs">
                {/* 1. Hero Curved Garment Rail */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-slate-900 text-sm">1. Curved Brass Garment Rail Hero</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">Interactive hanging shirts, pleated trousers, blazers &amp; coats rail at the top of Home.</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setActiveModule('cms-hero')}
                      className="text-xs font-medium text-slate-700 hover:text-slate-900 underline cursor-pointer"
                    >
                      Edit Hero Text
                    </button>
                    <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cmsDraft.showHeroRail}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, showHeroRail: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                      Visible
                    </label>
                  </div>
                </div>

                {/* 2. Shop by Garment Category Strip */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <div>
                      <h4 className="font-semibold text-slate-900 text-sm">2. Shop by Garment Category Strip</h4>
                      <p className="text-[11px] text-slate-500">Department cards linked live to Top Nav &amp; Categories (edit labels/images under Top Nav &amp; MegaMenu).</p>
                    </div>
                    <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cmsDraft.showCategoryStrip}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, showCategoryStrip: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                      Visible
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-600 block mb-1">Eyebrow Label</label>
                      <input
                        type="text"
                        value={cmsDraft.categoryStripEyebrow}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, categoryStripEyebrow: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">Section Title</label>
                      <input
                        type="text"
                        value={cmsDraft.categoryStripTitle}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, categoryStripTitle: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Tabbed Featured Menswear Collection Grid */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <div>
                      <h4 className="font-semibold text-slate-900 text-sm">3. Tabbed Menswear Collection Grid</h4>
                      <p className="text-[11px] text-slate-500">Filterable showcase for Suits, Shirts, Trousers, Knitwear, and Footwear right on the Home Page.</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cmsDraft.showVaultTimer}
                          onChange={(e) => setCmsDraft({ ...cmsDraft, showVaultTimer: e.target.checked })}
                          className="rounded border-slate-300"
                        />
                        Show Timer
                      </label>
                      <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cmsDraft.showVault}
                          onChange={(e) => setCmsDraft({ ...cmsDraft, showVault: e.target.checked })}
                          className="rounded border-slate-300"
                        />
                        Visible
                      </label>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-slate-600 block mb-1">Eyebrow</label>
                      <input
                        type="text"
                        value={cmsDraft.vaultEyebrow}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, vaultEyebrow: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">Section Title</label>
                      <input
                        type="text"
                        value={cmsDraft.vaultTitle}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, vaultTitle: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">Subtitle</label>
                      <input
                        type="text"
                        value={cmsDraft.vaultSubtitle}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, vaultSubtitle: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleSaveStorefront}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-6 py-2.5 rounded-lg transition-colors cursor-pointer"
                  >
                    Save All Frontend Sections Live
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              6C. CMS: CATALOG (#PLP) FILTER SIDEBAR, BRANDS & BADGES EDITOR
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'cms-plp' && (
            <div className="space-y-6 animate-fadeIn max-w-4xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Catalog Page &amp; Left Filter Sidebar Editor
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Customize everything on the Shop All / Category page (#plp): left Filters sidebar headings, Price slider min/max, Discount % tiers, Brands list, Quick pills &amp; Badges.
                  </p>
                </div>
                <button
                  onClick={handleSaveStorefront}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Save className="w-3.5 h-3.5 text-sky-400" />
                  <span>Save Catalog Settings</span>
                </button>
              </div>

              {cmsSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Catalog page, filter sidebar &amp; brands updated live across #plp!</span>
                </div>
              )}

              {/* 1. Catalog Page Top Bar & Grid Copy */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
                <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
                  1. Catalog Header, Navigation Labels &amp; Quick Pills
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-medium text-slate-700 block mb-1">All Products Heading</label>
                    <input
                      type="text"
                      value={cmsDraft.plpAllTitle}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpAllTitle: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-slate-700 block mb-1">Sort Label</label>
                    <input
                      type="text"
                      value={cmsDraft.plpSortLabel}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpSortLabel: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-slate-700 block mb-1">Back Button Text</label>
                    <input
                      type="text"
                      value={cmsDraft.plpBackLabel}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpBackLabel: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-slate-700 block mb-1">Return Home Link Text</label>
                    <input
                      type="text"
                      value={cmsDraft.plpReturnHomeLabel}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpReturnHomeLabel: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={cmsDraft.showPlpQuickTabs}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, showPlpQuickTabs: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  Show Quick Category Filter Tabs above Product Grid
                </label>
              </div>

              {/* 2. Left Filter Sidebar Controls */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">2. Left Filter Sidebar Sections &amp; Price Slider</h3>
                    <p className="text-[11px] text-slate-500">
                      Turn sidebar filter groups ON/OFF, rename titles, or customize Price Range limits &amp; Discount brackets.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModule('cms-nav')}
                    className="text-xs font-medium text-slate-700 hover:text-slate-900 underline cursor-pointer"
                  >
                    Edit Categories List &rarr;
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-medium text-slate-700 block mb-1">Sidebar Heading</label>
                    <input
                      type="text"
                      value={cmsDraft.plpFilterTitle}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpFilterTitle: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-slate-700 block mb-1">Reset Button Label</label>
                    <input
                      type="text"
                      value={cmsDraft.plpFilterResetLabel}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpFilterResetLabel: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                {/* Visibility & Titles Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                    <label className="flex items-center justify-between font-semibold text-slate-800 cursor-pointer">
                      <span>Category Radio Filter</span>
                      <input
                        type="checkbox"
                        checked={cmsDraft.showFilterCategory}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, showFilterCategory: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.plpCategoryFilterTitle}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpCategoryFilterTitle: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                      placeholder="Category section heading"
                    />
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                    <label className="flex items-center justify-between font-semibold text-slate-800 cursor-pointer">
                      <span>Brand Checkbox Filter</span>
                      <input
                        type="checkbox"
                        checked={cmsDraft.showFilterBrand}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, showFilterBrand: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.plpBrandFilterTitle}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpBrandFilterTitle: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                      placeholder="Brand section heading"
                    />
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                    <label className="flex items-center justify-between font-semibold text-slate-800 cursor-pointer">
                      <span>Max Price Slider</span>
                      <input
                        type="checkbox"
                        checked={cmsDraft.showFilterPrice}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, showFilterPrice: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.plpPriceFilterTitle}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpPriceFilterTitle: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                      placeholder="Max Price label"
                    />
                    <div className="grid grid-cols-3 gap-1.5">
                      <div>
                        <label className="text-[10px] text-slate-500 block">Min ₹</label>
                        <input
                          type="number"
                          value={cmsDraft.plpMinPrice}
                          onChange={(e) => setCmsDraft({ ...cmsDraft, plpMinPrice: Number(e.target.value) || 0 })}
                          className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 block">Max ₹</label>
                        <input
                          type="number"
                          value={cmsDraft.plpMaxPrice}
                          onChange={(e) => setCmsDraft({ ...cmsDraft, plpMaxPrice: Number(e.target.value) || 50000 })}
                          className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 block">Step ₹</label>
                        <input
                          type="number"
                          value={cmsDraft.plpPriceStep}
                          onChange={(e) => setCmsDraft({ ...cmsDraft, plpPriceStep: Number(e.target.value) || 500 })}
                          className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                    <label className="flex items-center justify-between font-semibold text-slate-800 cursor-pointer">
                      <span>Discount % Tiers</span>
                      <input
                        type="checkbox"
                        checked={cmsDraft.showFilterDiscount}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, showFilterDiscount: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.plpDiscountFilterTitle}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpDiscountFilterTitle: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                      placeholder="Discount section heading"
                    />
                    <input
                      type="text"
                      value={(cmsDraft.plpDiscountTiers || []).join(', ')}
                      onChange={(e) => {
                        const nums = e.target.value
                          .split(',')
                          .map((v) => parseInt(v.trim(), 10))
                          .filter((n) => !isNaN(n) && n > 0 && n <= 95);
                        setCmsDraft({ ...cmsDraft, plpDiscountTiers: nums });
                      }}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs font-mono"
                      placeholder="30, 40, 50, 60"
                    />
                  </div>
                </div>

                {/* Luxe Only Sidebar Toggle */}
                <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                  <label className="flex items-center gap-2 font-semibold text-amber-950 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cmsDraft.showFilterLuxeOnly}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, showFilterLuxeOnly: e.target.checked })}
                      className="rounded border-amber-300"
                    />
                    Show &quot;Luxe Only&quot; Filter Box in Sidebar
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.plpLuxeToggleLabel}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, plpLuxeToggleLabel: e.target.value })}
                    className="w-full bg-white border border-amber-300 rounded px-2.5 py-1.5 text-xs font-semibold text-amber-950"
                  />
                </div>
              </div>

              {/* 3. Live Menswear Brands Manager (Feeds Filter Sidebar directly) */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      3. Menswear Brands Shown in Sidebar Filter ({brands.length})
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Rename, add, or remove tailoring houses listed inside the left BRAND filter on #plp.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newBrandNameInput}
                      onChange={(e) => setNewBrandNameInput(e.target.value)}
                      placeholder="New tailoring brand..."
                      className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = newBrandNameInput.trim();
                        if (!clean) return;
                        addBrand({
                          name: clean,
                          logo: '/images/menswear/black-tie-tuxedo-portrait.jpg',
                          isLuxe: true
                        });
                        setNewBrandNameInput('');
                      }}
                      className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg font-medium whitespace-nowrap cursor-pointer"
                    >
                      + Add Brand
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {brands.map((b) => (
                    <div key={b.id} className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                      <input
                        type="text"
                        value={b.name}
                        onChange={(e) => updateBrand(b.id, { name: e.target.value })}
                        className="flex-1 bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs font-medium text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => deleteBrand(b.id)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                        title="Delete Brand"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Product Card Badges & Interstitial Promo Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
                <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
                  4. Card Badges &amp; Mid-Grid Privilege Promo Banner
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="font-medium text-slate-700 block mb-1">Luxe Badge</label>
                    <input
                      type="text"
                      value={cmsDraft.plpLuxeBadgeLabel}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpLuxeBadgeLabel: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-slate-700 block mb-1">Deal / Vault Badge</label>
                    <input
                      type="text"
                      value={cmsDraft.plpVaultBadgeLabel}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpVaultBadgeLabel: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-slate-700 block mb-1">Bestseller Badge</label>
                    <input
                      type="text"
                      value={cmsDraft.plpBestsellerBadgeLabel}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpBestsellerBadgeLabel: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-slate-700 block mb-1">Card Button Text</label>
                    <input
                      type="text"
                      value={cmsDraft.plpCardViewLabel}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpCardViewLabel: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
                  <label className="flex items-center justify-between font-semibold text-slate-800 cursor-pointer">
                    <span>Show Mid-Grid Coupon Promo Banner</span>
                    <input
                      type="checkbox"
                      checked={cmsDraft.showPlpPromoTile}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, showPlpPromoTile: e.target.checked })}
                      className="rounded border-slate-300"
                    />
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={cmsDraft.plpPromoBadge}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpPromoBadge: e.target.value })}
                      className="bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                      placeholder="Promo badge"
                    />
                    <input
                      type="text"
                      value={cmsDraft.plpPromoCode}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, plpPromoCode: e.target.value })}
                      className="bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs font-mono"
                      placeholder="CODE: LEGACY1000"
                    />
                  </div>
                  <input
                    type="text"
                    value={cmsDraft.plpPromoHeadline}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, plpPromoHeadline: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                    placeholder="Promo headline"
                  />
                  <input
                    type="text"
                    value={cmsDraft.plpPromoSubtext}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, plpPromoSubtext: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                    placeholder="Promo description"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleSaveStorefront}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-6 py-2.5 rounded-lg transition-colors cursor-pointer"
                  >
                    Save All Catalog &amp; Sidebar Settings Live
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              9. CMS: FOOTER STORY, CONTACT & LEGAL NOTICE
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'cms-contact' && (
            <div className="space-y-5 animate-fadeIn max-w-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Footer Content, Legal &amp; Store Contact
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Edit the store summary, support phone, email, address, and copyright notice shown across the website footer.
                  </p>
                </div>
                <button
                  onClick={handleSaveStorefront}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Save className="w-3.5 h-3.5 text-sky-400" />
                  <span>Save Footer Info</span>
                </button>
              </div>

              {cmsSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Footer story &amp; contact details published live!</span>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-medium text-slate-700 block">Footer Brand Summary</label>
                  <textarea
                    rows={3}
                    value={cmsDraft.footerDescription}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, footerDescription: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-medium text-slate-700 block">Customer Care Phone (Toll-Free)</label>
                  <input
                    type="text"
                    value={cmsDraft.contactPhone}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, contactPhone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-medium text-slate-700 block">Support Email</label>
                  <input
                    type="email"
                    value={cmsDraft.contactEmail}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, contactEmail: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-medium text-slate-700 block">Atelier Physical Address</label>
                  <input
                    type="text"
                    value={cmsDraft.contactAddress}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, contactAddress: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-medium text-slate-700 block">Copyright Footer Line</label>
                  <input
                    type="text"
                    value={cmsDraft.copyrightText}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, copyrightText: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  />
                </div>

                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <h4 className="font-semibold text-slate-900">Terms of Service &amp; Privacy Policy Content</h4>
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700 block">Terms of Service Heading</label>
                    <input
                      type="text"
                      value={cmsDraft.termsTitle}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, termsTitle: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700 block">Terms of Service Body (separate paragraphs with blank line)</label>
                    <textarea
                      rows={5}
                      value={cmsDraft.termsContent}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, termsContent: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-xs leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1 pt-2">
                    <label className="font-medium text-slate-700 block">Privacy Policy Heading</label>
                    <input
                      type="text"
                      value={cmsDraft.privacyTitle}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, privacyTitle: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700 block">Privacy Policy Body (separate paragraphs with blank line)</label>
                    <textarea
                      rows={5}
                      value={cmsDraft.privacyContent}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, privacyContent: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-xs leading-relaxed"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={handleSaveStorefront}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-5 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    Save Footer, Terms &amp; Privacy
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              10. CLIENTS DIRECTORY
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'customers' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Registered Clients &amp; Users Directory</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Admin-only view of all accounts signed in via Google or Email &amp; Password ({registeredUsers.length} accounts). Public customers cannot see this list or other users&apos; orders.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={userSearchQuery}
                      onChange={(e) => setUserSearchQuery(e.target.value)}
                      placeholder="Search user name or email..."
                      className="bg-white border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => refreshAdminUsers()}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-3.5 py-1.5 rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Sync DB</span>
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                      <tr>
                        <th className="py-3 px-4">Client Name</th>
                        <th className="py-3 px-4">Email Address</th>
                        <th className="py-3 px-4">Phone Number</th>
                        <th className="py-3 px-4">Auth Method</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4 text-right">Orders Placed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {registeredUsers
                        .filter((u) => {
                          const q = userSearchQuery.trim().toLowerCase();
                          if (!q) return true;
                          return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
                        })
                        .map((u) => {
                          const matchingOrders = adminOrders.filter(
                            (o) =>
                              o.accountEmail?.toLowerCase() === u.email.toLowerCase() ||
                              o.email?.toLowerCase() === u.email.toLowerCase()
                          );
                          const orderCount = Math.max(u.ordersCount || 0, matchingOrders.length);
                          const totalSpent = Math.max(
                            u.totalSpend || 0,
                            matchingOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0)
                          );

                          return (
                            <tr key={u.email} className="hover:bg-slate-50/60 transition-colors">
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-full bg-slate-900 text-amber-300 font-bold flex items-center justify-center text-xs shrink-0">
                                    {u.name.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <strong className="text-slate-900 font-bold block">{u.name}</strong>
                                    <span className="text-[10px] text-slate-400">Joined {u.createdAt}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-4 font-mono text-slate-600">{u.email}</td>
                              <td className="py-3.5 px-4 font-mono text-slate-600">{u.phone || '—'}</td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border uppercase ${
                                    u.provider === 'google'
                                      ? 'bg-sky-50 text-sky-800 border-sky-200'
                                      : 'bg-slate-100 text-slate-700 border-slate-200'
                                  }`}
                                >
                                  {u.provider === 'google' ? 'Google OAuth' : 'Email / Password'}
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${
                                    u.role === 'admin'
                                      ? 'bg-amber-50 text-amber-900 border-amber-200'
                                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  }`}
                                >
                                  {u.role === 'admin' ? 'Store Admin' : 'Customer'}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right font-bold text-slate-900 tabular-nums">
                                {u.role === 'admin'
                                  ? 'Full Control'
                                  : orderCount > 0
                                  ? `₹${totalSpent.toLocaleString('en-IN')} (${orderCount} ${orderCount === 1 ? 'Order' : 'Orders'})`
                                  : '0 Orders'}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              11. DISCOUNT COUPONS & CODES
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'coupons' && (
            <div className="space-y-6 animate-fadeIn max-w-3xl">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Discount Coupons & Offers</h2>
                <p className="text-xs text-slate-500 mt-0.5">Manage promotional codes your clients can apply at checkout.</p>
              </div>

              {/* Add Coupon Box */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
                <h4 className="font-bold text-slate-900 text-sm">Create New Promo Code</h4>
                <form onSubmit={handleCreateCoupon} className="flex flex-col sm:flex-row gap-3 text-xs">
                  <input
                    type="text"
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value)}
                    placeholder="Coupon Code (e.g. VIP20)"
                    required
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 font-mono font-bold uppercase"
                  />
                  <input
                    type="number"
                    value={newCouponDiscount}
                    onChange={(e) => setNewCouponDiscount(e.target.value)}
                    placeholder="Discount %"
                    required
                    className="w-28 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 font-bold"
                  />
                  <button
                    type="submit"
                    className="bg-slate-900 hover:bg-black text-white px-5 py-2 rounded-xl font-bold uppercase tracking-wider cursor-pointer"
                  >
                    + Add Coupon
                  </button>
                </form>
              </div>

              {/* Coupons List */}
              <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                    <tr>
                      <th className="py-3 px-4">Coupon Code</th>
                      <th className="py-3 px-4">Discount</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4">Minimum Order</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {coupons.map((c) => (
                      <tr key={c.code} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900 text-sm">{c.code}</td>
                        <td className="py-3 px-4 font-bold text-emerald-700">
                          {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{c.description}</td>
                        <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">Min. ₹{c.minOrderAmount}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => deleteCoupon(c.code)}
                            className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer"
                            title="Delete Coupon"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              11.5 CUSTOMER PAYMENTS LIST (UPI & COD) + BANK SETTINGS
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'payments' && (
            <div className="space-y-5 animate-fadeIn max-w-6xl">
              {paymentToast && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-xl text-xs font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{paymentToast}</span>
                </div>
              )}
              {paymentError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl text-xs font-medium">
                  {paymentError}
                </div>
              )}

              {/* SUB-TAB 1: CUSTOMER PAYMENTS LIST (WHO PAID UPI vs CASH ON DELIVERY) */}
              {paymentsSubTab === 'list' &&
                (() => {
                  const upiRows = unifiedPayments.filter((r) => r.methodType === 'UPI');
                  const codRows = unifiedPayments.filter((r) => r.methodType === 'COD');
                  const cardRows = unifiedPayments.filter((r) => r.methodType === 'CARD');
                  const pendingRows = unifiedPayments.filter((r) => r.status === 'PENDING_VERIFY');

                  const upiSum = upiRows.reduce((s, r) => s + r.amount, 0);
                  const codSum = codRows.reduce((s, r) => s + r.amount, 0);
                  const cardSum = cardRows.reduce((s, r) => s + r.amount, 0);

                  const q = paymentQuery.trim().toLowerCase();
                  const visibleRows = unifiedPayments.filter((r) => {
                    const tabOk =
                      paymentMethodFilter === 'ALL'
                        ? true
                        : paymentMethodFilter === 'PENDING'
                        ? r.status === 'PENDING_VERIFY'
                        : r.methodType === paymentMethodFilter;
                    const qOk =
                      !q ||
                      r.customerName.toLowerCase().includes(q) ||
                      r.orderId.toLowerCase().includes(q) ||
                      r.customerSub.toLowerCase().includes(q) ||
                      r.proofRef.toLowerCase().includes(q) ||
                      r.methodLabel.toLowerCase().includes(q);
                    return tabOk && qOk;
                  });

                  return (
                    <div className="space-y-5">
                      {/* Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                            Customer Payments (UPI &amp; Cash on Delivery)
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            See every customer who paid via UPI, Cash on Delivery (COD), or Card, verify UTRs, and mark cash collected.
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={loadPaymentGatewayData}
                            disabled={paymentLoading}
                            className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium px-3 py-2 rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${paymentLoading ? 'animate-spin' : ''}`} />
                            <span>Refresh</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPaymentsSubTab('settings')}
                            className="bg-slate-900 hover:bg-black text-white text-xs font-medium px-3.5 py-2 rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Landmark className="w-3.5 h-3.5 text-amber-300" />
                            <span>Edit UPI ID</span>
                          </button>
                        </div>
                      </div>

                      {/* 4 Clear Business Payment Summary Cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                            <span>Paid via UPI</span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {upiRows.length} Orders
                            </span>
                          </div>
                          <div className="text-2xl font-bold text-slate-900 tabular-nums">
                            ₹{upiSum.toLocaleString('en-IN')}
                          </div>
                          <p className="text-[11px] text-slate-500">Direct to {paymentCfg.upi_vpa}</p>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                            <span>Cash on Delivery (COD)</span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                              {codRows.length} Orders
                            </span>
                          </div>
                          <div className="text-2xl font-bold text-slate-900 tabular-nums">
                            ₹{codSum.toLocaleString('en-IN')}
                          </div>
                          <p className="text-[11px] text-slate-500">
                            {codRows.filter((r) => r.status === 'COD_DUE').length} awaiting cash collection
                          </p>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                            <span>Cards &amp; Other Online</span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                              {cardRows.length} Orders
                            </span>
                          </div>
                          <div className="text-2xl font-bold text-slate-900 tabular-nums">
                            ₹{cardSum.toLocaleString('en-IN')}
                          </div>
                          <p className="text-[11px] text-slate-500">Verified card / netbanking</p>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                            <span>Pending Verification</span>
                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          </div>
                          <div className="text-2xl font-bold text-slate-900 tabular-nums">
                            {pendingRows.length} Pending
                          </div>
                          <p className="text-[11px] text-slate-500">
                            {pendingRows.length > 0 ? 'Review UTR numbers below' : 'All online payments verified'}
                          </p>
                        </div>
                      </div>

                      {/* Filter Tabs + Search Bar */}
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
                            {[
                              { id: 'ALL' as const, label: `All (${unifiedPayments.length})` },
                              { id: 'UPI' as const, label: `UPI Payments (${upiRows.length})` },
                              { id: 'COD' as const, label: `Cash on Delivery (${codRows.length})` },
                              { id: 'CARD' as const, label: `Cards (${cardRows.length})` },
                              { id: 'PENDING' as const, label: `Pending Verify (${pendingRows.length})` }
                            ].map((tab) => (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setPaymentMethodFilter(tab.id)}
                                className={`px-3 py-1.5 rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                                  paymentMethodFilter === tab.id
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                {tab.label}
                              </button>
                            ))}
                          </div>

                          <div className="relative w-full sm:w-64">
                            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={paymentQuery}
                              onChange={(e) => setPaymentQuery(e.target.value)}
                              placeholder="Search customer, Order ID, or UTR..."
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Full-Width Clean Payments Table */}
                      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                        {visibleRows.length === 0 ? (
                          <div className="p-10 text-center text-xs text-slate-500 space-y-2">
                            <CreditCard className="w-7 h-7 text-slate-300 mx-auto" />
                            <p className="font-medium text-slate-700">No payments match this filter.</p>
                          </div>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                                <tr>
                                  <th className="py-3 px-4">Order ID</th>
                                  <th className="py-3 px-4">Customer</th>
                                  <th className="py-3 px-4">Payment Mode</th>
                                  <th className="py-3 px-4">UTR / Notes</th>
                                  <th className="py-3 px-4">Amount</th>
                                  <th className="py-3 px-4">Status</th>
                                  <th className="py-3 px-4 text-right">Action</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {visibleRows.map((row) => (
                                  <tr key={row.rowKey} className="hover:bg-slate-50/70 transition-colors">
                                    <td className="py-3 px-4 whitespace-nowrap">
                                      <span className="font-mono font-bold text-slate-900 block">#{row.orderId.replace(/^#/, '')}</span>
                                      <span className="text-[11px] text-slate-400">{row.date}</span>
                                    </td>

                                    <td className="py-3 px-4">
                                      <div className="font-semibold text-slate-900 whitespace-nowrap">{row.customerName}</div>
                                      <div className="text-[11px] text-slate-500 truncate max-w-[200px]">{row.customerSub}</div>
                                    </td>

                                    <td className="py-3 px-4 whitespace-nowrap">
                                      <span
                                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                                          row.methodType === 'UPI'
                                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                            : row.methodType === 'COD'
                                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                                            : 'bg-slate-100 text-slate-800 border-slate-200'
                                        }`}
                                      >
                                        {row.methodLabel}
                                      </span>
                                    </td>

                                    <td className="py-3 px-4">
                                      <span className="font-mono text-[11px] text-slate-700 break-all">
                                        {row.proofRef}
                                      </span>
                                    </td>

                                    <td className="py-3 px-4 font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap text-sm">
                                      ₹{row.amount.toLocaleString('en-IN')}
                                    </td>

                                    <td className="py-3 px-4 whitespace-nowrap">
                                      <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                          row.status === 'PAID'
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : row.status === 'PENDING_VERIFY'
                                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                                            : row.status === 'COD_DUE'
                                            ? 'bg-orange-50 text-orange-800 border-orange-200'
                                            : 'bg-rose-50 text-rose-700 border-rose-200'
                                        }`}
                                      >
                                        {row.status === 'PAID'
                                          ? 'Paid'
                                          : row.status === 'PENDING_VERIFY'
                                          ? 'Verify UTR'
                                          : row.status === 'COD_DUE'
                                          ? 'Cash Due (COD)'
                                          : 'Rejected'}
                                      </span>
                                    </td>

                                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                                      {row.status === 'PENDING_VERIFY' && row.intentId && (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() => handleAdminSettle(row.intentId!, 'APPROVE')}
                                            className="px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer"
                                          >
                                            Confirm Paid
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleAdminSettle(row.intentId!, 'REJECT')}
                                            className="px-2 py-1.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-semibold cursor-pointer"
                                          >
                                            Reject
                                          </button>
                                        </>
                                      )}

                                      {row.status === 'COD_DUE' && row.linkedOrder && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            updateOrderTracking(row.linkedOrder!.id, { paymentStatus: 'PAID' });
                                            setPaymentToast(`Marked COD order #${row.orderId} as Cash Received.`);
                                            setTimeout(() => setPaymentToast(null), 3200);
                                          }}
                                          className="px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-black text-white text-[11px] font-semibold cursor-pointer"
                                        >
                                          Mark Cash Paid
                                        </button>
                                      )}

                                      {row.linkedOrder && row.status !== 'PENDING_VERIFY' && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setSelectedOrderDetailId(row.linkedOrder!.id);
                                            setSelectedTrackOrderId(row.linkedOrder!.id);
                                            setActiveModule('orders');
                                          }}
                                          className="px-2.5 py-1.5 rounded-md bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium cursor-pointer"
                                        >
                                          View Order
                                        </button>
                                      )}

                                      {row.linkedOrder && (
                                        <button
                                          type="button"
                                          onClick={() => setInvoiceOrder(row.linkedOrder!)}
                                          className="px-2.5 py-1.5 rounded-md bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                        >
                                          <AdminInvoiceIcon className="w-3 h-3" />
                                          <span>Send Bill</span>
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

              {/* SUB-TAB 2: PERSONAL UPI & BANK SETTLEMENT SETUP */}
              {paymentsSubTab === 'settings' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                        Personal Bank &amp; UPI Checkout Settings
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Configure your UPI ID (VPA) so customer QR payments settle straight into your personal bank account.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPaymentsSubTab('list')}
                      className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-lg cursor-pointer self-start"
                    >
                      &larr; Back to Customer Payments
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <form
                      onSubmit={handleSavePaymentConfig}
                      className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs"
                    >
                      <div className="space-y-1.5">
                        <label className="block font-semibold text-slate-700">
                          Merchant / Account Holder Name
                        </label>
                        <input
                          type="text"
                          value={paymentCfg.merchant_name}
                          onChange={(e) => setPaymentCfg({ ...paymentCfg, merchant_name: e.target.value })}
                          required
                          className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-xs text-slate-900"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block font-semibold text-slate-700">
                          Personal / Business UPI ID (VPA) <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={paymentCfg.upi_vpa}
                          onChange={(e) => setPaymentCfg({ ...paymentCfg, upi_vpa: e.target.value })}
                          placeholder="yourname@okhdfcbank or shop@okicici"
                          required
                          className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-xs font-mono font-semibold text-slate-900"
                        />
                        <p className="text-[11px] text-slate-500">
                          UPI payments settle directly into the bank linked to this ID with zero gateway commission.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="block font-semibold text-slate-700">Bank Label</label>
                          <input
                            type="text"
                            value={paymentCfg.settlement_bank_name}
                            onChange={(e) => setPaymentCfg({ ...paymentCfg, settlement_bank_name: e.target.value })}
                            placeholder="Personal Bank Savings"
                            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block font-semibold text-slate-700">Last 4 Digits Hint</label>
                          <input
                            type="text"
                            value={paymentCfg.settlement_account_mask}
                            onChange={(e) => setPaymentCfg({ ...paymentCfg, settlement_account_mask: e.target.value })}
                            placeholder="•••• 4821"
                            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900"
                          />
                        </div>
                      </div>

                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                          Accepted Checkout Methods
                        </span>
                        <label className="flex items-center justify-between gap-2 cursor-pointer">
                          <span className="text-slate-800 font-medium">Direct UPI QR (Personal Bank)</span>
                          <input
                            type="checkbox"
                            checked={paymentCfg.enable_upi_qr}
                            onChange={(e) => setPaymentCfg({ ...paymentCfg, enable_upi_qr: e.target.checked })}
                            className="accent-slate-900 w-4 h-4 cursor-pointer"
                          />
                        </label>
                        <label className="flex items-center justify-between gap-2 cursor-pointer">
                          <span className="text-slate-800 font-medium">Cards / NetBanking (Razorpay)</span>
                          <input
                            type="checkbox"
                            checked={paymentCfg.enable_razorpay}
                            onChange={(e) => setPaymentCfg({ ...paymentCfg, enable_razorpay: e.target.checked })}
                            className="accent-slate-900 w-4 h-4 cursor-pointer"
                          />
                        </label>
                        <label className="flex items-center justify-between gap-2 cursor-pointer">
                          <span className="text-slate-800 font-medium">Cash on Delivery (COD)</span>
                          <input
                            type="checkbox"
                            checked={paymentCfg.enable_cod}
                            onChange={(e) => setPaymentCfg({ ...paymentCfg, enable_cod: e.target.checked })}
                            className="accent-slate-900 w-4 h-4 cursor-pointer"
                          />
                        </label>
                        <label className="flex items-center justify-between gap-2 cursor-pointer">
                          <span className="text-slate-800 font-medium">Require Admin Confirmation on UPI UTRs</span>
                          <input
                            type="checkbox"
                            checked={paymentCfg.require_manual_utr_review}
                            onChange={(e) => setPaymentCfg({ ...paymentCfg, require_manual_utr_review: e.target.checked })}
                            className="accent-slate-900 w-4 h-4 cursor-pointer"
                          />
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={paymentSaving}
                        className="w-full bg-slate-900 hover:bg-black text-white font-semibold text-xs py-2.5 px-4 rounded-lg cursor-pointer inline-flex items-center justify-center gap-2"
                      >
                        <Save className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{paymentSaving ? 'Saving Settings...' : 'Save UPI & Bank Settings'}</span>
                      </button>
                    </form>

                    <div className="lg:col-span-5 space-y-4 text-xs">
                      {adminTestQrUrl && (
                        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
                          <img
                            src={adminTestQrUrl}
                            alt="Live ₹1 Test QR Preview"
                            className="w-24 h-24 rounded-lg border border-slate-200 bg-white p-1 shrink-0"
                          />
                          <div className="space-y-1">
                            <div className="font-semibold text-slate-900 text-sm">Test Your Personal UPI QR</div>
                            <p className="text-slate-600 text-[11px] leading-relaxed">
                              Scan with GPay / PhonePe (₹1.00 test) to verify it displays{' '}
                              <strong className="text-slate-900">{paymentCfg.merchant_name}</strong>.
                            </p>
                            <div className="font-mono text-[11px] text-slate-700 pt-0.5">{paymentCfg.upi_vpa}</div>
                          </div>
                        </div>
                      )}

                      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          <span>Active Payment Protection</span>
                        </div>
                        <ul className="space-y-1.5 text-[11px] text-slate-600 list-disc pl-4">
                          <li>Signed checkout intents prevent amount modification in browser.</li>
                          <li>Duplicate UPI UTR reference numbers are blocked automatically.</li>
                          <li>No bank passwords or full account numbers are stored in browser storage.</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              12. STORE SETTINGS (CLIENT BUSINESS PREFERENCES & UTILITIES)
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'system-health' && (
            <div className="space-y-5 animate-fadeIn max-w-5xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Store Settings &amp; Business Preferences
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Manage your shop address, dispatch location, shipping policies, customer privacy, and order exports.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    updateStoreContent({
                      ...cmsDraft,
                      defaultShopLocation: defaultShopDraft.trim() || 'Hosur, Tamil Nadu'
                    });
                    applyDefaultShopLocation(defaultShopDraft.trim() || 'Hosur, Tamil Nadu');
                    setStoreSettingsToast('Store settings saved live.');
                    setTimeout(() => setStoreSettingsToast(null), 3200);
                  }}
                  className="bg-slate-900 hover:bg-black text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Save className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Save Store Settings</span>
                </button>
              </div>

              {storeSettingsToast && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{storeSettingsToast}</span>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start text-xs">
                {/* 1. Shop Profile & Dispatch Location */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Store className="w-4 h-4 text-slate-700" />
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">Shop Profile &amp; Dispatch Location</h3>
                      <p className="text-[11px] text-slate-500">Shown on invoice, footer contact, and order delivery maps.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Store Brand Tagline</label>
                      <input
                        type="text"
                        value={cmsDraft.brandTagline}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, brandTagline: e.target.value })}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Default Dispatch Shop Location</label>
                      <input
                        type="text"
                        value={defaultShopDraft}
                        onChange={(e) => setDefaultShopDraft(e.target.value)}
                        placeholder="e.g. Hosur, Tamil Nadu"
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Customer Support Phone</label>
                      <input
                        type="text"
                        value={cmsDraft.contactPhone}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, contactPhone: e.target.value })}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Support Email Address</label>
                      <input
                        type="email"
                        value={cmsDraft.contactEmail}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, contactEmail: e.target.value })}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Shop Physical Address</label>
                    <input
                      type="text"
                      value={cmsDraft.contactAddress}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, contactAddress: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                </div>

                {/* 2. Client Privacy & Checkout Quick Summary */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">Checkout &amp; Privacy Rules</h3>
                      <p className="text-[11px] text-slate-500">Customer account protection and accepted currencies.</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                      <span className="text-slate-700 font-medium">Store Currency</span>
                      <span className="font-semibold text-slate-900">INR (₹)</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                      <span className="text-slate-700 font-medium">Private Customer Orders</span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Enabled
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                      <span className="text-slate-700 font-medium">Returns &amp; Size Exchange</span>
                      <span className="font-semibold text-slate-900">15-Day Policy</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveModule('payments')}
                      className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-medium py-2 px-3 rounded-lg cursor-pointer text-center"
                    >
                      UPI &amp; COD Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveModule('cms-contact')}
                      className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-medium py-2 px-3 rounded-lg cursor-pointer text-center"
                    >
                      Terms &amp; Privacy
                    </button>
                  </div>
                </div>

                {/* 3. Shipping & Announcement Strip */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">Delivery Offer Banner</h3>
                      <p className="text-[11px] text-slate-500">Top shipping notice visible to shoppers above the menu.</p>
                    </div>
                    <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cmsDraft.showAnnouncementBar}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, showAnnouncementBar: e.target.checked })}
                        className="rounded border-slate-300 accent-slate-900"
                      />
                      Show Banner
                    </label>
                  </div>

                  <input
                    type="text"
                    value={cmsDraft.announcementTicker}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, announcementTicker: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                  />
                </div>

                {/* 4. Store Data & Order Exports */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="border-b border-slate-100 pb-2.5">
                    <h3 className="text-sm font-semibold text-slate-900">Reports &amp; Store Utilities</h3>
                    <p className="text-[11px] text-slate-500">Download real client orders for your records.</p>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={handleExportOrdersCsv}
                      className="w-full bg-slate-900 hover:bg-black text-white font-semibold py-2.5 px-4 rounded-lg cursor-pointer inline-flex items-center justify-center gap-2"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Download Client Orders CSV ({adminOrders.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        resetStorefrontContent();
                        setStoreSettingsToast('Storefront text restored to default.');
                        setTimeout(() => setStoreSettingsToast(null), 3200);
                      }}
                      className="w-full bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-medium py-2 px-4 rounded-lg cursor-pointer inline-flex items-center justify-center gap-2"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Storefront Copy to Default</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>

      </div>

      <OrderInvoiceModal
        order={invoiceOrder}
        isOpen={!!invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
      />

    </div>
  );
};

export default AdminDashboard;
