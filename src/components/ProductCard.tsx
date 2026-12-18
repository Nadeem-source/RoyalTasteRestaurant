import { Heart, Plus, Eye, Star } from 'lucide-react';
import { Product } from '../types/restaurant';
import { DishVisual } from './DishVisual';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  variant?: 'light' | 'dark';
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onViewDetails,
  variant = 'light',
}: ProductCardProps) {
  const isAvailable = product.Availability === 'Available';
  const hasDiscount =
    product.Discount_Price > 0 && product.Discount_Price < product.Price;
  const effectivePrice = hasDiscount ? product.Discount_Price : product.Price;
  const discountPercent = hasDiscount
    ? Math.round(((product.Price - product.Discount_Price) / product.Price) * 100)
    : 0;

  const isDark = variant === 'dark';

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-xl border transition-all duration-200 hover:-translate-y-0.5 ${
        isDark
          ? 'border-[#402819] bg-[#1C1816] text-[#FFF8E7] hover:border-[#D4A017]/60'
          : 'border-[#402819]/15 bg-[#FFFFFF] text-[#151515] shadow-sm hover:border-[#D4A017] hover:shadow-md'
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <DishVisual
          imageUrl={product.Image_URL}
          visualKey={product.Visual_Key}
          alt={product.Product_Name}
          className="h-full w-full"
        />
        <button
          type="button"
          onClick={() => onToggleWishlist(product.Product_ID)}
          aria-label={
            isWishlisted
              ? `Remove ${product.Product_Name} from wishlist`
              : `Save ${product.Product_Name} to wishlist`
          }
          className={`absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A017] ${
            isWishlisted
              ? 'border-[#D4A017] bg-[#151515]/90 text-[#D4A017]'
              : 'border-white/20 bg-[#151515]/75 text-white hover:border-[#D4A017] hover:text-[#D4A017]'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {!isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#151515]/70">
            <span className="border border-[#D4A017]/50 bg-[#151515] px-3 py-1 text-xs font-semibold tracking-wide text-[#FFF8E7]">
              Currently Sold Out
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {/* Unboxed clean metadata line */}
        <div
          className={`mb-2 flex items-center gap-2 text-xs font-medium ${
            isDark ? 'text-[#FFF8E7]/70' : 'text-[#402819]/80'
          }`}
        >
          <span
            className={`inline-flex h-3.5 w-3.5 items-center justify-center border ${
              product.Food_Type === 'Veg'
                ? 'border-emerald-600'
                : 'border-red-600'
            }`}
            title={product.Food_Type}
            aria-label={product.Food_Type}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                product.Food_Type === 'Veg' ? 'bg-emerald-600' : 'bg-red-600'
              }`}
            />
          </span>
          <span>{product.Category}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 tabular-nums text-[#D4A017]">
            <Star className="h-3.5 w-3.5 fill-current" />
            {product.Rating.toFixed(1)}
          </span>
          {hasDiscount && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#D4A017]">
                {discountPercent}% Off
              </span>
            </>
          )}
        </div>

        <h3 className="font-display text-lg font-semibold leading-snug">
          {product.Product_Name}
        </h3>

        <p
          className={`mt-2 line-clamp-2 flex-1 text-sm leading-relaxed ${
            isDark ? 'text-[#FFF8E7]/75' : 'text-[#402819]/80'
          }`}
        >
          {product.Description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#402819]/15 pt-4">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span
              className={`font-mono text-lg font-bold ${
                isDark ? 'text-[#D4A017]' : 'text-[#151515]'
              }`}
            >
              ₹{effectivePrice}
            </span>
            {hasDiscount && (
              <span
                className={`font-mono text-xs line-through ${
                  isDark ? 'text-[#FFF8E7]/45' : 'text-[#402819]/50'
                }`}
              >
                ₹{product.Price}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onViewDetails(product)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A017] ${
                isDark
                  ? 'border-[#402819] text-[#FFF8E7] hover:border-[#D4A017]'
                  : 'border-[#402819]/25 text-[#402819] hover:border-[#151515] hover:text-[#151515]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Details
            </button>
            <button
              type="button"
              disabled={!isAvailable}
              onClick={() => onAddToCart(product)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#D4A017] px-3.5 py-2 text-xs font-semibold text-[#151515] transition-colors hover:bg-[#E2B128] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A017]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
