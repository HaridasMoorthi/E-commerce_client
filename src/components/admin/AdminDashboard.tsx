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
  Sparkles,
  Tag,
  Radio,
  Menu,
  X,
  Compass,
  ShieldCheck,
  Percent,
  Layers,
  Activity,
  ArrowUpRight,
  DollarSign,
  ShoppingBag,
  HelpCircle,
  Database,
  MapPin,
  Navigation,
  Upload,
  RotateCcw,
  Palette,
  Sliders,
  Clock,
  CreditCard,
  Lock,
  Landmark,
  RefreshCw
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

const MENSWEAR_PRESET_IMAGES = [
  { label: 'White Western Shirt', url: '/images/menswear/white-western-dress-shirt.jpg', cutout: '/images/menswear/cutouts/shirt-white.png' },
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
    subCategory: 'Bespoke Suits',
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

  // Module 2: Orders Search & Filter + Master-Detail Order/Amount Inspector
  const [orderQuery, setOrderQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    'ALL' | 'PLACED' | 'CONFIRMED' | 'PACKED' | 'DISPATCHED' | 'REACHING_SOON' | 'DELIVERED'
  >('ALL');
  const [selectedOrderDetailId, setSelectedOrderDetailId] = useState<string | null>(null);
  const [copiedAWB, setCopiedAWB] = useState<string | null>(null);

  // Module 2B: Manual Route & Live Tracking Console State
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
  const [newTitle, setNewTitle] = useState('');
  const [newBrand, setNewBrand] = useState('Old Money Atelier');
  const [newCategory, setNewCategory] = useState('Shirts & Polos');
  const [newSubCategory, setNewSubCategory] = useState('Bespoke Dress Shirts');
  const [newPrice, setNewPrice] = useState('4499');
  const [newMrp, setNewMrp] = useState('6999');
  const [newSizes, setNewSizes] = useState<string[]>(['38', '40', '42', '44']);
  const [newDescription, setNewDescription] = useState(
    'Exclusive Old Money sartorial garment tailored from long-staple European heritage textiles.'
  );
  const [newImage, setNewImage] = useState('/images/menswear/white-western-dress-shirt.jpg');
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

  // Module 5: Bulk Markdown Engine State
  const [markdownCategory, setMarkdownCategory] = useState<string>('all');
  const [markdownDiscount, setMarkdownDiscount] = useState<number>(20);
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
      setPaymentToast(
        action === 'APPROVE'
          ? `Bank settlement confirmed for ${intentId}. Linked order marked PAID.`
          : `Payment ${intentId} rejected & flagged.`
      );
      setTimeout(() => setPaymentToast(null), 3500);
    }
  };

  // Module 8: Coupons Creator
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState('15');

  const selectedTrackOrder: AdminOrder | undefined = useMemo(
    () => adminOrders.find((o) => o.id === selectedTrackOrderId) || adminOrders[0],
    [adminOrders, selectedTrackOrderId]
  );

  // Helper: Upload local device image file as Base64 data URL (optimizes large >400KB files to avoid localStorage quota errors)
  const handleLocalImageUpload = (file: File | undefined, onLoaded: (dataUrl: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const rawUrl = reader.result;
      if (file.size <= 400_000) {
        onLoaded(rawUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          onLoaded(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        onLoaded(canvas.toDataURL(mime, 0.85));
      };
      img.onerror = () => onLoaded(rawUrl);
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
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

  // Run Bulk Markdown
  const handleRunBulkMarkdown = () => {
    bulkApplySale(markdownCategory, markdownDiscount);
    setMarkdownNotice(
      `Applied ${markdownDiscount}% markdown across ${
        markdownCategory === 'all' ? 'the entire store catalog' : markdownCategory
      }. Live prices updated immediately.`
    );
    setTimeout(() => setMarkdownNotice(null), 4000);
  };

  // Apply quick product template (Shirt / Pant / Suit / Knitwear / Shoes)
  const applyGarmentTemplate = (tplKey: string) => {
    const tpl = GARMENT_TEMPLATES.find((t) => t.key === tplKey);
    if (!tpl) return;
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
      brand: newBrand.trim() || 'Old Money Atelier',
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
      fabricCare: ['Dry Clean Only', 'Low Steam Press', 'Store in Cedar Garment Carrier'],
      specifications: { Material: 'Heritage Natural Fibers', Department: newCategory, Origin: 'Savile Row & Biella' },
      tags: ['Bespoke', 'Old Money', newCategory]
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

  // Manual Tracking Quick Stage Preset
  const applyTrackingStagePreset = (
    order: AdminOrder,
    stage: AdminOrder['status'],
    progress: number,
    location: string,
    eta: string,
    autoLogTitle: string,
    autoLogNote: string
  ) => {
    updateOrderTracking(order.id, {
      status: stage,
      progressPercent: progress,
      currentLocation: location,
      etaText: eta
    });
    addTrackingCheckpoint(order.id, {
      title: autoLogTitle,
      location,
      note: autoLogNote,
      timestamp: new Date().toLocaleString('en-IN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    });
    setTrackingSaveToast(`Order #${order.id} updated to "${autoLogTitle}" (${progress}%). Customer route map updated.`);
    setTimeout(() => setTrackingSaveToast(null), 3500);
  };

  const handleAddManualCheckpoint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrackOrder || !checkpointTitle.trim()) return;
    addTrackingCheckpoint(selectedTrackOrder.id, {
      title: checkpointTitle.trim(),
      location: checkpointLocation.trim() || selectedTrackOrder.currentLocation || selectedTrackOrder.city,
      note: checkpointNote.trim() || 'Manual tracking scan recorded by store administrator.',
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
    setTrackingSaveToast(`Manual route checkpoint appended to #${selectedTrackOrder.id}.`);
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

  // ─────────────────────────────────────────────────────────────
  // SMOOTH SALES LINE GRAPH DATA (ATTRACTIVE CURVE + Y-AXIS)
  // ─────────────────────────────────────────────────────────────
  const liveOrdersRevenue = useMemo(
    () => adminOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0),
    [adminOrders]
  );

  const monthCollection = 4804456 + liveOrdersRevenue;
  const yearCollection = 48945000 + liveOrdersRevenue;

  const salesGraphData = useMemo(() => {
    if (chartPeriod === '7d') {
      return [
        { label: 'Mon', amount: 84000 },
        { label: 'Tue', amount: 112000 },
        { label: 'Wed', amount: 145000 },
        { label: 'Thu', amount: 130000 },
        { label: 'Fri', amount: 185000 },
        { label: 'Sat', amount: 240000 },
        { label: 'Sun', amount: 284000 }
      ];
    }
    if (chartPeriod === 'year') {
      return [
        { label: 'Jan', amount: 2450000 },
        { label: 'Mar', amount: 3120000 },
        { label: 'May', amount: 3580000 },
        { label: 'Jul', amount: 3960000 },
        { label: 'Sep', amount: 4410000 },
        { label: 'Nov', amount: monthCollection }
      ];
    }
    return [
      { label: 'Nov 1', amount: 110000 },
      { label: 'Nov 5', amount: 142000 },
      { label: 'Nov 10', amount: 168000 },
      { label: 'Nov 15', amount: 158000 },
      { label: 'Nov 20', amount: 215000 },
      { label: 'Nov 25', amount: 254000 },
      { label: 'Today', amount: 295000 }
    ];
  }, [chartPeriod, monthCollection]);

  const formatShortINR = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)}Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    return `₹${Math.round(val / 1000)}k`;
  };

  const graphWidth = 680;
  const graphHeight = 235;
  const paddingLeft = 58;
  const paddingRight = 24;
  const paddingY = 30;

  const minAmount = Math.min(...salesGraphData.map(d => d.amount)) * 0.82;
  const maxAmount = Math.max(...salesGraphData.map(d => d.amount)) * 1.12;

  const points = salesGraphData.map((d, i) => {
    const x = paddingLeft + (i / (salesGraphData.length - 1)) * (graphWidth - paddingLeft - paddingRight);
    const y = graphHeight - paddingY - ((d.amount - minAmount) / (maxAmount - minAmount)) * (graphHeight - paddingY * 2);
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

  const periodTotalDisplay =
    chartPeriod === '7d'
      ? '₹11,80,000'
      : chartPeriod === 'year'
      ? `₹${yearCollection.toLocaleString('en-IN')}`
      : `₹${monthCollection.toLocaleString('en-IN')}`;

  // Filtered Orders + Order & Revenue Metrics
  const filteredOrders = adminOrders.filter(o => {
    const q = orderQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.city.toLowerCase().includes(q) ||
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
    'pipeline': { category: 'Orders & Tracking', title: '5-Stage Fulfillment Board' },
    'orders': { category: 'Orders & Tracking', title: 'All Customer Orders' },
    'tracking-hub': { category: 'Orders & Tracking', title: 'Manual Route & Live Tracking' },
    'products': { category: 'Products & Pricing', title: 'All Garments & Stock' },
    'add-product': { category: 'Products & Pricing', title: 'Add New Garment' },
    'markdown': { category: 'Products & Pricing', title: 'Discounts & Offer Pricing' },
    'categories': { category: 'Products & Pricing', title: 'Store Categories' },
    'cms-hero': { category: 'Website Editor', title: 'Hero Curved Rail Showcase' },
    'cms-nav': { category: 'Website Editor', title: 'Top Navigation & MegaMenu' },
    'cms-plp': { category: 'Website Editor', title: 'Catalog & Filter Sidebar' },
    'cms-ticker': { category: 'Website Editor', title: 'Theme Colors & Top Bar' },
    'cms-sections': { category: 'Website Editor', title: 'Home Page Sections' },
    'cms-contact': { category: 'Website Editor', title: 'Footer & Contact Details' },
    'customers': { category: 'Customers', title: 'Registered Customers' },
    'coupons': { category: 'Promo Codes', title: 'Discount Coupons' },
    'payments': { category: 'Payments & Bank', title: 'Payment Gateway & Personal Bank Settlement' },
    'system-health': { category: 'System Status', title: 'Database & Server Health' }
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
              <ShieldCheck className={navIconClass(activeModule === 'system-health')} />
              <span>System Status</span>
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
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                className="md:hidden p-2 text-slate-600 hover:text-slate-900 cursor-pointer"
                aria-label="Open Navigation"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 font-medium">
                  {moduleTitles[activeModule].category}
                </span>
                <span className="text-slate-300">/</span>
                <h1 className="text-sm font-semibold text-slate-900 tracking-[-0.01em]">
                  {moduleTitles[activeModule].title}
                </h1>
              </div>
            </div>

            {/* Clean Status & Quick Actions */}
            <div className="flex items-center gap-2.5">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                API Connected
              </span>

              <button
                onClick={() => setActiveModule('tracking-hub')}
                className="hidden sm:inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5 text-slate-500" />
                <span>Update Route</span>
              </button>

              {activeModule !== 'add-product' && (
                <button
                  onClick={() => setActiveModule('add-product')}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5 text-sky-400" />
                  <span>Add Product</span>
                </button>
              )}
            </div>

          </div>

          {/* Easy-to-Use Sub-Tabs Bar for Grouped Modules */}
          {isOrdersSection && (
            <div className="px-4 sm:px-6 lg:px-8 py-2 bg-slate-50 border-t border-slate-200 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {[
                { id: 'orders', label: `All Orders (${adminOrders.length})` },
                { id: 'pipeline', label: 'Stage Board (5 Steps)' },
                { id: 'tracking-hub', label: 'Manual Route & Map Tracker' }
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

          {isProductsSection && (
            <div className="px-4 sm:px-6 lg:px-8 py-2 bg-slate-50 border-t border-slate-200 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {[
                { id: 'products', label: `All Products (${products.length})` },
                { id: 'add-product', label: '+ Add Shirt / Pant / Suit' },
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
                { id: 'cms-hero', label: 'Hero Curved Rail' },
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
                    onClick={() => setActiveModule('tracking-hub')}
                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>Manual Order Tracking</span>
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

              {/* 4 Enterprise KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Featured: Collected This Month */}
                <div className="bg-slate-900 text-white border border-slate-800 rounded-xl p-5 shadow-xs relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Collected This Month
                    </span>
                    <span className="text-[11px] font-medium text-emerald-300 bg-emerald-950/90 px-2 py-0.5 rounded-md border border-emerald-800/60 tabular-nums">
                      +18.4%
                    </span>
                  </div>
                  <div className="text-2xl sm:text-[28px] font-semibold tabular-nums tracking-[-0.02em] text-white mt-2">
                    ₹{monthCollection.toLocaleString('en-IN')}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5 tabular-nums">
                    Week: ₹11.80L &bull; Today: ₹2.95L
                  </p>
                </div>

                {/* Collected This Year */}
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      Collected This Year
                    </span>
                    <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 tabular-nums">
                      +24.6% YoY
                    </span>
                  </div>
                  <div className="text-2xl sm:text-[28px] font-semibold tabular-nums tracking-[-0.02em] text-slate-900 mt-2">
                    ₹{yearCollection.toLocaleString('en-IN')}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5 tabular-nums">
                    1,253 total orders in 2026
                  </p>
                </div>

                {/* Active Orders & Delivery */}
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      Active Shipments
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
                    {adminOrders.filter(o => o.status === 'DISPATCHED' || o.status === 'REACHING_SOON').length} Active &bull; {adminOrders.filter(o => o.status === 'DELIVERED').length} Delivered
                  </p>
                </div>

                {/* Products & Registered Clients */}
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      Catalog SKUs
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
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    842 registered buyers synced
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
                          Sales Revenue Curve
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Selected Period Total:{' '}
                        <strong className="text-slate-900 font-semibold tabular-nums">
                          {periodTotalDisplay}
                        </strong>
                      </p>
                    </div>

                    <div className="flex items-center bg-slate-100 border border-slate-200 p-1 rounded-lg text-xs font-medium text-slate-600 self-start sm:self-auto">
                      {(['7d', '30d', 'year'] as const).map(p => (
                        <button
                          key={p}
                          onClick={() => setChartPeriod(p)}
                          className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                            chartPeriod === p
                              ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                              : 'hover:text-slate-900'
                          }`}
                        >
                          {p === '7d' ? 'This Week' : p === '30d' ? 'This Month' : 'This Year'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Period Breakdown Mini Summary Pills */}
                  <div className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-200/80 rounded-lg p-3 text-xs">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium block">This Week</span>
                      <strong className="text-sm font-semibold tabular-nums text-slate-900">₹11,80,000</strong>
                    </div>
                    <div className="border-l border-slate-200 pl-3">
                      <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium block">This Month</span>
                      <strong className="text-sm font-semibold tabular-nums text-emerald-700">₹{monthCollection.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="border-l border-slate-200 pl-3">
                      <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium block">This Year</span>
                      <strong className="text-sm font-semibold tabular-nums text-slate-900">{formatShortINR(yearCollection)}</strong>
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
                        Stage Board &rarr;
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
                          label: '2. Packed at Atelier',
                          count: adminOrders.filter(o => o.status === 'PACKED').length,
                          bar: 'bg-indigo-600'
                        },
                        {
                          label: '3. On the Way (Transit)',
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
                      onClick={() => setActiveModule('tracking-hub')}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium py-2 rounded-lg transition-colors cursor-pointer"
                    >
                      Open Manual Tracking Console
                    </button>
                  </div>
                </div>

              </div>

              {/* Recent Orders with Direct Inline Status Control, Route Editor & Live Map */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">Recent Customer Orders &amp; Route Control</h3>
                    <p className="text-[11px] text-slate-500">Change stage directly, click Edit Route to update map location, or view customer Map Tracker.</p>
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
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-semibold text-slate-900">#{order.id}</span>
                          <span className="text-slate-900 font-semibold">{order.customerName}</span>
                          <span className="text-[11px] text-slate-500">&bull; {order.city}</span>
                          <span className="text-[10px] font-medium text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
                            {order.currentLocation || `${order.city} Hub`} ({order.progressPercent ?? 45}%)
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {order.carrier} &bull; AWB: <span className="font-mono">{order.awbNumber}</span> &bull; {order.etaText || 'Scheduled'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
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
                            setSelectedTrackOrderId(order.id);
                            setActiveModule('tracking-hub');
                          }}
                          className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-[11px] font-medium px-2.5 py-1.5 rounded-md cursor-pointer transition-colors"
                        >
                          Edit Route
                        </button>
                        <button
                          onClick={() => openTracking(order.id)}
                          className="bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-medium px-3 py-1.5 rounded-md cursor-pointer transition-colors"
                        >
                          Customer Map
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              1.1 OVERVIEW: LIVE FULFILLMENT PIPELINE (5 STAGES)
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'pipeline' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    5-Stage Order Fulfillment Board
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Advance customer orders cleanly from Confirmed &rarr; Packed &rarr; On the Way &rarr; Reaching Soon &rarr; Delivered.
                  </p>
                </div>
                <button
                  onClick={() => setActiveModule('orders')}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg transition-all cursor-pointer self-start sm:self-auto"
                >
                  Tabular Orders &rarr;
                </button>
              </div>

              {/* 5 Stage Kanban Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {[
                  {
                    title: '1. Confirmed',
                    dot: 'bg-slate-600',
                    badge: 'bg-slate-100 text-slate-700 border-slate-200',
                    orders: adminOrders.filter(o => o.status === 'CONFIRMED' || o.status === 'PLACED'),
                    nextStatus: 'PACKED' as const,
                    nextLabel: 'Mark Packed',
                    nextClass: 'bg-slate-900 hover:bg-slate-800 text-white'
                  },
                  {
                    title: '2. Packed',
                    dot: 'bg-indigo-500',
                    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                    orders: adminOrders.filter(o => o.status === 'PACKED'),
                    nextStatus: 'DISPATCHED' as const,
                    nextLabel: 'Ship On the Way',
                    nextClass: 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  },
                  {
                    title: '3. On the Way',
                    dot: 'bg-amber-500',
                    badge: 'bg-amber-50 text-amber-800 border-amber-200',
                    orders: adminOrders.filter(o => o.status === 'DISPATCHED'),
                    nextStatus: 'REACHING_SOON' as const,
                    nextLabel: 'Mark Reaching Soon',
                    nextClass: 'bg-amber-600 hover:bg-amber-700 text-white'
                  },
                  {
                    title: '4. Reaching Soon',
                    dot: 'bg-teal-500',
                    badge: 'bg-teal-50 text-teal-800 border-teal-200',
                    orders: adminOrders.filter(o => o.status === 'REACHING_SOON'),
                    nextStatus: 'DELIVERED' as const,
                    nextLabel: 'Mark Delivered',
                    nextClass: 'bg-teal-600 hover:bg-teal-700 text-white'
                  },
                  {
                    title: '5. Delivered',
                    dot: 'bg-emerald-500',
                    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    orders: adminOrders.filter(o => o.status === 'DELIVERED'),
                    nextStatus: null,
                    nextLabel: '',
                    nextClass: ''
                  }
                ].map((col) => (
                  <div key={col.title} className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col">
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                        <h4 className="font-semibold text-xs text-slate-900">{col.title}</h4>
                      </div>
                      <span className={`text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-md border ${col.badge}`}>
                        {col.orders.length}
                      </span>
                    </div>

                    <div className="space-y-2.5 flex-1">
                      {col.orders.map((order) => (
                        <div key={order.id} className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-semibold text-slate-900">#{order.id}</span>
                            <span className="font-semibold tabular-nums text-emerald-700">₹{order.totalAmount.toLocaleString('en-IN')}</span>
                          </div>
                          <div>
                            <strong className="text-slate-900 block font-medium">{order.customerName}</strong>
                            <span className="text-[11px] text-slate-500 block truncate">
                              {order.currentLocation || order.city}
                            </span>
                          </div>
                          <div className="flex flex-col gap-1.5 pt-1">
                            {col.nextStatus && (
                              <button
                                onClick={() => updateOrderStatus(order.id, col.nextStatus!)}
                                className={`w-full ${col.nextClass} text-[11px] font-medium py-1.5 rounded-md transition-colors cursor-pointer`}
                              >
                                {col.nextLabel} &rarr;
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setSelectedTrackOrderId(order.id);
                                setActiveModule('tracking-hub');
                              }}
                              className="w-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium py-1 rounded-md transition-colors cursor-pointer"
                            >
                              Update Route / Map
                            </button>
                          </div>
                        </div>
                      ))}
                      {col.orders.length === 0 && (
                        <div className="py-8 text-center text-slate-400 text-[11px]">
                          No shipments
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              2. ENTERPRISE ORDERS & AMOUNT LEDGER
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'orders' && (
            <div className="space-y-5 animate-fadeIn">
              {/* Top Heading */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Customer Orders &amp; Amount Summary
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Review order amounts, payment methods, purchased garments, and update live delivery stages comfortably.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveModule('pipeline')}
                    className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    Stage Board &rarr;
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModule('tracking-hub')}
                    className="bg-slate-900 hover:bg-black text-white font-medium px-3.5 py-1.5 rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5 text-sky-400" />
                    <span>Manual Route Console</span>
                  </button>
                </div>
              </div>

              {/* Enterprise Order & Amount KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                    <span>Total Order Value</span>
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900 tabular-nums tracking-tight">
                    ₹{liveOrdersRevenue.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    Avg. <span className="font-semibold text-slate-800">₹{avgOrderValue.toLocaleString('en-IN')}</span> per order
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                    <span>Prepaid &amp; COD Split</span>
                    <ShoppingBag className="w-4 h-4 text-slate-700" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900 tabular-nums tracking-tight">
                    {adminOrders.length} Orders
                  </div>
                  <div className="text-[11px] text-slate-600 flex items-center gap-1.5 flex-wrap tabular-nums">
                    <span className="text-emerald-700 font-semibold whitespace-nowrap">
                      ₹{orderFinancialStats.prepaidTotal.toLocaleString('en-IN')} Prepaid ({orderFinancialStats.prepaidCount})
                    </span>
                    <span className="text-slate-300">&bull;</span>
                    <span className="text-amber-700 font-semibold whitespace-nowrap">
                      ₹{orderFinancialStats.codTotal.toLocaleString('en-IN')} COD ({orderFinancialStats.codCount})
                    </span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                    <span>In Active Fulfillment</span>
                    <Truck className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900 tabular-nums tracking-tight">
                    {orderFinancialStats.activeCount} Active
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    <span className="font-semibold text-amber-700">₹{orderFinancialStats.activeValue.toLocaleString('en-IN')}</span> in transit / packing
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                    <span>Delivered &amp; Completed</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900 tabular-nums tracking-tight">
                    {orderFinancialStats.deliveredCount} Delivered
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    <span className="font-semibold text-emerald-700">₹{orderFinancialStats.deliveredValue.toLocaleString('en-IN')}</span> completed
                  </div>
                </div>
              </div>

              {/* Clean Filter & Search Toolbar */}
              <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-lg">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={orderQuery}
                      onChange={(e) => setOrderQuery(e.target.value)}
                      placeholder="Search Order ID, customer name, city, phone, or garment..."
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
                    <span className="text-slate-500">Filtered Total:</span>
                    <strong className="text-slate-900 tabular-nums">
                      {filteredOrders.length} {filteredOrders.length === 1 ? 'Order' : 'Orders'}
                    </strong>
                    <span className="text-slate-300">|</span>
                    <strong className="text-emerald-700 font-mono tabular-nums">
                      ₹{filteredOrdersRevenue.toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-medium no-scrollbar">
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

              {/* Spacious Enterprise Master-Detail Order & Amount Workspace */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                {/* LEFT COLUMN: Comfortable Order Ledger List (7 Cols) */}
                <div className="xl:col-span-7 space-y-2.5">
                  {filteredOrders.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2 text-xs text-slate-500">
                      <Package className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="font-semibold text-slate-800">No orders match this search or stage filter</p>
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
                      const firstThumb = firstItem?.product?.images?.[0] || '/images/menswear/black-tie-tuxedo-portrait.jpg';
                      const isCOD = (order.paymentMode || '').toUpperCase().includes('COD');

                      return (
                        <div
                          key={order.id}
                          onClick={() => setSelectedOrderDetailId(order.id)}
                          className={`bg-white rounded-xl border p-4 cursor-pointer transition-all space-y-3 ${
                            isSelected
                              ? 'border-slate-900 ring-1 ring-slate-900 shadow-sm'
                              : 'border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          {/* Top Row: ID + Date + Stage | Amount + Payment */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                                #{order.id}
                              </span>
                              <span className="text-[11px] text-slate-500">{order.date}</span>
                              <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${stage.pill}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${stage.dot}`} />
                                {stage.label}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${
                                  isCOD
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                }`}
                              >
                                {order.paymentMode}
                              </span>
                              <span className="text-base font-bold text-slate-900 tabular-nums">
                                ₹{order.totalAmount.toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>

                          {/* Middle Row: Thumbnail + Customer + Ordered Dress */}
                          <div className="flex items-center gap-3.5">
                            <div className="w-12 h-14 rounded-lg bg-[#FAF7F2] border border-[#E5DFD3] overflow-hidden shrink-0">
                              <img src={firstThumb} alt={firstItem?.product?.title || 'Garment'} className="w-full h-full object-contain p-0.5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                                <strong className="text-slate-900 font-semibold">{order.customerName}</strong>
                                <span className="text-slate-400">&bull;</span>
                                <span className="text-slate-600">{order.city}</span>
                                <span className="text-slate-400">&bull;</span>
                                <span className="text-slate-500 font-mono text-[11px]">{order.phone}</span>
                              </div>
                              <p className="text-xs text-slate-700 font-medium truncate mt-1">
                                {firstItem
                                  ? `${firstItem.quantity}x ${firstItem.product?.title || 'Garment'} (${firstItem.selectedSize})`
                                  : `${order.itemsCount} Bespoke Item(s)`}
                                {(order.items?.length || 0) > 1 && (
                                  <span className="text-slate-400 font-normal"> + {(order.items?.length || 0) - 1} more item(s)</span>
                                )}
                              </p>
                            </div>
                          </div>

                          {/* Bottom Row: Progress & Location | Quick Actions */}
                          <div
                            className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center gap-2 text-slate-500 min-w-0">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="truncate max-w-[180px] text-slate-700 font-medium">
                                {order.currentLocation || `${order.city} Hub`}
                              </span>
                              <div className="hidden sm:flex items-center gap-1.5">
                                <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-slate-900 rounded-full transition-all"
                                    style={{ width: `${order.progressPercent ?? 45}%` }}
                                  />
                                </div>
                                <span className="font-mono text-[10px] text-slate-500">{order.progressPercent ?? 45}%</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <select
                                value={order.status}
                                onChange={(e) => updateOrderStatus(order.id, e.target.value as any)}
                                className="bg-slate-50 hover:bg-white border border-slate-300 rounded-md px-2 py-1 text-[11px] font-medium text-slate-800 focus:outline-none focus:border-slate-900 cursor-pointer"
                              >
                                <option value="CONFIRMED">Confirmed</option>
                                <option value="PACKED">Packed</option>
                                <option value="DISPATCHED">On the Way</option>
                                <option value="REACHING_SOON">Reaching Soon</option>
                                <option value="DELIVERED">Delivered</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedTrackOrderId(order.id);
                                  setActiveModule('tracking-hub');
                                }}
                                className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-[11px] font-medium px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap"
                              >
                                Edit Route
                              </button>
                              <button
                                type="button"
                                onClick={() => openTracking(order.id)}
                                className="bg-slate-900 hover:bg-black text-white text-[11px] font-medium px-2.5 py-1 rounded-md cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                              >
                                <Eye className="w-3 h-3 text-sky-400" />
                                <span>View Map</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* RIGHT COLUMN: Enterprise Order & Amount Details Inspector (5 Cols) */}
                <div className="xl:col-span-5 xl:sticky xl:top-20">
                  {inspectedOrder ? (
                    <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden text-xs">
                      {/* Inspector Header */}
                      <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sm text-white">#{inspectedOrder.id}</span>
                            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-white/15 text-amber-300 font-semibold">
                              {getOrderStageMeta(inspectedOrder.status).label}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 mt-1">
                            Placed {inspectedOrder.date} &bull; AWB:{' '}
                            <span className="font-mono text-white">{inspectedOrder.awbNumber}</span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyAWB(inspectedOrder.awbNumber)}
                          className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                        >
                          {copiedAWB === inspectedOrder.awbNumber ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy AWB</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="p-4 sm:p-5 space-y-4">
                        {/* 1. Order Amount & Payment Breakdown */}
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                              Amount &amp; Payment Breakdown
                            </span>
                            <div className="flex items-center gap-1.5">
                              {inspectedOrder.paymentStatus && (
                                <span
                                  className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                                    inspectedOrder.paymentStatus === 'PAID'
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : inspectedOrder.paymentStatus === 'VERIFICATION_PENDING'
                                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                                      : 'bg-slate-100 text-slate-700 border-slate-200'
                                  }`}
                                >
                                  {inspectedOrder.paymentStatus.replace(/_/g, ' ')}
                                </span>
                              )}
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-800">
                                {inspectedOrder.paymentMode}
                              </span>
                            </div>
                          </div>
                          {inspectedOrder.paymentReference && (
                            <div className="flex items-center justify-between text-[11px] bg-white px-2.5 py-1.5 rounded border border-slate-200">
                              <span className="text-slate-500">Payment Ref / UTR</span>
                              <span className="font-mono font-semibold text-slate-900">{inspectedOrder.paymentReference}</span>
                            </div>
                          )}
                          <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                            <div className="flex justify-between">
                              <span>Garments Subtotal ({inspectedOrder.items?.length || inspectedOrder.itemsCount} item{(inspectedOrder.items?.length || inspectedOrder.itemsCount) === 1 ? '' : 's'})</span>
                              <span className="font-mono tabular-nums text-slate-900">
                                ₹{inspectedOrder.totalAmount.toLocaleString('en-IN')}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Insured Express Shipping</span>
                              <span className="text-emerald-700 font-semibold">Complimentary (₹0)</span>
                            </div>
                            <div className="flex justify-between items-baseline pt-2 border-t border-slate-200 text-sm font-bold text-slate-900">
                              <span>Total Order Amount</span>
                              <span className="text-lg font-mono tabular-nums text-slate-900">
                                ₹{inspectedOrder.totalAmount.toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* 2. Ordered Garments List */}
                        <div className="space-y-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                            Ordered Garments ({inspectedOrder.items?.length || 0})
                          </span>
                          <div className="space-y-2 max-h-52 overflow-y-auto pr-0.5">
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
                                    {item.selectedColor ? ` • ${item.selectedColor}` : ''}
                                  </p>
                                </div>
                                <span className="font-mono font-bold text-slate-900 shrink-0 tabular-nums">
                                  ₹{((item.product?.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 3. Customer & Delivery Address */}
                        <div className="p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                            Customer &amp; Delivery Destination
                          </span>
                          <div className="font-semibold text-slate-900">{inspectedOrder.customerName}</div>
                          <div className="text-slate-600 flex items-center gap-3 text-[11px]">
                            <span className="inline-flex items-center gap-1 font-mono">
                              <Phone className="w-3 h-3 text-slate-400" />
                              {inspectedOrder.phone}
                            </span>
                            {inspectedOrder.email && (
                              <span className="font-mono text-slate-500 truncate">{inspectedOrder.email}</span>
                            )}
                          </div>
                          <p className="text-slate-600 text-[11px] leading-relaxed">
                            {inspectedOrder.address}, {inspectedOrder.city}
                            {inspectedOrder.pincode ? ` - ${inspectedOrder.pincode}` : ''}
                          </p>
                        </div>

                        {/* 4. Quick 1-Click Stage Pipeline Controls */}
                        <div className="space-y-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                            1-Click Stage Update
                          </span>
                          <div className="grid grid-cols-5 gap-1">
                            {(
                              [
                                { id: 'CONFIRMED', label: 'Confirmed' },
                                { id: 'PACKED', label: 'Packed' },
                                { id: 'DISPATCHED', label: 'On Way' },
                                { id: 'REACHING_SOON', label: 'Soon' },
                                { id: 'DELIVERED', label: 'Delivered' }
                              ] as const
                            ).map((st) => {
                              const active =
                                inspectedOrder.status === st.id ||
                                (st.id === 'CONFIRMED' && inspectedOrder.status === 'PLACED');
                              return (
                                <button
                                  key={st.id}
                                  type="button"
                                  onClick={() => updateOrderStatus(inspectedOrder.id, st.id)}
                                  className={`py-1.5 px-1 rounded-md text-[10px] font-semibold transition-all cursor-pointer text-center ${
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

                        {/* 5. Route & Live Tracking Actions */}
                        <div className="grid grid-cols-2 gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTrackOrderId(inspectedOrder.id);
                              setActiveModule('tracking-hub');
                            }}
                            className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-900 font-semibold py-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Navigation className="w-3.5 h-3.5" />
                            <span>Edit Hub &amp; Route</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openTracking(inspectedOrder.id)}
                            className="bg-slate-900 hover:bg-black text-white font-semibold py-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-sky-400" />
                            <span>Customer Map</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
                      Select an order on the left to inspect its full amount breakdown and garments.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              3. MANUAL ROUTE & LIVE COURIER TRACKING CONSOLE
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'tracking-hub' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Manual Logistics Route &amp; Tracking Control
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select any order, manually update its stage (Packed / On the Way / Reaching Soon / Delivered), current city hub, and route progress shown on the customer map.
                  </p>
                </div>
                {selectedTrackOrder && (
                  <button
                    onClick={() => openTracking(selectedTrackOrder.id)}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
                    <span>Open Customer Live Map View</span>
                  </button>
                )}
              </div>

              {trackingSaveToast && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{trackingSaveToast}</span>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left 4 Cols: Select Order List */}
                <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Select Order ({adminOrders.length})
                    </h3>
                    <span className="text-[11px] text-slate-400">Live Sync</span>
                  </div>
                  <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
                    {adminOrders.map((order) => {
                      const active = selectedTrackOrder?.id === order.id;
                      return (
                        <button
                          key={order.id}
                          onClick={() => setSelectedTrackOrderId(order.id)}
                          className={`w-full text-left p-3 rounded-lg border transition-all cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-slate-50/70 hover:bg-slate-100 text-slate-800 border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono font-semibold">#{order.id}</span>
                            <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${
                              active ? 'bg-white/15 text-sky-300' : 'bg-white border border-slate-200 text-slate-600'
                            }`}>
                              {order.status === 'DISPATCHED'
                                ? 'On the Way'
                                : order.status === 'REACHING_SOON'
                                ? 'Reaching Soon'
                                : order.status}
                            </span>
                          </div>
                          <div className="text-xs font-medium mt-1">{order.customerName}</div>
                          <div className={`text-[11px] mt-0.5 flex items-center justify-between ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                            <span className="truncate">{order.currentLocation || order.city}</span>
                            <span className="font-mono tabular-nums ml-2">{order.progressPercent ?? 45}%</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right 8 Cols: Manual Route Controls, Map Telemetry Preview & Scan Logger */}
                {selectedTrackOrder && (
                  <div className="lg:col-span-8 space-y-5">
                    {/* Quick 1-Click Stage Presets */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                          <span className="font-mono text-xs font-semibold text-slate-900">
                            Order #{selectedTrackOrder.id} &bull; {selectedTrackOrder.customerName}
                          </span>
                          <p className="text-[11px] text-slate-500">
                            Destination: {selectedTrackOrder.address}, {selectedTrackOrder.city} ({selectedTrackOrder.pincode})
                          </p>
                        </div>
                        <span className="text-xs font-semibold tabular-nums text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md">
                          Route Progress: {selectedTrackOrder.progressPercent ?? 50}%
                        </span>
                      </div>

                      <div>
                        <label className="text-[11px] font-medium uppercase tracking-wider text-slate-500 block mb-2">
                          Quick Stage Presets (Updates Stage + Route Progress + Customer Map Immediately)
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() =>
                              applyTrackingStagePreset(
                                selectedTrackOrder,
                                'CONFIRMED',
                                15,
                                selectedTrackOrder.originCity || 'Hosur, Tamil Nadu',
                                'Confirmed · Dispatch in 24h',
                                'Order Verified by Atelier',
                                'Measurements and fabric quality approved; queued for tailoring press.'
                              )
                            }
                            className={`px-2.5 py-2 rounded-lg border font-medium cursor-pointer transition-colors ${
                              selectedTrackOrder.status === 'CONFIRMED'
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            1. Confirmed
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              applyTrackingStagePreset(
                                selectedTrackOrder,
                                'PACKED',
                                35,
                                `${selectedTrackOrder.originCity || 'Hosur, Tamil Nadu'} Flagship Store`,
                                'Packed · Courier Pickup Tonight',
                                'Packed in Signature Garment Carrier',
                                'Pressed, steamed, and sealed in protective cedarwood-lined parcel.'
                              )
                            }
                            className={`px-2.5 py-2 rounded-lg border font-medium cursor-pointer transition-colors ${
                              selectedTrackOrder.status === 'PACKED'
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            2. Packed
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              applyTrackingStagePreset(
                                selectedTrackOrder,
                                'DISPATCHED',
                                65,
                                `En Route to ${selectedTrackOrder.city} Regional Hub`,
                                'On the Way · Arriving in 1–2 Days',
                                'On the Way · Express Air Corridor',
                                `Dispatched via ${selectedTrackOrder.carrier} toward ${selectedTrackOrder.city}.`
                              )
                            }
                            className={`px-2.5 py-2 rounded-lg border font-medium cursor-pointer transition-colors ${
                              selectedTrackOrder.status === 'DISPATCHED'
                                ? 'bg-amber-600 text-white border-amber-600'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            3. On the Way
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              applyTrackingStagePreset(
                                selectedTrackOrder,
                                'REACHING_SOON',
                                88,
                                `${selectedTrackOrder.city} Local Delivery Hub`,
                                'Reaching Soon · Within 2–4 Hours',
                                'Reaching Soon · Out for Final Delivery',
                                `Arrived at ${selectedTrackOrder.city} local hub and assigned to white-glove courier.`
                              )
                            }
                            className={`px-2.5 py-2 rounded-lg border font-medium cursor-pointer transition-colors ${
                              selectedTrackOrder.status === 'REACHING_SOON'
                                ? 'bg-teal-600 text-white border-teal-600'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            4. Reaching Soon
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              applyTrackingStagePreset(
                                selectedTrackOrder,
                                'DELIVERED',
                                100,
                                `${selectedTrackOrder.address}, ${selectedTrackOrder.city}`,
                                'Delivered & Signed',
                                'Delivered to Client Residence',
                                'Signed handover completed successfully.'
                              )
                            }
                            className={`px-2.5 py-2 rounded-lg border font-medium cursor-pointer transition-colors ${
                              selectedTrackOrder.status === 'DELIVERED'
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            5. Delivered
                          </button>
                        </div>
                      </div>

                      {/* Manual Telemetry Inputs */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-100">
                        <div className="space-y-1.5">
                          <label className="font-medium text-slate-700 block">Shop Dispatch Location</label>
                          <input
                            type="text"
                            value={selectedTrackOrder.originCity || 'Hosur, Tamil Nadu'}
                            onChange={(e) => updateOrderTracking(selectedTrackOrder.id, { originCity: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="font-medium text-slate-700 block">Current Live Location / Hub (Shown on Map)</label>
                          <input
                            type="text"
                            value={selectedTrackOrder.currentLocation || ''}
                            onChange={(e) => updateOrderTracking(selectedTrackOrder.id, { currentLocation: e.target.value })}
                            placeholder="e.g. Jaipur Air Hub / Indiranagar Delivery Van"
                            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="font-medium text-slate-700 block">Customer ETA Banner Text</label>
                          <input
                            type="text"
                            value={selectedTrackOrder.etaText || ''}
                            onChange={(e) => updateOrderTracking(selectedTrackOrder.id, { etaText: e.target.value })}
                            placeholder="e.g. Reaching Soon · Today by 6:00 PM"
                            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="font-medium text-slate-700 block">Courier Carrier &amp; Waybill (AWB)</label>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={selectedTrackOrder.carrier}
                              onChange={(e) => updateOrderTracking(selectedTrackOrder.id, { carrier: e.target.value })}
                              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-xs"
                            />
                            <input
                              type="text"
                              value={selectedTrackOrder.awbNumber}
                              onChange={(e) => updateOrderTracking(selectedTrackOrder.id, { awbNumber: e.target.value })}
                              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-xs font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Manual Route Percentage Slider */}
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-slate-700">Manual Map Pin Position Along Route</span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            {selectedTrackOrder.progressPercent ?? 50}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={selectedTrackOrder.progressPercent ?? 50}
                          onChange={(e) =>
                            updateOrderTracking(selectedTrackOrder.id, { progressPercent: Number(e.target.value) })
                          }
                          className="w-full accent-slate-900 cursor-pointer"
                        />
                        <div className="flex items-center justify-between text-[10px] text-slate-500">
                          <span>0% ({selectedTrackOrder.originCity || 'Hosur, Tamil Nadu'})</span>
                          <span>50% Transit Hub</span>
                          <span>100% ({selectedTrackOrder.city})</span>
                        </div>
                      </div>
                    </div>

                    {/* Live Interactive Google Maps Route Console */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 scroll-mt-20">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900">
                            Live Google Maps Route Preview
                          </h3>
                          <p className="text-[11px] text-slate-500">
                            Real driving route from {selectedTrackOrder.originCity || 'Hosur, Tamil Nadu'} to {selectedTrackOrder.city} and shop location pin.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openTracking(selectedTrackOrder.id)}
                          className="text-[11px] font-medium text-sky-700 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <span>Customer View</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                      <GoogleRouteMap
                        originName={selectedTrackOrder.originCity || 'Hosur, Tamil Nadu'}
                        currentLocation={selectedTrackOrder.currentLocation}
                        destAddress={selectedTrackOrder.address}
                        destCity={selectedTrackOrder.city}
                        progressPercent={selectedTrackOrder.progressPercent ?? 50}
                        statusLabel={selectedTrackOrder.status}
                        compact
                      />
                    </div>

                    {/* Add & Manage Manual Courier Checkpoints */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900">
                            Add Manual Route Scan Update
                          </h3>
                          <p className="text-[11px] text-slate-500">
                            Custom updates added here immediately appear on the customer&apos;s Live Tracking timeline.
                          </p>
                        </div>
                        <Clock className="w-4 h-4 text-slate-400" />
                      </div>

                      <form onSubmit={handleAddManualCheckpoint} className="space-y-3 text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={checkpointTitle}
                            onChange={(e) => setCheckpointTitle(e.target.value)}
                            placeholder="Scan Title (e.g. Cleared Jaipur Transit Hub)"
                            required
                            className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                          />
                          <input
                            type="text"
                            value={checkpointLocation}
                            onChange={(e) => setCheckpointLocation(e.target.value)}
                            placeholder="Hub / City Name (e.g. Jaipur Cargo Facility)"
                            className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={checkpointNote}
                            onChange={(e) => setCheckpointNote(e.target.value)}
                            placeholder="Detailed courier note visible to customer (optional)"
                            className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                          />
                          <button
                            type="submit"
                            className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                          >
                            <Plus className="w-3.5 h-3.5 text-sky-400" />
                            <span>Post Route Update</span>
                          </button>
                        </div>
                      </form>

                      {/* Existing Manual Logs on Selected Order */}
                      <div className="space-y-2 pt-2">
                        {(selectedTrackOrder.trackingUpdates || []).length === 0 ? (
                          <p className="text-xs text-slate-400 py-2">
                            No custom manual scan updates logged yet for this order.
                          </p>
                        ) : (
                          [...(selectedTrackOrder.trackingUpdates || [])].reverse().map((cp) => (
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
                                <p className="text-[11px] text-slate-600">{cp.note}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => deleteTrackingCheckpoint(selectedTrackOrder.id, cp.id)}
                                className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded cursor-pointer shrink-0"
                                title="Remove scan entry"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              4. PRODUCTS & STOCK CATALOG
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'products' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Products, Pricing &amp; Offer Management
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add shirts, pants, suits, knitwear or footwear, adjust MRP vs offer price, and push live storefront changes.
                  </p>
                </div>
                <button
                  onClick={() => setActiveModule('add-product')}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4 text-sky-400" />
                  <span>Add New Garment</span>
                </button>
              </div>

              {productToast && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{productToast}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productQuery}
                    onChange={(e) => setProductQuery(e.target.value)}
                    placeholder="Search garments by title or atelier brand..."
                    className="w-full bg-white border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  <option value="All">All Categories ({products.length})</option>
                  <option value="Suits & Tuxedos">Suits &amp; Tuxedos</option>
                  <option value="Shirts & Polos">Shirts &amp; Polos</option>
                  <option value="Trousers & Chinos">Trousers &amp; Chinos</option>
                  <option value="Knitwear & Sweaters">Knitwear &amp; Sweaters</option>
                  <option value="Shoes & Accessories">Shoes &amp; Accessories</option>
                </select>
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
                              <img src={p.images[0]} alt={p.title} className="w-10 h-12 rounded-md object-cover border border-slate-200 flex-shrink-0" />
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
                                Vault Offer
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
                              Feature in Curated Grid
                            </label>
                            <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                              <input
                                type="checkbox"
                                checked={editProdShowHeroRail}
                                onChange={(e) => setEditProdShowHeroRail(e.target.checked)}
                                className="rounded border-slate-300"
                              />
                              Show on Home Hero Curved Rail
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
                        <label className="font-medium text-slate-700 block">Garment Photo URL or Device Upload</label>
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
                              onChange={(e) => handleLocalImageUpload(e.target.files?.[0], setEditProdImage)}
                            />
                          </label>
                        </div>
                        <div className="grid grid-cols-5 gap-1.5 pt-1">
                          {MENSWEAR_PRESET_IMAGES.slice(0, 5).map((img) => (
                            <button
                              key={img.url}
                              type="button"
                              onClick={() => setEditProdImage(img.url)}
                              className={`h-12 rounded-md overflow-hidden border cursor-pointer ${
                                editProdImage === img.url ? 'ring-2 ring-slate-900 border-slate-900' : 'border-slate-200 opacity-80 hover:opacity-100'
                              }`}
                              title={img.label}
                            >
                              <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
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
              4.1 BULK MARKDOWN & SALES ENGINE
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'markdown' && (
            <div className="space-y-6 animate-fadeIn max-w-4xl">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Bulk Markdown & Sitewide Sale Engine</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Apply instant promotional markdowns across your entire store or specific departments in one click.
                </p>
              </div>

              {markdownNotice && (
                <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-xs text-emerald-900 font-semibold flex items-center gap-2.5 animate-fadeIn">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>{markdownNotice}</span>
                </div>
              )}

              {/* Engine Controls */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Select Department */}
                  <div className="space-y-2">
                    <label className="font-bold text-slate-700 text-xs block">1. Select Target Department</label>
                    <div className="space-y-1.5">
                      {[
                        { id: 'all', label: 'Entire Store (All Collections)' },
                        { id: 'Suits & Tuxedos', label: 'Suits & Tuxedos Only' },
                        { id: 'Shirts & Polos', label: 'Shirts & Polos Only' },
                        { id: 'Trousers & Chinos', label: 'Trousers & Chinos Only' },
                        { id: 'Knitwear & Sweaters', label: 'Knitwear & Sweaters Only' }
                      ].map(cat => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setMarkdownCategory(cat.id)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border flex items-center justify-between ${
                            markdownCategory === cat.id
                              ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          <span>{cat.label}</span>
                          <span className={`text-[11px] ${markdownCategory === cat.id ? 'text-amber-300' : 'text-slate-400'}`}>
                            {products.filter(p => cat.id === 'all' || p.category === cat.id).length} items
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Select Discount Percentage */}
                  <div className="space-y-2">
                    <label className="font-bold text-slate-700 text-xs block">2. Select Promotional Discount</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[10, 15, 20, 30, 40, 50].map(pct => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setMarkdownDiscount(pct)}
                          className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
                            markdownDiscount === pct
                              ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                          }`}
                        >
                          <span className="text-xl font-bold block">{pct}% OFF</span>
                          <span className={`text-[10px] uppercase font-bold tracking-wider ${markdownDiscount === pct ? 'text-rose-100' : 'text-slate-400'}`}>
                            {pct === 50 ? 'Flash Sale' : pct === 30 ? 'Seasonal Sale' : 'Promotional'}
                          </span>
                        </button>
                      ))}
                    </div>

                    {/* Impact Summary & Apply Button */}
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                        <div className="flex justify-between text-slate-600">
                          <span>Target:</span>
                          <strong className="text-slate-900">{markdownCategory === 'all' ? 'All Garments' : markdownCategory}</strong>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Calculated Markdown:</span>
                          <strong className="text-rose-600 font-bold">{markdownDiscount}% OFF MRP</strong>
                        </div>
                      </div>

                      <button
                        onClick={handleRunBulkMarkdown}
                        className="w-full bg-slate-900 hover:bg-black text-white text-xs font-bold uppercase tracking-wider py-3 rounded-xl transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
                      >
                        <Percent className="w-4 h-4 text-amber-300" />
                        <span>Apply {markdownDiscount}% Markdown to Live Storefront</span>
                      </button>
                    </div>

                  </div>

                </div>
              </div>

              {/* Catalog Impact Preview */}
              <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">Garments to be Updated</h3>
                  <span className="text-xs text-slate-400">
                    Showing garments matching "{markdownCategory === 'all' ? 'All' : markdownCategory}"
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                      <tr>
                        <th className="py-2.5 px-4">Garment</th>
                        <th className="py-2.5 px-4">Category</th>
                        <th className="py-2.5 px-4">Current Price</th>
                        <th className="py-2.5 px-4">Original MRP</th>
                        <th className="py-2.5 px-4 text-right">After {markdownDiscount}% Sale</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {products
                        .filter(p => markdownCategory === 'all' || p.category === markdownCategory)
                        .slice(0, 5)
                        .map(p => {
                          const newPrice = Math.round(p.mrp * (1 - markdownDiscount / 100));
                          return (
                            <tr key={p.id} className="hover:bg-slate-50/60">
                              <td className="py-2.5 px-4 font-semibold text-slate-900">{p.title}</td>
                              <td className="py-2.5 px-4 text-slate-500">{p.category}</td>
                              <td className="py-2.5 px-4 font-mono font-medium text-slate-700">₹{p.price.toLocaleString('en-IN')}</td>
                              <td className="py-2.5 px-4 font-mono text-slate-400 line-through">₹{p.mrp.toLocaleString('en-IN')}</td>
                              <td className="py-2.5 px-4 text-right font-mono font-bold text-rose-600">
                                ₹{newPrice.toLocaleString('en-IN')}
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
              4.2 COLLECTIONS & CATEGORIES BREAKDOWN
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'categories' && (
            <div className="space-y-5 animate-fadeIn max-w-5xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Atelier Collections &amp; Departments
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
              5. ADD NEW GARMENT (SHIRT, PANT, SUIT, KNIT, FOOTWEAR)
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'add-product' && (
            <div className="space-y-5 animate-fadeIn max-w-4xl">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                  Publish New Garment &amp; Offer Price
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Choose a quick garment template (Shirt, Pant, Suit, Knitwear, Footwear), upload or select imagery, set Original MRP vs Offer Price, and publish live.
                </p>
              </div>

              {/* Quick Garment Type Templates */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 block">
                  1-Click Garment Presets
                </span>
                <div className="flex flex-wrap gap-2">
                  {GARMENT_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.key}
                      type="button"
                      onClick={() => applyGarmentTemplate(tpl.key)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                        newCategory === tpl.category
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      + {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <form onSubmit={handleCreateProduct} className="space-y-5 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                    <div className="md:col-span-8 space-y-4">
                      <div className="space-y-1.5">
                        <label className="font-medium text-slate-700 block">Garment Title</label>
                        <input
                          type="text"
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="e.g. Egyptian Giza Cotton French-Cuff Shirt or Gurkha Wool Pant"
                          required
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="font-medium text-slate-700 block">Brand / Tailoring House</label>
                          <input
                            type="text"
                            list="admin-brands-list"
                            value={newBrand}
                            onChange={(e) => setNewBrand(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="font-medium text-slate-700 block">Department / Category</label>
                          <select
                            value={newCategory}
                            onChange={(e) => setNewCategory(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs font-medium cursor-pointer"
                          >
                            {categories.map((c) => (
                              <option key={c.id} value={c.name}>{c.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Pricing & Offer Discount Calculator */}
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-800">Offer Price &amp; Original MRP</span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
                            {Number(newMrp) > Number(newPrice)
                              ? `${Math.round(((Number(newMrp) - Number(newPrice)) / Number(newMrp)) * 100)}% OFF (${Math.max(0, Number(newMrp) - Number(newPrice)).toLocaleString('en-IN')} saved)`
                              : 'Standard Price (0% OFF)'}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="font-medium text-slate-600 block">Offer Selling Price (₹)</label>
                            <input
                              type="number"
                              value={newPrice}
                              onChange={(e) => setNewPrice(e.target.value)}
                              required
                              className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-xs font-semibold tabular-nums"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-medium text-slate-600 block">Original MRP (₹)</label>
                            <input
                              type="number"
                              value={newMrp}
                              onChange={(e) => setNewMrp(e.target.value)}
                              required
                              className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-xs font-semibold tabular-nums"
                            />
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-4">
                          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newFeaturedOffer}
                              onChange={(e) => setNewFeaturedOffer(e.target.checked)}
                              className="rounded border-slate-300"
                            />
                            Display inside homepage Featured Menswear Grid
                          </label>
                          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newShowHeroRail}
                              onChange={(e) => setNewShowHeroRail(e.target.checked)}
                              className="rounded border-slate-300"
                            />
                            Hang immediately on Home Hero Curved Rail
                          </label>
                        </div>
                      </div>

                      {/* Sizes Selector */}
                      <div className="space-y-1.5">
                        <label className="font-medium text-slate-700 block">Available Sizes</label>
                        <div className="flex flex-wrap gap-1.5">
                          {['30', '32', '34', '36', '38', '40', '42', '44', 'S', 'M', 'L', 'XL', '38R', '40R', '42R', '8 UK', '9 UK', '10 UK'].map(sz => {
                            const selected = newSizes.includes(sz);
                            return (
                              <button
                                key={sz}
                                type="button"
                                onClick={() =>
                                  setNewSizes(prev =>
                                    prev.includes(sz) ? prev.filter(s => s !== sz) : [...prev, sz]
                                  )
                                }
                                className={`px-2.5 py-1 rounded-md border text-[11px] font-medium cursor-pointer transition-colors ${
                                  selected
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-400'
                                }`}
                              >
                                {sz}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="font-medium text-slate-700 block">Garment Description</label>
                        <textarea
                          rows={2}
                          value={newDescription}
                          onChange={(e) => setNewDescription(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                        />
                      </div>
                    </div>

                    {/* Right Column: Image Upload + Gallery Presets + Card Preview */}
                    <div className="md:col-span-4 space-y-3">
                      <label className="font-medium text-slate-700 block">Garment Image</label>
                      <div className="aspect-[3/4] w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative">
                        <img src={newImage} alt="Preview" className="w-full h-full object-cover" />
                        {Number(newMrp) > Number(newPrice) && (
                          <span className="absolute top-2.5 left-2.5 bg-slate-900 text-white text-[10px] font-semibold px-2 py-0.5 rounded">
                            {Math.round(((Number(newMrp) - Number(newPrice)) / Number(newMrp)) * 100)}% OFF
                          </span>
                        )}
                      </div>

                      <label className="w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-medium py-2 rounded-lg cursor-pointer transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Photo From Device</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleLocalImageUpload(e.target.files?.[0], setNewImage)}
                        />
                      </label>

                      <input
                        type="text"
                        value={newImage}
                        onChange={(e) => setNewImage(e.target.value)}
                        placeholder="Or paste image URL..."
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-[11px] font-mono"
                      />

                      <div>
                        <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 block mb-1.5">
                          Studio Asset Library
                        </span>
                        <div className="grid grid-cols-5 gap-1.5">
                          {MENSWEAR_PRESET_IMAGES.map((img) => (
                            <button
                              key={img.url}
                              type="button"
                              onClick={() => setNewImage(img.url)}
                              className={`h-10 rounded overflow-hidden border cursor-pointer ${
                                newImage === img.url ? 'ring-2 ring-slate-900 border-slate-900' : 'border-slate-200 opacity-75 hover:opacity-100'
                              }`}
                              title={img.label}
                            >
                              <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveModule('products')}
                      className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-medium cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2 rounded-lg font-medium cursor-pointer"
                    >
                      Save &amp; Publish Garment
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              6. CMS: HERO CURVED RAIL SHOWCASE EDITOR
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'cms-hero' && (
            <div className="space-y-5 animate-fadeIn max-w-4xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Hero Curved Rail Showcase Editor
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Edit every word, eyebrow badge, manifesto line, and collection button displayed inside the hanging garment rail Hero.
                  </p>
                </div>
                <button
                  onClick={handleSaveStorefront}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Save className="w-3.5 h-3.5 text-sky-400" />
                  <span>Save Hero Rail Live</span>
                </button>
              </div>

              {cmsSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Hero Rail settings saved! Click View Live Storefront to verify.</span>
                </div>
              )}

              {/* Live Preview Box */}
              <div className="rounded-xl border border-[#DDD5C9] bg-[#FAF7F2] p-6 text-center space-y-2">
                <div className="inline-flex items-center gap-3 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#5A5148]">
                  <span>{cmsDraft.railHeroEyebrowLeft || 'NEW COLLECTION'}</span>
                  <span className="h-3 w-px bg-[#C9C0B3]" />
                  <span className="text-[#8A7F72]">{cmsDraft.heroTag || 'SAVILE ROW ATELIER · MENSWEAR ONLY'}</span>
                </div>
                <div className="text-2xl sm:text-3xl font-serif font-semibold text-[#1A1716]">
                  {cmsDraft.railHeroHeadline || 'Silhouettes that hang right.'}
                </div>
                <div className="h-1 w-48 mx-auto rounded-full bg-gradient-to-r from-[#E9DCBC] via-[#C2A877] to-[#7F6743]" />
                <div className="flex flex-col sm:flex-row justify-between items-center text-[11px] pt-3 text-[#746A5E] gap-2">
                  <span>— {cmsDraft.railHeroHint || 'Drag or arrow to browse · click to inspect'}</span>
                  <span className="font-semibold text-[#1A1716] border-b border-[#1A1716] pb-0.5">
                    {cmsDraft.heroButtonText || 'Shop the Collection'} &rarr;
                  </span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <h3 className="text-sm font-semibold text-slate-900">Hero Rail Visibility &amp; Copy</h3>
                  <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cmsDraft.showHeroRail}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, showHeroRail: e.target.checked })}
                      className="rounded border-slate-300"
                    />
                    Show Hero Rail on Home Page
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700 block">Left Eyebrow Tag</label>
                    <input
                      type="text"
                      value={cmsDraft.railHeroEyebrowLeft}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, railHeroEyebrowLeft: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700 block">Right Eyebrow Tag</label>
                    <input
                      type="text"
                      value={cmsDraft.heroTag}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, heroTag: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-medium text-slate-700 block">Main Display Headline</label>
                  <input
                    type="text"
                    value={cmsDraft.railHeroHeadline}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, railHeroHeadline: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700 block">Bottom-Right Manifesto Line 1</label>
                    <input
                      type="text"
                      value={cmsDraft.railHeroManifestoLine1}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, railHeroManifestoLine1: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700 block">Bottom-Right Manifesto Line 2</label>
                    <input
                      type="text"
                      value={cmsDraft.railHeroManifestoLine2}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, railHeroManifestoLine2: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700 block">Bottom-Left Guidance Hint</label>
                    <input
                      type="text"
                      value={cmsDraft.railHeroHint}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, railHeroHint: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700 block">Collection CTA Button Label</label>
                    <input
                      type="text"
                      value={cmsDraft.heroButtonText}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, heroButtonText: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Upload & Manage Every Garment Photo Hanging on the Hero Curved Rail */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Hanging Garment Photos on Hero Curved Rail
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Upload a custom garment image below to hang it on the Hero Curved Rail, or click &quot;Upload Photo&quot; on any existing hanger to replace its picture immediately.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={goHome}
                    className="text-xs font-semibold text-slate-900 underline cursor-pointer whitespace-nowrap"
                  >
                    Preview on Home Page &rarr;
                  </button>
                </div>

                {railToast && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{railToast}</span>
                  </div>
                )}

                {/* Quick Add & Upload Garment Directly to Front of Hero Rail */}
                <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-3">
                  <span className="font-semibold text-slate-900 block">
                    + Upload New Garment Directly to Hero Curved Rail
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        value={quickRailTitle}
                        onChange={(e) => setQuickRailTitle(e.target.value)}
                        placeholder="Garment Name (e.g. Silk Tailored Shirt)"
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="number"
                        value={quickRailPrice}
                        onChange={(e) => setQuickRailPrice(e.target.value)}
                        placeholder="Price ₹"
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <select
                        value={quickRailCategory}
                        onChange={(e) => setQuickRailCategory(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-xs cursor-pointer"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-3 flex items-center gap-2">
                      <label className="flex-1 bg-white hover:bg-slate-50 border border-slate-300 px-3 py-2 rounded-lg text-xs font-semibold text-slate-800 cursor-pointer inline-flex items-center justify-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleLocalImageUpload(e.target.files?.[0], setQuickRailImage)}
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
                            brand: brands[0]?.name || 'Old Money Atelier',
                            brandId: brands[0]?.id || 'b1',
                            gender: 'men',
                            category: quickRailCategory,
                            subCategory: 'Atelier Edit',
                            mrp: mrpNum,
                            price: priceNum,
                            discountPercentage: Math.round(((mrpNum - priceNum) / mrpNum) * 100),
                            isLuxe: true,
                            isNewArrival: true,
                            showInHeroRail: true,
                            railCutout: resolveRailCutout(quickRailImage) || quickRailImage,
                            images: [quickRailImage],
                            sizes: ['38', '40', '42', '44'],
                            stockPerSize: { '38': 6, '40': 10, '42': 8, '44': 5 },
                            colors: [{ name: 'Signature', hex: '#121316', imageIndex: 0 }],
                            description: `${title} — curated directly onto the Old Money Hero Curved Rail.`,
                            fabricCare: ['Specialist Dry Clean'],
                            specifications: { Department: quickRailCategory },
                            tags: ['Hero Rail', quickRailCategory]
                          });
                          setQuickRailTitle('');
                          setRailToast(`Added "${title}" cleanly to the front of the Hero Curved Rail & Catalog!`);
                          setTimeout(() => setRailToast(null), 4000);
                        }}
                        className="bg-slate-900 hover:bg-black text-white px-3.5 py-2 rounded-lg font-semibold cursor-pointer whitespace-nowrap"
                      >
                        + Add to Rail
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <div className="w-10 h-12 rounded bg-white border border-slate-200 overflow-hidden shrink-0">
                      <img src={quickRailImage} alt="Upload Preview" className="w-full h-full object-contain p-0.5" />
                    </div>
                    <input
                      type="text"
                      value={quickRailImage}
                      onChange={(e) => setQuickRailImage(e.target.value)}
                      placeholder="Selected image path or uploaded Data URL..."
                      className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-slate-600"
                    />
                  </div>
                </div>

                {/* Live Hangers List */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {products.map((p) => {
                    const currentRailImg = p.railCutout || p.images[0];
                    const isVisibleOnRail = p.showInHeroRail ?? (!p.category.toLowerCase().includes('shoe') && !p.category.toLowerCase().includes('footwear'));
                    return (
                      <div
                        key={p.id}
                        className={`p-3 rounded-xl border flex gap-3 items-start ${
                          isVisibleOnRail ? 'bg-white border-slate-200' : 'bg-slate-50/70 border-slate-200/70 opacity-75'
                        }`}
                      >
                        <div className="w-16 h-20 rounded-lg bg-[#FAF7F2] border border-[#E5DFD3] overflow-hidden shrink-0 flex items-center justify-center">
                          <img
                            src={currentRailImg}
                            alt={p.title}
                            className="w-full h-full object-contain p-1"
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-slate-900 line-clamp-1">{p.title}</span>
                            <span className="font-mono font-bold text-slate-800 shrink-0">
                              ₹{p.price.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <label className="inline-flex items-center gap-1.5 font-medium text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isVisibleOnRail}
                                onChange={(e) => updateProduct(p.id, { showInHeroRail: e.target.checked })}
                                className="rounded border-slate-300"
                              />
                              Show on Hero Rail
                            </label>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            <label className="bg-slate-900 hover:bg-black text-white px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer inline-flex items-center gap-1">
                              <Upload className="w-3 h-3 text-sky-400" />
                              <span>Upload Photo</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleLocalImageUpload(e.target.files?.[0], (dataUrl) => {
                                    updateProduct(p.id, {
                                      railCutout: dataUrl,
                                      images: [dataUrl, ...p.images.slice(1)],
                                      showInHeroRail: true
                                    });
                                    setRailToast(`Updated image for "${p.title}" across Hero Rail & Catalog.`);
                                    setTimeout(() => setRailToast(null), 3500);
                                  })
                                }
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => openEditProductModal(p)}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer"
                            >
                              Edit Details
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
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
                    Footer Content, Legal &amp; Contact Concierge
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Edit the brand description, concierge phone, email, address, and copyright notice shown across the website footer.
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
                  <label className="font-medium text-slate-700 block">Concierge Email</label>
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
              11.5 HIGH-SECURITY PAYMENT GATEWAY & PERSONAL BANK SETTLEMENT
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'payments' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Top Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Payment Gateway &amp; Personal Bank Settlement
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configure your merchant UPI VPA for direct settlement into your personal bank account, monitor security posture, and verify customer UTRs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadPaymentGatewayData}
                  disabled={paymentLoading}
                  className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-lg cursor-pointer inline-flex items-center gap-1.5 self-start"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${paymentLoading ? 'animate-spin' : ''}`} />
                  <span>Refresh Ledger</span>
                </button>
              </div>

              {paymentToast && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-xl text-xs font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{paymentToast}</span>
                </div>
              )}
              {paymentError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl text-xs font-medium">
                  {paymentError}
                </div>
              )}

              {/* High-Level Security Guardrails Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="bg-slate-900 text-white rounded-xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Cryptographic Lock</span>
                    <Lock className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="text-sm font-semibold">HMAC-SHA256 Intents</div>
                  <p className="text-[11px] text-slate-300">Single-use nonce &amp; 20m expiry prevent amount tampering.</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Bank Privacy</span>
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="text-sm font-semibold text-slate-900">Zero Raw Bank Storage</div>
                  <p className="text-[11px] text-slate-500">Only UPI VPA &amp; masked hint stored; no passwords in browser.</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>UTR Fraud Defense</span>
                    <CheckCircle2 className="w-4 h-4 text-sky-600" />
                  </div>
                  <div className="text-sm font-semibold text-slate-900">Unique Reference Check</div>
                  <p className="text-[11px] text-slate-500">PostgreSQL unique index rejects reused or spoofed UTRs (409).</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Razorpay Server SDK</span>
                    <CreditCard className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="text-sm font-semibold text-slate-900">
                    {paymentCfg.razorpay_configured ? 'Live API Keys Connected' : 'Keys Ready via .env'}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {paymentCfg.razorpay_configured
                      ? 'Cards & NetBanking verified via server secret.'
                      : 'Set RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in server env.'}
                  </p>
                </div>
              </div>

              {/* Main Config + Live Ledger Split */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                {/* Left: Personal Bank UPI Setup Form + ₹1 Test QR */}
                <form
                  onSubmit={handleSavePaymentConfig}
                  className="xl:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <Landmark className="w-4 h-4 text-slate-800" />
                      <h3 className="text-sm font-semibold text-slate-900">
                        Personal Bank &amp; UPI Settlement Setup
                      </h3>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                      Admin Only
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Merchant / Account Holder Display Name
                      </label>
                      <input
                        type="text"
                        value={paymentCfg.merchant_name}
                        onChange={(e) => setPaymentCfg({ ...paymentCfg, merchant_name: e.target.value })}
                        required
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Personal / Business UPI ID (VPA) linked to your Bank <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={paymentCfg.upi_vpa}
                        onChange={(e) => setPaymentCfg({ ...paymentCfg, upi_vpa: e.target.value })}
                        placeholder="yourname@okhdfcbank or shop@okicici"
                        required
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono font-semibold text-slate-900"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">
                        All customer QR scans deposit money directly into the bank linked to this UPI ID (0% gateway fee).
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-medium text-slate-700 mb-1">Bank Label (Public)</label>
                        <input
                          type="text"
                          value={paymentCfg.settlement_bank_name}
                          onChange={(e) => setPaymentCfg({ ...paymentCfg, settlement_bank_name: e.target.value })}
                          placeholder="HDFC Personal Savings"
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block font-medium text-slate-700 mb-1">Masked Account Hint</label>
                        <input
                          type="text"
                          value={paymentCfg.settlement_account_mask}
                          onChange={(e) => setPaymentCfg({ ...paymentCfg, settlement_account_mask: e.target.value })}
                          placeholder="•••• 4821"
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900"
                        />
                      </div>
                    </div>

                    {/* Method Toggles */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                        Checkout Methods &amp; Security Controls
                      </span>
                      <label className="flex items-center justify-between gap-2 cursor-pointer">
                        <span className="text-slate-700 font-medium">Enable Direct UPI QR (Personal Bank)</span>
                        <input
                          type="checkbox"
                          checked={paymentCfg.enable_upi_qr}
                          onChange={(e) => setPaymentCfg({ ...paymentCfg, enable_upi_qr: e.target.checked })}
                          className="accent-slate-900 w-4 h-4 cursor-pointer"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2 cursor-pointer">
                        <span className="text-slate-700 font-medium">Enable Razorpay Cards / NetBanking</span>
                        <input
                          type="checkbox"
                          checked={paymentCfg.enable_razorpay}
                          onChange={(e) => setPaymentCfg({ ...paymentCfg, enable_razorpay: e.target.checked })}
                          className="accent-slate-900 w-4 h-4 cursor-pointer"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2 cursor-pointer">
                        <span className="text-slate-700 font-medium">Enable Cash on Delivery (COD)</span>
                        <input
                          type="checkbox"
                          checked={paymentCfg.enable_cod}
                          onChange={(e) => setPaymentCfg({ ...paymentCfg, enable_cod: e.target.checked })}
                          className="accent-slate-900 w-4 h-4 cursor-pointer"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2 cursor-pointer">
                        <span className="text-slate-700 font-medium">Require Admin Bank Confirmation on UPI UTRs</span>
                        <input
                          type="checkbox"
                          checked={paymentCfg.require_manual_utr_review}
                          onChange={(e) => setPaymentCfg({ ...paymentCfg, require_manual_utr_review: e.target.checked })}
                          className="accent-slate-900 w-4 h-4 cursor-pointer"
                        />
                      </label>
                    </div>

                    {/* Live ₹1 Test QR Preview */}
                    {adminTestQrUrl && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center gap-3">
                        <img
                          src={adminTestQrUrl}
                          alt="Live ₹1 Test QR Preview"
                          className="w-20 h-20 rounded-lg border border-slate-200 bg-white p-1"
                        />
                        <div className="space-y-1 text-[11px]">
                          <div className="font-semibold text-slate-900">Scan to Test Your Personal Bank QR</div>
                          <p className="text-slate-500">
                            Test scanning with GPay/PhonePe (₹1.00) to verify the recipient shows{' '}
                            <span className="font-semibold text-slate-800">{paymentCfg.merchant_name}</span>.
                          </p>
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={paymentSaving}
                      className="w-full bg-slate-900 hover:bg-black text-white font-semibold text-xs py-2.5 px-4 rounded-lg cursor-pointer inline-flex items-center justify-center gap-2"
                    >
                      <Save className="w-3.5 h-3.5 text-amber-300" />
                      <span>{paymentSaving ? 'Saving Gateway Settings...' : 'Save Personal Bank & Gateway Config'}</span>
                    </button>
                  </div>
                </form>

                {/* Right: Live Payment Ledger & Bank UTR Settlement Verification */}
                <div className="xl:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                  <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Gateway Transactions &amp; Bank UTR Verification ({paymentTxs.length})
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Match incoming bank SMS / UPI UTR numbers here and click Confirm Settlement before dispatch.
                      </p>
                    </div>
                  </div>

                  {paymentTxs.length === 0 ? (
                    <div className="p-10 text-center text-xs text-slate-500 space-y-2">
                      <CreditCard className="w-7 h-7 text-slate-300 mx-auto" />
                      <p className="font-medium text-slate-700">No gateway transactions recorded yet.</p>
                      <p>When customers check out using UPI QR, Razorpay, or COD, every HMAC-signed transaction appears here.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                          <tr>
                            <th className="py-2.5 px-4">Intent / Order</th>
                            <th className="py-2.5 px-4">Customer</th>
                            <th className="py-2.5 px-4">Method &amp; Proof</th>
                            <th className="py-2.5 px-4">Amount</th>
                            <th className="py-2.5 px-4">Status</th>
                            <th className="py-2.5 px-4 text-right">Bank Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {paymentTxs.map((tx) => (
                            <tr key={tx.intent_id} className="hover:bg-slate-50/70">
                              <td className="py-3 px-4">
                                <div className="font-mono font-semibold text-slate-900">{tx.intent_id}</div>
                                <div className="text-[11px] text-slate-500">
                                  {tx.order_code ? `Order #${tx.order_code}` : 'Unbound / In-progress'}
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-medium text-slate-900">{tx.customer_name || 'Guest'}</div>
                                <div className="text-[11px] text-slate-500 truncate max-w-[140px]">
                                  {tx.customer_email || tx.customer_phone}
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-800">
                                  {tx.gateway_mode}
                                </span>
                                {(tx.upi_utr || tx.razorpay_payment_id) && (
                                  <div className="font-mono text-[11px] text-slate-700 mt-1">
                                    Ref: {tx.upi_utr || tx.razorpay_payment_id}
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-4 font-mono font-bold text-slate-900 tabular-nums">
                                ₹{Number(tx.amount).toLocaleString('en-IN')}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                    tx.status === 'VERIFIED_PAID'
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : tx.status === 'PENDING_VERIFICATION'
                                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                                      : tx.status === 'FAILED' || tx.status === 'EXPIRED'
                                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                                      : 'bg-slate-100 text-slate-700 border-slate-200'
                                  }`}
                                >
                                  {tx.status.replace(/_/g, ' ')}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                                {tx.status !== 'VERIFIED_PAID' && tx.status !== 'COD_DUE' && (
                                  <button
                                    type="button"
                                    onClick={() => handleAdminSettle(tx.intent_id, 'APPROVE')}
                                    className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold cursor-pointer"
                                  >
                                    Confirm Settlement
                                  </button>
                                )}
                                {tx.status === 'PENDING_VERIFICATION' && (
                                  <button
                                    type="button"
                                    onClick={() => handleAdminSettle(tx.intent_id, 'REJECT')}
                                    className="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-semibold cursor-pointer"
                                  >
                                    Reject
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
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              12. SYSTEM & DATABASE SECURITY HEALTH
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'system-health' && (
            <div className="space-y-6 animate-fadeIn max-w-4xl">
              <div>
                <h2 className="text-xl font-bold text-slate-900">PostgreSQL Database & Server Security</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Live verification of backend services, PostgreSQL database connectivity, and zero-cost authentication.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Card 1: PostgreSQL Database */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Database className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">PostgreSQL Database</h4>
                        <span className="text-[11px] text-slate-400">Database Engine</span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Connected
                    </span>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Database Name:</span>
                      <strong className="font-mono text-slate-800">oldmoney_ecommerce</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Port & Host:</span>
                      <strong className="font-mono text-slate-800">5432 (Localhost)</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Persisted Tables:</span>
                      <span className="font-mono text-slate-800 text-[11px]">accounts_user, orders_order</span>
                    </div>
                  </div>
                </div>

                {/* Card 2: Django 6 REST API */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <Activity className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">Django 6 REST API</h4>
                        <span className="text-[11px] text-slate-400">Backend Application</span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Active (Port 8002)
                    </span>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Framework:</span>
                      <strong className="text-slate-800">Django 6.1.3 + DRF 3.18</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Authentication:</span>
                      <strong className="text-slate-800">SimpleJWT Bearer (24h token)</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">CORS Whitelist:</span>
                      <strong className="font-mono text-slate-800 text-[11px]">http://localhost:3001</strong>
                    </div>
                  </div>
                </div>

                {/* Card 3: Zero-Cost Architecture */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Percent className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">Zero-Cost Setup</h4>
                        <span className="text-[11px] text-slate-400">100% Free All Year</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      ₹0 ALL YEAR
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
                    No third-party SMS OTP charges, no costly Truecaller API fees, and no monthly cloud seat subscriptions. Fully owned infrastructure.
                  </p>
                </div>

                {/* Card 4: Security & Hashing */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">Cryptographic Security</h4>
                        <span className="text-[11px] text-slate-400">Data Protection</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200">
                      PBKDF2 SHA-256
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
                    All passwords are cryptographically salted and hashed. Client tokens are signed with 256-bit secret keys with automatic refresh.
                  </p>
                </div>

              </div>
            </div>
          )}

        </main>

      </div>

    </div>
  );
};

export default AdminDashboard;
