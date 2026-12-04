import React, { useState, useRef, useEffect } from 'react';
import { Search, Heart, ShoppingBag, User, ChevronDown, Truck, ShieldCheck, LogOut } from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';
import { MegaMenu } from './MegaMenu';

export const Header: React.FC = () => {
  const {
    goHome,
    openCategory,
    setIsSearchOpen,
    wishlist,
    setIsWishlistOpen,
    cart,
    setIsCartOpen,
    currentUser,
    openLogin,
    openAdmin,
    openTracking,
    logout,
    storeContent
  } = useECommerce();

  const [activeMegaCategory, setActiveMegaCategory] = useState<string | null>(null);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navCategories = [
    { id: 'c-suits', name: 'Suits & Tuxedos', label: 'Suits', gender: 'men' },
    { id: 'c-shirts', name: 'Shirts & Polos', label: 'Shirts', gender: 'men' },
    { id: 'c-trousers', name: 'Trousers & Chinos', label: 'Trousers', gender: 'men' },
    { id: 'c-knitwear', name: 'Knitwear & Sweaters', label: 'Knitwear', gender: 'men' }
  ];

  return (
    <header 
      className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-xs border-b border-[#E5DFD3] w-full font-sans"
      onMouseLeave={() => setActiveMegaCategory(null)}
    >
      {/* Optional Admin-Controlled Announcement Bar */}
      {storeContent.showAnnouncementBar && storeContent.announcementTicker && (
        <div
          className="bg-[#121316] text-center py-1.5 px-4 text-[11px] font-medium tracking-wider truncate"
          style={{ color: storeContent.themeAccentColor || '#D8BD82' }}
        >
          {storeContent.announcementTicker}
        </div>
      )}

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between h-16 gap-3 lg:gap-4 min-w-0">
          
          {/* Brand Logo - OLD MONEY */}
          <div className="flex items-center flex-shrink-0">
            <button
              onClick={goHome}
              className="flex items-center focus:outline-none group py-1 cursor-pointer"
              aria-label="OLD MONEY Home"
            >
              <img
                src="/old-money-horizontal-dark.png"
                alt="OLD MONEY - Wear Your Legacy."
                className="h-7 sm:h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </button>
          </div>

          {/* Desktop Navigation Tabs (Concise 4 Core Menswear Collections) */}
          <nav className="hidden md:flex items-center gap-5 lg:gap-7 flex-shrink-0">
            {navCategories.map((cat) => (
              <div
                key={cat.id}
                onMouseEnter={() => setActiveMegaCategory(cat.id)}
                className="relative py-5 cursor-pointer"
              >
                <button
                  onClick={() => {
                    openCategory(cat.name, cat.gender);
                    setActiveMegaCategory(null);
                  }}
                  className="flex items-center gap-1 text-[13px] font-medium tracking-wide text-[#26211D] hover:text-[#9A7738] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{cat.label}</span>
                  <ChevronDown className="w-3 h-3 opacity-55" />
                </button>
              </div>
            ))}
          </nav>

          {/* Compact Search Input + Action Icons Right Group */}
          <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0 min-w-0">
            {/* Compact Desktop Search Trigger */}
            <div className="hidden lg:block w-36 xl:w-44">
              <button
                onClick={() => setIsSearchOpen(true)}
                className="w-full flex items-center gap-2 bg-[#FAF8F4] hover:bg-[#F3EFE6] text-[#645E56] rounded-sm px-3 py-1.5 text-xs transition-colors border border-[#E5DFD3] focus:border-[#121316] text-left cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-[#9A7738] flex-shrink-0" />
                <span className="text-[#645E56] text-xs truncate">
                  Search...
                </span>
              </button>
            </div>

            {/* Search Trigger for Tablet / Mobile */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="lg:hidden p-1.5 text-[#26211D] hover:text-[#9A7738] transition-colors cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            {/* LIVE ORDER TRACKING TRIGGER - ONLY VISIBLE AFTER LOGIN (CLIENT OR ADMIN) */}
            {currentUser && (
              <button
                onClick={() => openTracking()}
                className="flex flex-col items-center text-[#26211D] hover:text-[#9A7738] transition-colors group cursor-pointer focus:outline-none flex-shrink-0"
                title="Live Order Tracking"
              >
                <Truck className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-medium mt-0.5 whitespace-nowrap">Track</span>
              </button>
            )}

            {/* Account Sign In / Profile Menu */}
            <div ref={profileRef} className="relative flex-shrink-0">
              <button
                onClick={() => {
                  if (!currentUser) {
                    openLogin();
                  } else {
                    setIsProfileMenuOpen((prev) => !prev);
                  }
                }}
                className="flex flex-col items-center text-[#26211D] hover:text-[#9A7738] transition-colors group cursor-pointer focus:outline-none"
                title={currentUser ? `Account menu for ${currentUser.name}` : 'Sign In to Account'}
                aria-expanded={currentUser ? isProfileMenuOpen : undefined}
              >
                <User className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-medium mt-0.5 max-w-[64px] truncate whitespace-nowrap flex items-center gap-0.5">
                  <span>{currentUser ? (currentUser.role === 'admin' ? 'Admin' : currentUser.name.split(' ')[0]) : 'Sign In'}</span>
                  {currentUser && <ChevronDown className="w-2.5 h-2.5 opacity-60" />}
                </span>
              </button>

              {currentUser && isProfileMenuOpen && (
                <div className="absolute right-0 top-full mt-2.5 w-64 bg-white border border-[#E5DFD3] rounded-sm shadow-2xl z-50 overflow-hidden animate-fadeIn">
                  {/* Signed-in Identity Summary */}
                  <div className="px-4 py-3 bg-[#FAF8F4] border-b border-[#E5DFD3]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#121316] truncate">
                        {currentUser.name}
                      </span>
                      <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-sm bg-[#121316] text-[#D8BD82]">
                        {currentUser.role === 'admin' ? 'Admin' : 'Client'}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#645E56] block truncate mt-0.5">
                      {currentUser.email || currentUser.phone}
                    </span>
                  </div>

                  {/* Quick Account Actions */}
                  <div className="p-1.5 space-y-0.5 text-xs">
                    {currentUser.role === 'admin' && (
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          openAdmin();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-sm text-[#121316] font-semibold hover:bg-[#FAF8F4] hover:text-[#9A7738] transition-colors text-left cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#9A7738]" />
                        <span>Open Admin Studio</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        openTracking();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-sm text-[#26211D] font-medium hover:bg-[#FAF8F4] hover:text-[#9A7738] transition-colors text-left cursor-pointer"
                    >
                      <Truck className="w-4 h-4 text-[#9A7738]" />
                      <span>Live Order Tracking</span>
                    </button>

                    {currentUser.role !== 'admin' && (
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          logout('login');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-sm text-[#121316] font-medium hover:bg-[#FAF8F4] hover:text-[#9A7738] transition-colors text-left cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#9A7738]" />
                        <span>Login as Admin</span>
                      </button>
                    )}

                    <div className="my-1 border-t border-[#E5DFD3]" />

                    <button
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        logout('home');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-sm text-[#4A121F] font-semibold hover:bg-rose-50 transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Wishlist */}
            <button
              onClick={() => setIsWishlistOpen(true)}
              className="flex flex-col items-center text-[#26211D] hover:text-[#9A7738] transition-colors group cursor-pointer relative focus:outline-none flex-shrink-0"
              title="Wishlist"
            >
              <div className="relative">
                <Heart className="w-[18px] h-[18px]" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-[#4A121F] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {wishlist.length}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium mt-0.5 whitespace-nowrap">Wishlist</span>
            </button>

            {/* Shopping Bag / Cart */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex flex-col items-center text-[#26211D] hover:text-[#9A7738] transition-colors group cursor-pointer relative focus:outline-none flex-shrink-0"
              title="Shopping Bag"
            >
              <div className="relative">
                <ShoppingBag className="w-[18px] h-[18px]" />
                {totalCartItems > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-[#121316] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {totalCartItems}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium mt-0.5 whitespace-nowrap">Bag</span>
            </button>
          </div>

        </div>
      </div>

      {/* MegaMenu Dropdown */}
      {activeMegaCategory && (
        <MegaMenu
          categoryId={activeMegaCategory}
          onClose={() => setActiveMegaCategory(null)}
        />
      )}
    </header>
  );
};
