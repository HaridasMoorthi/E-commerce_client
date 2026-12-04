import React, { useState } from 'react';
import { Search, Heart, ShoppingBag, User, ChevronDown, Truck } from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';
import { CATEGORIES } from '../../data/categories';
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
    openTracking
  } = useECommerce();

  const [activeMegaCategory, setActiveMegaCategory] = useState<string | null>(null);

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

            {/* Account Sign In / Profile */}
            <button
              onClick={() => {
                if (currentUser?.role === 'admin') {
                  openAdmin();
                } else if (currentUser) {
                  openTracking();
                } else {
                  openLogin();
                }
              }}
              className="flex flex-col items-center text-[#26211D] hover:text-[#9A7738] transition-colors group cursor-pointer focus:outline-none flex-shrink-0"
              title={currentUser ? `Signed in as ${currentUser.name}` : "Sign In to Account"}
            >
              <User className="w-[18px] h-[18px]" />
              <span className="text-[10px] font-medium mt-0.5 max-w-[56px] truncate whitespace-nowrap">
                {currentUser ? (currentUser.role === 'admin' ? 'Admin' : currentUser.name.split(' ')[0]) : 'Sign In'}
              </span>
            </button>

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
