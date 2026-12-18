import { Copy, Sparkles } from 'lucide-react';
import { Coupon, Product } from '../types/restaurant';
import { ProductCard } from '../components/ProductCard';

interface OffersPageProps {
  products: Product[];
  coupons: Coupon[];
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  onNotify: (
    type: 'success' | 'error' | 'info',
    title: string,
    message?: string
  ) => void;
}

export function OffersPage({
  products,
  coupons,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onViewDetails,
  onNotify,
}: OffersPageProps) {
  const discountedProducts = products.filter(
    (p) => p.Discount_Price > 0 && p.Discount_Price < p.Price
  );
  const activeCoupons = coupons.filter((c) => c.Status === 'Active');

  const copyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code);
    onNotify('success', `Coupon ${code} copied`, 'Paste it in your cart to apply.');
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] text-[#151515]">
      <section className="border-b border-[#402819] bg-[#151515] py-12 text-[#FFF8E7]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wide text-[#D4A017]">
            Seasonal Promotions &amp; Privileges
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-5xl">
            Special Offers &amp; Promo Codes
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#FFF8E7]/80 sm:text-base">
            Save on signature dum biryanis, chef-curated thalis, and family
            banquet orders with verified promo codes.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-bold text-[#151515]">
          Active Dining Coupons
        </h2>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {activeCoupons.map((coupon) => (
            <div
              key={coupon.Coupon_Code}
              className="flex flex-col justify-between rounded-xl border border-[#402819] bg-[#151515] p-6 text-[#FFF8E7]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xl font-bold text-[#D4A017]">
                    {coupon.Coupon_Code}
                  </span>
                  <Sparkles className="h-4 w-4 text-[#D4A017]" />
                </div>
                <p className="mt-2 text-sm text-[#FFF8E7]/85">
                  {coupon.Description ||
                    `${
                      coupon.Discount_Type === 'PERCENT'
                        ? `${coupon.Discount_Value}% off`
                        : `₹${coupon.Discount_Value} flat off`
                    } on minimum order of ₹${coupon.Minimum_Order}`}
                </p>
                <p className="mt-2 font-mono text-xs text-[#FFF8E7]/55">
                  Min Order: ₹{coupon.Minimum_Order} · Valid thru{' '}
                  {coupon.Expiry_Date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyCoupon(coupon.Coupon_Code)}
                className="mt-5 inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#D4A017] px-4 py-2 text-xs font-bold text-[#151515] hover:bg-[#E2B128]"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Promo Code
              </button>
            </div>
          ))}
        </div>

        <h2 className="mt-14 font-display text-2xl font-bold text-[#151515]">
          Chef&apos;s Discounted Dishes ({discountedProducts.length})
        </h2>
        <div className="mt-6 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {discountedProducts.map((product) => (
            <ProductCard
              key={product.Product_ID}
              product={product}
              isWishlisted={wishlistIds.includes(product.Product_ID)}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
