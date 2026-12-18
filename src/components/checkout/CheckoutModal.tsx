import React, { useState, useEffect, useCallback } from 'react';
import QRCode from 'qrcode';
import {
  X,
  MapPin,
  CreditCard,
  Smartphone,
  ShieldCheck,
  AlertCircle,
  ShoppingBag,
  Check,
  Lock,
  Copy,
  RefreshCw,
  ExternalLink,
  Landmark,
} from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';
import { ShippingAddress } from '../../types';
import {
  PublicPaymentConfig,
  PaymentIntentResponse,
  apiGetPublicPaymentConfig,
  apiCreatePaymentIntent,
  apiVerifyPayment,
} from '../../services/backendApi';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, any>) => { open: () => void };
  }
}

export const CheckoutModal: React.FC = () => {
  const { isCheckoutOpen, setIsCheckoutOpen, cart, cartTotals, placeOrder, currentUser, openLogin } = useECommerce();

  const [step, setStep] = useState<'address' | 'payment'>('address');
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState<ShippingAddress>({
    fullName: '',
    phone: '',
    pincode: '',
    addressLine: '',
    city: '',
    state: '',
    addressType: 'HOME'
  });

  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'razorpay' | 'cod'>('upi');
  const [upiUtr, setUpiUtr] = useState('');
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [publicConfig, setPublicConfig] = useState<PublicPaymentConfig | null>(null);
  const [activeIntent, setActiveIntent] = useState<PaymentIntentResponse | null>(null);
  const [checkoutSessionNonce, setCheckoutSessionNonce] = useState<string>('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [intentLoading, setIntentLoading] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (isCheckoutOpen) {
      setStep('address');
      setValidationError(null);
      setActiveIntent(null);
      setQrDataUrl('');
      setUpiUtr('');
      const randNonce =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID().slice(0, 12)
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      setCheckoutSessionNonce(randNonce);
      const userDigits = currentUser?.phone ? currentUser.phone.replace(/\D/g, '').slice(-10) : '';
      setAddress((prev) => ({
        ...prev,
        fullName: currentUser?.role === 'customer' ? currentUser.name : prev.fullName,
        phone: userDigits.length === 10 ? userDigits : prev.phone
      }));
      if (currentUser?.email) {
        setCustomerEmail(currentUser.email);
      }
      apiGetPublicPaymentConfig().then((res) => {
        if (res.success && res.data) {
          setPublicConfig(res.data);
          if (!res.data.enable_upi_qr) {
            setPaymentMethod(res.data.enable_cod ? 'cod' : 'razorpay');
          } else {
            setPaymentMethod('upi');
          }
        }
      });
    }
  }, [isCheckoutOpen, currentUser]);

  const mapMode = (m: 'upi' | 'razorpay' | 'cod'): 'UPI_QR' | 'RAZORPAY' | 'COD' =>
    m === 'upi' ? 'UPI_QR' : m === 'razorpay' ? 'RAZORPAY' : 'COD';

  const generateSignedIntent = useCallback(
    async (mode: 'upi' | 'razorpay' | 'cod', forceFresh = false) => {
      if (cart.length === 0 || cartTotals.finalTotal <= 0) return null;
      setIntentLoading(true);
      setValidationError(null);
      const gatewayMode = mapMode(mode);
      const idemKey = forceFresh
        ? undefined
        : `${checkoutSessionNonce || 'sess'}-${gatewayMode}-${cartTotals.finalTotal}-${cart
            .map((c) => `${c.product.id}:${c.quantity}`)
            .join(',')}`.slice(0, 96);

      const res = await apiCreatePaymentIntent({
        gateway_mode: gatewayMode,
        amount: cartTotals.finalTotal,
        items: cart.map((item) => ({ price: item.product.price, quantity: item.quantity })),
        promo_discount: cartTotals.couponDiscount,
        shipping_fee: cartTotals.shippingFee,
        customer_email: (currentUser?.email || customerEmail || '').trim(),
        customer_name: address.fullName,
        customer_phone: address.phone,
        idempotency_key: idemKey,
      });

      setIntentLoading(false);

      if (!res.success || !res.data) {
        setValidationError(res.error || 'Unable to create encrypted payment session.');
        return null;
      }

      setActiveIntent(res.data);
      if (res.data.upi_uri) {
        try {
          const url = await QRCode.toDataURL(res.data.upi_uri, {
            width: 210,
            margin: 1,
            color: { dark: '#0F172A', light: '#FFFFFF' },
          });
          setQrDataUrl(url);
        } catch {
          setQrDataUrl('');
        }
      } else {
        setQrDataUrl('');
      }
      return res.data;
    },
    [cart, cartTotals, currentUser?.email, customerEmail, address.fullName, address.phone, checkoutSessionNonce]
  );

  // Auto-generate encrypted QR & HMAC session when arriving at payment step or switching to UPI
  useEffect(() => {
    if (isCheckoutOpen && step === 'payment' && paymentMethod === 'upi') {
      if (!activeIntent || activeIntent.gateway_mode !== 'UPI_QR' || Number(activeIntent.amount) !== cartTotals.finalTotal) {
        generateSignedIntent('upi');
      }
    }
  }, [isCheckoutOpen, step, paymentMethod, activeIntent, cartTotals.finalTotal, generateSignedIntent]);

  if (!isCheckoutOpen) return null;

  const handlePincodeChange = (pincode: string) => {
    const clean = pincode.replace(/\D/g, '').slice(0, 6);
    setAddress((prev) => ({
      ...prev,
      pincode: clean,
      city: clean.startsWith('11') ? 'New Delhi' : clean.startsWith('40') ? 'Mumbai' : clean.startsWith('56') ? 'Bengaluru' : clean.startsWith('50') ? 'Hyderabad' : clean.startsWith('70') ? 'Kolkata' : prev.city,
      state: clean.startsWith('11') ? 'Delhi' : clean.startsWith('40') ? 'Maharashtra' : clean.startsWith('56') ? 'Karnataka' : clean.startsWith('50') ? 'Telangana' : clean.startsWith('70') ? 'West Bengal' : prev.state
    }));
  };

  const handlePhoneChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 10);
    setAddress((prev) => ({ ...prev, phone: clean }));
    if (validationError && clean.length === 10) {
      setValidationError(null);
    }
  };

  const validateAndProceedToPayment = () => {
    if (!currentUser && (!customerEmail.trim() || !customerEmail.includes('@'))) {
      setValidationError('Please enter your email address (or sign in) so your order stays accessible in Your Orders.');
      return;
    }

    if (!address.fullName.trim() || address.fullName.trim().length < 2) {
      setValidationError('Please enter a valid full name for the delivery order.');
      return;
    }

    const cleanPhone = address.phone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length !== 10) {
      setValidationError('A valid 10-digit mobile phone number is strictly required for delivery tracking and courier SMS updates.');
      return;
    }

    if (!address.pincode || address.pincode.length !== 6) {
      setValidationError('Please enter a valid 6-digit postal pincode.');
      return;
    }

    if (!address.addressLine.trim() || address.addressLine.trim().length < 5) {
      setValidationError('Please provide complete house, building, and street address.');
      return;
    }

    if (!address.city.trim()) {
      setValidationError('Please specify the destination city.');
      return;
    }

    setValidationError(null);
    setStep('payment');
  };

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleCopyVpa = (vpa: string) => {
    navigator.clipboard.writeText(vpa);
    setCopiedVpa(true);
    setTimeout(() => setCopiedVpa(false), 1800);
  };

  const handleCompleteOrder = async () => {
    setValidationError(null);
    const email = (currentUser?.email || customerEmail || '').trim();

    if (paymentMethod === 'upi') {
      const cleanUtr = upiUtr.trim().toUpperCase().replace(/\s+/g, '');
      if (!/^[A-Z0-9]{12,24}$/.test(cleanUtr)) {
        setValidationError(
          'Scan the UPI QR and enter your 12-digit UPI UTR / Transaction Reference ID (from GPay, PhonePe, Paytm, or your bank app) to verify payment.'
        );
        return;
      }

      setVerifyingPayment(true);
      const intent =
        activeIntent && activeIntent.gateway_mode === 'UPI_QR'
          ? activeIntent
          : await generateSignedIntent('upi');
      if (!intent) {
        setVerifyingPayment(false);
        return;
      }

      const verifyRes = await apiVerifyPayment({
        intent_id: intent.intent_id,
        hmac_signature: intent.hmac_signature,
        upi_utr: cleanUtr,
      });
      setVerifyingPayment(false);

      if (!verifyRes.success || !verifyRes.data?.verified) {
        setValidationError(verifyRes.error || 'UPI payment verification failed. Please double-check your 12-digit UTR.');
        return;
      }

      placeOrder(address, 'UPI_QR', email, {
        paymentIntentId: verifyRes.data.intent_id,
        paymentStatus: verifyRes.data.order_payment_status,
        paymentReference: verifyRes.data.payment_reference,
        paymentMode: 'UPI QR DIRECT',
      });
      return;
    }

    if (paymentMethod === 'razorpay') {
      if (!publicConfig?.razorpay_configured || !publicConfig.razorpay_key_id) {
        setValidationError(
          'Razorpay Card gateway keys (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on the server yet. Please pay using Direct UPI QR or Cash on Delivery.'
        );
        return;
      }

      setVerifyingPayment(true);
      const intent = await generateSignedIntent('razorpay', true);
      if (!intent || !intent.razorpay_order_id) {
        setVerifyingPayment(false);
        setValidationError('Could not initialize Razorpay order on server. Try Direct UPI QR instead.');
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setVerifyingPayment(false);
        setValidationError('Could not load Razorpay Checkout SDK. Check internet connection or use Direct UPI QR.');
        return;
      }

      const rzp = new window.Razorpay({
        key: intent.razorpay_key_id,
        amount: Math.round(Number(intent.amount) * 100),
        currency: 'INR',
        name: intent.merchant_name || 'Old Money Atelier',
        description: `Order Session ${intent.intent_id}`,
        order_id: intent.razorpay_order_id,
        prefill: {
          name: address.fullName,
          email,
          contact: address.phone,
        },
        theme: { color: '#0F172A' },
        modal: {
          ondismiss: () => setVerifyingPayment(false),
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await apiVerifyPayment({
            intent_id: intent.intent_id,
            hmac_signature: intent.hmac_signature,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          setVerifyingPayment(false);
          if (!verifyRes.success || !verifyRes.data?.verified) {
            setValidationError(verifyRes.error || 'Razorpay signature verification failed.');
            return;
          }
          placeOrder(address, 'RAZORPAY', email, {
            paymentIntentId: verifyRes.data.intent_id,
            paymentStatus: 'PAID',
            paymentReference: verifyRes.data.payment_reference,
            paymentMode: 'RAZORPAY SECURE',
          });
        },
      });
      rzp.open();
      return;
    }

    // COD authorization with signed intent
    setVerifyingPayment(true);
    const codIntent = await generateSignedIntent('cod', true);
    if (!codIntent) {
      setVerifyingPayment(false);
      return;
    }
    const codVerify = await apiVerifyPayment({
      intent_id: codIntent.intent_id,
      hmac_signature: codIntent.hmac_signature,
    });
    setVerifyingPayment(false);

    if (!codVerify.success || !codVerify.data?.verified) {
      setValidationError(codVerify.error || 'Could not authorize Cash on Delivery session.');
      return;
    }

    placeOrder(address, 'COD', email, {
      paymentIntentId: codVerify.data.intent_id,
      paymentStatus: 'COD_DUE',
      paymentReference: codVerify.data.payment_reference,
      paymentMode: 'COD',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-200 max-h-[92vh] flex flex-col font-sans">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <img src="/old-money-horizontal-dark.png" alt="OLD MONEY" className="h-8 w-auto object-contain" />
            <div className="hidden sm:block">
              <span className="text-[11px] font-bold text-gray-400 tracking-wider uppercase ml-1">
                | Express Concierge Checkout
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsCheckoutOpen(false)}
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Steps Tab */}
        <div className="flex border-b border-gray-200 text-xs font-bold uppercase tracking-wider bg-gray-50">
          <button
            onClick={() => setStep('address')}
            className={`flex-1 py-3 px-4 text-center border-b-2 flex items-center justify-center gap-2 transition-colors ${
              step === 'address' ? 'border-gray-900 text-gray-900 bg-white font-black' : 'border-transparent text-gray-500'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>1. Delivery & Contact Details</span>
          </button>
          <button
            onClick={validateAndProceedToPayment}
            className={`flex-1 py-3 px-4 text-center border-b-2 flex items-center justify-center gap-2 transition-colors ${
              step === 'payment' ? 'border-gray-900 text-gray-900 bg-white font-black' : 'border-transparent text-gray-500'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>2. Payment & Confirm</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          
          {/* Ordered Dresses Preview Section */}
          <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-200">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-amber-700" />
                <span>Garments in Order ({cart.reduce((s, i) => s + i.quantity, 0)} Items)</span>
              </span>
              <span className="text-xs font-bold text-gray-900">
                ₹{cartTotals.finalTotal.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex gap-2.5 overflow-x-auto no-scrollbar py-1">
              {cart.map((item, idx) => (
                <div
                  key={`${item.product.id}-${idx}`}
                  className="flex items-center gap-2.5 bg-white p-2 rounded-lg border border-gray-200/80 flex-shrink-0 min-w-[220px] max-w-[260px]"
                >
                  <img
                    src={item.product.images[0]}
                    alt={item.product.title}
                    className="w-12 h-14 object-cover rounded-md flex-shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-gray-900 truncate">
                      {item.product.title}
                    </p>
                    <p className="text-[10px] text-gray-500">
                      Size: <span className="font-bold text-gray-800">{item.selectedSize}</span> | Qty: <span className="font-bold text-gray-800">{item.quantity}</span>
                    </p>
                    <p className="text-[11px] font-bold text-amber-900 mt-0.5">
                      ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Validation Error Toast */}
          {validationError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 px-3.5 py-2.5 rounded-lg text-xs flex items-start gap-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}

          {/* STEP 1: Address & Mandatory Phone Number */}
          {step === 'address' && (
            <div className="space-y-4">
              {!currentUser && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs">
                    <p className="font-bold text-slate-900">Sign in to keep this order under Your Orders</p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Log in with Google or create an account so only you can view and track this purchase.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCheckoutOpen(false);
                      openLogin();
                    }}
                    className="bg-slate-900 hover:bg-black text-white text-[11px] font-bold px-3.5 py-2 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    Sign In / Google
                  </button>
                </div>
              )}

              {!currentUser && (
                <div>
                  <label className="text-[11px] font-bold text-gray-700 uppercase block mb-1">
                    Order Account Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="your.email@gmail.com (for your private order history)"
                    className="w-full bg-gray-50 hover:bg-white focus:bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-gray-900 transition-colors"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-bold text-gray-700 uppercase block mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={address.fullName}
                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                    placeholder="Recipient's Name"
                    className="w-full bg-gray-50 hover:bg-white focus:bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-gray-900 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-700 uppercase block mb-1">
                    Phone Number <span className="text-rose-500 font-black">* Mandatory</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500">
                      +91
                    </span>
                    <input
                      type="tel"
                      value={address.phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      className="w-full bg-gray-50 hover:bg-white focus:bg-white border border-gray-300 rounded-lg pl-12 pr-3.5 py-2.5 text-xs font-bold tracking-wider focus:outline-none focus:border-gray-900 transition-colors"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1">
                    Used for OTP verification, AWB dispatch SMS, and delivery handoff.
                  </p>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-700 uppercase block mb-1">
                  Pincode <span className="text-rose-500">*</span> (Auto-detects location)
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={address.pincode}
                  onChange={(e) => handlePincodeChange(e.target.value)}
                  placeholder="e.g. 110001"
                  className="w-full bg-gray-50 hover:bg-white focus:bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-xs font-bold tracking-widest focus:outline-none focus:border-gray-900 transition-colors"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-700 uppercase block mb-1">
                  Flat, Suite, Building, Street Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={address.addressLine}
                  onChange={(e) => setAddress({ ...address, addressLine: e.target.value })}
                  placeholder="e.g. Apartment 402, Royal Residency, Altamount Road"
                  className="w-full bg-gray-50 hover:bg-white focus:bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-gray-900 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-bold text-gray-700 uppercase block mb-1">
                    City <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-gray-700 uppercase block mb-1">
                    State <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={validateAndProceedToPayment}
                  className="w-full bg-black hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-widest py-3.5 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>DELIVER TO THIS ADDRESS</span>
                  <Check className="w-4 h-4 text-amber-300" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: High-Security Encrypted Payment Gateway */}
          {step === 'payment' && (
            <div className="space-y-4">
              {/* Security Status Strip */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-[11px] text-emerald-900">
                <div className="flex items-center gap-2 font-semibold">
                  <Lock className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                  <span>{publicConfig?.security_protocol || 'HMAC-SHA256 Signed Session · Anti-Replay Guard'}</span>
                </div>
                {activeIntent && (
                  <span className="font-mono text-[10px] font-bold bg-white px-2 py-0.5 rounded border border-emerald-200">
                    {activeIntent.intent_id}
                  </span>
                )}
              </div>

              <div className="space-y-3">
                {/* 1. Direct UPI QR & Personal Bank Transfer */}
                {(publicConfig?.enable_upi_qr ?? true) && (
                  <div
                    className={`border rounded-xl p-3.5 transition-all ${
                      paymentMethod === 'upi' ? 'border-gray-900 bg-gray-50/70 shadow-xs' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'upi'}
                        onChange={() => {
                          setPaymentMethod('upi');
                          setValidationError(null);
                        }}
                        className="accent-gray-900 mt-1 cursor-pointer"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-900 uppercase tracking-wide">
                            Direct UPI QR · Instant Bank Settlement (Recommended)
                          </span>
                          <Smartphone className="w-4 h-4 text-emerald-600" />
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Pay securely via GPay, PhonePe, Paytm, BHIM directly to {publicConfig?.merchant_name || 'Old Money Atelier'}
                        </p>
                      </div>
                    </label>

                    {paymentMethod === 'upi' && (
                      <div className="mt-3.5 pt-3.5 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                        {/* Scannable Local QR Code */}
                        <div className="sm:col-span-5 flex flex-col items-center bg-white border border-gray-200 rounded-xl p-3 text-center">
                          {intentLoading ? (
                            <div className="w-[156px] h-[156px] flex flex-col items-center justify-center text-gray-400 text-xs gap-2">
                              <RefreshCw className="w-5 h-5 animate-spin text-gray-700" />
                              <span>Locking HMAC QR...</span>
                            </div>
                          ) : qrDataUrl ? (
                            <img
                              src={qrDataUrl}
                              alt="Merchant UPI Payment QR Code"
                              className="w-[156px] h-[156px] object-contain"
                            />
                          ) : (
                            <div className="w-[156px] h-[156px] flex items-center justify-center text-[11px] text-rose-600 px-2">
                              Unable to load QR. Click Refresh Session.
                            </div>
                          )}
                          <span className="mt-1.5 text-[10px] font-bold text-gray-700 uppercase tracking-wider">
                            Amount Locked: ₹{cartTotals.finalTotal.toLocaleString('en-IN')}
                          </span>
                        </div>

                        {/* Merchant Details & 12-Digit UTR Input */}
                        <div className="sm:col-span-7 space-y-2.5 text-xs">
                          <div className="bg-white border border-gray-200 rounded-lg p-2.5 space-y-1">
                            <div className="flex items-center justify-between text-[11px] text-gray-500">
                              <span className="inline-flex items-center gap-1">
                                <Landmark className="w-3 h-3" />
                                <span>{publicConfig?.settlement_bank_name || 'Verified Merchant Bank'}</span>
                              </span>
                              {publicConfig?.settlement_account_mask && (
                                <span className="font-mono text-[10px] text-gray-600">{publicConfig.settlement_account_mask}</span>
                              )}
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-0.5">
                              <span className="font-mono font-bold text-gray-900 truncate">
                                {activeIntent?.upi_vpa || publicConfig?.upi_vpa || 'oldmoneyatelier@okicici'}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyVpa(activeIntent?.upi_vpa || publicConfig?.upi_vpa || 'oldmoneyatelier@okicici')
                                }
                                className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 hover:bg-gray-200 rounded text-[10px] font-semibold text-gray-700 cursor-pointer"
                              >
                                {copiedVpa ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                <span>{copiedVpa ? 'Copied' : 'Copy UPI ID'}</span>
                              </button>
                            </div>
                          </div>

                          {activeIntent?.upi_uri && (
                            <a
                              href={activeIntent.upi_uri}
                              className="w-full inline-flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold py-2 px-3 rounded-lg transition-colors"
                            >
                              <span>Open in Installed UPI App</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}

                          <div>
                            <label className="text-[11px] font-bold text-gray-700 uppercase block mb-1">
                              Enter 12-Digit UPI UTR / Transaction Ref <span className="text-rose-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={upiUtr}
                              onChange={(e) => setUpiUtr(e.target.value.toUpperCase())}
                              placeholder="e.g. 435219847102 (12–24 chars)"
                              maxLength={24}
                              className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono font-semibold w-full focus:outline-none focus:border-gray-900"
                            />
                            <p className="text-[10px] text-gray-500 mt-1">
                              Protected against duplicate / replayed UTRs. Confirmed directly in our bank ledger.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Razorpay Cards / NetBanking Secure Gateway */}
                {(publicConfig?.enable_razorpay ?? true) && (
                  <label
                    className={`border rounded-xl p-3.5 flex items-start gap-3 cursor-pointer transition-all ${
                      paymentMethod === 'razorpay' ? 'border-gray-900 bg-gray-50 shadow-xs' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'razorpay'}
                      onChange={() => {
                        setPaymentMethod('razorpay');
                        setValidationError(null);
                      }}
                      className="accent-gray-900 mt-1 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-900 uppercase tracking-wide">
                          Cards / NetBanking · Razorpay Secure Gateway
                        </span>
                        <CreditCard className="w-4 h-4 text-blue-600" />
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {publicConfig?.razorpay_configured
                          ? 'Visa, MasterCard, Amex, RuPay & NetBanking (PCI-DSS + HMAC Verified)'
                          : 'Ready for Razorpay API keys in backend .env (RAZORPAY_KEY_ID / SECRET)'}
                      </p>
                    </div>
                  </label>
                )}

                {/* 3. COD Option */}
                {(publicConfig?.enable_cod ?? true) && (
                  <label
                    className={`border rounded-xl p-3.5 flex items-start gap-3 cursor-pointer transition-all ${
                      paymentMethod === 'cod' ? 'border-gray-900 bg-gray-50 shadow-xs' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'cod'}
                      onChange={() => {
                        setPaymentMethod('cod');
                        setValidationError(null);
                      }}
                      className="accent-gray-900 mt-1 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-900 uppercase tracking-wide">
                          Cash on Delivery (COD)
                        </span>
                        <ShieldCheck className="w-4 h-4 text-gray-600" />
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">Pay upon delivery via cash or doorstep UPI scan</p>
                    </div>
                  </label>
                )}
              </div>

              {/* Delivery Details Summary Card */}
              <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-200 text-xs space-y-1">
                <div className="flex items-center justify-between text-gray-700">
                  <span className="text-[11px] font-bold uppercase text-gray-500">Shipping To:</span>
                  <button
                    onClick={() => setStep('address')}
                    className="text-[11px] font-bold text-gray-900 underline cursor-pointer"
                  >
                    Change
                  </button>
                </div>
                <p className="font-bold text-gray-900">{address.fullName} &bull; +91 {address.phone}</p>
                <p className="text-gray-600 text-[11px]">{address.addressLine}, {address.city} - {address.pincode}</p>
              </div>

              {/* Order Amount Summary */}
              <div className="bg-zinc-900 text-white p-4 rounded-xl shadow-sm text-xs space-y-1.5">
                <div className="flex justify-between items-baseline font-bold text-sm">
                  <span className="uppercase tracking-wider">Total Payable:</span>
                  <span className="text-amber-300 text-lg">₹{cartTotals.finalTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Shipping &amp; Luxury Garment Insurance</span>
                  <span className="text-emerald-400 font-bold uppercase">Complimentary</span>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('address')}
                  disabled={verifyingPayment}
                  className="w-1/3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs uppercase py-3.5 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleCompleteOrder}
                  disabled={verifyingPayment || intentLoading}
                  className="flex-1 bg-black hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-widest py-3.5 rounded-lg shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer border border-amber-500/30 disabled:opacity-60"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-300" />
                  <span>
                    {verifyingPayment
                      ? 'VERIFYING SIGNATURE...'
                      : paymentMethod === 'upi'
                      ? `VERIFY UTR & PLACE ORDER (₹${cartTotals.finalTotal.toLocaleString('en-IN')})`
                      : `CONFIRM ORDER (₹${cartTotals.finalTotal.toLocaleString('en-IN')})`}
                  </span>
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
