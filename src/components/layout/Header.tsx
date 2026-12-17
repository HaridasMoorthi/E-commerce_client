import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  ChevronDown,
  Truck,
  ShieldCheck,
  LogOut,
  X,
  ArrowUpRight,
  Star
} from 'lucide-react';
import { useECommerce } from '../../context/ECommerceContext';
import { MegaMenu } from './MegaMenu';

export const Header: React.FC = () => {
  const {
    goHome,
    openCategory,
    products,
    openProduct,
    performSearch,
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

  // Amazon-Style Inline Live Search State
  const [searchInput, setSearchInput] = useState('');
  const [searchDept, setSearchDept] = useState('All');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false);
      }
      const inDesktop = desktopSearchRef.current?.contains(e.target as Node);
      const inMobile = mobileSearchRef.current?.contains(e.target as Node);
      if (!inDesktop && !inMobile) {
        setIsSearchFocused(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchFocused(false);
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navCategories = [
    { id: 'c-suits', name: 'Suits & Tuxedos', label: 'Suits', gender: 'men' },
    { id: 'c-shirts', name: 'Shirts & Polos', label: 'Shirts', gender: 'men' },
    { id: 'c-trousers', name: 'Trousers & Chinos', label: 'Trousers', gender: 'men' },
    { id: 'c-knitwear', name: 'Knitwear & Sweaters', label: 'Knitwear', gender: 'men' }
  ];

  const departments = [
    'All',
    'Suits & Tuxedos',
    'Shirts & Polos',
    'Trousers & Chinos',
    'Knitwear & Sweaters',
    'Shoes & Accessories'
  ];

  const popularKeywords = [
    { query: 'Shirt', hint: 'Shirts & Polos' },
    { query: 'Gurkha Trousers', hint: 'Trousers & Chinos' },
    { query: 'Tuxedo Suit', hint: 'Suits & Tuxedos' },
    { query: 'Cashmere Sweater', hint: 'Knitwear & Sweaters' },
    { query: 'Penny Loafers', hint: 'Shoes & Accessories' },
    { query: 'Brioni Milano', hint: 'All' }
  ];

  // Live Autocomplete Products + Keyword Suggestions
  const liveMatches = useMemo(() => {
    const clean = searchInput.trim().toLowerCase();
    if (!clean) return [];
    const tokens = clean.split(/\s+/);
    return products.filter((p) => {
      if (searchDept !== 'All' && p.category !== searchDept) return false;
      const hay = [p.title, p.brand, p.category, p.subCategory, ...p.tags].join(' ').toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
  }, [products, searchInput, searchDept]);

  const keywordSuggestions = useMemo(() => {
    const clean = searchInput.trim();
    if (!clean) return [];
    const seen = new Set<string>();
    const list: Array<{ text: string; category?: string }> = [];

    liveMatches.forEach((p) => {
      const shortName = p.title.split(' ').slice(0, 4).join(' ');
      if (!seen.has(shortName.toLowerCase())) {
        seen.add(shortName.toLowerCase());
        list.push({ text: shortName, category: p.category });
      }
    });

    if (list.length === 0) {
      list.push({ text: clean, category: searchDept !== 'All' ? searchDept : undefined });
    }
    return list.slice(0, 4);
  }, [liveMatches, searchInput, searchDept]);

  const handleAmazonSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchFocused(false);
    performSearch(searchInput.trim(), searchDept);
  };

  const renderSearchDropdown = () => {
    if (!isSearchFocused) return null;
    const trimmed = searchInput.trim();

    return (
      <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-[#D6D3D1] rounded-md shadow-2xl z-50 overflow-hidden text-left">
        {!trimmed ? (
          /* Default Trending Suggestions (Amazon Style Rows) */
          <div className="py-1.5">
            <div className="px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#78716C] border-b border-[#F3EFE6]">
              Trending Menswear Searches
            </div>
            {popularKeywords.map((item) => (
              <button
                key={item.query}
                type="button"
                onClick={() => {
                  setSearchInput(item.query);
                  setSearchDept(item.hint === 'All' ? 'All' : item.hint);
                  setIsSearchFocused(false);
                  performSearch(item.query, item.hint === 'All' ? undefined : item.hint);
                }}
                className="w-full px-3.5 py-2 flex items-center justify-between gap-3 hover:bg-[#FAF8F4] transition-colors text-xs cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Search className="w-3.5 h-3.5 text-[#78716C] shrink-0" />
                  <span className="font-medium text-[#121316] truncate">{item.query}</span>
                  <span className="text-[11px] text-[#9A7738] truncate">in {item.hint}</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#A8A29E] shrink-0" />
              </button>
            ))}
          </div>
        ) : (
          /* Live Typing Autocomplete + Instant Product Previews */
          <div className="max-h-[420px] overflow-y-auto divide-y divide-[#F3EFE6]">
            {/* Keyword Suggestion Rows */}
            <div className="py-1">
              {keywordSuggestions.map((sug, idx) => (
                <button
                  key={`${sug.text}-${idx}`}
                  type="button"
                  onClick={() => {
                    setSearchInput(sug.text);
                    setIsSearchFocused(false);
                    performSearch(sug.text, searchDept !== 'All' ? searchDept : undefined);
                  }}
                  className="w-full px-3.5 py-2 flex items-center justify-between gap-2 hover:bg-[#FAF8F4] text-xs cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Search className="w-3.5 h-3.5 text-[#78716C] shrink-0" />
                    <span className="text-[#121316] font-medium truncate">{sug.text}</span>
                    {sug.category && (
                      <span className="text-[11px] text-[#9A7738] whitespace-nowrap">in {sug.category}</span>
                    )}
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#A8A29E] shrink-0" />
                </button>
              ))}
            </div>

            {/* Instant Matching Garment Results */}
            {liveMatches.length > 0 ? (
              <div className="py-1.5">
                <div className="px-3.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#78716C]">
                  Top Matching Garments ({liveMatches.length})
                </div>
                {liveMatches.slice(0, 5).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setIsSearchFocused(false);
                      openProduct(p);
                    }}
                    className="w-full px-3.5 py-2 flex items-center gap-3 hover:bg-[#FAF8F4] transition-colors text-left cursor-pointer"
                  >
                    <img
                      src={p.images[0]}
                      alt={p.title}
                      className="w-10 h-12 rounded object-cover border border-[#E5DFD3] shrink-0 bg-[#F3EFE6]"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9A7738] block truncate">
                        {p.brand}
                      </span>
                      <div className="text-xs font-medium text-[#121316] truncate">{p.title}</div>
                      <div className="flex items-center gap-2 mt-0.5 text-xs">
                        <span className="font-semibold text-[#121316] tabular-nums">
                          ₹{p.price.toLocaleString('en-IN')}
                        </span>
                        {p.mrp > p.price && (
                          <span className="text-[11px] text-[#78716C] line-through tabular-nums">
                            ₹{p.mrp.toLocaleString('en-IN')}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-0.5 text-[10px] text-[#645E56]">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          {p.rating}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="px-4 py-4 text-xs text-[#645E56] text-center">
                No direct items matching &quot;{trimmed}&quot;. Press Enter to search full catalog.
              </div>
            )}

            {/* See All Action Footer */}
            <button
              type="button"
              onClick={() => {
                setIsSearchFocused(false);
                performSearch(trimmed, searchDept);
              }}
              className="w-full px-3.5 py-2.5 bg-[#FAF8F4] hover:bg-[#F3EFE6] text-xs font-semibold text-[#121316] text-center cursor-pointer transition-colors"
            >
              See all results for &quot;{trimmed}&quot; &rarr;
            </button>
          </div>
        )}
      </div>
    );
  };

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
        <div className="flex items-center justify-between h-16 gap-3 lg:gap-5 min-w-0">
          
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
          <nav className="hidden lg:flex items-center gap-5 flex-shrink-0">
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

          {/* AMAZON-STYLE DIRECT LIVE SEARCH BAR (Desktop) */}
          <div ref={desktopSearchRef} className="hidden md:block flex-1 max-w-md xl:max-w-lg relative">
            <form
              onSubmit={handleAmazonSearchSubmit}
              className="flex items-stretch h-10 w-full rounded-md border border-[#D6D3D1] focus-within:border-[#121316] focus-within:ring-2 focus-within:ring-[#9A7738]/25 bg-white transition-all shadow-2xs"
            >
              {/* Department Selector */}
              <select
                value={searchDept}
                onChange={(e) => setSearchDept(e.target.value)}
                aria-label="Search department"
                className="bg-[#FAF8F4] hover:bg-[#F3EFE6] text-[#26211D] text-[11px] font-medium pl-2.5 pr-1.5 border-r border-[#E5DFD3] rounded-l-md focus:outline-none cursor-pointer max-w-[110px] truncate"
              >
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept === 'All' ? 'All' : dept.split(' & ')[0]}
                  </option>
                ))}
              </select>

              {/* Direct Search Input */}
              <div className="relative flex-1 flex items-center min-w-0">
                <input
                  type="text"
                  value={searchInput}
                  onFocus={() => setIsSearchFocused(true)}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    setIsSearchFocused(true);
                  }}
                  placeholder="Search shirts, trousers, suits, loafers..."
                  className="w-full h-full px-3 pr-7 text-xs text-[#121316] placeholder-[#78716C] focus:outline-none bg-transparent"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput('')}
                    aria-label="Clear search"
                    className="absolute right-1.5 p-1 text-[#78716C] hover:text-[#121316] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Search Submit Button */}
              <button
                type="submit"
                aria-label="Search"
                className="bg-[#121316] hover:bg-black text-[#D8BD82] px-3.5 rounded-r-md flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {renderSearchDropdown()}
          </div>

          {/* Action Icons Right Group */}
          <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0 min-w-0">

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
              id="header-bag-btn"
              onClick={() => setIsCartOpen(true)}
              className="flex flex-col items-center text-[#26211D] hover:text-[#9A7738] transition-colors group cursor-pointer relative focus:outline-none flex-shrink-0"
              title="Shopping Bag"
            >
              <div className="relative">
                <ShoppingBag className="w-[18px] h-[18px]" />
                {totalCartItems > 0 && (
                  <span
                    key={totalCartItems}
                    className="header-badge-pop absolute -top-1.5 -right-2 bg-[#121316] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs"
                  >
                    {totalCartItems}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium mt-0.5 whitespace-nowrap">Bag</span>
            </button>
          </div>

        </div>

        {/* MOBILE (< md): Full-Width Amazon-Style Direct Search Bar */}
        <div ref={mobileSearchRef} className="md:hidden pb-2.5 relative">
          <form
            onSubmit={handleAmazonSearchSubmit}
            className="flex items-stretch h-9 w-full rounded-md border border-[#D6D3D1] focus-within:border-[#121316] bg-white shadow-2xs"
          >
            <input
              type="text"
              value={searchInput}
              onFocus={() => setIsSearchFocused(true)}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setIsSearchFocused(true);
              }}
              placeholder="Search shirts, trousers, suits, loafers..."
              className="flex-1 px-3 text-xs text-[#121316] placeholder-[#78716C] focus:outline-none bg-transparent rounded-l-md"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="px-2 text-[#78716C] hover:text-[#121316]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="submit"
              aria-label="Search"
              className="bg-[#121316] text-[#D8BD82] px-3.5 rounded-r-md flex items-center justify-center"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {renderSearchDropdown()}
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
