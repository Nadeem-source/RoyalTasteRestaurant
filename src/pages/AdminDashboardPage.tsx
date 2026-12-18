import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  Layers,
  Tag,
  Users,
  Settings,
  Database,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import {
  AvailabilityStatus,
  Category,
  ContactMessage,
  Coupon,
  Customer,
  FoodType,
  Order,
  OrderStatus,
  Product,
  RestaurantSettings,
} from '../types/restaurant';
import {
  adminDeleteCouponRecord,
  adminDeleteProductRecord,
  adminSaveCategoryRecord,
  adminSaveCouponRecord,
  adminSaveProductRecord,
  adminSaveRestaurantSettings,
  adminUpdateOrderStatusRecord,
  adminVerifyOrderPayment,
  claimLocalAdminAccount,
  fetchAdminDashboardData,
  getAppsScriptUrl,
  isLocalAdminClaimed,
  loginAdminAccount,
} from '../services/api';
import { IntegrationSetupPage } from './IntegrationSetupPage';

interface AdminDashboardPageProps {
  onDataRefresh: () => Promise<void>;
  onNotify: (
    type: 'success' | 'error' | 'info',
    title: string,
    message?: string
  ) => void;
}

type AdminTab =
  | 'overview'
  | 'orders'
  | 'products'
  | 'categories'
  | 'coupons'
  | 'customers'
  | 'settings'
  | 'sheets';

