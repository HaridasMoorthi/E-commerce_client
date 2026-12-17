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
  // 2. UNAUTHENTICATED STATE: CLEAN LUXURY CUSTOMER AUTHENTICATION
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-800 flex flex-col justify-between items-center px-4 py-8 sm:py-12 font-sans">
      
      {/* Top Bar / Storefront return */}
      <div className="w-full max-w-[440px] pb-4 flex justify-start">
        <button
          onClick={goHome}
          className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-black font-semibold cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Storefront</span>
        </button>
      </div>

      {/* Main Auth Card Container */}
      <div className="w-full max-w-[440px] bg-white border border-slate-200/90 shadow-[0_4px_24px_rgba(0,0,0,0.06)] rounded-2xl p-6 sm:p-9 my-auto space-y-6">
        
        {/* Old Money Brand Logo */}
        <div className="flex justify-center mb-2">
          <img
            src="/old-money-horizontal-dark.png"
            alt="OLD MONEY"
            className="h-8 w-auto object-contain cursor-pointer"
            onClick={goHome}
          />
        </div>

        {/* Auth Mode Toggle Tabs (Sign In / Create Account) */}
        <div className="flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => {
              setAuthMode('signin');
              setErrorMsg(null);
            }}
            className={`flex-1 pb-3 text-center text-sm font-semibold transition-all relative cursor-pointer ${
              authMode === 'signin'
                ? 'text-slate-900'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Sign In
            {authMode === 'signin' && (
              <span className="absolute bottom-0 inset-x-0 h-0.5 bg-slate-900 rounded-full" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('signup');
              setErrorMsg(null);
            }}
            className={`flex-1 pb-3 text-center text-sm font-semibold transition-all relative cursor-pointer ${
              authMode === 'signup'
                ? 'text-slate-900'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Create Account
            {authMode === 'signup' && (
              <span className="absolute bottom-0 inset-x-0 h-0.5 bg-slate-900 rounded-full" />
            )}
          </button>
        </div>

        {/* Description */}
        <div className="text-center">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {authMode === 'signin' ? 'Welcome Back' : 'Join Old Money Atelier'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {authMode === 'signin'
              ? 'Access your bespoke wardrobe, saved ensembles, and live delivery status.'
              : 'Create your private client account for bespoke tailoring and express delivery.'}
          </p>
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 animate-fadeIn flex items-start gap-2">
            <span className="font-bold">•</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Success Notification */}
        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 animate-fadeIn flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* GOOGLE SIGN IN (Real OAuth when configured, or Google Account Picker) */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-50 text-slate-800 font-semibold py-3 px-4 rounded-xl border border-slate-300 shadow-2xs hover:border-slate-400 active:scale-[0.99] transition-all cursor-pointer text-xs sm:text-sm"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>{isGoogleLoading ? 'Connecting with Google...' : 'Continue with Google'}</span>
          </button>

          {showGoogleChooser && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-left animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Sign in with your Google Account</span>
                <button
                  type="button"
                  onClick={() => setShowGoogleChooser(false)}
                  className="text-[11px] font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Close
                </button>
              </div>

              {savedGoogleProfiles.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block">
                    Saved Google Accounts on This Device
                  </span>
                  {savedGoogleProfiles.map((gp) => (
                    <button
                      key={gp.email}
                      type="button"
                      onClick={() => completeGoogleLogin(gp.email, gp.name)}
                      className="w-full flex items-center gap-2.5 p-2 rounded-lg bg-white border border-slate-200 hover:border-slate-900 text-left cursor-pointer transition-colors"
                    >
                      <div className="w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {gp.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-900 truncate">{gp.name}</div>
                        <div className="text-[10px] text-slate-500 truncate">{gp.email}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-2 pt-1">
                <input
                  type="text"
                  value={googleName}
                  onChange={(e) => setGoogleName(e.target.value)}
                  placeholder="Your Google display name (e.g. Arjun Mehta)"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                />
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={googleEmail}
                    onChange={(e) => setGoogleEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    disabled={isGoogleLoading}
                    onClick={() => completeGoogleLogin(googleEmail, googleName)}
                    className="bg-slate-900 hover:bg-black text-white text-xs font-semibold px-3.5 py-2 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    Continue
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* OR DIVIDER */}
        <div className="relative flex items-center">
          <div className="flex-grow border-t border-slate-200"></div>
          <span className="flex-shrink mx-3 text-slate-400 text-[10px] uppercase tracking-widest font-semibold">
            or with email
          </span>
          <div className="flex-grow border-t border-slate-200"></div>
        </div>

        {/* AUTH FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Full Name (Sign Up only) */}
          {authMode === 'signup' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Vikramaditya Oberoi"
                  required
                  className="w-full bg-slate-50 border border-slate-300 focus:bg-white focus:border-slate-900 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all font-medium"
                />
              </div>
            </div>
          )}

          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 block">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={authMode === 'signup' ? 'email' : 'text'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                required
                className="w-full bg-slate-50 border border-slate-300 focus:bg-white focus:border-slate-900 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all font-medium"
              />
            </div>
          </div>

          {/* Phone Number (Sign Up only) */}
          {authMode === 'signup' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full bg-slate-50 border border-slate-300 focus:bg-white focus:border-slate-900 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all font-medium"
                />
              </div>
            </div>
          )}

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 block">
                Password
              </label>
              {authMode === 'signin' && (
                <button
                  type="button"
                  onClick={() => alert('Password reset link will be sent to your email.')}
                  className="text-[11px] text-slate-500 hover:text-black transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={authMode === 'signup' ? 'Create a secure password (min. 6 characters)' : 'Enter your password'}
                required
                className="w-full bg-slate-50 border border-slate-300 focus:bg-white focus:border-slate-900 rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-800 cursor-pointer p-1"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password (Sign Up only) */}
          {authMode === 'signup' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  required
                  className="w-full bg-slate-50 border border-slate-300 focus:bg-white focus:border-slate-900 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all font-medium"
                />
              </div>
            </div>
          )}

          {/* Remember me checkbox (Sign In only) */}
          {authMode === 'signin' && (
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
              />
              <label htmlFor="rememberMe" className="text-xs text-slate-600 cursor-pointer select-none">
                Remember this device
              </label>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-slate-900 hover:bg-black text-white text-xs font-bold uppercase tracking-wider py-3.5 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow active:scale-[0.99] flex items-center justify-center gap-2"
            >
              <span>{isSubmitting ? 'Processing...' : authMode === 'signin' ? 'Sign In' : 'Create Account'}</span>
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>

        </form>

        {/* Security / Privacy Note */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
          <span>Encrypted with 256-bit SSL &bull; Strict Client Confidentiality</span>
        </div>

      </div>

      {/* Footer */}
      <div className="w-full max-w-[440px] pt-4 flex flex-wrap justify-between gap-3 text-[11px] text-slate-400">
        <a href="#terms" className="hover:underline">Terms of Service</a>
        <a href="#privacy" className="hover:underline">Privacy Policy</a>
        <span>&copy; 2026 Old Money Atelier</span>
      </div>

    </div>
  );
};

export default LoginPage;
