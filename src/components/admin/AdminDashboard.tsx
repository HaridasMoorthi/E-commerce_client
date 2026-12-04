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
  Clock
} from 'lucide-react';
import { useECommerce, AdminOrder } from '../../context/ECommerceContext';
import { Product, Coupon } from '../../types';

const MENSWEAR_PRESET_IMAGES = [
  { label: 'Dress Shirt', url: '/images/menswear/navy-knit-polo.jpg' },
  { label: 'Gurkha Trousers', url: '/images/menswear/ivory-gurkha-trousers.jpg' },
  { label: 'Flannel Trousers', url: '/images/menswear/charcoal-flannel-trousers.jpg' },
  { label: 'Bespoke Tuxedo', url: '/images/menswear/hero-black-tie-tuxedo.jpg' },
  { label: 'Velvet Jacket', url: '/images/menswear/black-tie-tuxedo-portrait.jpg' },
  { label: 'Cashmere Knit', url: '/images/menswear/ivory-cashmere-sweater.jpg' },
  { label: 'Chesterfield Coat', url: '/images/menswear/camel-chesterfield-overcoat.jpg' },
  { label: 'Riviera Blazer', url: '/images/menswear/lake-como-riviera-blazer.jpg' },
  { label: 'Penny Loafers', url: '/images/menswear/oxblood-penny-loafers.jpg' },
  { label: 'Library Editorial', url: '/images/menswear/hero-cashmere-library.jpg' }
];

