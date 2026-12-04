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
    { id: 'c-suits', name: 'Suits & Tuxedos', label: 'Suits & Tuxedos', gender: 'men' },
    { id: 'c-shirts', name: 'Shirts & Polos', label: 'Shirts & Polos', gender: 'men' },
    { id: 'c-trousers', name: 'Trousers & Chinos', label: 'Trousers', gender: 'men' },
    { id: 'c-knitwear', name: 'Knitwear & Sweaters', label: 'Knitwear', gender: 'men' },
    { id: 'c-shoes', name: 'Shoes & Accessories', label: 'Footwear', gender: 'men' }
  ];

  return (
    <header 
      className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-xs border-b border-[#E5DFD3] w-full font-sans"
      onMouseLeave={() => setActiveMegaCategory(null)}
    >
      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between h-16 sm:h-[72px] gap-3 lg:gap-5">
          
          {/* Brand Logo - OLD MONEY (Anchored, never cropped) */}
          <div className="flex items-center flex-shrink-0">
            <button
              onClick={goHome}
              className="flex items-center focus:outline-none group py-1 cursor-pointer"
              aria-label="OLD MONEY Home"
            >
              <img
                src="/old-money-horizontal-dark.png"
                alt="OLD MONEY - Wear Your Legacy."
                className="h-7 sm:h-8 lg:h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </button>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6 flex-shrink-0">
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
                  className="flex items-center gap-1 text-xs xl:text-[13px] font-medium tracking-wide text-[#26211D] hover:text-[#9A7738] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{cat.label}</span>
                  <ChevronDown className="w-3 h-3 opacity-60 transition-transform" />
                </button>
              </div>
            ))}
          </nav>

          {/* Search Bar - Fluid Width */}
          <div className="flex-1 min-w-0 max-w-[190px] xl:max-w-[260px] hidden md:block">
            <div className="relative">
              <button
                onClick={() => setIsSearchOpen(true)}
                className="w-full flex items-center gap-2 bg-[#FAF8F4] hover:bg-[#F3EFE6] text-[#645E56] rounded-sm px-3 py-2 text-xs transition-colors border border-[#E5DFD3] focus:border-[#121316] text-left cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-[#9A7738] flex-shrink-0" />
                <span className="text-[#645E56] text-xs truncate">
                  Search trousers, suits, loafers...
                </span>
              </button>
            </div>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
            {/* Search Trigger for Mobile */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="md:hidden p-1.5 text-gray-700 hover:text-black transition-colors cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* LIVE ORDER TRACKING TRIGGER - ONLY VISIBLE AFTER LOGIN (CLIENT OR ADMIN) */}
            {currentUser && (
              <button
                onClick={() => openTracking()}
                className="flex flex-col items-center text-gray-700 hover:text-black transition-colors group cursor-pointer focus:outline-none"
                title="Live Order Tracking"
              >
                <Truck className="w-5 h-5 text-gray-700 group-hover:text-black transition-colors" />
                <span className="text-[11px] font-medium mt-0.5">Track</span>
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
              className="flex flex-col items-center text-gray-700 hover:text-black transition-colors group cursor-pointer focus:outline-none"
              title={currentUser ? `Signed in as ${currentUser.name}` : "Sign In to Account"}
            >
              <User className="w-5 h-5 text-gray-700 group-hover:text-black transition-colors" />
              <span className="text-[11px] font-medium mt-0.5">
                {currentUser ? (currentUser.role === 'admin' ? 'Admin' : currentUser.name.split(' ')[0]) : 'Sign In'}
              </span>
            </button>

            {/* Wishlist */}
            <button
              onClick={() => setIsWishlistOpen(true)}
              className="flex flex-col items-center text-gray-700 hover:text-black transition-colors group cursor-pointer relative focus:outline-none"
              title="Wishlist"
            >
              <div className="relative">
                <Heart className="w-5 h-5 text-[#26211D] group-hover:text-[#9A7738] transition-colors" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-[#4A121F] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {wishlist.length}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium mt-0.5">Wishlist</span>
            </button>

            {/* Shopping Bag / Cart */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex flex-col items-center text-gray-700 hover:text-black transition-colors group cursor-pointer relative focus:outline-none"
              title="Shopping Bag"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 text-gray-700 group-hover:text-black transition-colors" />
                {totalCartItems > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-black text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {totalCartItems}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium mt-0.5">Bag</span>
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
