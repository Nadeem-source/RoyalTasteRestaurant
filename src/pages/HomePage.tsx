import { ArrowRight, Clock, MapPin, Phone, Truck, Star, Copy } from 'lucide-react';
import {
  AppPage,
  Coupon,
  Product,
  RestaurantSettings,
} from '../types/restaurant';
import { BRAND_IMAGES, MALE_TESTIMONIALS } from '../data/seedData';
import { ProductCard } from '../components/ProductCard';

interface HomePageProps {
  products: Product[];
  coupons: Coupon[];
  settings: RestaurantSettings;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  onNavigate: (page: AppPage) => void;
  onNotify: (
    type: 'success' | 'error' | 'info',
    title: string,
    message?: string
  ) => void;
}

export function HomePage({
  products,
  coupons,
  settings,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onViewDetails,
  onNavigate,
  onNotify,
}: HomePageProps) {
  const bestsellers = products.filter((p) => p.Is_Bestseller).slice(0, 6);
  const specialOffers = products.filter((p) => p.Is_Special_Offer).slice(0, 3);
  const activeCoupons = coupons.filter((c) => c.Status === 'Active').slice(0, 3);

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    onNotify('success', `Copied ${code}`, 'Apply this code inside your cart at checkout.');
  };

  return (
    <div>
      {/* 1. Full-Width Hero Banner with Male Executive Chef */}
      <section className="relative overflow-hidden bg-[#151515]">
        <div className="relative min-h-[560px] lg:min-h-[640px]">
          <img
            src={BRAND_IMAGES.heroMaleChef}
            alt="Executive Male Master Chef preparing Royal Saffron Biryani at Royal Taste"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#151515] via-[#151515]/82 to-[#151515]/25" />

          <div className="relative mx-auto flex min-h-[560px] max-w-[1400px] items-center px-4 py-16 sm:px-6 lg:min-h-[640px] lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold tracking-wide text-[#D4A017]">
                ROYAL TASTE – Restaurant &amp; Food
              </p>
              <h1 className="mt-3 font-display text-4xl font-bold leading-[1.12] text-[#FFF8E7] [text-wrap:balance] sm:text-5xl lg:text-[56px]">
                Experience The Real Taste of Excellence
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#FFF8E7]/85 sm:text-lg">
                Fresh Ingredients, Delicious Food, Unforgettable Moments.
                Handcrafted Indian, Mughlai, Dum Biryani, South Indian, and
                artisan global plates delivered steaming to your door.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('order-online')}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#D4A017] px-7 py-3 text-sm font-bold text-[#151515] transition-colors hover:bg-[#E2B128] whitespace-nowrap shrink-0"
                >
                  Order Now
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#FFF8E7]/35 bg-[#151515]/55 px-7 py-3 text-sm font-semibold text-[#FFF8E7] transition-colors hover:border-[#D4A017] hover:text-[#D4A017] whitespace-nowrap shrink-0"
                >
                  Explore Menu
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Operational Strip Below Hero */}
        <div className="border-t border-[#402819] bg-[#1A1614]">
          <div className="mx-auto grid max-w-[1400px] divide-y divide-[#402819] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            <div className="flex items-start gap-3.5 px-6 py-5">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A017]" />
              <div>
                <p className="text-xs font-semibold text-[#D4A017]">Opening Hours</p>
                <p className="mt-1 text-sm text-[#FFF8E7]/90">
                  {settings.Opening_Hours}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 px-6 py-5">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A017]" />
              <div>
                <p className="text-xs font-semibold text-[#D4A017]">Location</p>
                <p className="mt-1 text-sm text-[#FFF8E7]/90">
                  {settings.City_Pincode}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 px-6 py-5">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A017]" />
              <div>
                <p className="text-xs font-semibold text-[#D4A017]">
                  Express Delivery
                </p>
                <p className="mt-1 text-sm text-[#FFF8E7]/90 tabular-nums">
                  Free above ₹{settings.Free_Delivery_Threshold} ·{' '}
                  {settings.Estimated_Delivery_Minutes}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 px-6 py-5">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A017]" />
              <div>
                <p className="text-xs font-semibold text-[#D4A017]">
                  Direct Concierge
                </p>
                <p className="mt-1 text-sm text-[#FFF8E7]/90 tabular-nums">
                  {settings.Phone}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Best-Selling Dishes Showcase (Cream Luxury Canvas) */}
      <section className="bg-[#FFF8E7] py-16 text-[#151515] lg:py-20">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#402819]/15 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#9A7009]">
                Chef&apos;s Signature Selections
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-bold text-[#151515] sm:text-4xl">
                Best-Selling Dishes
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[#402819] hover:text-[#D4A017] whitespace-nowrap shrink-0"
            >
              View All {products.length} Dishes
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {bestsellers.map((product) => (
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
      </section>

      {/* 3. Special Food Offers & Promo Coupons */}
      <section className="bg-[#151515] py-16 text-[#FFF8E7] lg:py-20">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#402819] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#D4A017]">
                Curated Combos &amp; Savings
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-bold sm:text-4xl">
                Special Food Offers
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('offers')}
              className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[#D4A017] hover:underline whitespace-nowrap shrink-0"
            >
              All Special Offers
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Coupon Strip */}
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {activeCoupons.map((coupon) => (
              <div
                key={coupon.Coupon_Code}
                className="flex items-center justify-between gap-4 rounded-xl border border-[#402819] bg-[#1D1815] p-5"
              >
                <div>
                  <p className="font-mono text-lg font-bold text-[#D4A017]">
                    {coupon.Coupon_Code}
                  </p>
                  <p className="mt-1 text-sm text-[#FFF8E7]/85">
                    {coupon.Discount_Type === 'PERCENT'
                      ? `${coupon.Discount_Value}% off`
                      : `Flat ₹${coupon.Discount_Value} off`}{' '}
                    on orders ₹{coupon.Minimum_Order}+
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyCode(coupon.Coupon_Code)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D4A017]/40 px-3 py-2 text-xs font-semibold text-[#D4A017] hover:bg-[#D4A017] hover:text-[#151515] whitespace-nowrap shrink-0"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {specialOffers.map((product) => (
              <ProductCard
                key={product.Product_ID}
                product={product}
                variant="dark"
                isWishlisted={wishlistIds.includes(product.Product_ID)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
                onViewDetails={onViewDetails}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Restaurant Introduction & Male Culinary Team */}
      <section className="bg-[#FFFFFF] py-16 text-[#151515] lg:py-20">
        <div className="mx-auto grid max-w-[1400px] items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-[#402819]/15">
            <img
              src={BRAND_IMAGES.aboutMaleTeam}
              alt="Male Head Chef, Restaurant Owner, and Sous Chef at Royal Taste"
              referrerPolicy="no-referrer"
              className="h-full min-h-[340px] w-full object-cover object-center"
            />
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wide text-[#9A7009]">
              Our Heritage &amp; Brigade
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#151515] [text-wrap:balance] sm:text-4xl">
              Crafted by Master Chefs Who Honour Tradition
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#402819]">
              At ROYAL TASTE – Restaurant &amp; Food, every spice is roasted
              whole each morning, every dum handi is sealed to order, and every
              dining guest receives attentive hospitality led by our owner and
              all-male culinary brigade.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-6 border-y border-[#402819]/15 py-5">
              <div>
                <p className="font-mono text-2xl font-bold text-[#151515] tabular-nums">
                  12+
                </p>
                <p className="mt-1 text-xs font-medium text-[#402819]/80">
                  Signature Regional &amp; Global Cuisines
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-[#151515] tabular-nums">
                  30–40 min
                </p>
                <p className="mt-1 text-xs font-medium text-[#402819]/80">
                  Insulated Doorstep Delivery
                </p>
              </div>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="min-h-[44px] rounded-lg bg-[#151515] px-6 py-2.5 text-sm font-semibold text-[#FFF8E7] hover:bg-[#402819]"
              >
                Read Our Story
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="min-h-[44px] rounded-lg border border-[#402819]/30 px-6 py-2.5 text-sm font-semibold text-[#151515] hover:border-[#D4A017]"
              >
                Visit Our Dining Room
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Male Customer Testimonials & Male Delivery Excellence */}
      <section className="bg-[#FFF8E7] py-16 text-[#151515] lg:py-20">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold tracking-wide text-[#9A7009]">
                Guest Voices
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-bold sm:text-4xl">
                Trusted by Discerning Patrons
              </h2>

              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {MALE_TESTIMONIALS.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-[#402819]/15 bg-white p-5"
                  >
                    <div>
                      <div className="flex items-center gap-1 text-[#D4A017]">
                        {Array.from({ length: item.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#402819]">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                    </div>
                    <div className="mt-5 border-t border-[#402819]/10 pt-4">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="mb-3 h-12 w-12 rounded-full object-cover"
                        />
                      )}
                      <p className="text-sm font-bold text-[#151515]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#402819]/80">
                        {item.role}, {item.organization}
                      </p>
                      <p className="mt-2 text-xs font-medium text-[#9A7009]">
                        {item.beforeAfter}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-[#402819]/20 bg-[#151515] text-[#FFF8E7]">
                <img
                  src={BRAND_IMAGES.maleDeliveryPartner}
                  alt="Royal Taste Male Food Delivery Specialist with Insulated Thermal Bag"
                  referrerPolicy="no-referrer"
                  className="aspect-square w-full object-cover object-top"
                />
                <div className="p-5">
                  <p className="text-xs font-semibold text-[#D4A017]">
                    In-House Male Delivery Fleet
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold">
                    White-Glove Thermal Delivery
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#FFF8E7]/75">
                    Trained in-house male couriers deliver sealed copper-grade
                    thermal packs straight from our kitchen pass to your table.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
