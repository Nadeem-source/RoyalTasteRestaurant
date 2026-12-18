import { FormEvent, useEffect, useState } from 'react';
import { Search, CheckCircle2, XCircle, Package } from 'lucide-react';
import { Customer, Order, OrderStatus } from '../types/restaurant';
import { BRAND_IMAGES } from '../data/seedData';
import { getOrdersForCustomer, trackOrderById } from '../services/api';

interface MyOrdersPageProps {
  initialOrderId?: string;
  customer: Customer | null;
  customerToken: string;
}

const PROGRESS_STEPS: OrderStatus[] = [
  'Order Received',
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Delivered',
];

export function MyOrdersPage({
  initialOrderId = '',
  customer,
  customerToken,
}: MyOrdersPageProps) {
  const [searchId, setSearchId] = useState(
    initialOrderId || 'RT-20261214-8421'
  );
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [searching, setSearching] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);

  const performLookup = async (id: string) => {
    if (!id.trim()) return;
    setSearching(true);
    setNotFound(false);
    try {
      const result = await trackOrderById(id);
      if (!result) {
        setTrackedOrder(null);
        setNotFound(true);
      } else {
        setTrackedOrder(result);
      }
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (initialOrderId) {
      setSearchId(initialOrderId);
      performLookup(initialOrderId);
    } else {
      performLookup('RT-20261214-8421');
    }
  }, [initialOrderId]);

  useEffect(() => {
    if (customer) {
      getOrdersForCustomer(customer.Customer_ID, customerToken).then(
        setCustomerOrders
      );
    }
  }, [customer, customerToken]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    performLookup(searchId);
  };

  const currentStepIdx = trackedOrder
    ? PROGRESS_STEPS.indexOf(trackedOrder.Order_Status)
    : -1;

  return (
    <div className="min-h-screen bg-[#FFF8E7] text-[#151515]">
      <section className="border-b border-[#402819] bg-[#151515] py-12 text-[#FFF8E7]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#D4A017]">
            Live Kitchen &amp; Dispatch Status
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-5xl">
            My Orders &amp; Order Tracking
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#FFF8E7]/80">
            Enter your Order ID (for example{' '}
            <button
              type="button"
              onClick={() => {
                setSearchId('RT-20261214-8421');
                performLookup('RT-20261214-8421');
              }}
              className="font-mono text-[#D4A017] underline"
            >
              RT-20261214-8421
            </button>{' '}
            or{' '}
            <button
              type="button"
              onClick={() => {
                setSearchId('RT-20261213-5190');
                performLookup('RT-20261213-5190');
              }}
              className="font-mono text-[#D4A017] underline"
            >
              RT-20261213-5190
            </button>
            ) to follow preparation and delivery in real time.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-6 flex max-w-lg flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#FFF8E7]/50" />
              <input
                type="text"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                placeholder="Enter Order ID (e.g. RT-20261214-8421)"
                className="w-full rounded-lg border border-[#402819] bg-[#1F1A17] py-3 pr-4 pl-10 font-mono text-sm text-[#FFF8E7] placeholder:text-[#FFF8E7]/40 focus:border-[#D4A017] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="min-h-[46px] rounded-lg bg-[#D4A017] px-6 py-3 text-sm font-bold text-[#151515] hover:bg-[#E2B128] disabled:opacity-50"
            >
              {searching ? 'Checking...' : 'Track Order'}
            </button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        {notFound && (
          <div className="rounded-2xl border border-[#402819]/20 bg-white p-8 text-center">
            <Package className="mx-auto h-8 w-8 text-[#9A7009]" />
            <h2 className="mt-3 font-display text-xl font-bold">
              Order ID Not Found
            </h2>
            <p className="mt-1 text-sm text-[#402819]/80">
              Please verify the Order ID and try again.
            </p>
          </div>
        )}

        {trackedOrder && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <div className="rounded-2xl border border-[#402819]/15 bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#402819]/15 pb-5">
                  <div>
                    <p className="text-xs font-semibold text-[#9A7009]">
                      Tracking Reference
                    </p>
                    <h2 className="mt-1 font-mono text-2xl font-bold text-[#151515]">
                      {trackedOrder.Order_ID}
                    </h2>
                    <p className="mt-1 text-xs text-[#402819]/75">
                      Placed on {trackedOrder.Order_Date} ·{' '}
                      {trackedOrder.Customer_Name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[#402819]/75">Current Status</p>
                    <p className="mt-1 text-base font-bold text-[#151515]">
                      {trackedOrder.Order_Status}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[#9A7009]">
                      Payment: {trackedOrder.Payment_Method} (
                      {trackedOrder.Payment_Status})
                    </p>
                  </div>
                </div>

                {/* Progress Timeline */}
                {trackedOrder.Order_Status === 'Cancelled' ? (
                  <div className="mt-6 flex items-center gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800">
                    <XCircle className="h-5 w-5 shrink-0" />
                    <p className="text-sm font-semibold">
                      This order has been cancelled.
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 grid gap-3 sm:grid-cols-6">
                    {PROGRESS_STEPS.map((step, idx) => {
                      const done = idx <= currentStepIdx;
                      return (
                        <div
                          key={step}
                          className={`rounded-xl border p-3 transition-colors ${
                            done
                              ? 'border-[#D4A017] bg-[#FFF8E7]'
                              : 'border-[#402819]/15 bg-white opacity-55'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-[#402819]">
                              0{idx + 1}
                            </span>
                            <CheckCircle2
                              className={`h-4 w-4 ${
                                done ? 'text-emerald-700' : 'text-[#402819]/30'
                              }`}
                            />
                          </div>
                          <p className="mt-2 text-xs font-bold leading-snug text-[#151515]">
                            {step}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Items */}
                <div className="mt-8">
                  <h3 className="font-display text-lg font-bold">
                    Dishes in This Order
                  </h3>
                  <ul className="mt-3 divide-y divide-[#402819]/10 text-sm">
                    {(trackedOrder.Items || []).map((item, index) => (
                      <li
                        key={item.Item_ID || index}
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
                  <div className="mt-4 flex items-center justify-between border-t border-[#402819]/15 pt-4 text-base font-bold">
                    <span>Total Amount</span>
                    <span className="font-mono text-lg tabular-nums">
                      ₹{trackedOrder.Total_Amount}
                    </span>
                  </div>
                </div>
              </div>

              {customerOrders.length > 0 && (
                <div className="rounded-2xl border border-[#402819]/15 bg-white p-6">
                  <h3 className="font-display text-lg font-bold">
                    Your Recent Account Orders
                  </h3>
                  <div className="mt-4 space-y-2.5">
                    {customerOrders.map((ord) => (
                      <button
                        key={ord.Order_ID}
                        type="button"
                        onClick={() => {
                          setSearchId(ord.Order_ID);
                          performLookup(ord.Order_ID);
                        }}
                        className="flex w-full items-center justify-between rounded-xl border border-[#402819]/15 px-4 py-3 text-left text-sm hover:border-[#D4A017]"
                      >
                        <div>
                          <span className="font-mono font-bold">
                            {ord.Order_ID}
                          </span>
                          <span className="ml-3 text-xs text-[#402819]/75">
                            {ord.Order_Status}
                          </span>
                        </div>
                        <span className="font-mono font-bold tabular-nums">
                          ₹{ord.Total_Amount}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-[#402819]/20 bg-[#151515] text-[#FFF8E7]">
                <img
                  src={BRAND_IMAGES.maleDeliveryPartner}
                  alt="Royal Taste Male Delivery Specialist"
                  referrerPolicy="no-referrer"
                  className="aspect-square w-full object-cover object-top"
                />
                <div className="p-6">
                  <p className="text-xs font-semibold text-[#D4A017]">
                    Delivery Destination
                  </p>
                  <p className="mt-1.5 text-sm text-[#FFF8E7]/90">
                    {trackedOrder.Delivery_Address}
                    {trackedOrder.City ? `, ${trackedOrder.City}` : ''}
                    {trackedOrder.Pincode ? ` - ${trackedOrder.Pincode}` : ''}
                  </p>
                  <p className="mt-3 text-xs text-[#FFF8E7]/70">
                    Contact: {trackedOrder.Mobile}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