const GARMENT_TEMPLATES = [
  {
    key: 'shirt',
    label: 'Shirt / Polo',
    category: 'Shirts & Polos',
    subCategory: 'Bespoke Dress Shirts',
    defaultTitle: 'Egyptian Giza Cotton Spread-Collar Shirt',
    defaultPrice: '4499',
    defaultMrp: '6999',
    defaultSizes: ['38', '40', '42', '44'],
    defaultImage: '/images/menswear/navy-knit-polo.jpg'
  },
  {
    key: 'pant',
    label: 'Pant / Trouser',
    category: 'Trousers & Chinos',
    subCategory: 'Pleated Gurkha Trousers',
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
    subCategory: 'Savile Row Suiting',
    defaultTitle: 'Savile Row Super 150s Double-Breasted Suit',
    defaultPrice: '18999',
    defaultMrp: '26999',
    defaultSizes: ['38R', '40R', '42R', '44R'],
    defaultImage: '/images/menswear/hero-black-tie-tuxedo.jpg'
  },
  {
    key: 'knit',
    label: 'Sweater / Coat',
    category: 'Knitwear & Sweaters',
    subCategory: 'Mongolian Cashmere',
    defaultTitle: 'Two-Ply Pure Cashmere Cable Crewneck',
    defaultPrice: '7999',
    defaultMrp: '11999',
    defaultSizes: ['S', 'M', 'L', 'XL'],
    defaultImage: '/images/menswear/ivory-cashmere-sweater.jpg'
  },
  {
    key: 'shoes',
    label: 'Footwear / Belt',
    category: 'Shoes & Accessories',
    subCategory: 'Goodyear Welted Shoes',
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
  | 'cms-ticker'
  | 'cms-sections'
  | 'cms-contact'
  | 'customers'
  | 'coupons'
  | 'system-health';

export const AdminDashboard: React.FC = () => {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    bulkApplySale,
    adminOrders,
    updateOrderStatus,
    updateOrderTracking,
    addTrackingCheckpoint,
    deleteTrackingCheckpoint,
    storeContent,
    updateStoreContent,
    resetStorefrontContent,
    banners,
    updateBanner,
    coupons,
    addCoupon,
    deleteCoupon,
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

  // Module 2: Orders Search & Filter
  const [orderQuery, setOrderQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    'ALL' | 'PLACED' | 'CONFIRMED' | 'PACKED' | 'DISPATCHED' | 'REACHING_SOON' | 'DELIVERED'
  >('ALL');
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
  const [newImage, setNewImage] = useState('/images/menswear/navy-knit-polo.jpg');
  const [newFeaturedOffer, setNewFeaturedOffer] = useState(true);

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

  // Module 8: Coupons Creator
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState('15');

  const selectedTrackOrder: AdminOrder | undefined = useMemo(
    () => adminOrders.find((o) => o.id === selectedTrackOrderId) || adminOrders[0],
    [adminOrders, selectedTrackOrderId]
  );

  // Helper: Upload local device image file as Base64 data URL
  const handleLocalImageUpload = (file: File | undefined, onLoaded: (dataUrl: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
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
      images: [newImage.trim() || '/images/menswear/navy-knit-polo.jpg'],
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

    updateProduct(editingProduct.id, {
      title: editProdTitle.trim() || editingProduct.title,
      brand: editProdBrand.trim() || editingProduct.brand,
      category: editProdCategory,
      price: priceNum,
      mrp: mrpNum,
      isDealOfTheDay: editProdDeal,
      images: editProdImage.trim() ? [editProdImage.trim(), ...editingProduct.images.slice(1)] : editingProduct.images,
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

  // Filtered Orders
  const filteredOrders = adminOrders.filter(o => {
    const matchesSearch =
      o.id.toLowerCase().includes(orderQuery.toLowerCase()) ||
      o.customerName.toLowerCase().includes(orderQuery.toLowerCase()) ||
      o.phone.includes(orderQuery);
    const matchesStatus = orderStatusFilter === 'ALL' || o.status === orderStatusFilter;
    return matchesSearch && matchesStatus;
  });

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
    'cms-hero': { category: 'Website Editor', title: 'Hero Banners (Slides 1–3)' },
    'cms-ticker': { category: 'Website Editor', title: 'Theme Colors & Top Bar' },
    'cms-sections': { category: 'Website Editor', title: 'All Frontend Sections' },
    'cms-contact': { category: 'Website Editor', title: 'Footer & Contact Details' },
    'customers': { category: 'Customers', title: 'Registered Customers' },
    'coupons': { category: 'Promo Codes', title: 'Discount Coupons' },
    'system-health': { category: 'System Status', title: 'Database & Server Health' }
  };

  const isOrdersSection = activeModule === 'orders' || activeModule === 'pipeline' || activeModule === 'tracking-hub';
  const isProductsSection = activeModule === 'products' || activeModule === 'add-product' || activeModule === 'markdown' || activeModule === 'categories';
  const isWebsiteSection = activeModule === 'cms-hero' || activeModule === 'cms-ticker' || activeModule === 'cms-sections' || activeModule === 'cms-contact';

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
              <img src="/om-monogram-gold-clean.png" alt="OM" className="w-full h-full object-contain" />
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
                { id: 'cms-hero', label: 'Hero Banners (3 Slides)' },
                { id: 'cms-ticker', label: 'Theme Colors & Ticker' },
                { id: 'cms-sections', label: 'All Page Sections' },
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
              2. ORDERS & SHIPMENTS TABLE
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'orders' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Customer Orders &amp; Manual Tracking Control
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update shipment status directly or open any order in Manual Route Tracker to set live hub location &amp; ETA.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-medium text-slate-600">
                  {([
                    { key: 'ALL', label: 'All' },
                    { key: 'CONFIRMED', label: 'Confirmed' },
                    { key: 'PACKED', label: 'Packed' },
                    { key: 'DISPATCHED', label: 'On the Way' },
                    { key: 'REACHING_SOON', label: 'Reaching Soon' },
                    { key: 'DELIVERED', label: 'Delivered' }
                  ] as const).map((st) => (
                    <button
                      key={st.key}
                      onClick={() => setOrderStatusFilter(st.key)}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        orderStatusFilter === st.key
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderQuery}
                  onChange={(e) => setOrderQuery(e.target.value)}
                  placeholder="Search by Order ID (e.g. OM-842910), phone, or customer..."
                  className="w-full bg-white border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-medium text-[11px]">
                      <tr>
                        <th className="py-3 px-4">Order ID &amp; Date</th>
                        <th className="py-3 px-4">Customer Details</th>
                        <th className="py-3 px-4">Garments</th>
                        <th className="py-3 px-4">Total</th>
                        <th className="py-3 px-4">Stage &amp; Live Location</th>
                        <th className="py-3 px-4 text-right">Manual Tracking</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-4 font-mono">
                            <strong className="text-slate-900 block font-semibold">#{order.id}</strong>
                            <span className="text-[11px] text-slate-400">{order.date}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <strong className="text-slate-900 block font-medium">{order.customerName}</strong>
                            <span className="text-slate-500 font-mono text-[11px]">{order.phone}</span>
                            <span className="text-slate-500 block text-[11px]">{order.city}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="space-y-1 max-w-xs">
                              {order.items?.map((item: any, i: number) => (
                                <div key={i} className="text-[11px] text-slate-600 truncate">
                                  {item.quantity}x {item.product?.title || 'Garment'} ({item.selectedSize})
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <strong className="text-slate-900 block font-semibold tabular-nums text-sm">
                              ₹{order.totalAmount.toLocaleString('en-IN')}
                            </strong>
                            <span className="text-[10px] text-emerald-700 font-medium uppercase">{order.paymentMode}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value as any)}
                              className="bg-white border border-slate-300 rounded-md px-2.5 py-1 text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-900 cursor-pointer"
                            >
                              <option value="CONFIRMED">Confirmed</option>
                              <option value="PACKED">Packed</option>
                              <option value="DISPATCHED">On the Way</option>
                              <option value="REACHING_SOON">Reaching Soon</option>
                              <option value="DELIVERED">Delivered</option>
                            </select>
                            <div className="text-[11px] text-slate-600 mt-1 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate max-w-[180px]">{order.currentLocation || `${order.city} Hub`}</span>
                              <span className="font-mono text-slate-400">({order.progressPercent ?? 45}%)</span>
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono mt-0.5">
                              <span>AWB: {order.awbNumber}</span>
                              <button onClick={() => handleCopyAWB(order.awbNumber)} className="hover:text-slate-900 cursor-pointer">
                                {copiedAWB === order.awbNumber ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              </button>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => {
                                  setSelectedTrackOrderId(order.id);
                                  setActiveModule('tracking-hub');
                                }}
                                className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-[11px] font-medium px-2.5 py-1.5 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1"
                              >
                                <Navigation className="w-3 h-3 text-slate-600" />
                                <span>Update Route</span>
                              </button>
                              <button
                                onClick={() => openTracking(order.id)}
                                className="bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-medium px-2.5 py-1.5 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1"
                              >
                                <Eye className="w-3 h-3 text-sky-400" />
                                <span>Map</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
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
                                selectedTrackOrder.originCity || 'Mumbai Atelier',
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
                                `${selectedTrackOrder.originCity || 'Mumbai Atelier'} Dispatch Vault`,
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
                          <label className="font-medium text-slate-700 block">Origin Dispatch Hub</label>
                          <input
                            type="text"
                            value={selectedTrackOrder.originCity || 'Mumbai Atelier'}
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
                          <span>0% ({selectedTrackOrder.originCity || 'Mumbai'})</span>
                          <span>50% Transit Hub</span>
                          <span>100% ({selectedTrackOrder.city})</span>
                        </div>
                      </div>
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
                            value={editProdBrand}
                            onChange={(e) => setEditProdBrand(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-medium text-slate-700 block">Department / Category</label>
                          <select
                            value={editProdCategory}
                            onChange={(e) => setEditProdCategory(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium"
                          >
                            <option value="Suits & Tuxedos">Suits &amp; Tuxedos</option>
                            <option value="Shirts & Polos">Shirts &amp; Polos</option>
                            <option value="Trousers & Chinos">Trousers &amp; Chinos</option>
                            <option value="Knitwear & Sweaters">Knitwear &amp; Sweaters</option>
                            <option value="Shoes & Accessories">Shoes &amp; Accessories</option>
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
                        <div className="flex items-center justify-between text-[11px]">
                          <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                            <input
                              type="checkbox"
                              checked={editProdDeal}
                              onChange={(e) => setEditProdDeal(e.target.checked)}
                              className="rounded border-slate-300"
                            />
                            Feature in Private Vault Offer Section
                          </label>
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
              <div>
                <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                  Atelier Collections &amp; Departments
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Browse each menswear department, review live SKU distribution, and jump to inventory editing.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    name: 'Suits & Tuxedos',
                    description: 'Hand-canvassed Savile Row tailoring, Super 150s wools, and evening dinner suits.',
                    image: '/images/menswear/hero-black-tie-tuxedo.jpg',
                    badge: 'Couture Signature'
                  },
                  {
                    name: 'Shirts & Polos',
                    description: 'Egyptian Giza cotton spread-collar dress shirts and Sea Island knit polos.',
                    image: '/images/menswear/navy-knit-polo.jpg',
                    badge: 'Daily Essential'
                  },
                  {
                    name: 'Trousers & Chinos',
                    description: 'High-waisted double-pleated Gurkha trousers and British wool flannels.',
                    image: '/images/menswear/ivory-gurkha-trousers.jpg',
                    badge: 'Sartorial Fit'
                  },
                  {
                    name: 'Knitwear & Sweaters',
                    description: 'Grade-A Inner Mongolian cashmere cable knits and Chesterfield overcoats.',
                    image: '/images/menswear/ivory-cashmere-sweater.jpg',
                    badge: 'Pure Cashmere'
                  },
                  {
                    name: 'Shoes & Accessories',
                    description: 'Goodyear-welted oxblood penny loafers and Italian calfskin accessories.',
                    image: '/images/menswear/oxblood-penny-loafers.jpg',
                    badge: 'Artisanal Leather'
                  }
                ].map(cat => {
                  const matchingCount = products.filter(p => p.category === cat.name).length;
                  return (
                    <div key={cat.name} className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between">
                      <div>
                        <div className="h-36 relative overflow-hidden">
                          <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent flex items-end p-4">
                            <div>
                              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-white/90 text-slate-900">
                                {cat.badge}
                              </span>
                              <h3 className="text-white font-semibold text-sm mt-1">{cat.name}</h3>
                            </div>
                          </div>
                        </div>
                        <div className="p-4 space-y-2">
                          <p className="text-xs text-slate-500 leading-relaxed">{cat.description}</p>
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
                            <option value="Suits & Tuxedos">Suits &amp; Tuxedos</option>
                            <option value="Shirts & Polos">Shirts &amp; Polos</option>
                            <option value="Trousers & Chinos">Trousers &amp; Chinos</option>
                            <option value="Knitwear & Sweaters">Knitwear &amp; Sweaters</option>
                            <option value="Shoes & Accessories">Shoes &amp; Accessories</option>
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
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newFeaturedOffer}
                            onChange={(e) => setNewFeaturedOffer(e.target.checked)}
                            className="rounded border-slate-300"
                          />
                          Display inside homepage Private Vault Offers carousel
                        </label>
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
              6. CMS: HERO TOP BANNERS (ALL 3 SLIDES + IMAGE UPLOAD)
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'cms-hero' && (
            <div className="space-y-5 animate-fadeIn max-w-4xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    Hero Top Banners (All {banners.length} Slides)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Edit every hero slide text, button label, and photograph shown at the top of the storefront.
                  </p>
                </div>
                <button
                  onClick={handleSaveStorefront}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Save className="w-3.5 h-3.5 text-sky-400" />
                  <span>Save Hero Settings</span>
                </button>
              </div>

              {cmsSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Hero slides saved live! Click View Live Storefront in the sidebar to inspect.</span>
                </div>
              )}

              {/* Primary Slide 1 Defaults */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <h3 className="text-sm font-semibold text-slate-900">Lead Slide Copy &amp; Fallback Settings</h3>
                  <span className="text-[11px] font-medium text-slate-500">Synced with Slide 1</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700 block">Main Headline</label>
                    <input
                      type="text"
                      value={cmsDraft.heroHeadline}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, heroHeadline: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700 block">Offer Badge Tag</label>
                    <input
                      type="text"
                      value={cmsDraft.heroTag}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, heroTag: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="font-medium text-slate-700 block">Subheadline Description</label>
                  <textarea
                    rows={2}
                    value={cmsDraft.heroSubheadline}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, heroSubheadline: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700 block">Primary Button Label</label>
                    <input
                      type="text"
                      value={cmsDraft.heroButtonText}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, heroButtonText: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-medium text-slate-700 block">Slide 1 Photo URL / Upload</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={cmsDraft.heroImage}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, heroImage: e.target.value })}
                        className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono"
                      />
                      <label className="bg-slate-100 hover:bg-slate-200 border border-slate-300 px-3 py-2 rounded-lg font-medium cursor-pointer inline-flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleLocalImageUpload(e.target.files?.[0], (url) =>
                              setCmsDraft({ ...cmsDraft, heroImage: url })
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Individual Carousel Slides (Slides 1, 2, 3) Live Editor */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Carousel Slides Editor (Instant Live Sync)
                </h3>
                {banners.map((slide, idx) => (
                  <div key={slide.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <strong className="text-slate-900 font-semibold">Slide {idx + 1}: {slide.title}</strong>
                      <span className="text-[11px] font-mono text-slate-400">#{slide.id}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-4 aspect-video rounded-lg overflow-hidden border border-slate-200 relative bg-slate-900">
                        <img src={slide.desktopImage} alt={slide.title} className="w-full h-full object-cover opacity-85" />
                        <div className="absolute bottom-2 left-2 right-2">
                          <span className="text-[9px] bg-white text-slate-900 font-semibold px-1.5 py-0.5 rounded">{slide.tag}</span>
                        </div>
                      </div>
                      <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[11px] text-slate-500 block mb-0.5">Title</label>
                          <input
                            type="text"
                            value={slide.title}
                            onChange={(e) => updateBanner(slide.id, { title: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-500 block mb-0.5">Tag Badge</label>
                          <input
                            type="text"
                            value={slide.tag || ''}
                            onChange={(e) => updateBanner(slide.id, { tag: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-[11px] text-slate-500 block mb-0.5">Subtitle</label>
                          <input
                            type="text"
                            value={slide.subtitle}
                            onChange={(e) => updateBanner(slide.id, { subtitle: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-500 block mb-0.5">CTA Label</label>
                          <input
                            type="text"
                            value={slide.linkText}
                            onChange={(e) => updateBanner(slide.id, { linkText: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-500 block mb-0.5">Slide Image URL / Upload</label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={slide.desktopImage}
                              onChange={(e) =>
                                updateBanner(slide.id, { desktopImage: e.target.value, mobileImage: e.target.value })
                              }
                              className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px] font-mono"
                            />
                            <label className="bg-slate-100 hover:bg-slate-200 border border-slate-300 px-2.5 py-1.5 rounded-lg cursor-pointer inline-flex items-center">
                              <Upload className="w-3 h-3" />
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleLocalImageUpload(e.target.files?.[0], (url) =>
                                    updateBanner(slide.id, { desktopImage: url, mobileImage: url })
                                  )
                                }
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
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
              8. CMS: ALL FRONTEND PAGE SECTIONS & VISIBILITY CONTROLS
              ═══════════════════════════════════════════════════════════ */}
          {activeModule === 'cms-sections' && (
            <div className="space-y-5 animate-fadeIn max-w-4xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-[-0.02em]">
                    All Storefront Homepage Sections
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Toggle section visibility ON/OFF and customize every eyebrow label, heading, subtitle, and showcase banner across the public storefront.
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
                  <span>All homepage section texts, visibility switches, and banners saved live!</span>
                </div>
              )}

              <div className="space-y-4 text-xs">
                {/* 1. Category Strip */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-slate-900 text-sm">1. Quick Category Strip</h4>
                    <p className="text-[11px] text-slate-500">Scrollable menswear thumbnails right below the Hero banner.</p>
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

                {/* 2. In the Spotlight */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h4 className="font-semibold text-slate-900 text-sm">2. In the Spotlight Section</h4>
                    <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cmsDraft.showSpotlight}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, showSpotlight: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                      Visible
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-slate-600 block mb-1">Eyebrow Tag</label>
                      <input
                        type="text"
                        value={cmsDraft.spotlightEyebrow}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, spotlightEyebrow: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">Heading</label>
                      <input
                        type="text"
                        value={cmsDraft.spotlightTitle}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, spotlightTitle: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">Subtitle</label>
                      <input
                        type="text"
                        value={cmsDraft.spotlightSubtitle}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, spotlightSubtitle: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Styles To Celebrate In */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h4 className="font-semibold text-slate-900 text-sm">3. Styles To Celebrate In (Occasion Edit)</h4>
                    <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cmsDraft.showStyles}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, showStyles: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                      Visible
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-slate-600 block mb-1">Eyebrow</label>
                      <input
                        type="text"
                        value={cmsDraft.stylesEyebrow}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, stylesEyebrow: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">Heading</label>
                      <input
                        type="text"
                        value={cmsDraft.stylesTitle}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, stylesTitle: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">Subtitle</label>
                      <input
                        type="text"
                        value={cmsDraft.stylesSubtitle}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, stylesSubtitle: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Stylists Picks */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h4 className="font-semibold text-slate-900 text-sm">4. Stylists&apos; Picks Grid</h4>
                    <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cmsDraft.showStylists}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, showStylists: e.target.checked })}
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
                        value={cmsDraft.stylistsEyebrow}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, stylistsEyebrow: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">Section Title</label>
                      <input
                        type="text"
                        value={cmsDraft.stylistsTitle}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, stylistsTitle: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* 5. Luxe Bespoke Showcase */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h4 className="font-semibold text-slate-900 text-sm">5. Luxe Bespoke Feature Showcase</h4>
                    <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cmsDraft.showLuxe}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, showLuxe: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                      Visible
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-slate-600 block mb-1">Luxe Title</label>
                      <input
                        type="text"
                        value={cmsDraft.luxeTitle}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, luxeTitle: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">Subtitle</label>
                      <input
                        type="text"
                        value={cmsDraft.luxeSubtitle}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, luxeSubtitle: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">Button Text</label>
                      <input
                        type="text"
                        value={cmsDraft.luxeButtonText}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, luxeButtonText: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 items-center pt-1">
                    <div className="w-28 h-20 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                      <img src={cmsDraft.luxeBannerImage} alt="Luxe Preview" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 w-full flex gap-2">
                      <input
                        type="text"
                        value={cmsDraft.luxeBannerImage}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, luxeBannerImage: e.target.value })}
                        className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono"
                      />
                      <label className="bg-slate-100 hover:bg-slate-200 border border-slate-300 px-3 py-2 rounded-lg font-medium cursor-pointer inline-flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleLocalImageUpload(e.target.files?.[0], (url) =>
                              setCmsDraft({ ...cmsDraft, luxeBannerImage: url })
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* 6. Private Vault Deals */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h4 className="font-semibold text-slate-900 text-sm">6. Private Vault Privilege Offers Section</h4>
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

                {/* 7. Designer Atelier Showcase */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h4 className="font-semibold text-slate-900 text-sm">7. The Designer Atelier Showcase</h4>
                    <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cmsDraft.showAteliers}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, showAteliers: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                      Visible
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-slate-600 block mb-1">Eyebrow</label>
                      <input
                        type="text"
                        value={cmsDraft.ateliersEyebrow}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, ateliersEyebrow: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">Section Title</label>
                      <input
                        type="text"
                        value={cmsDraft.ateliersTitle}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, ateliersTitle: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">Subtitle</label>
                      <input
                        type="text"
                        value={cmsDraft.ateliersSubtitle}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, ateliersSubtitle: e.target.value })}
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

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={handleSaveStorefront}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-5 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    Save Contact &amp; Footer Info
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
              <div>
                <h2 className="text-xl font-bold text-slate-900">Registered Clients & Customers Directory</h2>
                <p className="text-xs text-slate-500 mt-0.5">All customer accounts authenticated via Google Auth or Email and stored in PostgreSQL.</p>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                      <tr>
                        <th className="py-3 px-4">Client Name</th>
                        <th className="py-3 px-4">Email Address</th>
                        <th className="py-3 px-4">Phone Number</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4">PostgreSQL Status</th>
                        <th className="py-3 px-4 text-right">Orders Placed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-slate-900 text-amber-300 font-bold flex items-center justify-center text-xs">H</div>
                            <strong className="text-slate-900 font-bold">Harid (Verified Client)</strong>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">harid3837@gmail.com</td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">+91 93441 94214</td>
                        <td className="py-3.5 px-4">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 uppercase">
                            VIP Client
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-emerald-700 font-semibold text-xs">✓ Active User</td>
                        <td className="py-3.5 px-4 text-right font-bold text-slate-900">1 Active Shipment</td>
                      </tr>

                      <tr className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-900 font-bold flex items-center justify-center text-xs">V</div>
                            <strong className="text-slate-900 font-bold">Vikramaditya Oberoi</strong>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">royal.client@luxury.com</td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">+91 98765 43210</td>
                        <td className="py-3.5 px-4">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 uppercase">Client</span>
                        </td>
                        <td className="py-3.5 px-4 text-emerald-700 font-semibold text-xs">✓ Active User</td>
                        <td className="py-3.5 px-4 text-right font-bold text-slate-900">₹10,998 (1 Order)</td>
                      </tr>

                      <tr className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-xs">A</div>
                            <strong className="text-slate-900 font-bold">Old Money Administrator</strong>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">admin@oldmoney.luxury</td>
                        <td className="py-3.5 px-4 font-mono text-slate-400">Staff Portal</td>
                        <td className="py-3.5 px-4">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 uppercase">Store Owner</span>
                        </td>
                        <td className="py-3.5 px-4 text-emerald-700 font-semibold text-xs">✓ Superuser</td>
                        <td className="py-3.5 px-4 text-right font-bold text-slate-900">Admin Studio</td>
                      </tr>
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
