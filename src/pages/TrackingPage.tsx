import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Search,
  Check,
  Copy,
  ShoppingBag,
  Lock,
  Package,
  ChevronRight,
  LogOut,
  MapPin,
  Phone,
  Truck,
  Clock
} from 'lucide-react';
import { useECommerce, AdminOrder } from '../context/ECommerceContext';
import { apiTrackOrder } from '../services/backendApi';
import { GoogleRouteMap } from '../components/tracking/GoogleRouteMap';

type StageFilter = 'ALL' | 'CONFIRMED' | 'PACKED' | 'DISPATCHED' | 'REACHING_SOON' | 'DELIVERED';
type DetailTab = 'map' | 'items' | 'timeline';

import { Receipt as InvoiceReceiptIcon } from 'lucide-react';
import { OrderInvoiceModal } from '../components/invoice/OrderInvoiceModal';

export const TrackingPage: React.FC = () => {
  const [isInvoiceOpen, setIsInvoiceOpen] = React.useState(false);
  const {
    activeTrackingId,
    adminOrders,
    currentUser,
    customerOrders,
    storeContent,
    updateOrderStatus,
    updateOrderTracking,
    openLogin,
    goHome,
    openAdmin,
    logout
  } = useECommerce();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [stageFilter, setStageFilter] = useState<StageFilter>('ALL');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(activeTrackingId || '');
  const [activeTab, setActiveTab] = useState<DetailTab>('map');
  const [copiedAWB, setCopiedAWB] = useState<boolean>(false);
  const [remoteOrder, setRemoteOrder] = useState<AdminOrder | null>(null);

  const isAdminView = currentUser?.role === 'admin';

  const availableOrders = useMemo(() => {
    if (!currentUser) return [];
    return isAdminView ? adminOrders : customerOrders;
  }, [currentUser, isAdminView, adminOrders, customerOrders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const digitsOnly = q.replace(/\D/g, '');
    return availableOrders.filter((o) => {
      const matchesStage =
        stageFilter === 'ALL' ||
        o.status === stageFilter ||
        (stageFilter === 'CONFIRMED' && o.status === 'PLACED');
      if (!matchesStage) return false;
      if (!q) return true;
      const matchId = o.id.toLowerCase().includes(q);
      const matchName = o.customerName.toLowerCase().includes(q);
      const matchCity = o.city.toLowerCase().includes(q);
      const matchAWB = o.awbNumber?.toLowerCase().includes(q);
      const matchPhone = digitsOnly.length >= 4 && o.phone.replace(/\D/g, '').includes(digitsOnly);
      return matchId || matchName || matchCity || matchAWB || matchPhone;
    });
  }, [availableOrders, searchQuery, stageFilter]);

  useEffect(() => {
    if (activeTrackingId && availableOrders.some((o) => o.id.toLowerCase() === activeTrackingId.toLowerCase())) {
      setSelectedOrderId(activeTrackingId);
      return;
    }
    if (selectedOrderId && availableOrders.some((o) => o.id.toLowerCase() === selectedOrderId.toLowerCase())) {
      return;
    }
    setSelectedOrderId(filteredOrders[0]?.id || '');
  }, [activeTrackingId, availableOrders, filteredOrders, selectedOrderId]);

  useEffect(() => {
    if (selectedOrderId && isAdminView) {
      const localFound = availableOrders.find((o) => o.id.toLowerCase() === selectedOrderId.toLowerCase());
      if (!localFound) {
        apiTrackOrder(selectedOrderId.trim())
          .then((res) => {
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
                paymentStatus: res.data.payment_status,
                paymentReference: res.data.payment_reference,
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

  const activeOrder: AdminOrder | null = useMemo(() => {
    if (filteredOrders.length === 0 && !isAdminView) return null;
    if (!selectedOrderId) return filteredOrders[0] || null;
    const local = availableOrders.find((o) => o.id.toLowerCase() === selectedOrderId.toLowerCase());
    if (isAdminView) {
      return local || remoteOrder || filteredOrders[0] || null;
    }
    return local || filteredOrders[0] || null;
  }, [selectedOrderId, availableOrders, remoteOrder, filteredOrders, isAdminView]);

  const handleCopyAWB = (awb: string) => {
    navigator.clipboard.writeText(awb);
    setCopiedAWB(true);
    setTimeout(() => setCopiedAWB(false), 1800);
  };

  const getStatusMeta = (status: string = 'CONFIRMED') => {
    switch (status) {
      case 'DELIVERED':
        return { label: 'Delivered', pill: 'bg-emerald-50 text-emerald-800 border-emerald-200', step: 5, progress: 100 };
      case 'REACHING_SOON':
        return { label: 'Reaching Soon', pill: 'bg-teal-50 text-teal-800 border-teal-200', step: 4, progress: 88 };
      case 'DISPATCHED':
        return { label: 'On the Way', pill: 'bg-amber-50 text-amber-800 border-amber-200', step: 3, progress: 65 };
      case 'PACKED':
        return { label: 'Packed', pill: 'bg-indigo-50 text-indigo-800 border-indigo-200', step: 2, progress: 35 };
      case 'CONFIRMED':
      case 'PLACED':
      default:
        return { label: 'Confirmed', pill: 'bg-blue-50 text-blue-800 border-blue-200', step: 1, progress: 18 };
    }
  };

  const statusMeta = getStatusMeta(activeOrder?.status);

  const stageOptions: Array<{ key: AdminOrder['status']; short: string; progress: number; eta: string }> = [
    { key: 'CONFIRMED', short: 'Confirmed', progress: 18, eta: 'Confirmed · Preparing Dispatch' },
    { key: 'PACKED', short: 'Packed', progress: 35, eta: 'Packed · Courier Pickup Scheduled' },
    { key: 'DISPATCHED', short: 'On the Way', progress: 65, eta: 'In Transit · 1–2 Business Days' },
    { key: 'REACHING_SOON', short: 'Reaching Soon', progress: 88, eta: 'Out for Delivery Today' },
    { key: 'DELIVERED', short: 'Delivered', progress: 100, eta: 'Delivered & Signed' }
  ];

  // Require login to protect customer orders & addresses
  if (!currentUser) {
    return (
      <div className="min-h-[80vh] bg-[#FAF8F4] text-slate-800 font-sans py-14 px-4">
        <div className="max-w-md mx-auto bg-white border border-stone-200 rounded-2xl p-8 text-center space-y-5 shadow-xs">
          <div className="w-12 h-12 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-serif text-2xl text-stone-900">Sign In to Track Orders</h1>
            <p className="text-xs text-stone-500">
              View live delivery maps and status updates for orders placed on your account.
            </p>
          </div>
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={openLogin}
              className="w-full bg-stone-900 hover:bg-black text-white text-xs font-semibold py-3 px-5 rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Sign In / Create Account</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goHome}
              className="w-full bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-medium py-2.5 px-5 rounded-lg cursor-pointer"
            >
              Back to Store
            </button>
          </div>
        </div>
      </div>
    );
  }

  const originCity =
    storeContent.defaultShopLocation?.trim() ||
    (activeOrder?.originCity && !activeOrder.originCity.toLowerCase().includes('mumbai')
      ? activeOrder.originCity
      : 'Hosur, Tamil Nadu');

  const scanLogs = activeOrder?.trackingUpdates || [];

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-800 font-sans pb-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-5">
        {/* Clean Single Top Bar */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={goHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-medium text-stone-700 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-semibold text-stone-900 leading-tight">
                {isAdminView ? 'All Orders & Delivery Overview' : 'My Orders & Live Tracking'}
              </h1>
              <p className="text-[11px] text-stone-500">
                {isAdminView
                  ? `Showing ${filteredOrders.length} of ${availableOrders.length} orders · Select any order to check route, payment & update stage`
                  : `${currentUser.email} · Your orders (${filteredOrders.length})`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Simple Stage Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1 bg-stone-100 p-1 rounded-lg text-[11px]">
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'CONFIRMED', label: 'Confirmed' },
                  { id: 'PACKED', label: 'Packed' },
                  { id: 'DISPATCHED', label: 'On the Way' },
                  { id: 'DELIVERED', label: 'Delivered' }
                ] as Array<{ id: StageFilter; label: string }>
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStageFilter(f.id)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                    stageFilter === f.id ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {isAdminView && (
              <button
                type="button"
                onClick={openAdmin}
                className="text-xs bg-stone-900 hover:bg-black text-amber-300 font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Admin Studio &rarr;
              </button>
            )}
            <button
              type="button"
              onClick={() => logout('home')}
              className="text-xs bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-2.5 py-1.5 rounded-lg font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Clean 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Compact Order Picker */}
          <div className="lg:col-span-4 bg-white border border-stone-200 rounded-xl p-4 space-y-3 shadow-2xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, name, city, or phone..."
                className="w-full bg-stone-50 border border-stone-200 rounded-lg pl-8 pr-3 py-2 text-xs text-stone-900 focus:outline-none focus:border-stone-800"
              />
            </div>

            <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
              {filteredOrders.length === 0 ? (
                <div className="py-10 text-center text-xs text-stone-400">
                  No orders found.
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const meta = getStatusMeta(order.status);
                  const isSelected = activeOrder?.id === order.id;
                  return (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => setSelectedOrderId(order.id)}
                      className={`w-full text-left p-3 rounded-lg border transition-all cursor-pointer space-y-1.5 ${
                        isSelected
                          ? 'bg-stone-50 border-stone-900 ring-1 ring-stone-900/15'
                          : 'bg-white border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-stone-900">#{order.id}</span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${meta.pill}`}>
                          {meta.label}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-stone-800 truncate">
                          {order.customerName}
                        </span>
                        <span className="font-semibold text-stone-900 tabular-nums shrink-0">
                          ₹{order.totalAmount?.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-600 truncate">
                        {order.address ? `${order.address}, ` : ''}{order.city}{order.pincode ? ` - ${order.pincode}` : ''}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-stone-500">
                        <span className="truncate">
                          {order.items?.[0]?.product?.title || `${order.itemsCount} item(s)`}
                        </span>
                        <span className="shrink-0 ml-2">{order.date || 'Recent'}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT: Simple Unified Order & Map Inspector */}
          <div className="lg:col-span-8">
            {activeOrder ? (
              <div className="bg-white border border-stone-200 rounded-xl shadow-2xs overflow-hidden">
                {/* 1. Order Header Summary */}
                <div className="p-4 sm:p-5 border-b border-stone-100 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-base font-bold text-stone-900">#{activeOrder.id}</span>
                        <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${statusMeta.pill}`}>
                          {statusMeta.label}
                        </span>
                        {activeOrder.paymentStatus && (
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                              activeOrder.paymentStatus === 'PAID'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-stone-100 text-stone-700 border-stone-200'
                            }`}
                          >
                            {activeOrder.paymentStatus.replace(/_/g, ' ')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-500">
                        Ordered {activeOrder.date || 'Recently'} &bull; {activeOrder.paymentMode}
                        {activeOrder.paymentReference ? ` (${activeOrder.paymentReference})` : ''}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] uppercase tracking-wider text-stone-400 block">Order Total</span>
                      <span className="text-xl font-bold text-stone-900 tabular-nums">
                        ₹{activeOrder.totalAmount?.toLocaleString('en-IN')}
                      </span>
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() => setIsInvoiceOpen(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 hover:bg-black text-white text-[11px] font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer"
                        >
                          <InvoiceReceiptIcon className="w-3.5 h-3.5 text-amber-300" />
                          <span>Tax Invoice / Bill</span>
                        </button>
                      </div>
                    </div>
                    <OrderInvoiceModal
                      order={
                        isInvoiceOpen
                          ? {
                              ...activeOrder,
                              orderId: activeOrder.id,
                              orderDate: activeOrder.date,
                              paymentMethod: activeOrder.paymentMode
                            }
                          : null
                      }
                      isOpen={isInvoiceOpen}
                      onClose={() => setIsInvoiceOpen(false)}
                    />
                  </div>

                  {/* Single Clean 5-Step Progress Bar (Admin can click directly to update!) */}
                  <div className="space-y-1.5">
                    {isAdminView && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 block">
                        Admin Quick Stage Update (Click any stage):
                      </span>
                    )}
                    <div className="grid grid-cols-5 gap-1.5">
                      {stageOptions.map((s, idx) => {
                        const stepNum = idx + 1;
                        const isDone = stepNum <= statusMeta.step;
                        const isCurrent = stepNum === statusMeta.step;
                        return (
                          <button
                            key={s.key}
                            type="button"
                            disabled={!isAdminView}
                            onClick={() => {
                              if (!isAdminView) return;
                              updateOrderStatus(activeOrder.id, s.key);
                              updateOrderTracking(activeOrder.id, {
                                progressPercent: s.progress,
                                etaText: s.eta,
                                currentLocation:
                                  s.key === 'DELIVERED'
                                    ? `${activeOrder.address}, ${activeOrder.city}`
                                    : s.key === 'REACHING_SOON'
                                    ? `${activeOrder.city} Delivery Hub`
                                    : s.key === 'DISPATCHED'
                                    ? `In Transit to ${activeOrder.city}`
                                    : originCity
                              });
                            }}
                            className={`rounded-lg px-2 py-1.5 text-[11px] font-medium border text-center transition-colors ${
                              isCurrent
                                ? 'bg-stone-900 text-white border-stone-900 font-semibold'
                                : isDone
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-stone-50 text-stone-500 border-stone-200'
                            } ${isAdminView ? 'cursor-pointer hover:border-stone-800' : 'cursor-default'}`}
                          >
                            <span className="block truncate">{stepNum}. {s.short}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Compact Customer & Courier Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                    <div className="bg-stone-50 border border-stone-200/80 rounded-lg p-3 space-y-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Delivery Address
                      </span>
                      <div className="font-semibold text-stone-900">{activeOrder.customerName}</div>
                      <div className="text-stone-600 flex items-center gap-1.5">
                        <Phone className="w-3 h-3 text-stone-400" />
                        <span>{activeOrder.phone}</span>
                      </div>
                      <div className="text-stone-500 text-[11px]">
                        {activeOrder.address}, {activeOrder.city} {activeOrder.pincode ? `- ${activeOrder.pincode}` : ''}
                      </div>
                    </div>

                    <div className="bg-stone-50 border border-stone-200/80 rounded-lg p-3 space-y-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1">
                        <Truck className="w-3 h-3" /> Courier &amp; Waybill
                      </span>
                      <div className="font-semibold text-stone-900">
                        {activeOrder.carrier || 'Blue Dart Priority Air Express'}
                      </div>
                      <div className="text-[11px] text-emerald-700 font-medium">
                        {activeOrder.etaText || 'Express Scheduled'}
                      </div>
                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="font-mono text-[11px] font-semibold bg-white px-2 py-0.5 rounded border border-stone-200">
                          {activeOrder.awbNumber || 'OM-948210384'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyAWB(activeOrder.awbNumber || 'OM-948210384')}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-700 hover:text-black bg-white border border-stone-200 px-2 py-0.5 rounded cursor-pointer"
                        >
                          {copiedAWB ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedAWB ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Simple Tab Switcher (Map | Items | Timeline) */}
                <div className="px-4 sm:px-5 pt-3 border-b border-stone-200 flex items-center justify-between gap-2 bg-stone-50/60">
                  <div className="flex items-center gap-4 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => setActiveTab('map')}
                      className={`pb-2.5 border-b-2 transition-colors cursor-pointer ${
                        activeTab === 'map'
                          ? 'border-stone-900 text-stone-900 font-semibold'
                          : 'border-transparent text-stone-500 hover:text-stone-800'
                      }`}
                    >
                      Live Google Map ({statusMeta.progress}%)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('items')}
                      className={`pb-2.5 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                        activeTab === 'items'
                          ? 'border-stone-900 text-stone-900 font-semibold'
                          : 'border-transparent text-stone-500 hover:text-stone-800'
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Items ({activeOrder.items?.length || activeOrder.itemsCount || 1})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('timeline')}
                      className={`pb-2.5 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                        activeTab === 'timeline'
                          ? 'border-stone-900 text-stone-900 font-semibold'
                          : 'border-transparent text-stone-500 hover:text-stone-800'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Scan Updates ({scanLogs.length})</span>
                    </button>
                  </div>
                </div>

                {/* 3. Tab Panel Body */}
                <div className="p-4 sm:p-5">
                  {activeTab === 'map' && (
                    <GoogleRouteMap
                      originName={originCity}
                      currentLocation={activeOrder.currentLocation}
                      destAddress={activeOrder.address}
                      destCity={activeOrder.city}
                      progressPercent={activeOrder.progressPercent ?? statusMeta.progress}
                      statusLabel={statusMeta.label}
                      compact
                    />
                  )}

                  {activeTab === 'items' && (
                    <div className="space-y-2.5">
                      {(activeOrder.items || []).map((item: any, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3.5 p-3 rounded-lg border border-stone-200 bg-stone-50/50 text-xs"
                        >
                          <img
                            src={item.product?.images?.[0] || '/images/menswear/ivory-gurkha-trousers.jpg'}
                            alt={item.product?.title || 'Garment'}
                            className="w-12 h-14 object-cover rounded border border-stone-200 bg-white shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-[10px] font-semibold uppercase text-stone-500">
                              {item.product?.brand || 'Old Money'}
                            </div>
                            <div className="font-semibold text-stone-900 truncate">
                              {item.product?.title || 'Menswear Garment'}
                            </div>
                            <div className="text-[11px] text-stone-500 mt-0.5">
                              Size: <strong className="text-stone-800">{item.selectedSize || 'Standard'}</strong> &bull;
                              Color: <strong className="text-stone-800 ml-1">{item.selectedColor || 'Default'}</strong> &bull;
                              Qty: <strong className="text-stone-800 ml-1">{item.quantity || 1}</strong>
                            </div>
                          </div>
                          <div className="font-bold text-stone-900 tabular-nums shrink-0">
                            ₹{((item.product?.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'timeline' && (
                    <div className="space-y-2.5">
                      {scanLogs.length === 0 ? (
                        <div className="py-8 text-center text-xs text-stone-500">
                          Current status: <strong className="text-stone-900">{statusMeta.label}</strong> &bull; Dispatched from{' '}
                          <strong className="text-stone-900">{originCity}</strong>.
                        </div>
                      ) : (
                        [...scanLogs].reverse().map((cp, idx) => (
                          <div
                            key={cp.id}
                            className={`p-3 rounded-lg border text-xs flex items-start justify-between gap-3 ${
                              idx === 0 ? 'bg-amber-50/50 border-amber-300' : 'bg-stone-50 border-stone-200'
                            }`}
                          >
                            <div className="space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-stone-900">{cp.title}</span>
                                <span className="text-[10px] bg-white border border-stone-200 px-2 py-0.5 rounded text-stone-600">
                                  {cp.location}
                                </span>
                              </div>
                              <p className="text-[11px] text-stone-600">{cp.note}</p>
                            </div>
                            <span className="text-[10px] font-mono text-stone-500 shrink-0">{cp.timestamp}</span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white border border-stone-200 rounded-xl p-10 text-center space-y-3">
                <Package className="w-8 h-8 text-stone-300 mx-auto" />
                <h2 className="text-base font-semibold text-stone-900">
                  {filteredOrders.length === 0 ? 'No Orders Found' : 'Select an Order'}
                </h2>
                <p className="text-xs text-stone-500">
                  Place an order or adjust your filter to view live tracking details.
                </p>
                <button
                  type="button"
                  onClick={goHome}
                  className="bg-stone-900 text-white text-xs font-medium px-4 py-2 rounded-lg cursor-pointer"
                >
                  Shop Collection
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
