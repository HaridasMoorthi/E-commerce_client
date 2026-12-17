import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Mail,
  Eye,
  EyeOff,
  User,
  Phone,
  CheckCircle2,
  Package,
  Truck,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { useECommerce } from '../context/ECommerceContext';
import { signInWithGoogle } from '../services/firebase';
import { apiLogin, apiRegister, apiGoogleAuth } from '../services/backendApi';

export const LoginPage: React.FC = () => {
  const {
    currentUser,
    loginAsCustomer,
    loginAsAdmin,
    registeredUsers,
    recordRegisteredUser,
    authenticateLocalUser,
    openAdmin,
    goHome
  } = useECommerce();

  // Tab State: 'signin' or 'signup'
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Interactive Google Account Chooser state (used when Firebase popup keys are not configured)
  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleName, setGoogleName] = useState('');

  // Status State
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const savedGoogleProfiles = registeredUsers.filter((u) => u.role === 'customer' && u.provider === 'google');

  const completeGoogleLogin = async (rawEmail: string, rawName?: string) => {
    const cleanEmail = rawEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Please enter a valid Google email address.');
      return;
    }
    if (cleanEmail === 'admin@oldmoney.luxury') {
      setErrorMsg('Staff administrator accounts must sign in using email and password below.');
      return;
    }

    const derivedName =
      rawName?.trim() ||
      cleanEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    setErrorMsg(null);
    setIsGoogleLoading(true);
    try {
      const backendRes = await apiGoogleAuth(cleanEmail, derivedName, '');
      if (backendRes.success && backendRes.data) {
        const u = backendRes.data.user;
        if (u.is_staff || u.role === 'admin') {
          setErrorMsg('Please sign in with password for Administrator access.');
          return;
        }
        recordRegisteredUser({
          name: u.name,
          email: u.email,
          phone: u.phone || '',
          role: 'customer',
          provider: 'google'
        });
        loginAsCustomer(u.name, u.phone || '', u.email);
        return;
      }

      // Offline / fallback creation scoped strictly to that email as customer
      recordRegisteredUser({
        name: derivedName,
        email: cleanEmail,
        phone: '',
        role: 'customer',
        provider: 'google'
      });
      loginAsCustomer(derivedName, '', cleanEmail);
    } catch {
      recordRegisteredUser({
        name: derivedName,
        email: cleanEmail,
        phone: '',
        role: 'customer',
        provider: 'google'
      });
      loginAsCustomer(derivedName, '', cleanEmail);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  // 1-Click Google Sign In (Firebase OAuth when configured, or Google Account Chooser)
  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsGoogleLoading(true);

    try {
      const res = await signInWithGoogle();
      if (res?.needsAccountChooser) {
        setShowGoogleChooser(true);
        return;
      }
      if (res?.success && res.user) {
        await completeGoogleLogin(res.user.email, res.user.name);
        return;
      }
      if (res?.error) {
        setErrorMsg(res.error);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not start Google sign-in.');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  // Standard Email Authentication (Client & Admin with PostgreSQL + JWT + Strict Password Check)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    let cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === 'admin') {
      cleanEmail = 'admin@oldmoney.luxury';
    }

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    // SIGN UP FLOW (Public Customer Registration ONLY)
    if (authMode === 'signup') {
      if (cleanEmail === 'admin@oldmoney.luxury') {
        setErrorMsg('Administrator email is reserved. Please use your customer email.');
        return;
      }
      if (!name.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }

      setIsSubmitting(true);
      try {
        const regRes = await apiRegister(name.trim(), cleanEmail, phone.trim(), password);
        if (regRes.success && regRes.data) {
          recordRegisteredUser({
            name: regRes.data.user.name,
            email: regRes.data.user.email,
            phone: regRes.data.user.phone || phone.trim(),
            role: 'customer',
            provider: 'email',
            password
          });
          loginAsCustomer(regRes.data.user.name, regRes.data.user.phone || '', regRes.data.user.email);
          setSuccessMsg('Account registered successfully.');
          return;
        }

        // Only allow offline registration fallback if the backend server was unreachable (network error)
        const isNetworkIssue = regRes.error?.toLowerCase().includes('network') || regRes.error?.toLowerCase().includes('failed to fetch');
        if (!isNetworkIssue && regRes.error) {
          setErrorMsg(regRes.error);
          return;
        }

        recordRegisteredUser({
          name: name.trim(),
          email: cleanEmail,
          phone: phone.trim(),
          role: 'customer',
          provider: 'email',
          password
        });
        loginAsCustomer(name.trim(), phone.trim(), cleanEmail);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Registration failed. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // SIGN IN FLOW (PostgreSQL Authentication + Strict Credential Check)
    setIsSubmitting(true);
    try {
      const loginRes = await apiLogin(cleanEmail, password);
      if (loginRes.success && loginRes.data) {
        const user = loginRes.data.user;
        if (user.is_staff || user.role === 'admin') {
          loginAsAdmin();
        } else {
          recordRegisteredUser({
            name: user.name,
            email: user.email,
            phone: user.phone || '',
            role: 'customer',
            provider: 'email'
          });
          loginAsCustomer(user.name, user.phone || '', user.email);
        }
        return;
      }

      // If network error only, validate against exact offline credentials
      const isNetworkIssue = loginRes.error?.toLowerCase().includes('network') || loginRes.error?.toLowerCase().includes('failed to fetch');
      if (isNetworkIssue) {
        if (cleanEmail === 'admin@oldmoney.luxury' && password === 'admin123') {
          loginAsAdmin();
          return;
        }
        const localMatch = authenticateLocalUser(cleanEmail, password);
        if (localMatch) {
          loginAsCustomer(localMatch.name, localMatch.phone || '', localMatch.email);
          return;
        }
      }

      setErrorMsg(loginRes.error || 'Invalid email address or password.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ─────────────────────────────────────────────────────────────
  // 1. AUTHENTICATED STATE: DIRECT NAVIGATION (NO INTERMEDIATE CARDS)
  // ─────────────────────────────────────────────────────────────
  React.useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'admin') {
        openAdmin();
      } else {
        goHome();
      }
    }
  }, [currentUser, openAdmin, goHome]);

  if (currentUser) {
    return null;
  }

  // ─────────────────────────────────────────────────────────────
  // 2. UNAUTHENTICATED STATE: ZERO-SCROLL ARCHITECTURAL CLIENT LOGIN
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] lg:overflow-hidden bg-[#FAF8F4] text-[#151517] grid grid-cols-1 lg:grid-cols-12 font-sans">
      
      {/* LEFT PANEL: HERITAGE ATELIER EDITORIAL (Desktop Zero-Scroll Split Frame) */}
      <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 relative bg-[#121316] text-[#FAF8F4] overflow-hidden flex-col justify-between p-8 xl:p-12">
        <img
          src="/images/menswear/hero-black-tie-tuxedo.jpg"
          alt="Old Money Bespoke Menswear"
          className="absolute inset-0 w-full h-full object-cover object-top opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121316] via-[#121316]/35 to-[#121316]/85" />

        {/* Top Monogram */}
        <div className="relative z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={goHome}
            className="flex items-center cursor-pointer text-left group"
          >
            <img
              src="/old-money-horizontal-gold.png"
              alt="OLD MONEY — Wear Your Legacy"
              className="h-10 w-auto object-contain"
            />
          </button>
          <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#D8BD82]/90 border border-[#D8BD82]/30 px-2.5 py-1 rounded-sm bg-black/30">
            Menswear Atelier
          </span>
        </div>

        {/* Bottom Editorial Copy */}
        <div className="relative z-10 max-w-md space-y-3">
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#D8BD82] block">
            Private Client Concierge
          </span>
          <h2 className="font-serif text-3xl xl:text-4xl font-normal text-white leading-[1.12]">
            Your Tailored Orders &amp; Wardrobe in One Place.
          </h2>
          <p className="text-xs text-[#D6D0C4] leading-relaxed">
            Sign in with Google or create your account to manage wishlist ensembles, checkout seamlessly, and track only your own shipments in real time.
          </p>
          <div className="pt-2 border-t border-[#D8BD82]/25 flex items-center gap-4 text-[11px] text-[#D8BD82]">
            <span>• Private Order Isolation</span>
            <span>• 5-Stage Express Tracking</span>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: COMPACT ZERO-SCROLL AUTH WORKSPACE */}
      <div className="lg:col-span-7 xl:col-span-6 h-full flex flex-col justify-between bg-[#FAF8F4] px-4 sm:px-8 py-3.5 sm:py-5 overflow-y-auto lg:overflow-hidden">
        
        {/* Top Navigation Row */}
        <div className="w-full max-w-[430px] mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={goHome}
            className="inline-flex items-center gap-1.5 text-xs text-[#5A534A] hover:text-[#121316] font-semibold cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Storefront</span>
          </button>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#9A7738]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Secure Portal</span>
          </span>
        </div>

        {/* Centered Compact Auth Card */}
        <div className="w-full max-w-[430px] mx-auto my-auto bg-white border border-[#E5DFD3] shadow-[0_8px_28px_rgba(18,19,22,0.06)] rounded-sm px-5 py-5 sm:px-7 sm:py-6 space-y-3.5">
          
          {/* Mobile-only Brand Header */}
          <div className="flex lg:hidden justify-center pb-0.5">
            <img
              src="/old-money-horizontal-dark.png"
              alt="OLD MONEY"
              className="h-6 w-auto object-contain cursor-pointer"
              onClick={goHome}
            />
          </div>

          {/* Auth Mode Tabs (Sign In / Create Account) */}
          <div className="flex border-b border-[#E5DFD3]">
            <button
              type="button"
              onClick={() => {
                setAuthMode('signin');
                setErrorMsg(null);
              }}
              className={`flex-1 pb-2 text-center text-xs sm:text-sm font-semibold transition-all relative cursor-pointer ${
                authMode === 'signin'
                  ? 'text-[#121316]'
                  : 'text-[#8C8479] hover:text-[#121316]'
              }`}
            >
              Sign In
              {authMode === 'signin' && (
                <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#121316]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setErrorMsg(null);
              }}
              className={`flex-1 pb-2 text-center text-xs sm:text-sm font-semibold transition-all relative cursor-pointer ${
                authMode === 'signup'
                  ? 'text-[#121316]'
                  : 'text-[#8C8479] hover:text-[#121316]'
              }`}
            >
              Create Account
              {authMode === 'signup' && (
                <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#121316]" />
              )}
            </button>
          </div>

          {/* Compact Header Copy */}
          <div className="text-center">
            <h1 className="font-serif text-xl sm:text-2xl font-semibold text-[#121316] leading-tight">
              {authMode === 'signin' ? 'Welcome Back' : 'Create Client Account'}
            </h1>
            <p className="text-[11px] text-[#645E56] mt-0.5">
              {authMode === 'signin'
                ? 'Access your personal orders, saved tailoring & live delivery status.'
                : 'Register once for Google or email checkout & private order tracking.'}
            </p>
          </div>

          {/* Error / Success Alerts */}
          {errorMsg && (
            <div className="px-3 py-2 bg-rose-50 border border-rose-200 rounded-sm text-[11px] text-rose-700 animate-fadeIn flex items-start gap-2">
              <span className="font-bold">&bull;</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-sm text-[11px] text-emerald-800 animate-fadeIn flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* GOOGLE SIGN IN */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isGoogleLoading}
              className="w-full flex items-center justify-center gap-2.5 bg-white hover:bg-[#FAF8F4] text-[#121316] font-semibold py-2 px-4 rounded-sm border border-[#D7CFC2] hover:border-[#121316] active:scale-[0.99] transition-all cursor-pointer text-xs"
            >
              <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>{isGoogleLoading ? 'Connecting with Google...' : 'Continue with Google'}</span>
            </button>

            {showGoogleChooser && (
              <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-sm p-3 space-y-2 text-left animate-fadeIn">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#121316]">Choose or Enter Google Account</span>
                  <button
                    type="button"
                    onClick={() => setShowGoogleChooser(false)}
                    className="text-[11px] font-medium text-[#645E56] hover:text-[#121316] cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                {savedGoogleProfiles.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {savedGoogleProfiles.map((gp) => (
                      <button
                        key={gp.email}
                        type="button"
                        onClick={() => completeGoogleLogin(gp.email, gp.name)}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-white border border-[#E5DFD3] hover:border-[#121316] text-left cursor-pointer text-[11px]"
                      >
                        <span className="font-semibold text-[#121316]">{gp.name}</span>
                        <span className="text-[#645E56]">({gp.email})</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5">
                  <input
                    type="text"
                    value={googleName}
                    onChange={(e) => setGoogleName(e.target.value)}
                    placeholder="Display Name"
                    className="sm:col-span-5 bg-white border border-[#D7CFC2] rounded-sm px-2.5 py-1.5 text-xs text-[#121316]"
                  />
                  <input
                    type="email"
                    value={googleEmail}
                    onChange={(e) => setGoogleEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className="sm:col-span-4 bg-white border border-[#D7CFC2] rounded-sm px-2.5 py-1.5 text-xs text-[#121316]"
                  />
                  <button
                    type="button"
                    disabled={isGoogleLoading}
                    onClick={() => completeGoogleLogin(googleEmail, googleName)}
                    className="sm:col-span-3 bg-[#121316] hover:bg-black text-white text-xs font-semibold px-2.5 py-1.5 rounded-sm cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* OR DIVIDER */}
          <div className="relative flex items-center">
            <div className="flex-grow border-t border-[#E5DFD3]"></div>
            <span className="flex-shrink mx-2.5 text-[#8C8479] text-[10px] uppercase tracking-[0.18em] font-semibold">
              or with email
            </span>
            <div className="flex-grow border-t border-[#E5DFD3]"></div>
          </div>

          {/* COMPACT ZERO-SCROLL AUTH FORM */}
          <form onSubmit={handleSubmit} className="space-y-2.5">
            
            {/* Full Name + Phone Side-by-Side (Sign Up only -> fits in single screen without scroll) */}
            {authMode === 'signup' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#26211D] block">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Arjun Mehta"
                      required
                      className="w-full bg-[#FAF8F4] border border-[#D7CFC2] focus:bg-white focus:border-[#121316] rounded-sm pl-8 pr-2.5 py-2 text-xs text-[#121316] placeholder:text-[#9E9589] focus:outline-none transition-all font-medium"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#26211D] block">
                    Phone <span className="text-[#8C8479] font-normal">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98..."
                      className="w-full bg-[#FAF8F4] border border-[#D7CFC2] focus:bg-white focus:border-[#121316] rounded-sm pl-8 pr-2.5 py-2 text-xs text-[#121316] placeholder:text-[#9E9589] focus:outline-none transition-all font-medium"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Email Address */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#26211D] block">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={authMode === 'signup' ? 'email' : 'text'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  required
                  className="w-full bg-[#FAF8F4] border border-[#D7CFC2] focus:bg-white focus:border-[#121316] rounded-sm pl-9 pr-3 py-2 text-xs text-[#121316] placeholder:text-[#9E9589] focus:outline-none transition-all font-medium"
                />
              </div>
            </div>

            {/* Password (Side-by-Side with Confirm Password on Sign Up) */}
            <div className={authMode === 'signup' ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5' : 'space-y-1'}>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-[#26211D] block">
                    Password
                  </label>
                  {authMode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => alert('Password reset link will be sent to your email.')}
                      className="text-[11px] text-[#645E56] hover:text-[#121316] transition-colors cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={authMode === 'signup' ? 'Min. 6 characters' : 'Enter your password'}
                    required
                    className="w-full bg-[#FAF8F4] border border-[#D7CFC2] focus:bg-white focus:border-[#121316] rounded-sm pl-8 pr-9 py-2 text-xs text-[#121316] placeholder:text-[#9E9589] focus:outline-none transition-all font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C8479] hover:text-[#121316] cursor-pointer p-0.5"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {authMode === 'signup' && (
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#26211D] block">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      required
                      className="w-full bg-[#FAF8F4] border border-[#D7CFC2] focus:bg-white focus:border-[#121316] rounded-sm pl-8 pr-2.5 py-2 text-xs text-[#121316] placeholder:text-[#9E9589] focus:outline-none transition-all font-medium"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Remember me checkbox (Sign In only) */}
            {authMode === 'signin' && (
              <div className="flex items-center justify-between pt-0.5">
                <label htmlFor="rememberMe" className="inline-flex items-center gap-2 text-[11px] text-[#5A534A] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    id="rememberMe"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded-sm border-[#D7CFC2] text-[#121316] focus:ring-[#121316] cursor-pointer accent-[#121316]"
                  />
                  <span>Remember this device</span>
                </label>
                <span className="text-[10px] text-[#9A7738] font-medium">256-Bit Encrypted</span>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#121316] hover:bg-black text-[#FAF8F4] text-xs font-semibold uppercase tracking-[0.16em] py-2.5 rounded-sm transition-all cursor-pointer shadow-sm active:scale-[0.99] flex items-center justify-center gap-2"
              >
                <span>{isSubmitting ? 'Processing...' : authMode === 'signin' ? 'Sign In' : 'Create Account'}</span>
                {!isSubmitting && <ArrowRight className="w-3.5 h-3.5 text-[#D8BD82]" />}
              </button>
            </div>

          </form>

        </div>

        {/* Compact Single-Line Footer */}
        <div className="w-full max-w-[430px] mx-auto pt-2 flex items-center justify-between text-[10px] text-[#8C8479]">
          <div className="flex items-center gap-3">
            <a href="#terms" className="hover:text-[#121316] hover:underline">Terms of Service</a>
            <span>&middot;</span>
            <a href="#privacy" className="hover:text-[#121316] hover:underline">Privacy Policy</a>
          </div>
          <span>&copy; 2026 Old Money Atelier</span>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
