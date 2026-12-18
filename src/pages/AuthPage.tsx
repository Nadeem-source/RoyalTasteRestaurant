import { FormEvent, useEffect, useState } from 'react';
import { LogOut, User, ShoppingBag, Heart, Save } from 'lucide-react';
import { AppPage, Customer, Order, Product } from '../types/restaurant';
import {
  getOrdersForCustomer,
  loginCustomerAccount,
  registerCustomerAccount,
  updateCustomerProfileLocal,
} from '../services/api';

interface AuthPageProps {
  customer: Customer | null;
  customerToken: string;
  products: Product[];
  wishlistIds: string[];
  onAuthSuccess: (customer: Customer, token: string) => void;
  onLogout: () => void;
  onTrackOrder: (orderId: string) => void;
  onNavigate: (page: AppPage) => void;
  onNotify: (
    type: 'success' | 'error' | 'info',
    title: string,
    message?: string
  ) => void;
}

export function AuthPage({
  customer,
  customerToken,
  products,
  wishlistIds,
  onAuthSuccess,
  onLogout,
  onTrackOrder,
  onNavigate,
  onNotify,
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Profile & Order History state when signed in
  const [orders, setOrders] = useState<Order[]>([]);
  const [profileName, setProfileName] = useState(customer?.Name || '');
  const [profileMobile, setProfileMobile] = useState(customer?.Mobile || '');
  const [profileAddress, setProfileAddress] = useState(customer?.Address || '');

  useEffect(() => {
    if (customer) {
      setProfileName(customer.Name);
      setProfileMobile(customer.Mobile);
      setProfileAddress(customer.Address);
      getOrdersForCustomer(customer.Customer_ID, customerToken).then(setOrders);
    }
  }, [customer, customerToken]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await registerCustomerAccount({
          name,
          email,
          mobile,
          address,
          password,
        });
        onAuthSuccess(res.customer, res.token);
        onNotify(
          'success',
          'Welcome to Royal Taste',
          'Your account has been created with encrypted credentials.'
        );
      } else {
        const res = await loginCustomerAccount(email, password);
        onAuthSuccess(res.customer, res.token);
        onNotify('success', `Welcome back, ${res.customer.Name}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!customer) return;
    const updated = await updateCustomerProfileLocal({
      ...customer,
      Name: profileName,
      Mobile: profileMobile,
      Address: profileAddress,
    });
    onAuthSuccess(updated, customerToken);
    onNotify('success', 'Profile Updated', 'Your delivery details are saved.');
  };

  if (customer) {
    const wishlistedProducts = products.filter((p) =>
      wishlistIds.includes(p.Product_ID)
    );

    return (
      <div className="min-h-screen bg-[#FFF8E7] text-[#151515]">
        <section className="border-b border-[#402819] bg-[#151515] py-10 text-[#FFF8E7]">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div>
              <p className="text-xs font-semibold text-[#D4A017]">
                Member Account
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold">
                {customer.Name}
              </h1>
              <p className="mt-1 text-sm text-[#FFF8E7]/75">
                {customer.Email} · {customer.Customer_ID}
              </p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#D4A017]/50 px-4 py-2 text-xs font-semibold text-[#D4A017] hover:bg-[#D4A017] hover:text-[#151515]"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </section>

        <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Profile Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSaveProfile}
              className="rounded-2xl border border-[#402819]/15 bg-white p-6"
            >
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-[#D4A017]" />
                <h2 className="font-display text-xl font-bold">
                  Profile &amp; Saved Address
                </h2>
              </div>
              <div className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#402819]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2 text-sm focus:border-[#D4A017] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#402819]">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={profileMobile}
                    onChange={(e) => setProfileMobile(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2 text-sm focus:border-[#D4A017] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#402819]">
                    Default Delivery Address
                  </label>
                  <textarea
                    rows={3}
                    value={profileAddress}
                    onChange={(e) => setProfileAddress(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2 text-sm focus:border-[#D4A017] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#151515] px-5 py-2 text-xs font-semibold text-[#FFF8E7] hover:bg-[#402819]"
                >
                  <Save className="h-4 w-4 text-[#D4A017]" />
                  Save Profile
                </button>
              </div>
            </form>

            {/* Wishlist Summary */}
            <div className="mt-6 rounded-2xl border border-[#402819]/15 bg-white p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-[#D4A017]" />
                  <h2 className="font-display text-lg font-bold">
                    Saved Dishes ({wishlistedProducts.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="text-xs font-semibold text-[#9A7009] hover:underline"
                >
                  Open Menu
                </button>
              </div>
              {wishlistedProducts.length === 0 ? (
                <p className="mt-3 text-xs text-[#402819]/75">
                  Tap the heart icon on any dish to save it here.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[#402819]/10 text-sm">
                  {wishlistedProducts.map((p) => (
                    <li
                      key={p.Product_ID}
                      className="flex items-center justify-between py-2"
                    >
                      <span>{p.Product_Name}</span>
                      <span className="font-mono font-bold tabular-nums">
                        ₹{p.Discount_Price || p.Price}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Order History */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#402819]/15 bg-white p-6">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-[#D4A017]" />
                <h2 className="font-display text-xl font-bold">
                  Your Order History ({orders.length})
                </h2>
              </div>

              {orders.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm text-[#402819]/80">
                    You have not placed an order under this account yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('menu')}
                    className="mt-4 min-h-[40px] rounded-lg bg-[#D4A017] px-5 py-2 text-xs font-bold text-[#151515]"
                  >
                    Order Your First Meal
                  </button>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order.Order_ID}
                      className="rounded-xl border border-[#402819]/15 bg-[#FFF8E7]/50 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-mono text-sm font-bold text-[#151515]">
                            {order.Order_ID}
                          </p>
                          <p className="text-xs text-[#402819]/75">
                            {order.Order_Date} · {order.Order_Status}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-base font-bold tabular-nums">
                            ₹{order.Total_Amount}
                          </span>
                          <button
                            type="button"
                            onClick={() => onTrackOrder(order.Order_ID)}
                            className="rounded-lg bg-[#151515] px-3 py-1.5 text-xs font-semibold text-[#FFF8E7] hover:bg-[#402819]"
                          >
                            Track
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF8E7] py-12 text-[#151515]">
      <div className="mx-auto max-w-md px-4">
        <div className="rounded-2xl border border-[#402819]/20 bg-white p-7 shadow-sm">
          <div className="flex rounded-lg border border-[#402819]/15 bg-[#FFF8E7] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 rounded-md py-2 text-xs font-bold transition-colors ${
                mode === 'login'
                  ? 'bg-[#151515] text-[#FFF8E7]'
                  : 'text-[#402819]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex-1 rounded-md py-2 text-xs font-bold transition-colors ${
                mode === 'register'
                  ? 'bg-[#151515] text-[#FFF8E7]'
                  : 'text-[#402819]'
              }`}
            >
              Register
            </button>
          </div>

          <h1 className="mt-6 font-display text-2xl font-bold">
            {mode === 'login'
              ? 'Customer Sign In'
              : 'Create Royal Taste Account'}
          </h1>
          <p className="mt-1 text-xs text-[#402819]/80">
            Passwords are salted and hashed with SHA-256—never stored in
            plain text.
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#402819]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Kabir Malhotra"
                    className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#402819]">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#402819]">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#402819]">
                  Delivery Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Apartment, Street, City"
                  className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#402819]">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] rounded-lg bg-[#D4A017] px-5 py-2.5 text-sm font-bold text-[#151515] hover:bg-[#E2B128] disabled:opacity-50"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
