import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Search,
  CheckCircle2,
  PackageCheck,
  Truck,
  Clock,
  MapPin,
  ShieldCheck,
  Phone,
  Copy,
  Check,
  ShoppingBag,
  Lock,
  Package,
  Calendar,
  ChevronRight,
  ExternalLink,
  CreditCard,
  Sparkles,
  LogOut,
  Navigation,
  Radio
} from 'lucide-react';
import { useECommerce, AdminOrder } from '../context/ECommerceContext';
import { apiTrackOrder } from '../services/backendApi';

export const TrackingPage: React.FC = () => {
  const {
    activeTrackingId,
    adminOrders,
    currentUser,
    customerOrders,
    openLogin,
    goHome,
    openAdmin,
    logout,
    loginAsCustomer,
    loginAsAdmin
  } = useECommerce();

  // Search input and currently selected order ID
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [copiedAWB, setCopiedAWB] = useState<boolean>(false);
  const [remoteOrder, setRemoteOrder] = useState<AdminOrder | null>(null);

  const isAdminView = currentUser?.role === 'admin';

  // Compute available orders strictly scoped to Admin (all) or signed-in Customer (own orders ONLY)
  const availableOrders = useMemo(() => {
    if (!currentUser) return [];
    if (isAdminView) {
      return adminOrders;
    }
    // Customer view (like Amazon / Flipkart): strictly show ONLY orders belonging to this customer!
    return customerOrders;
  }, [currentUser, isAdminView, adminOrders, customerOrders]);

  // Filter orders by search query (within this user's own orders, or all for admin)
  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return availableOrders;

    const digitsOnly = q.replace(/\D/g, '');
    return availableOrders.filter(o => {
      const matchId = o.id.toLowerCase().includes(q);
      const matchName = o.customerName.toLowerCase().includes(q);
      const matchCity = o.city.toLowerCase().includes(q);
      const matchAWB = o.awbNumber?.toLowerCase().includes(q);
      const matchPhone = digitsOnly.length >= 4 && o.phone.replace(/\D/g, '').includes(digitsOnly);
      return matchId || matchName || matchCity || matchAWB || matchPhone;
    });
  }, [availableOrders, searchQuery]);

  // Keep selectedOrderId strictly synchronized inside this customer's (or admin's) own orders
  useEffect(() => {
    if (activeTrackingId && availableOrders.some(o => o.id.toLowerCase() === activeTrackingId.toLowerCase())) {
      setSelectedOrderId(activeTrackingId);
      return;
    }
    if (
      selectedOrderId &&
      availableOrders.some(o => o.id.toLowerCase() === selectedOrderId.toLowerCase())
    ) {
      return;
    }
    setSelectedOrderId(filteredOrders[0]?.id || '');
  }, [activeTrackingId, availableOrders, filteredOrders, selectedOrderId]);

  // Query remote PostgreSQL backend ONLY when Admin is inspecting an archived ID or owner matches
  useEffect(() => {
    if (selectedOrderId && isAdminView) {
      const localFound = availableOrders.find(o => o.id.toLowerCase() === selectedOrderId.toLowerCase());
      if (!localFound) {
        apiTrackOrder(selectedOrderId.trim())
          .then(res => {
            if (res.success && res.data) {
              setRemoteOrder({
                id: res.data.order_id,
                customerName: res.data.customer_name,
                phone: res.data.customer_phone,
                email: res.data.customer_email,
                address: res.data.street_address,
                city: res.data.city,
                pincode: res.data.pincode,
                itemsCount: (res.data.items || []).length,
                items: res.data.items || [],
                totalAmount: Number(res.data.total_amount),
                paymentMode: res.data.payment_mode,
                status: res.data.status,
                awbNumber: res.data.awb_number,
                carrier: res.data.carrier,
                date: 'Recent'
              });
            } else {
              setRemoteOrder(null);
            }
          })
          .catch(() => setRemoteOrder(null));
      } else {
        setRemoteOrder(null);
      }
    } else {
      setRemoteOrder(null);
    }
  }, [selectedOrderId, availableOrders, isAdminView]);

  // Active matched order (strictly from this user's own order list)
  const activeOrder: AdminOrder | null = useMemo(() => {
    if (filteredOrders.length === 0 && !isAdminView) return null;
    if (!selectedOrderId) return filteredOrders[0] || null;
    const local = availableOrders.find(o => o.id.toLowerCase() === selectedOrderId.toLowerCase());
    if (isAdminView) {
      return local || remoteOrder || filteredOrders[0] || null;
    }
    return local || filteredOrders[0] || null;
  }, [selectedOrderId, availableOrders, remoteOrder, filteredOrders, isAdminView]);

  const handleCopyAWB = (awb: string) => {
    navigator.clipboard.writeText(awb);
    setCopiedAWB(true);
    setTimeout(() => setCopiedAWB(false), 2000);
  };

  const getGarmentBadge = (title: string = '', category: string = '') => {
    const t = title.toLowerCase();
    const c = category.toLowerCase();
    if (t.includes('tuxedo') || (t.includes('suit') && !t.includes('swim'))) {
      return { label: 'SUPER 150s BESPOKE SUIT', color: 'bg-slate-100 text-slate-900 border-slate-300' };
    }
    if (t.includes('dinner jacket') || t.includes('velvet')) {
      return { label: 'SILK VELVET DINNER JACKET', color: 'bg-indigo-50 text-indigo-900 border-indigo-200' };
    }
    if (t.includes('chesterfield') || t.includes('overcoat')) {
      return { label: 'CASHMERE CHESTERFIELD', color: 'bg-amber-50 text-amber-900 border-amber-200' };
    }
    if (t.includes('shirt') && !t.includes('polo')) {
      return { label: 'EGYPTIAN GIZA SHIRT', color: 'bg-blue-50 text-blue-900 border-blue-200' };
    }
    if (t.includes('trouser') || t.includes('gurkha') || t.includes('flannel')) {
      return { label: 'GURKHA FLANNEL TROUSERS', color: 'bg-stone-100 text-stone-800 border-stone-300' };
    }
    if (t.includes('cashmere') || t.includes('sweater')) {
      return { label: 'MONGOLIAN CASHMERE KNIT', color: 'bg-amber-50 text-amber-800 border-amber-200' };
    }
    if (t.includes('loafer') || t.includes('shoe')) {
      return { label: 'GOODYEAR WELTED LEATHER', color: 'bg-rose-50 text-rose-900 border-rose-200' };
    }
    if (t.includes('polo')) {
      return { label: 'SILK-COTTON KNIT POLO', color: 'bg-sky-50 text-sky-900 border-sky-200' };
    }
    return { label: 'BESPOKE MENSWEAR', color: 'bg-slate-50 text-slate-700 border-slate-200' };
  };

  const getStatusInfo = (status: string = 'DISPATCHED') => {
    switch (status) {
      case 'DELIVERED':
        return {
          label: 'Delivered',
          badgeText: 'DELIVERED & HANDED OVER',
          color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          dot: 'bg-emerald-500',
          step: 5,
          defaultProgress: 100
        };
      case 'REACHING_SOON':
        return {
          label: 'Reaching Soon',
          badgeText: 'REACHING SOON · OUT FOR DELIVERY',
          color: 'bg-teal-50 text-teal-900 border-teal-200',
          dot: 'bg-teal-500 animate-pulse',
          step: 4,
          defaultProgress: 88
        };
      case 'DISPATCHED':
        return {
          label: 'On the Way',
          badgeText: 'ON THE WAY · IN TRANSIT',
          color: 'bg-amber-50 text-amber-900 border-amber-200',
          dot: 'bg-amber-500 animate-pulse',
          step: 3,
          defaultProgress: 64
        };
      case 'PACKED':
        return {
          label: 'Packed',
          badgeText: 'PACKED AT ATELIER',
          color: 'bg-purple-50 text-purple-900 border-purple-200',
          dot: 'bg-purple-500',
          step: 2,
          defaultProgress: 35
        };
      case 'CONFIRMED':
      case 'PLACED':
      default:
        return {
          label: 'Confirmed',
          badgeText: 'ORDER CONFIRMED',
          color: 'bg-blue-50 text-blue-900 border-blue-200',
          dot: 'bg-blue-500',
          step: 1,
          defaultProgress: 15
        };
    }
  };

  const statusInfo = getStatusInfo(activeOrder?.status);

  // Resolve corridor coordinates on SVG map (viewBox 0 0 460 240)
  const resolveHubCoords = (place: string = ''): { x: number; y: number; code: string } => {
    const p = place.toLowerCase();
    if (p.includes('delhi') || p.includes('gurgaon') || p.includes('noida')) return { x: 228, y: 58, code: 'DEL' };
    if (p.includes('jaipur') || p.includes('udaipur')) return { x: 185, y: 88, code: 'JAI' };
    if (p.includes('ahmedabad') || p.includes('surat')) return { x: 140, y: 122, code: 'AMD' };
    if (p.includes('kolkata')) return { x: 355, y: 122, code: 'CCU' };
    if (p.includes('mumbai') || p.includes('colaba') || p.includes('altamount')) return { x: 148, y: 158, code: 'BOM' };
    if (p.includes('pune')) return { x: 175, y: 170, code: 'PNQ' };
    if (p.includes('hyderabad')) return { x: 252, y: 172, code: 'HYD' };
    if (p.includes('bengaluru') || p.includes('bangalore')) return { x: 222, y: 204, code: 'BLR' };
    if (p.includes('chennai')) return { x: 288, y: 202, code: 'MAA' };
    return { x: 270, y: 126, code: 'HUB' };
  };

  const routeGeometry = useMemo(() => {
    const originName = activeOrder?.originCity || 'Mumbai Atelier';
    const destName = activeOrder?.city || 'New Delhi';
    const startRaw = resolveHubCoords(originName);
    let endRaw = resolveHubCoords(destName);

    // Ensure intracity delivery shows an unmistakable visual express route segment
    if (startRaw.x === endRaw.x && startRaw.y === endRaw.y) {
      endRaw = { x: Math.min(395, startRaw.x + 155), y: Math.max(55, startRaw.y - 55), code: `${endRaw.code}-LOC` };
    }

    const cx = (startRaw.x + endRaw.x) / 2;
    const cy = Math.min(startRaw.y, endRaw.y) - 36;
    const progress = Math.max(0, Math.min(100, activeOrder?.progressPercent ?? statusInfo.defaultProgress));
    const t = progress / 100;

    // Quadratic Bezier point at parameter t
    const curX = (1 - t) * (1 - t) * startRaw.x + 2 * (1 - t) * t * cx + t * t * endRaw.x;
    const curY = (1 - t) * (1 - t) * startRaw.y + 2 * (1 - t) * t * cy + t * t * endRaw.y;

    return {
      originName,
      destName,
      start: startRaw,
      end: endRaw,
      cx,
      cy,
      curX,
      curY,
      progress
    };
  }, [activeOrder, statusInfo.defaultProgress]);

  const stageSteps = [
    { step: 1, title: 'Confirmed', desc: 'Order verified' },
    { step: 2, title: 'Packed', desc: 'Atelier sealed' },
    { step: 3, title: 'On the Way', desc: 'Air/Express transit' },
    { step: 4, title: 'Reaching Soon', desc: 'At local city hub' },
    { step: 5, title: 'Delivered', desc: 'Signed handover' }
  ];

  const manualCheckpoints = activeOrder?.trackingUpdates && activeOrder.trackingUpdates.length > 0
    ? [...activeOrder.trackingUpdates].reverse()
    : [];

  const milestones = [
    {
      title: 'Order Placed & Verified',
      date: activeOrder?.date || 'Nov 22, 10:24 AM',
      description: `Payment authorized securely via ${activeOrder?.paymentMode || 'UPI Instant'}. Order logged in atelier queue.`,
      step: 1
    },
    {
      title: 'Atelier Packed & Quality Sealed',
      date: statusInfo.step >= 2 ? 'Completed' : 'Pending Packing',
      description: 'Hand-inspected by master tailors and enclosed in Old Money breathable garment carriers.',
      step: 2
    },
    {
      title: 'On the Way · Express Hub Transit',
      date: statusInfo.step >= 3 ? activeOrder?.currentLocation || 'In Express Corridor' : 'Awaiting Dispatch',
      description: `Entrusted to ${activeOrder?.carrier || 'Blue Dart Priority Express'}. Waybill: ${activeOrder?.awbNumber || 'OM-948210384'}.`,
      step: 3
    },
    {
      title: 'Reaching Soon · Final-Mile Courier',
      date: statusInfo.step >= 4 ? activeOrder?.etaText || 'Reaching Soon' : 'Scheduled Next',
      description: `Arriving in ${activeOrder?.city || 'Destination City'} for white-glove signature handover.`,
      step: 4
    },
    {
      title: 'Delivered to Client Residence',
      date: statusInfo.step >= 5 ? 'Delivered & Signed' : 'Pending Handover',
      description: 'Contactless signature verification completed upon garment handover.',
      step: 5
    }
  ];

  // GATEWAY GUARD: ONLY LOGGED IN CLIENTS & ADMINS CAN VIEW THE LIVE TRACKER
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#faf9f6] text-slate-800 font-sans pb-20">
        {/* Top Breadcrumb */}
        <div className="bg-white/95 backdrop-blur-md border-b border-stone-200/80 sticky top-18 z-30 shadow-2xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
            <button
              onClick={goHome}
              className="inline-flex items-center gap-1.5 text-xs text-stone-700 hover:text-black font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Storefront</span>
            </button>
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-widest">
              Live Shipment Tracking
            </span>
          </div>
        </div>

        {/* Private Client & Store Security Gateway */}
        <div className="max-w-xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20">
          <div className="bg-white border border-stone-200/90 rounded-2xl p-8 sm:p-12 shadow-sm text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-center mx-auto text-stone-800 shadow-xs">
              <Lock className="w-8 h-8 text-stone-700" />
            </div>

            <div className="space-y-2">
              <span className="inline-block text-[10px] font-bold tracking-widest text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 uppercase">
                Client Privacy &amp; Order Security
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-stone-900 tracking-tight">
                Sign In to View Shipment Tracker
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 leading-relaxed max-w-md mx-auto">
                For confidential atelier delivery tracking, milestone inspections, and live GPS waybills, please sign in with your verified client or store administrator account.
              </p>
            </div>

            {/* Direct Sign In Button */}
            <div className="space-y-3 pt-2">
              <button
                onClick={openLogin}
                className="w-full bg-stone-900 hover:bg-black text-white text-xs font-semibold uppercase tracking-wider py-3.5 px-6 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Sign In with Google or Email</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* 1-Click Fast Access Buttons for immediate testing */}
              <div className="pt-4 border-t border-stone-100 space-y-2">
                <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
                  1-Click Quick Demo Sign In
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <button
                    onClick={() => loginAsCustomer('Harid (Verified Client)', '+91 98765 43210', 'harid3837@gmail.com')}
                    className="p-2.5 rounded-lg border border-stone-200 hover:border-stone-900 bg-stone-50 hover:bg-stone-100 font-semibold text-stone-800 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Client: Harid</span>
                  </button>
                  <button
                    onClick={loginAsAdmin}
                    className="p-2.5 rounded-lg border border-stone-200 hover:border-stone-900 bg-stone-50 hover:bg-stone-100 font-semibold text-stone-800 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Store Admin</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 text-[11px] text-stone-400">
              Orders and tracking waybills are isolated to verified authenticated sessions.
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf9f6] text-slate-800 font-sans pb-20">
      
      {/* Refined Top Navigation Bar */}
      <div className="bg-white/95 backdrop-blur-md border-b border-stone-200/80 sticky top-18 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-stone-500">
            <button
              onClick={goHome}
              className="inline-flex items-center gap-1.5 text-stone-700 hover:text-black font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Storefront</span>
            </button>
            <span className="text-stone-300">/</span>
            <span className="text-stone-900 font-bold uppercase tracking-wider text-[11px]">
              Live Shipment Tracking
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              REAL-TIME GPS DISPATCH
            </span>
            {currentUser?.role === 'admin' && (
              <button
                onClick={openAdmin}
                className="text-xs bg-stone-900 text-amber-300 font-semibold px-3 py-1 rounded-lg hover:bg-black transition-colors cursor-pointer"
              >
                Admin Studio &rarr;
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Page Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Header Hero Section: Elegant Luxury Typography */}
        <div className="bg-white border border-stone-200/90 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <img
                  src="/om-monogram-dark-clean.png"
                  alt="Old Money"
                  className="h-6 w-auto object-contain"
                />
                <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-500">
                  Concierge Logistics &amp; Milestones
                </span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal text-stone-900 tracking-tight">
                {isAdminView ? 'All Atelier Shipment Tracking' : 'My Orders & Live Tracking'}
              </h1>
              <p className="text-xs sm:text-sm text-stone-600 mt-1.5 max-w-2xl leading-relaxed">
                {isAdminView
                  ? 'Admin Logistics Console: monitor all client shipments, update delivery checkpoints, and inspect live courier routes.'
                  : 'Track your personal purchases, live courier route map, and delivery milestones for orders placed on your account.'}
              </p>
            </div>

            {/* User Session Status & Account Switcher */}
            {currentUser ? (
              <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-3.5 text-xs flex flex-wrap items-center gap-3.5 shrink-0">
                <div className="w-10 h-10 rounded-full bg-stone-900 text-amber-200 font-bold flex items-center justify-center text-sm shadow-xs">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-stone-900 truncate max-w-[180px]">
                      {currentUser.name}
                    </span>
                    <span className="text-[10px] font-semibold uppercase px-1.5 py-0.2 bg-stone-200/70 text-stone-700 rounded">
                      {currentUser.role}
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-500 truncate block max-w-[180px] font-mono mt-0.5">
                    {currentUser.email || currentUser.phone}
                  </span>
                </div>
                <div className="flex items-center gap-2 pl-2 border-l border-stone-200">
                  {currentUser.role === 'admin' ? (
                    <button
                      onClick={openAdmin}
                      className="px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-black text-white text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      Admin Studio
                    </button>
                  ) : (
                    <button
                      onClick={() => logout('login')}
                      className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-stone-100 border border-stone-300 text-stone-800 text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      Login as Admin
                    </button>
                  )}
                  <button
                    onClick={() => logout('home')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <button
                  onClick={openLogin}
                  className="bg-stone-900 hover:bg-black text-white text-xs font-semibold uppercase tracking-wider px-5 py-3 rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-2"
                >
                  <Lock className="w-4 h-4 text-amber-300" />
                  <span>Sign In (1-Click Google / Email)</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* MASTER-DETAIL SPLIT LAYOUT: ORDER SELECTOR LIST (LEFT) + DETAILED TRACKING DOSSIER (RIGHT) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* ========================================================= */}
          {/* LEFT COLUMN: ORDER SELECTION & ATELIER PIPELINE LIST (5 Cols) */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Order Selector Card */}
            <div className="bg-white border border-stone-200/90 rounded-2xl p-5 shadow-xs space-y-4">
              
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div>
                  <h2 className="font-serif text-lg text-stone-900 font-normal">
                    {isAdminView ? 'All Atelier Deliveries' : 'Your Orders'}
                  </h2>
                  <p className="text-[11px] text-stone-500">
                    {isAdminView ? 'Select any client order to inspect' : 'Only your personal orders appear here'}
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                  {filteredOrders.length} {filteredOrders.length === 1 ? 'Order' : 'Orders'}
                </span>
              </div>

              {/* Instant Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isAdminView ? 'Search Order ID, recipient, or city...' : 'Search your Order ID or AWB...'}
                  className="w-full bg-stone-50 border border-stone-200 focus:bg-white focus:border-stone-900 rounded-xl pl-9 pr-3.5 py-2.5 text-xs font-medium text-stone-800 placeholder-stone-400 focus:outline-none transition-colors"
                />
              </div>

              {/* ORDER SELECTION LIST */}
              <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-8 text-stone-500 text-xs space-y-3">
                    <ShoppingBag className="w-8 h-8 text-stone-300 mx-auto" />
                    <div className="space-y-1">
                      <p className="font-semibold text-stone-800">
                        {searchQuery.trim()
                          ? 'No matching orders in your account'
                          : "You haven't placed any orders yet"}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {searchQuery.trim()
                          ? 'Clear the search filter to see all your orders.'
                          : 'When you purchase a shirt, suit, trouser, or loafer, only your own orders will appear here.'}
                      </p>
                    </div>
                    {searchQuery.trim() ? (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="px-4 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold cursor-pointer"
                      >
                        Clear Search
                      </button>
                    ) : (
                      <button
                        onClick={goHome}
                        className="px-4 py-2 rounded-lg bg-stone-900 hover:bg-black text-white text-xs font-semibold cursor-pointer"
                      >
                        Explore Menswear &rarr;
                      </button>
                    )}
                  </div>
                ) : (
                  filteredOrders.map((order) => {
                    const isSelected = activeOrder?.id === order.id;
                    const st = getStatusInfo(order.status);
                    const firstItem = order.items?.[0];
                    const secondItem = order.items?.[1];

                    return (
                      <div
                        key={order.id}
                        onClick={() => setSelectedOrderId(order.id)}
                        className={`group relative p-4 rounded-xl border transition-all cursor-pointer text-left ${
                          isSelected
                            ? 'bg-amber-50/40 border-stone-900 ring-1 ring-stone-900 shadow-sm'
                            : 'bg-white border-stone-200/90 hover:border-stone-400 hover:bg-stone-50/50'
                        }`}
                      >
                        {/* Selected Indicator Pill */}
                        {isSelected && (
                          <div className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-bold text-stone-900 uppercase tracking-widest bg-amber-100/80 px-2 py-0.5 rounded border border-amber-300/60">
                            <span>Viewing</span>
                          </div>
                        )}

                        {/* Top: ID + Status */}
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="font-mono text-xs font-bold text-stone-900">
                            #{order.id}
                          </span>
                          <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${st.color}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`}></span>
                            <span>{st.label}</span>
                          </span>
                        </div>

                        {/* Recipient & City */}
                        <div className="text-xs font-semibold text-stone-800">
                          {order.customerName}
                          <span className="text-stone-400 font-normal"> &bull; {order.city}</span>
                        </div>

                        {/* Garment Thumbnails & Preview */}
                        <div className="flex items-center gap-2 mt-2.5 pt-2.5 border-t border-stone-100">
                          <div className="flex -space-x-2 shrink-0">
                            {firstItem && (
                              <img
                                src={firstItem.product?.images?.[0] || '/images/menswear/ivory-gurkha-trousers.jpg'}
                                alt="Garment"
                                className="w-8 h-10 object-cover rounded border border-white shadow-2xs"
                              />
                            )}
                            {secondItem && (
                              <img
                                src={secondItem.product?.images?.[0] || '/images/menswear/camel-chesterfield-overcoat.jpg'}
                                alt="Garment"
                                className="w-8 h-10 object-cover rounded border border-white shadow-2xs"
                              />
                            )}
                          </div>
                          
                          <div className="min-w-0 flex-1 text-[11px] text-stone-600 truncate">
                            {firstItem?.product?.title || 'Luxury Atelier Garment'}
                            {order.items?.length > 1 && (
                              <span className="text-stone-400 font-medium"> +{order.items.length - 1} more</span>
                            )}
                          </div>
                        </div>

                        {/* Bottom: Date & Total Price */}
                        <div className="flex items-center justify-between text-xs pt-2 mt-2 border-t border-stone-100 text-stone-500 font-medium">
                          <span>{order.date || 'Nov 2026'}</span>
                          <span className="font-bold text-stone-900">
                            ₹{order.totalAmount?.toLocaleString('en-IN')}
                          </span>
                        </div>

                      </div>
                    );
                  })
                )}
              </div>

            </div>

            {/* Quick Helper Note */}
            <div className="bg-stone-100/70 border border-stone-200/70 rounded-xl p-3.5 text-[11px] text-stone-600 flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Every order is tracked separately with its unique live Air Waybill and master tailoring verification.
              </span>
            </div>

          </div>

          {/* ========================================================= */}
          {/* RIGHT COLUMN: LIVE SHIPMENT TRACKING DOSSIER (7 Cols) */}
          {/* ========================================================= */}
          <div className="lg:col-span-7 space-y-6">
            
            {activeOrder ? (
              <>
                {/* 1. ORDER HERO & LOGISTICS DETAILS CARD */}
                <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-xs space-y-5">
                  
                  {/* Status Banner */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${statusInfo.color}`}>
                          {statusInfo.badgeText}
                        </span>
                        <span className="font-mono text-sm font-bold text-stone-900">
                          #{activeOrder.id}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 pt-0.5">
                        Placed on <strong className="text-stone-800">{activeOrder.date || 'Nov 22, 2026'}</strong> via{' '}
                        <strong className="text-stone-800">{activeOrder.paymentMode || 'UPI Instant'}</strong>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] uppercase tracking-wider text-stone-400 font-bold block">
                        Total Order Value
                      </span>
                      <span className="font-serif text-xl sm:text-2xl font-normal text-stone-900">
                        ₹{activeOrder.totalAmount?.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* 2-Column Courier & Recipient Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                    
                    {/* Carrier & AWB */}
                    <div className="space-y-1.5 bg-stone-50/70 p-3.5 rounded-xl border border-stone-200/70">
                      <span className="text-[10px] uppercase tracking-widest text-stone-500 font-bold block">
                        Courier Carrier &amp; Air Waybill
                      </span>
                      <div className="text-sm font-bold text-stone-900">
                        {activeOrder.carrier || 'Blue Dart Priority Air Express'}
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <span className="font-mono text-xs font-semibold bg-white px-2.5 py-1 rounded border border-stone-200 text-stone-800 shadow-2xs">
                          {activeOrder.awbNumber || 'OM-948210384'}
                        </span>
                        <button
                          onClick={() => handleCopyAWB(activeOrder.awbNumber || 'OM-948210384')}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-600 hover:text-black bg-stone-100 hover:bg-stone-200 px-2 py-1 rounded transition-colors cursor-pointer"
                          title="Copy Air Waybill"
                        >
                          {copiedAWB ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Recipient & Destination */}
                    <div className="space-y-1.5 bg-stone-50/70 p-3.5 rounded-xl border border-stone-200/70">
                      <span className="text-[10px] uppercase tracking-widest text-stone-500 font-bold block">
                        Recipient &amp; Delivery Destination
                      </span>
                      <div className="text-sm font-bold text-stone-900">
                        {activeOrder.customerName}
                      </div>
                      <div className="text-stone-600 text-[11px]">
                        {activeOrder.phone}
                      </div>
                      <div className="text-stone-500 text-[11px] leading-relaxed pt-0.5">
                        {activeOrder.address}, {activeOrder.city} {activeOrder.pincode ? `- ${activeOrder.pincode}` : ''}
                      </div>
                    </div>

                  </div>

                </div>

                {/* 1.5 LIVE LOGISTICS ROUTE MAP & HUB TELEMETRY */}
                <div className="bg-white border border-stone-200/90 rounded-2xl overflow-hidden shadow-xs">
                  <div className="px-6 py-4 border-b border-stone-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-slate-900 text-amber-300 flex items-center justify-center">
                        <Navigation className="w-4 h-4" />
                      </span>
                      <div>
                        <h3 className="font-serif text-base text-stone-900 leading-tight">
                          Live Route &amp; Hub Telemetry
                        </h3>
                        <p className="text-[11px] text-stone-500">
                          {routeGeometry.originName} &rarr; {activeOrder.address ? `${activeOrder.city}` : routeGeometry.destName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-full">
                        <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
                        <span>{activeOrder.etaText || 'Express Scheduled'}</span>
                      </span>
                      <span className="font-mono text-xs font-bold text-stone-800 bg-stone-100 px-2.5 py-1 rounded-md border border-stone-200">
                        {routeGeometry.progress}%
                      </span>
                    </div>
                  </div>

                  {/* Interactive Vector Corridor Map */}
                  <div className="relative bg-[#0B1220] px-4 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-[11px]">
                      <div className="inline-flex items-center gap-1.5 bg-slate-900/90 border border-slate-700/80 text-slate-200 px-2.5 py-1 rounded-md">
                        <MapPin className="w-3.5 h-3.5 text-amber-400" />
                        <span className="text-slate-400">Current Hub:</span>
                        <span className="font-semibold text-white">
                          {activeOrder.currentLocation || `${activeOrder.city} Priority Hub`}
                        </span>
                      </div>
                      <span className="text-slate-400 font-mono text-[10px]">
                        AWB: {activeOrder.awbNumber} &bull; {statusInfo.label.toUpperCase()}
                      </span>
                    </div>

                    <div className="w-full rounded-xl overflow-hidden border border-slate-800 bg-[#0F172A]">
                      <svg viewBox="0 0 460 230" className="w-full h-56 sm:h-64 block">
                        <defs>
                          <linearGradient id="omRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#10B981" />
                            <stop offset="100%" stopColor="#F59E0B" />
                          </linearGradient>
                          <pattern id="omMapGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
                          </pattern>
                        </defs>

                        <rect width="460" height="230" fill="url(#omMapGrid)" />

                        {/* Subtle Regional Hub Context Dots */}
                        {[
                          { x: 228, y: 58, code: 'DEL' },
                          { x: 185, y: 88, code: 'JAI' },
                          { x: 140, y: 122, code: 'AMD' },
                          { x: 355, y: 122, code: 'CCU' },
                          { x: 148, y: 158, code: 'BOM' },
                          { x: 252, y: 172, code: 'HYD' },
                          { x: 222, y: 204, code: 'BLR' },
                          { x: 288, y: 202, code: 'MAA' }
                        ].map((hub) => (
                          <g key={hub.code} opacity="0.45">
                            <circle cx={hub.x} cy={hub.y} r="2.2" fill="#64748B" />
                            <text x={hub.x + 5} y={hub.y + 3} fontSize="8" fill="#64748B" fontFamily="monospace">
                              {hub.code}
                            </text>
                          </g>
                        ))}

                        {/* Dashed Planned Route Arc */}
                        <path
                          d={`M ${routeGeometry.start.x} ${routeGeometry.start.y} Q ${routeGeometry.cx} ${routeGeometry.cy} ${routeGeometry.end.x} ${routeGeometry.end.y}`}
                          fill="none"
                          stroke="#334155"
                          strokeWidth="2.5"
                          strokeDasharray="6 5"
                        />

                        {/* Active Travelled Progress Arc (approximated smoothly from origin through live point) */}
                        <path
                          d={`M ${routeGeometry.start.x} ${routeGeometry.start.y} Q ${
                            routeGeometry.start.x + (routeGeometry.cx - routeGeometry.start.x) * (routeGeometry.progress / 100)
                          } ${
                            routeGeometry.start.y + (routeGeometry.cy - routeGeometry.start.y) * (routeGeometry.progress / 100)
                          } ${routeGeometry.curX} ${routeGeometry.curY}`}
                          fill="none"
                          stroke="url(#omRouteGrad)"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />

                        {/* Origin Hub Node */}
                        <g>
                          <circle cx={routeGeometry.start.x} cy={routeGeometry.start.y} r="6" fill="#10B981" stroke="#0B1220" strokeWidth="2" />
                          <rect
                            x={Math.max(8, routeGeometry.start.x - 42)}
                            y={routeGeometry.start.y + 10}
                            width="84"
                            height="18"
                            rx="4"
                            fill="#0F172A"
                            stroke="#1E293B"
                          />
                          <text
                            x={Math.max(50, routeGeometry.start.x)}
                            y={routeGeometry.start.y + 22}
                            textAnchor="middle"
                            fontSize="8.5"
                            fontWeight="600"
                            fill="#E2E8F0"
                            fontFamily="sans-serif"
                          >
                            {routeGeometry.originName.slice(0, 14)}
                          </text>
                        </g>

                        {/* Destination Hub Node */}
                        <g>
                          <circle
                            cx={routeGeometry.end.x}
                            cy={routeGeometry.end.y}
                            r="6.5"
                            fill={routeGeometry.progress >= 100 ? '#10B981' : '#FFFFFF'}
                            stroke="#0B1220"
                            strokeWidth="2"
                          />
                          <rect
                            x={Math.min(365, Math.max(8, routeGeometry.end.x - 42))}
                            y={routeGeometry.end.y + 10}
                            width="86"
                            height="18"
                            rx="4"
                            fill="#0F172A"
                            stroke="#334155"
                          />
                          <text
                            x={Math.min(408, Math.max(51, routeGeometry.end.x))}
                            y={routeGeometry.end.y + 22}
                            textAnchor="middle"
                            fontSize="8.5"
                            fontWeight="700"
                            fill="#F8FAFC"
                            fontFamily="sans-serif"
                          >
                            {routeGeometry.destName.slice(0, 15)}
                          </text>
                        </g>

                        {/* Pulsing Live Parcel Marker */}
                        <g>
                          <circle cx={routeGeometry.curX} cy={routeGeometry.curY} r="14" fill="rgba(245, 158, 11, 0.22)">
                            <animate attributeName="r" values="9;16;9" dur="2s" repeatCount="indefinite" />
                            <animate attributeName="opacity" values="0.7;0.15;0.7" dur="2s" repeatCount="indefinite" />
                          </circle>
                          <circle cx={routeGeometry.curX} cy={routeGeometry.curY} r="7.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
                          <rect
                            x={Math.min(315, Math.max(10, routeGeometry.curX - 58))}
                            y={Math.max(8, routeGeometry.curY - 30)}
                            width="116"
                            height="19"
                            rx="9"
                            fill="#F59E0B"
                          />
                          <text
                            x={Math.min(373, Math.max(68, routeGeometry.curX))}
                            y={Math.max(20.5, routeGeometry.curY - 17.5)}
                            textAnchor="middle"
                            fontSize="8.5"
                            fontWeight="700"
                            fill="#0F172A"
                            fontFamily="sans-serif"
                          >
                            {statusInfo.label.toUpperCase()} ({routeGeometry.progress}%)
                          </text>
                        </g>
                      </svg>
                    </div>

                    {/* 5-Stage Visual Corridor Stepper */}
                    <div className="grid grid-cols-5 gap-1.5 mt-3">
                      {stageSteps.map((s) => {
                        const completed = s.step < statusInfo.step || (statusInfo.step === 5 && s.step === 5);
                        const active = s.step === statusInfo.step && statusInfo.step < 5;
                        return (
                          <div
                            key={s.step}
                            className={`rounded-lg px-2 py-2 border text-center transition-all ${
                              completed
                                ? 'bg-emerald-950/60 border-emerald-700/70 text-emerald-200'
                                : active
                                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                                : 'bg-slate-900/60 border-slate-800 text-slate-500'
                            }`}
                          >
                            <div className="text-[10px] font-bold truncate">{s.title}</div>
                            <div className="text-[9px] opacity-80 truncate hidden sm:block">{s.desc}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 2. SHIPMENT PROGRESS MILESTONES & MANUAL LOGS */}
                <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-xs space-y-6">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <h3 className="font-serif text-base text-stone-900 font-normal">
                      Shipment Milestones &amp; Route Scan Log
                    </h3>
                    <span className="text-[11px] font-semibold text-stone-500">
                      Step {statusInfo.step} of 5 · {statusInfo.label}
                    </span>
                  </div>

                  {/* Admin-Entered Manual Scan Checkpoints */}
                  {manualCheckpoints.length > 0 && (
                    <div className="bg-stone-50/80 border border-stone-200/80 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-stone-500">
                          Live Courier &amp; Dispatch Scan Feed ({manualCheckpoints.length})
                        </span>
                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          Updated by Concierge Desk
                        </span>
                      </div>
                      <div className="space-y-3">
                        {manualCheckpoints.map((cp, idx) => (
                          <div
                            key={cp.id}
                            className={`flex items-start justify-between gap-3 p-3 rounded-lg border text-xs ${
                              idx === 0
                                ? 'bg-white border-amber-300 shadow-2xs'
                                : 'bg-white/80 border-stone-200'
                            }`}
                          >
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${idx === 0 ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                                <span className="font-bold text-stone-900">{cp.title}</span>
                                <span className="text-[10px] font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded">
                                  {cp.location}
                                </span>
                              </div>
                              <p className="text-[11px] text-stone-600 pl-4 leading-relaxed">{cp.note}</p>
                            </div>
                            <span className="text-[10px] font-mono text-stone-500 whitespace-nowrap">
                              {cp.timestamp}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 5-Stage Master Pipeline */}
                  <div className="relative pl-6 space-y-6 border-l-2 border-stone-200 ml-3">
                    {milestones.map((m) => {
                      const isPast = m.step < statusInfo.step || (statusInfo.step === 5 && m.step === 5);
                      const isCurrent = m.step === statusInfo.step && statusInfo.step < 5;

                      return (
                        <div key={m.step} className="relative group">
                          <div
                            className={`absolute -left-[31px] top-0.5 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${
                              isPast
                                ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                                : isCurrent
                                ? 'bg-amber-500 border-amber-600 text-white animate-pulse'
                                : 'bg-white border-stone-300 text-stone-300'
                            }`}
                          >
                            {isPast ? (
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            ) : isCurrent ? (
                              <span className="w-2 h-2 rounded-full bg-white"></span>
                            ) : (
                              <span className="w-1.5 h-1.5 rounded-full bg-stone-300"></span>
                            )}
                          </div>

                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={`text-xs font-bold ${
                                  isCurrent
                                    ? 'text-amber-900'
                                    : isPast
                                    ? 'text-stone-900'
                                    : 'text-stone-400'
                                }`}
                              >
                                {m.title}
                              </span>
                              <span className="text-[11px] text-stone-400 font-mono">
                                {m.date}
                              </span>
                            </div>
                            <p className="text-xs text-stone-500 leading-relaxed max-w-xl">
                              {m.description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 3. ENSEMBLE LINE ITEMS (SHOWCASING OLD MONEY DRESSES & SUITING) */}
                <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <h3 className="font-serif text-base text-stone-900 font-normal flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-stone-700" />
                      <span>Garments in this Shipment ({activeOrder.items?.length || 1})</span>
                    </h3>
                    <span className="text-xs text-stone-500">
                      Total: <strong className="text-stone-900">₹{activeOrder.totalAmount?.toLocaleString('en-IN')}</strong>
                    </span>
                  </div>

                  <div className="space-y-3">
                    {activeOrder.items?.map((item: any, idx: number) => {
                      const badge = getGarmentBadge(item.product?.title, item.product?.category);
                      const garmentImg = item.product?.images?.[0] || '/images/menswear/ivory-gurkha-trousers.jpg';

                      return (
                        <div
                          key={idx}
                          className="flex items-center gap-4 p-3.5 rounded-xl border border-stone-200/80 bg-stone-50/40 hover:bg-stone-50 transition-all"
                        >
                          {/* Image */}
                          <div className="relative w-16 h-22 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0 border border-stone-200 shadow-2xs">
                            <img
                              src={garmentImg}
                              alt={item.product?.title || 'Luxury Garment'}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          {/* Details */}
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                                {item.product?.brand || 'OLD MONEY ATELIER'}
                              </span>
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${badge.color}`}>
                                {badge.label}
                              </span>
                            </div>

                            <h4 className="font-semibold text-sm text-stone-900 truncate">
                              {item.product?.title || 'Bespoke Menswear Garment'}
                            </h4>

                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                              <span>Size: <strong className="text-stone-800 font-semibold">{item.selectedSize || '40R'}</strong></span>
                              <span>&bull;</span>
                              <span>Color: <strong className="text-stone-800 font-semibold">{item.selectedColor || 'Midnight Obsidian'}</strong></span>
                              <span>&bull;</span>
                              <span>Qty: <strong className="text-stone-800 font-semibold">{item.quantity || 1}</strong></span>
                            </div>
                          </div>

                          {/* Price */}
                          <div className="text-right flex-shrink-0">
                            <div className="font-serif text-sm font-semibold text-stone-900">
                              ₹{((item.product?.price || 7499) * (item.quantity || 1)).toLocaleString('en-IN')}
                            </div>
                            <span className="text-[10px] text-emerald-700 font-semibold block pt-0.5">
                              Included in Order
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 4. CONCIERGE ASSISTANCE & TAILORING LINE */}
                <div className="bg-white border border-stone-200/90 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800 shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-bold text-stone-900 block text-xs">
                        Need Custom Fitting, Alterations or Delivery Rescheduling?
                      </span>
                      <span className="text-stone-500 text-[11px]">
                        Direct priority line to our master tailoring concierge.
                      </span>
                    </div>
                  </div>

                  <a
                    href="tel:18002674444"
                    className="font-bold text-stone-900 flex items-center gap-2 bg-stone-100 hover:bg-stone-200 px-4 py-2.5 rounded-xl transition-colors cursor-pointer self-start sm:self-auto shrink-0 shadow-2xs"
                  >
                    <Phone className="w-4 h-4 text-stone-700" />
                    <span>Call Concierge: 1800-267-4444</span>
                  </a>
                </div>

              </>
            ) : (
              <div className="bg-white border border-stone-200/90 rounded-2xl p-12 text-center shadow-xs space-y-4">
                <Package className="w-10 h-10 text-stone-300 mx-auto" />
                <h3 className="font-serif text-xl text-stone-900 font-normal">
                  {filteredOrders.length === 0 ? 'Your Order History is Empty' : 'No Order Selected'}
                </h3>
                <p className="text-xs text-stone-500 max-w-md mx-auto leading-relaxed">
                  {filteredOrders.length === 0
                    ? `Signed in as ${currentUser?.email || currentUser?.name}. Just like Amazon and Flipkart, only orders placed by your account appear here — other customers' orders are private.`
                    : 'Please select an order from your list on the left to inspect its live courier route and garments.'}
                </p>
                {filteredOrders.length === 0 && (
                  <button
                    onClick={goHome}
                    className="inline-flex items-center gap-2 bg-stone-900 hover:bg-black text-white text-xs font-semibold uppercase tracking-wider px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-amber-300" />
                    <span>Continue Shopping</span>
                  </button>
                )}
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};