const ORDER_STATUSES: OrderStatus[] = [
  'Order Received',
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export function AdminDashboardPage({
  onDataRefresh,
  onNotify,
}: AdminDashboardPageProps) {
  const [adminToken, setAdminToken] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [authEmailInput, setAuthEmailInput] = useState('');
  const [authPassInput, setAuthPassInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('Indian Food');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('350');
  const [prodDiscountPrice, setProdDiscountPrice] = useState('299');
  const [prodFoodType, setProdFoodType] = useState<FoodType>('Veg');
  const [prodAvail, setProdAvail] = useState<AvailabilityStatus>('Available');

  // Category Form State
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Coupon Form State
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'PERCENT' | 'FLAT'>('PERCENT');
  const [couponVal, setCouponVal] = useState('15');
  const [couponMin, setCouponMin] = useState('400');
  const [couponExp, setCouponExp] = useState('2027-12-31');

  const isRemoteSheets = Boolean(getAppsScriptUrl());
  const needsLocalClaim = !isRemoteSheets && !isLocalAdminClaimed();

  const loadDashboard = async (token: string) => {
    setLoadingData(true);
    try {
      const data = await fetchAdminDashboardData(token);
      setOrders(data.orders);
      setCustomers(data.customers);
      setProducts(data.products);
      setCategories(data.categories);
      setCoupons(data.coupons);
      setMessages(data.messages);
      setSettings(data.settings);
    } catch (err) {
      onNotify(
        'error',
        'Dashboard Load Failed',
        err instanceof Error ? err.message : 'Unable to fetch admin data.'
      );
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (adminToken) {
      loadDashboard(adminToken);
    }
  }, [adminToken]);

  const handleAdminAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = needsLocalClaim
        ? await claimLocalAdminAccount(authEmailInput, authPassInput)
        : await loginAdminAccount(authEmailInput, authPassInput);
      setAdminToken(res.token);
      setAdminEmail(res.email);
      setAuthPassInput('');
      onNotify(
        'success',
        needsLocalClaim ? 'Admin Access Claimed' : 'Admin Signed In',
        res.email
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Metrics & Chart computations
  const metrics = useMemo(() => {
    const totalSales = orders
      .filter((o) => o.Order_Status !== 'Cancelled')
      .reduce((sum, o) => sum + Number(o.Total_Amount || 0), 0);
    const pending = orders.filter(
      (o) =>
        o.Order_Status !== 'Delivered' && o.Order_Status !== 'Cancelled'
    ).length;
    const completed = orders.filter(
      (o) => o.Order_Status === 'Delivered'
    ).length;
    const cancelled = orders.filter(
      (o) => o.Order_Status === 'Cancelled'
    ).length;

    return {
      totalSales,
      totalOrders: orders.length,
      totalCustomers: customers.length,
      totalProducts: products.length,
      pending,
      completed,
      cancelled,
    };
  }, [orders, customers, products]);

  const statusChartBars = useMemo(() => {
    return ORDER_STATUSES.map((status) => ({
      status,
      count: orders.filter((o) => o.Order_Status === status).length,
    }));
  }, [orders]);

  const maxStatusCount = Math.max(1, ...statusChartBars.map((b) => b.count));

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    const id = editingProductId || `RT-${Date.now().toString().slice(-4)}`;
    const existing = products.find((p) => p.Product_ID === id);
    const payload: Product = {
      Product_ID: id,
      Product_Name: prodName.trim(),
      Category: prodCategory,
      Description: prodDesc.trim(),
      Price: Number(prodPrice),
      Discount_Price: Number(prodDiscountPrice || prodPrice),
      Image_URL: existing?.Image_URL || '',
      Visual_Key: prodCategory.toLowerCase().replace(/\s+/g, ''),
      Food_Type: prodFoodType,
      Rating: existing?.Rating || 4.8,
      Availability: prodAvail,
      Popularity: existing?.Popularity || 85,
      Is_Bestseller: existing?.Is_Bestseller || false,
      Is_Special_Offer: Number(prodDiscountPrice) < Number(prodPrice),
    };
    const updated = await adminSaveProductRecord(adminToken, payload);
    setProducts(updated);
    setEditingProductId(null);
    setProdName('');
    setProdDesc('');
    await onDataRefresh();
    onNotify('success', existing ? 'Product Updated' : 'Product Added', payload.Product_Name);
  };

  const handleEditProduct = (p: Product) => {
    setEditingProductId(p.Product_ID);
    setProdName(p.Product_Name);
    setProdCategory(p.Category);
    setProdDesc(p.Description);
    setProdPrice(String(p.Price));
    setProdDiscountPrice(String(p.Discount_Price));
    setProdFoodType(p.Food_Type);
    setProdAvail(p.Availability);
  };

  const handleToggleAvailability = async (p: Product) => {
    const nextStatus: AvailabilityStatus =
      p.Availability === 'Available' ? 'Out of Stock' : 'Available';
    const updated = await adminSaveProductRecord(adminToken, {
      ...p,
      Availability: nextStatus,
    });
    setProducts(updated);
    await onDataRefresh();
    onNotify('info', `${p.Product_Name}`, `Marked as ${nextStatus}`);
  };

  const handleDeleteProduct = async (id: string) => {
    const updated = await adminDeleteProductRecord(adminToken, id);
    setProducts(updated);
    await onDataRefresh();
    onNotify('info', 'Product Removed');
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    const updated = await adminUpdateOrderStatusRecord(
      adminToken,
      orderId,
      status
    );
    setOrders(updated);
    onNotify('success', `Order ${orderId}`, `Status updated to ${status}`);
  };

  const handleVerifyUpiPayment = async (orderId: string) => {
    const updated = await adminVerifyOrderPayment(
      adminToken,
      orderId,
      'Verified & Paid'
    );
    setOrders(updated);
    onNotify('success', `Payment Verified`, `Order ${orderId} marked Paid`);
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    const newCat: Category = {
      Category_ID: `CAT-${Date.now().toString().slice(-3)}`,
      Category_Name: catName.trim(),
      Description: catDesc.trim(),
      Image_URL: '',
      Visual_Key: catName.trim().toLowerCase().replace(/\s+/g, ''),
      Display_Order: categories.length + 1,
      Status: 'Active',
    };
    const updated = await adminSaveCategoryRecord(newCat);
    setCategories(updated);
    setCatName('');
    setCatDesc('');
    await onDataRefresh();
    onNotify('success', 'Category Added', newCat.Category_Name);
  };

  const handleToggleCategory = async (cat: Category) => {
    const updated = await adminSaveCategoryRecord({
      ...cat,
      Status: cat.Status === 'Active' ? 'Hidden' : 'Active',
    });
    setCategories(updated);
    await onDataRefresh();
  };

  const handleSaveCoupon = async (e: FormEvent) => {
    e.preventDefault();
    const nextCoupon: Coupon = {
      Coupon_Code: couponCode.trim().toUpperCase(),
      Discount_Type: couponType,
      Discount_Value: Number(couponVal),
      Minimum_Order: Number(couponMin),
      Expiry_Date: couponExp,
      Status: 'Active',
    };
    const updated = await adminSaveCouponRecord(nextCoupon);
    setCoupons(updated);
    setCouponCode('');
    await onDataRefresh();
    onNotify('success', 'Coupon Saved', nextCoupon.Coupon_Code);
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    await adminSaveRestaurantSettings(settings);
    await onDataRefresh();
    onNotify('success', 'Restaurant Settings Updated');
  };

  if (!adminToken) {
    return (
      <div className="min-h-screen bg-[#151515] py-14 text-[#FFF8E7]">
        <div className="mx-auto max-w-md px-4">
          <div className="rounded-2xl border border-[#402819] bg-[#1C1816] p-8 shadow-2xl">
            <div className="flex items-center gap-2.5 text-[#D4A017]">
              <ShieldCheck className="h-6 w-6" />
              <span className="text-xs font-semibold tracking-wide">
                Authorized Administration
              </span>
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold">
              {needsLocalClaim
                ? 'First-Run Admin Setup'
                : 'Admin Dashboard Sign In'}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#FFF8E7]/75">
              {isRemoteSheets
                ? 'Sign in with the ADMIN_EMAIL and passcode configured in your Google Apps Script Properties.'
                : needsLocalClaim
                ? 'Set your local administrator email and passcode (8+ chars). Your passcode is hashed with SHA-256 + salt.'
                : 'Enter your claimed administrator email and passcode to manage orders, menu, and settings.'}
            </p>

            <form onSubmit={handleAdminAuth} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#FFF8E7]/85">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={authEmailInput}
                  onChange={(e) => setAuthEmailInput(e.target.value)}
                  placeholder="owner@royaltaste-example.com"
                  className="mt-1.5 w-full rounded-lg border border-[#402819] bg-[#151515] px-3.5 py-2.5 text-sm text-[#FFF8E7] focus:border-[#D4A017] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#FFF8E7]/85">
                  Admin Passcode
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={authPassInput}
                  onChange={(e) => setAuthPassInput(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="mt-1.5 w-full rounded-lg border border-[#402819] bg-[#151515] px-3.5 py-2.5 text-sm text-[#FFF8E7] focus:border-[#D4A017] focus:outline-none"
                />
              </div>

              {authError && (
                <p className="rounded-lg border border-red-500/40 bg-red-950/50 px-3 py-2 text-xs text-red-200">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[44px] rounded-lg bg-[#D4A017] px-5 py-2.5 text-sm font-bold text-[#151515] hover:bg-[#E2B128] disabled:opacity-50"
              >
                {authLoading
                  ? 'Verifying...'
                  : needsLocalClaim
                  ? 'Claim Admin & Enter Dashboard'
                  : 'Sign In to Dashboard'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'products', label: 'Products', icon: UtensilsCrossed },
    { id: 'categories', label: 'Categories', icon: Layers },
    { id: 'coupons', label: 'Coupons', icon: Tag },
    { id: 'customers', label: 'Customers & Inbox', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'sheets', label: 'Google Sheets', icon: Database },
  ];

  return (
    <div className="min-h-screen bg-[#FFF8E7] text-[#151515]">
      <div className="border-b border-[#402819] bg-[#151515] px-4 py-4 text-[#FFF8E7] sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#D4A017]">
              Admin Console · {isRemoteSheets ? 'Google Sheets Live' : 'Local Demo Storage'}
            </p>
            <h1 className="font-display text-2xl font-bold">
              ROYAL TASTE Operations
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[#FFF8E7]/70 sm:inline">
              {adminEmail}
            </span>
            <button
              type="button"
              onClick={() => {
                setAdminToken('');
                setAdminEmail('');
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#402819] px-3 py-1.5 text-xs font-semibold text-[#FFF8E7] hover:border-[#D4A017] hover:text-[#D4A017]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Lock Console
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="flex flex-wrap gap-1.5 rounded-2xl border border-[#402819]/15 bg-white p-2 lg:flex-col">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex min-h-[42px] items-center gap-2.5 rounded-xl px-3.5 py-2 text-left text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#151515] text-[#D4A017]'
                      : 'text-[#402819] hover:bg-[#FFF8E7]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Panel */}
        <main className="lg:col-span-9">
          {loadingData && (
            <div className="mb-4 rounded-xl border border-[#402819]/15 bg-white p-4 text-xs font-medium text-[#402819]">
              Loading latest restaurant records...
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 4 Primary KPIs */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-[#402819]/15 bg-white p-5">
                  <p className="text-xs font-medium text-[#402819]/75">
                    Total Sales
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#151515] tabular-nums">
                    ₹{metrics.totalSales.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="rounded-xl border border-[#402819]/15 bg-white p-5">
                  <p className="text-xs font-medium text-[#402819]/75">
                    Total Orders
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#151515] tabular-nums">
                    {metrics.totalOrders}
                  </p>
                </div>
                <div className="rounded-xl border border-[#402819]/15 bg-white p-5">
                  <p className="text-xs font-medium text-[#402819]/75">
                    Registered Customers
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#151515] tabular-nums">
                    {metrics.totalCustomers}
                  </p>
                </div>
                <div className="rounded-xl border border-[#402819]/15 bg-white p-5">
                  <p className="text-xs font-medium text-[#402819]/75">
                    Menu Products
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#151515] tabular-nums">
                    {metrics.totalProducts}
                  </p>
                </div>
              </div>

              {/* Order Fulfillment Summary */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#402819]/15 bg-white p-5">
                  <p className="text-xs font-medium text-[#9A7009]">
                    Active / Pending Orders
                  </p>
                  <p className="mt-1 font-mono text-xl font-bold tabular-nums">
                    {metrics.pending}
                  </p>
                </div>
                <div className="rounded-xl border border-[#402819]/15 bg-white p-5">
                  <p className="text-xs font-medium text-emerald-700">
                    Completed / Delivered
                  </p>
                  <p className="mt-1 font-mono text-xl font-bold tabular-nums">
                    {metrics.completed}
                  </p>
                </div>
                <div className="rounded-xl border border-[#402819]/15 bg-white p-5">
                  <p className="text-xs font-medium text-red-700">
                    Cancelled Orders
                  </p>
                  <p className="mt-1 font-mono text-xl font-bold tabular-nums">
                    {metrics.cancelled}
                  </p>
                </div>
              </div>

              {/* Sales & Fulfillment Overview Chart */}
              <div className="rounded-2xl border border-[#402819]/15 bg-white p-6">
                <h2 className="font-display text-xl font-bold">
                  Order Pipeline Overview
                </h2>
                <div className="mt-6 space-y-3">
                  {statusChartBars.map((bar) => (
                    <div
                      key={bar.status}
                      className="grid grid-cols-12 items-center gap-3 text-xs"
                    >
                      <span className="col-span-4 font-medium text-[#402819] sm:col-span-3">
                        {bar.status}
                      </span>
                      <div className="col-span-6 h-3 overflow-hidden rounded-full bg-[#FFF8E7] sm:col-span-8">
                        <div
                          className="h-full rounded-full bg-[#D4A017]"
                          style={{
                            width: `${Math.round(
                              (bar.count / maxStatusCount) * 100
                            )}%`,
                          }}
                        />
                      </div>
                      <span className="col-span-2 text-right font-mono font-bold tabular-nums sm:col-span-1">
                        {bar.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Orders Table */}
              <div className="rounded-2xl border border-[#402819]/15 bg-white p-6">
                <h2 className="font-display text-xl font-bold">Recent Orders</h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#402819]/15 text-[#402819]/75">
                        <th className="py-2.5 pr-4">Order ID</th>
                        <th className="py-2.5 pr-4">Customer</th>
                        <th className="py-2.5 pr-4">Payment</th>
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#402819]/10">
                      {orders.slice(0, 6).map((ord) => (
                        <tr key={ord.Order_ID}>
                          <td className="py-3 pr-4 font-mono font-bold">
                            {ord.Order_ID}
                          </td>
                          <td className="py-3 pr-4">{ord.Customer_Name}</td>
                          <td className="py-3 pr-4">
                            {ord.Payment_Method} · {ord.Payment_Status}
                          </td>
                          <td className="py-3 pr-4 font-semibold">
                            {ord.Order_Status}
                          </td>
                          <td className="py-3 text-right font-mono font-bold tabular-nums">
                            ₹{ord.Total_Amount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="rounded-2xl border border-[#402819]/15 bg-white p-6">
              <h2 className="font-display text-2xl font-bold">
                Manage Customer Orders ({orders.length})
              </h2>
              <div className="mt-5 space-y-4">
                {orders.map((ord) => (
                  <div
                    key={ord.Order_ID}
                    className="rounded-xl border border-[#402819]/15 bg-[#FFF8E7]/40 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="font-mono text-base font-bold">
                          {ord.Order_ID}
                        </p>
                        <p className="mt-0.5 text-xs text-[#402819]/80">
                          {ord.Customer_Name} · {ord.Mobile} · {ord.Order_Date}
                        </p>
                        <p className="mt-1 text-xs text-[#402819]/80">
                          {ord.Delivery_Address}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-lg font-bold tabular-nums">
                          ₹{ord.Total_Amount}
                        </p>
                        <p className="text-xs font-medium text-[#9A7009]">
                          {ord.Payment_Method} ({ord.Payment_Status})
                        </p>
                        {ord.Transaction_Ref && (
                          <p className="font-mono text-[11px] text-[#402819]/70">
                            UTR: {ord.Transaction_Ref}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#402819]/10 pt-3">
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`status-${ord.Order_ID}`}
                          className="text-xs font-semibold text-[#402819]"
                        >
                          Order Status:
                        </label>
                        <select
                          id={`status-${ord.Order_ID}`}
                          value={ord.Order_Status}
                          onChange={(e) =>
                            handleOrderStatusChange(
                              ord.Order_ID,
                              e.target.value as OrderStatus
                            )
                          }
                          className="rounded-lg border border-[#402819]/25 bg-white px-3 py-1.5 text-xs font-semibold focus:border-[#D4A017] focus:outline-none"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      {ord.Payment_Status === 'Awaiting Verification' && (
                        <button
                          type="button"
                          onClick={() => handleVerifyUpiPayment(ord.Order_ID)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Verify &amp; Mark UPI Paid
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveProduct}
                className="rounded-2xl border border-[#402819]/15 bg-white p-6"
              >
                <h2 className="font-display text-xl font-bold">
                  {editingProductId
                    ? `Edit Dish (${editingProductId})`
                    : 'Add New Food Product'}
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#402819]">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3 py-2 text-sm focus:border-[#D4A017] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#402819]">
                      Category *
                    </label>
                    <select
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3 py-2 text-sm focus:border-[#D4A017] focus:outline-none"
                    >
                      {categories.map((c) => (
                        <option key={c.Category_ID} value={c.Category_Name}>
                          {c.Category_Name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#402819]">
                      MRP Price (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3 py-2 font-mono text-sm focus:border-[#D4A017] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#402819]">
                      Discounted Price (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={prodDiscountPrice}
                      onChange={(e) => setProdDiscountPrice(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3 py-2 font-mono text-sm focus:border-[#D4A017] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#402819]">
                      Food Type
                    </label>
                    <select
                      value={prodFoodType}
                      onChange={(e) =>
                        setProdFoodType(e.target.value as FoodType)
                      }
                      className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3 py-2 text-sm"
                    >
                      <option value="Veg">Veg</option>
                      <option value="Non-Veg">Non-Veg</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#402819]">
                      Availability
                    </label>
                    <select
                      value={prodAvail}
                      onChange={(e) =>
                        setProdAvail(e.target.value as AvailabilityStatus)
                      }
                      className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3 py-2 text-sm"
                    >
                      <option value="Available">Available</option>
                      <option value="Out of Stock">Out of Stock</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#402819]">
                      Description *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3 py-2 text-sm focus:border-[#D4A017] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="mt-4 flex gap-3">
                  <button
                    type="submit"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#D4A017] px-5 py-2 text-xs font-bold text-[#151515] hover:bg-[#E2B128]"
                  >
                    <Plus className="h-4 w-4" />
                    {editingProductId ? 'Update Product' : 'Add Product'}
                  </button>
                  {editingProductId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProductId(null);
                        setProdName('');
                        setProdDesc('');
                      }}
                      className="rounded-lg border border-[#402819]/25 px-4 py-2 text-xs font-semibold"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>

              <div className="rounded-2xl border border-[#402819]/15 bg-white p-6">
                <h3 className="font-display text-lg font-bold">
                  Menu Catalog ({products.length})
                </h3>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#402819]/15 text-[#402819]/75">
                        <th className="py-2.5 pr-3">ID</th>
                        <th className="py-2.5 pr-3">Dish</th>
                        <th className="py-2.5 pr-3">Category</th>
                        <th className="py-2.5 pr-3">Price</th>
                        <th className="py-2.5 pr-3">Availability</th>
                        <th className="py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#402819]/10">
                      {products.map((p) => (
                        <tr key={p.Product_ID}>
                          <td className="py-3 pr-3 font-mono">{p.Product_ID}</td>
                          <td className="py-3 pr-3 font-semibold">
                            {p.Product_Name}
                          </td>
                          <td className="py-3 pr-3">{p.Category}</td>
                          <td className="py-3 pr-3 font-mono tabular-nums">
                            ₹{p.Discount_Price || p.Price}
                          </td>
                          <td className="py-3 pr-3">
                            <button
                              type="button"
                              onClick={() => handleToggleAvailability(p)}
                              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                                p.Availability === 'Available'
                                  ? 'bg-emerald-50 text-emerald-800'
                                  : 'bg-red-50 text-red-800'
                              }`}
                            >
                              {p.Availability}
                            </button>
                          </td>
                          <td className="py-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleEditProduct(p)}
                                aria-label={`Edit ${p.Product_Name}`}
                                className="p-1.5 text-[#402819] hover:text-[#D4A017]"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p.Product_ID)}
                                aria-label={`Delete ${p.Product_Name}`}
                                className="p-1.5 text-[#402819] hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddCategory}
                className="rounded-2xl border border-[#402819]/15 bg-white p-6"
              >
                <h2 className="font-display text-xl font-bold">
                  Add Food Category
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="Category Name (e.g. Kebabs)"
                    className="rounded-lg border border-[#402819]/25 px-3.5 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    placeholder="Short category description"
                    className="rounded-lg border border-[#402819]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-4 min-h-[40px] rounded-lg bg-[#D4A017] px-5 py-2 text-xs font-bold text-[#151515]"
                >
                  Save Category
                </button>
              </form>

              <div className="rounded-2xl border border-[#402819]/15 bg-white p-6">
                <h3 className="font-display text-lg font-bold">
                  All Categories ({categories.length})
                </h3>
                <div className="mt-4 divide-y divide-[#402819]/10">
                  {categories.map((cat) => (
                    <div
                      key={cat.Category_ID}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <div>
                        <p className="font-bold">{cat.Category_Name}</p>
                        <p className="text-xs text-[#402819]/75">
                          {cat.Description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleCategory(cat)}
                        className={`rounded-md px-3 py-1 text-xs font-semibold ${
                          cat.Status === 'Active'
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {cat.Status}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'coupons' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveCoupon}
                className="rounded-2xl border border-[#402819]/15 bg-white p-6"
              >
                <h2 className="font-display text-xl font-bold">
                  Create Promo Coupon
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-5">
                  <input
                    type="text"
                    required
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="CODE (e.g. DINE25)"
                    className="rounded-lg border border-[#402819]/25 px-3 py-2 font-mono text-xs uppercase"
                  />
                  <select
                    value={couponType}
                    onChange={(e) =>
                      setCouponType(e.target.value as 'PERCENT' | 'FLAT')
                    }
                    className="rounded-lg border border-[#402819]/25 px-3 py-2 text-xs"
                  >
                    <option value="PERCENT">Percent (%)</option>
                    <option value="FLAT">Flat (₹)</option>
                  </select>
                  <input
                    type="number"
                    required
                    value={couponVal}
                    onChange={(e) => setCouponVal(e.target.value)}
                    placeholder="Value"
                    className="rounded-lg border border-[#402819]/25 px-3 py-2 font-mono text-xs"
                  />
                  <input
                    type="number"
                    required
                    value={couponMin}
                    onChange={(e) => setCouponMin(e.target.value)}
                    placeholder="Min ₹"
                    className="rounded-lg border border-[#402819]/25 px-3 py-2 font-mono text-xs"
                  />
                  <input
                    type="date"
                    required
                    value={couponExp}
                    onChange={(e) => setCouponExp(e.target.value)}
                    className="rounded-lg border border-[#402819]/25 px-3 py-2 font-mono text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-4 min-h-[40px] rounded-lg bg-[#D4A017] px-5 py-2 text-xs font-bold text-[#151515]"
                >
                  Save Coupon
                </button>
              </form>

              <div className="rounded-2xl border border-[#402819]/15 bg-white p-6">
                <h3 className="font-display text-lg font-bold">
                  Coupons ({coupons.length})
                </h3>
                <div className="mt-4 divide-y divide-[#402819]/10 text-sm">
                  {coupons.map((c) => (
                    <div
                      key={c.Coupon_Code}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <span className="font-mono font-bold text-[#151515]">
                          {c.Coupon_Code}
                        </span>
                        <span className="ml-3 text-xs text-[#402819]/80">
                          {c.Discount_Type === 'PERCENT'
                            ? `${c.Discount_Value}%`
                            : `₹${c.Discount_Value}`}{' '}
                          off · Min ₹{c.Minimum_Order} · Exp {c.Expiry_Date}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const updated = await adminDeleteCouponRecord(
                            c.Coupon_Code
                          );
                          setCoupons(updated);
                          await onDataRefresh();
                        }}
                        className="text-xs font-semibold text-red-700 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'customers' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#402819]/15 bg-white p-6">
                <h2 className="font-display text-xl font-bold">
                  Customers ({customers.length})
                </h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#402819]/15 text-[#402819]/75">
                        <th className="py-2 pr-3">ID</th>
                        <th className="py-2 pr-3">Name</th>
                        <th className="py-2 pr-3">Email</th>
                        <th className="py-2 pr-3">Mobile</th>
                        <th className="py-2">Address</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#402819]/10">
                      {customers.map((c) => (
                        <tr key={c.Customer_ID}>
                          <td className="py-2.5 pr-3 font-mono">
                            {c.Customer_ID}
                          </td>
                          <td className="py-2.5 pr-3 font-semibold">{c.Name}</td>
                          <td className="py-2.5 pr-3">{c.Email}</td>
                          <td className="py-2.5 pr-3 font-mono">{c.Mobile}</td>
                          <td className="py-2.5">{c.Address}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-2xl border border-[#402819]/15 bg-white p-6">
                <h2 className="font-display text-xl font-bold">
                  Contact Messages ({messages.length})
                </h2>
                {messages.length === 0 ? (
                  <p className="mt-3 text-xs text-[#402819]/75">
                    No customer inquiries submitted yet.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {messages.map((m) => (
                      <div
                        key={m.Message_ID}
                        className="rounded-xl border border-[#402819]/15 bg-[#FFF8E7]/50 p-4 text-xs"
                      >
                        <p className="font-bold text-[#151515]">
                          {m.Subject} — {m.Name} ({m.Email})
                        </p>
                        <p className="mt-1 text-[#402819]">{m.Message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && settings && (
            <form
              onSubmit={handleSaveSettings}
              className="rounded-2xl border border-[#402819]/15 bg-white p-6"
            >
              <h2 className="font-display text-2xl font-bold">
                Restaurant &amp; Payment Settings
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold">
                    Restaurant Address
                  </label>
                  <input
                    type="text"
                    value={settings.Address}
                    onChange={(e) =>
                      setSettings({ ...settings, Address: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">
                    City &amp; Pincode
                  </label>
                  <input
                    type="text"
                    value={settings.City_Pincode}
                    onChange={(e) =>
                      setSettings({ ...settings, City_Pincode: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={settings.Phone}
                    onChange={(e) =>
                      setSettings({ ...settings, Phone: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">
                    WhatsApp Number (digits with country code)
                  </label>
                  <input
                    type="text"
                    value={settings.WhatsApp_Number}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        WhatsApp_Number: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">
                    Opening Hours
                  </label>
                  <input
                    type="text"
                    value={settings.Opening_Hours}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        Opening_Hours: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">
                    Delivery Charge (₹)
                  </label>
                  <input
                    type="number"
                    value={settings.Delivery_Charge}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        Delivery_Charge: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#402819]/25 px-3 py-2 font-mono text-sm"
                  />
                </div>
                <div className="sm:col-span-2 border-t border-[#402819]/15 pt-4">
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={settings.UPI_Enabled}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          UPI_Enabled: e.target.checked,
                        })
                      }
                    />
                    Enable Merchant UPI Payment (Requires Real Merchant VPA)
                  </label>
                  <input
                    type="text"
                    value={settings.UPI_VPA}
                    onChange={(e) =>
                      setSettings({ ...settings, UPI_VPA: e.target.value })
                    }
                    placeholder="Merchant UPI ID (e.g. royaltaste@okaxis)"
                    className="mt-2 w-full rounded-lg border border-[#402819]/25 px-3 py-2 font-mono text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="mt-5 min-h-[42px] rounded-lg bg-[#151515] px-6 py-2.5 text-xs font-bold text-[#FFF8E7] hover:bg-[#402819]"
              >
                Save Restaurant Settings
              </button>
            </form>
          )}

          {activeTab === 'sheets' && (
            <IntegrationSetupPage
              embedded
              onDataRefresh={onDataRefresh}
              onNotify={onNotify}
            />
          )}
        </main>
      </div>
    </div>
  );
}
