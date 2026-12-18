import { useState } from 'react';
import { X, Star, Clock, Flame, Plus, Minus, Heart } from 'lucide-react';
import { Product } from '../types/restaurant';
import { DishVisual } from './DishVisual';

interface ProductDetailModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const isAvailable = product.Availability === 'Available';
  const effectivePrice =
    product.Discount_Price > 0 && product.Discount_Price < product.Price
      ? product.Discount_Price
      : product.Price;
  const hasDiscount = effectivePrice < product.Price;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151515]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#402819] bg-[#FFF8E7] text-[#151515] shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dish details"
          className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#151515]/85 text-[#FFF8E7] transition-colors hover:bg-[#D4A017] hover:text-[#151515]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="aspect-[4/3] w-full md:aspect-auto md:h-full">
          <DishVisual
            imageUrl={product.Image_URL}
            visualKey={product.Visual_Key}
            alt={product.Product_Name}
            className="h-full w-full"
          />
        </div>

        <div className="flex flex-col justify-between p-6 md:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#402819]/80">
              <span>{product.Category}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  product.Food_Type === 'Veg'
                    ? 'text-emerald-700'
                    : 'text-red-700'
                }
              >
                {product.Food_Type}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#9A7009] tabular-nums">
                <Star className="h-3.5 w-3.5 fill-current" />
                {product.Rating.toFixed(1)}
              </span>
            </div>

            <h2
              id="product-modal-title"
              className="mt-2 font-display text-2xl font-bold leading-tight text-[#151515]"
            >
              {product.Product_Name}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#402819]">
              {product.Description}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#402819]/15 py-4 text-xs">
              <div className="flex items-center gap-2 text-[#402819]">
                <Clock className="h-4 w-4 text-[#D4A017]" />
                <span>Prep: {product.Prep_Time || '20 mins'}</span>
              </div>
              <div className="flex items-center gap-2 text-[#402819]">
                <Flame className="h-4 w-4 text-[#D4A017]" />
                <span>Profile: {product.Spice_Level || 'Medium'}</span>
              </div>
            </div>

            <div className="mt-5 flex items-baseline gap-3 tabular-nums">
              <span className="font-mono text-2xl font-bold text-[#151515]">
                ₹{effectivePrice}
              </span>
              {hasDiscount && (
                <>
                  <span className="font-mono text-sm text-[#402819]/50 line-through">
                    ₹{product.Price}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">
                    Save ₹{product.Price - effectivePrice}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-lg border border-[#402819]/25 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-10 w-10 items-center justify-center text-[#151515] hover:bg-[#FFF8E7]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-10 w-10 items-center justify-center text-[#151515] hover:bg-[#FFF8E7]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!isAvailable}
                onClick={() => {
                  onAddToCart(product, quantity);
                  onClose();
                }}
                className="flex-1 min-h-[42px] rounded-lg bg-[#151515] px-5 py-2.5 text-sm font-semibold text-[#FFF8E7] transition-colors hover:bg-[#402819] disabled:opacity-45"
              >
                {isAvailable
                  ? `Add to Cart · ₹${effectivePrice * quantity}`
                  : 'Currently Out of Stock'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.Product_ID)}
              className="flex w-full min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[#402819]/20 py-2 text-xs font-semibold text-[#402819] transition-colors hover:border-[#D4A017]"
            >
              <Heart
                className={`h-4 w-4 ${
                  isWishlisted ? 'fill-[#D4A017] text-[#D4A017]' : ''
                }`}
              />
              {isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
