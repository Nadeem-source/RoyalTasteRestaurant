import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  ShieldAlert,
  Truck,
  ArrowRight,
  Lock,
} from 'lucide-react';
import {
  AppPage,
  CartItem,
  Coupon,
  Customer,
  Order,
  PaymentMethod,
  RestaurantSettings,
} from '../types/restaurant';
import { placeCustomerOrder } from '../services/api';

interface CheckoutPageProps {
  items: CartItem[];
  customer: Customer | null;
  settings: RestaurantSettings;
  appliedCoupon: { code: string; discount: number; coupon?: Coupon } | null;
  onOrderSuccess: (order: Order) => void;
  onNavigate: (page: AppPage) => void;
  onTrackOrder: (orderId: string) => void;
  onNotify: (
    type: 'success' | 'error' | 'info',
    title: string,
    message?: string
  ) => void;
}

export function CheckoutPage({
  items,
  customer,
  settings,
  appliedCoupon,
  onOrderSuccess,
  onNavigate,
  onTrackOrder,
  onNotify,
}: CheckoutPageProps) {
  const [customerName, setCustomerName] = useState(customer?.Name || '');
  const [mobile, setMobile] = useState(customer?.Mobile || '');
  const [email, setEmail] = useState(customer?.Email || '');
  const [deliveryAddress, setDeliveryAddress] = useState(
    customer?.Address || ''
  );
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [pincode, setPincode] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('Cash on Delivery');
  const [transactionRef, setTransactionRef] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const subtotal = items.reduce(
    (sum, item) =>
      sum + (item.product.Discount_Price || item.product.Price) * item.quantity,
    0
  );
  const discount = appliedCoupon
    ? Math.min(subtotal, appliedCoupon.discount)
    : 0;
  const deliveryCharge =
    items.length === 0 || subtotal >= settings.Free_Delivery_Threshold
      ? 0
      : settings.Delivery_Charge;
  const totalPayable = Math.max(0, subtotal - discount + deliveryCharge);

  const upiConfigured = Boolean(settings.UPI_Enabled && settings.UPI_VPA.trim());

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('Your cart is empty.');
      return;
    }

    if (paymentMethod === 'UPI' && !upiConfigured) {
      setErrorMsg(
        'UPI payment integration is not configured yet. Please select Cash on Delivery or configure Merchant UPI in Admin Settings.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeCustomerOrder({
        customerId: customer?.Customer_ID || 'GUEST',
        customerName,
        mobile,
        email,
        deliveryAddress,
        landmark,
        city,
        pincode,
        orderNotes,
        items,
        couponCode: appliedCoupon?.code || '',
        paymentMethod,
        transactionRef,
      });

      setConfirmedOrder(order);
      onOrderSuccess(order);
      onNotify(
        'success',
        `Order ${order.Order_ID} Placed`,
        `Estimated delivery: ${order.Estimated_Delivery || '30–40 mins'}`
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not place order.';
      setErrorMsg(msg);
      onNotify('error', 'Checkout Error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="min-h-screen bg-[#FFF8E7] py-14 text-[#151515]">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="rounded-2xl border border-[#402819]/20 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-3 text-emerald-700">
              <CheckCircle2 className="h-8 w-8 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide">
                  Order Confirmed
                </p>
                <h1 className="font-display text-2xl font-bold text-[#151515] sm:text-3xl">
                  Thank You, {confirmedOrder.Customer_Name}
                </h1>
              </div>
            </div>

            <div className="mt-6 grid gap-4 rounded-xl border border-[#402819]/15 bg-[#FFF8E7] p-5 sm:grid-cols-3">
              <div>
                <p className="text-xs text-[#402819]/75">Order ID</p>
                <p className="mt-1 font-mono text-sm font-bold text-[#151515]">
                  {confirmedOrder.Order_ID}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#402819]/75">Estimated Delivery</p>
                <p className="mt-1 text-sm font-bold text-[#151515]">
                  {confirmedOrder.Estimated_Delivery || '30–40 mins'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#402819]/75">Payment Status</p>
                <p className="mt-1 text-sm font-bold text-[#9A7009]">
                  {confirmedOrder.Payment_Status}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="font-display text-lg font-bold text-[#151515]">
                Order Summary
              </h2>
              <ul className="mt-3 divide-y divide-[#402819]/10 text-sm">
                {confirmedOrder.Items.map((item) => (
                  <li
                    key={item.Item_ID}
                    className="flex items-center justify-between py-2.5"
                  >
                    <span>
                      {item.Product_Name}{' '}
                      <span className="font-mono text-xs text-[#402819]/70">
                        × {item.Quantity}
                      </span>
                    </span>
                    <span className="font-mono font-semibold tabular-nums">
                      ₹{item.Total_Price}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-1.5 border-t border-[#402819]/15 pt-4 text-sm">
                <div className="flex justify-between text-[#402819]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">
                    ₹{confirmedOrder.Subtotal}
                  </span>
                </div>
                {confirmedOrder.Discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span className="font-mono tabular-nums">
                      −₹{confirmedOrder.Discount}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#402819]">
                  <span>Delivery</span>
                  <span className="font-mono tabular-nums">
                    {confirmedOrder.Delivery_Charge === 0
                      ? 'FREE'
                      : `₹${confirmedOrder.Delivery_Charge}`}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-base font-bold text-[#151515]">
                  <span>Total Payable ({confirmedOrder.Payment_Method})</span>
                  <span className="font-mono text-lg tabular-nums">
                    ₹{confirmedOrder.Total_Amount}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onTrackOrder(confirmedOrder.Order_ID)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#151515] px-6 py-2.5 text-sm font-semibold text-[#FFF8E7] hover:bg-[#402819]"
              >
                <Truck className="h-4 w-4 text-[#D4A017]" />
                Track Live Order Status
              </button>
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="min-h-[44px] rounded-lg border border-[#402819]/25 px-6 py-2.5 text-sm font-semibold text-[#151515] hover:border-[#D4A017]"
              >
                Continue Ordering
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#FFF8E7] py-16 text-[#151515]">
        <div className="mx-auto max-w-xl px-4 text-center">
          <h1 className="font-display text-3xl font-bold">
            Your Checkout Bag is Empty
          </h1>
          <p className="mt-3 text-sm text-[#402819]/80">
            Browse our menu and add dishes before checking out.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="mt-6 min-h-[44px] rounded-lg bg-[#151515] px-7 py-2.5 text-sm font-semibold text-[#FFF8E7]"
          >
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF8E7] text-[#151515]">
      <section className="border-b border-[#402819] bg-[#151515] py-10 text-[#FFF8E7]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#D4A017]">
            Secure Order Placement
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold sm:text-4xl">
            Checkout &amp; Delivery Details
          </h1>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Form Column */}
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-[#402819]/15 bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold">
              1. Recipient &amp; Delivery Address
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#402819]">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name"
                  className="mt-1.5 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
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
                  className="mt-1.5 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#402819]">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#402819]">
                  Delivery Address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House / Flat No., Building, Street Name"
                  className="mt-1.5 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#402819]">
                  Landmark
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Near park, gate, or metro"
                  className="mt-1.5 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#402819]">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#402819]">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    required
                    pattern="[0-9]{5,6}"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="560001"
                    className="mt-1.5 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 font-mono text-sm focus:border-[#D4A017] focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#402819]">
                  Order Notes (Optional)
                </label>
                <input
                  type="text"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Spice preference, cutlery request, gate instructions..."
                  className="mt-1.5 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Options */}
          <div className="rounded-2xl border border-[#402819]/15 bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold">
              2. Payment Method
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('Cash on Delivery')}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  paymentMethod === 'Cash on Delivery'
                    ? 'border-[#D4A017] bg-[#FFF8E7]'
                    : 'border-[#402819]/20 hover:border-[#402819]'
                }`}
              >
                <p className="text-sm font-bold text-[#151515]">
                  Cash on Delivery
                </p>
                <p className="mt-1 text-xs text-[#402819]/80">
                  Pay in cash or card at your doorstep upon arrival.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  paymentMethod === 'UPI'
                    ? 'border-[#D4A017] bg-[#FFF8E7]'
                    : 'border-[#402819]/20 hover:border-[#402819]'
                }`}
              >
                <p className="text-sm font-bold text-[#151515]">
                  UPI (Verified Transfer)
                </p>
                <p className="mt-1 text-xs text-[#402819]/80">
                  {upiConfigured
                    ? `Merchant VPA: ${settings.UPI_VPA}`
                    : 'Requires Merchant UPI setup in Admin Settings'}
                </p>
              </button>
            </div>

            {paymentMethod === 'UPI' && (
              <div className="mt-4 rounded-xl border border-[#402819]/20 bg-[#FFF8E7] p-4 text-sm">
                {!upiConfigured ? (
                  <div className="flex items-start gap-3 text-[#402819]">
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                    <div>
                      <p className="font-semibold text-[#151515]">
                        UPI Gateway Not Configured
                      </p>
                      <p className="mt-1 text-xs leading-relaxed">
                        To protect customers, online UPI payments cannot be
                        simulated without a verified Merchant UPI VPA. Configure
                        your UPI VPA in Admin → Restaurant Settings, or switch
                        to Cash on Delivery.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-[#402819]">
                      Send exactly{' '}
                      <span className="font-mono font-bold text-[#151515]">
                        ₹{totalPayable}
                      </span>{' '}
                      to Merchant UPI ID:{' '}
                      <span className="font-mono font-bold text-[#151515]">
                        {settings.UPI_VPA}
                      </span>
                    </p>
                    <div>
                      <label className="block text-xs font-semibold text-[#402819]">
                        12-Digit UPI UTR / Transaction Reference *
                      </label>
                      <input
                        type="text"
                        required
                        minLength={8}
                        value={transactionRef}
                        onChange={(e) => setTransactionRef(e.target.value)}
                        placeholder="Enter real UTR number (e.g. 432198765432)"
                        className="mt-1.5 w-full rounded-lg border border-[#402819]/25 bg-white px-3.5 py-2 font-mono text-sm focus:border-[#D4A017] focus:outline-none"
                      />
                      <p className="mt-1.5 text-[11px] text-[#402819]/75">
                        Your order will be marked &ldquo;Awaiting
                        Verification&rdquo; until our team confirms receipt.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || (paymentMethod === 'UPI' && !upiConfigured)}
            className="flex w-full min-h-[50px] items-center justify-center gap-2 rounded-lg bg-[#D4A017] px-6 py-3.5 text-sm font-bold text-[#151515] transition-colors hover:bg-[#E2B128] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            {submitting
              ? 'Submitting Order...'
              : `Place Order · ₹${totalPayable}`}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Summary Column */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[#402819]/15 bg-white p-6">
            <h2 className="font-display text-xl font-bold">Order Summary</h2>
            <ul className="mt-4 divide-y divide-[#402819]/10 text-sm">
              {items.map((item) => {
                const price = item.product.Discount_Price || item.product.Price;
                return (
                  <li
                    key={item.product.Product_ID}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-semibold text-[#151515]">
                        {item.product.Product_Name}
                      </p>
                      <p className="font-mono text-xs text-[#402819]/70">
                        Qty {item.quantity} × ₹{price}
                      </p>
                    </div>
                    <span className="font-mono font-bold tabular-nums">
                      ₹{price * item.quantity}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 space-y-2 border-t border-[#402819]/15 pt-4 text-sm">
              <div className="flex justify-between text-[#402819]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span className="font-mono tabular-nums">−₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between text-[#402819]">
                <span>Delivery Fee</span>
                <span className="font-mono tabular-nums">
                  {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#402819]/15 pt-3 text-base font-bold text-[#151515]">
                <span>Total Amount</span>
                <span className="font-mono text-xl tabular-nums">
                  ₹{totalPayable}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
