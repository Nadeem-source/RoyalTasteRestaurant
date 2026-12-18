import { FormEvent, useState } from 'react';
import { X, Plus, Minus, Trash2, Tag, ArrowRight, ShoppingBag } from 'lucide-react';
import { CartItem, Coupon, RestaurantSettings } from '../types/restaurant';
import { DishVisual } from './DishVisual';
import { validateCouponCode } from '../services/api';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  settings: RestaurantSettings;
  appliedCoupon: { code: string; discount: number; coupon?: Coupon } | null;
  onApplyCoupon: (
    data: { code: string; discount: number; coupon?: Coupon } | null
  ) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
  onExploreMenu: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  settings,
  appliedCoupon,
  onApplyCoupon,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onExploreMenu,
}: CartDrawerProps) {
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) =>
      sum + (item.product.Discount_Price || item.product.Price) * item.quantity,
    0
  );
  const deliveryCharge =
    items.length === 0 || subtotal >= settings.Free_Delivery_Threshold
      ? 0
      : settings.Delivery_Charge;
  const discount = appliedCoupon ? Math.min(subtotal, appliedCoupon.discount) : 0;
  const totalPayable = Math.max(0, subtotal - discount + deliveryCharge);

  const handleApplyCoupon = async (e: FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCheckingCoupon(true);
    try {
      const res = await validateCouponCode(couponInput, subtotal);
      if (!res.ok) {
        setCouponError(res.error || 'Coupon could not be applied.');
      } else {
        onApplyCoupon({
          code: couponInput.trim().toUpperCase(),
          discount: res.discount,
          coupon: res.coupon,
        });
        setCouponInput('');
      }
    } finally {
      setCheckingCoupon(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#151515]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#402819] bg-[#FFF8E7] text-[#151515] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#402819]/15 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#D4A017]" />
            <h2 className="font-display text-xl font-bold">Your Royal Order</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#402819] hover:bg-[#402819]/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              {/* Empty Cart Custom Illustration */}
              <svg
                viewBox="0 0 180 140"
                className="h-36 w-44"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <circle cx="90" cy="70" r="54" fill="#402819" fillOpacity="0.08" />
                <ellipse cx="90" cy="108" rx="46" ry="8" fill="#402819" fillOpacity="0.14" />
                <path
                  d="M46 62 L134 62 L124 102 L56 102 Z"
                  fill="#FFF8E7"
                  stroke="#402819"
                  strokeWidth="2.5"
                />
                <path
                  d="M66 62 C66 42 114 42 114 62"
                  fill="none"
                  stroke="#D4A017"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="90" cy="82" r="10" fill="#D4A017" fillOpacity="0.25" />
                <path
                  d="M84 82 L96 82 M90 76 L90 88"
                  stroke="#402819"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <h3 className="mt-4 font-display text-xl font-semibold text-[#151515]">
                Your table is waiting
              </h3>
              <p className="mt-2 max-w-xs text-sm text-[#402819]/80">
                Add aromatic biryanis, charcoal kebabs, sourdough pizzas, or
                royal thalis to begin your order.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onExploreMenu();
                }}
                className="mt-6 min-h-[42px] rounded-lg bg-[#151515] px-6 py-2.5 text-sm font-semibold text-[#FFF8E7] transition-colors hover:bg-[#402819]"
              >
                Explore Menu
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {subtotal < settings.Free_Delivery_Threshold && (
                <div className="rounded-lg border border-[#D4A017]/40 bg-[#FFFFFF] px-4 py-2.5 text-xs text-[#402819]">
                  Add{' '}
                  <span className="font-mono font-bold text-[#151515]">
                    ₹{settings.Free_Delivery_Threshold - subtotal}
                  </span>{' '}
                  more for complimentary delivery.
                </div>
              )}

              {items.map((item) => {
                const unitPrice =
                  item.product.Discount_Price || item.product.Price;
                return (
                  <div
                    key={item.product.Product_ID}
                    className="flex gap-3.5 rounded-xl border border-[#402819]/15 bg-white p-3"
                  >
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg">
                      <DishVisual
                        imageUrl={item.product.Image_URL}
                        visualKey={item.product.Visual_Key}
                        alt={item.product.Product_Name}
                        className="h-full w-full"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold leading-snug text-[#151515]">
                            {item.product.Product_Name}
                          </h3>
                          <p className="mt-0.5 font-mono text-xs text-[#402819]/70 tabular-nums">
                            ₹{unitPrice} each
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.product.Product_ID)}
                          aria-label={`Remove ${item.product.Product_Name}`}
                          className="p-1 text-[#402819]/60 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-[#402819]/20 bg-[#FFF8E7]">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(
                                item.product.Product_ID,
                                item.quantity - 1
                              )
                            }
                            aria-label="Decrease quantity"
                            className="flex h-8 w-8 items-center justify-center text-[#151515] hover:bg-[#402819]/10"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(
                                item.product.Product_ID,
                                item.quantity + 1
                              )
                            }
                            aria-label="Increase quantity"
                            className="flex h-8 w-8 items-center justify-center text-[#151515] hover:bg-[#402819]/10"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="font-mono text-sm font-bold text-[#151515] tabular-nums">
                          ₹{unitPrice * item.quantity}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Coupon Input */}
              <div className="rounded-xl border border-[#402819]/15 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#402819]">
                  <Tag className="h-3.5 w-3.5 text-[#D4A017]" />
                  <span>Promo Coupon (Try ROYAL20 or WELCOME10)</span>
                </div>

                {appliedCoupon ? (
                  <div className="mt-2.5 flex items-center justify-between rounded-lg bg-[#FFF8E7] px-3 py-2 text-xs">
                    <div>
                      <span className="font-mono font-bold text-[#151515]">
                        {appliedCoupon.code}
                      </span>{' '}
                      <span className="text-emerald-700 font-medium">
                        applied (−₹{discount})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onApplyCoupon(null)}
                      className="font-semibold text-red-700 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="mt-2.5 flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Enter coupon code"
                      className="flex-1 rounded-lg border border-[#402819]/25 px-3 py-2 font-mono text-xs uppercase focus:border-[#D4A017] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={checkingCoupon || !couponInput.trim()}
                      className="min-h-[38px] rounded-lg bg-[#151515] px-4 py-2 text-xs font-semibold text-[#FFF8E7] hover:bg-[#402819] disabled:opacity-50"
                    >
                      {checkingCoupon ? 'Checking...' : 'Apply'}
                    </button>
                  </form>
                )}
                {couponError && (
                  <p className="mt-2 text-xs font-medium text-red-700">
                    {couponError}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#402819]/15 bg-white px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#402819]">
                <span>Subtotal</span>
                <span className="font-mono font-medium tabular-nums">
                  ₹{subtotal}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon Discount</span>
                  <span className="font-mono font-medium tabular-nums">
                    −₹{discount}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#402819]">
                <span>Delivery Charge</span>
                <span className="font-mono font-medium tabular-nums">
                  {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#402819]/15 pt-2.5 text-base font-bold text-[#151515]">
                <span>Total Payable</span>
                <span className="font-mono text-lg tabular-nums">
                  ₹{totalPayable}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onCheckout();
              }}
              className="mt-4 flex w-full min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#D4A017] px-5 py-3 text-sm font-bold text-[#151515] transition-colors hover:bg-[#E2B128]"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
