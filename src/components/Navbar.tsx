import { useState } from 'react';
import { ShoppingBag, Menu, X, User, ShieldCheck } from 'lucide-react';
import { AppPage, Customer } from '../types/restaurant';

interface NavbarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  cartCount: number;
  onOpenCart: () => void;
  customer: Customer | null;
}

const NAV_LINKS: { id: AppPage; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'menu', label: 'Menu' },
  { id: 'categories', label: 'Categories' },
  { id: 'offers', label: 'Special Offers' },
  { id: 'order-online', label: 'Order Online' },
  { id: 'my-orders', label: 'My Orders' },
  { id: 'contact', label: 'Contact Us' },
];

export function Navbar({
  currentPage,
  onNavigate,
  cartCount,
  onOpenCart,
  customer,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: AppPage) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#402819] bg-[#151515]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl font-bold tracking-wide text-[#D4A017] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A017]"
        >
          ROYAL TASTE
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-6"
        >
          {NAV_LINKS.map((link) => {
            const active = currentPage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A017] ${
                  active
                    ? 'text-[#D4A017]'
                    : 'text-[#FFF8E7]/85 hover:text-[#D4A017]'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#D4A017]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Account, Admin & Cart */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('auth')}
            className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#402819] px-3 py-2 text-xs font-medium text-[#FFF8E7] transition-colors hover:border-[#D4A017] hover:text-[#D4A017] whitespace-nowrap shrink-0"
          >
            <User className="h-3.5 w-3.5 text-[#D4A017]" />
            <span className="max-w-[110px] truncate">
              {customer ? customer.Name.split(' ')[0] : 'Login / Register'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('admin')}
            title="Admin Console & Sheets Setup"
            className={`hidden md:inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              currentPage === 'admin' || currentPage === 'integration'
                ? 'border-[#D4A017] text-[#D4A017]'
                : 'border-[#402819] text-[#FFF8E7]/80 hover:border-[#D4A017] hover:text-[#D4A017]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4A017] px-3.5 py-2 text-xs font-semibold text-[#151515] transition-colors hover:bg-[#E2B128] whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Cart</span>
            <span className="inline-flex min-w-[20px] items-center justify-center rounded bg-[#151515] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#FFF8E7] tabular-nums">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#402819] text-[#FFF8E7] xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#402819] bg-[#151515] px-4 py-4 xl:hidden">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`min-h-[44px] rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                  currentPage === link.id
                    ? 'bg-[#402819] text-[#D4A017]'
                    : 'text-[#FFF8E7]/85 hover:bg-[#402819]/50'
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('auth')}
              className="min-h-[44px] rounded-lg border border-[#402819] px-3 py-2 text-left text-sm font-medium text-[#FFF8E7]"
            >
              {customer ? `Profile (${customer.Name.split(' ')[0]})` : 'Login / Register'}
            </button>
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="min-h-[44px] rounded-lg border border-[#402819] px-3 py-2 text-left text-sm font-medium text-[#D4A017]"
            >
              Admin Dashboard
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
