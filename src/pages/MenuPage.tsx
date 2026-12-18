import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Heart, RotateCcw } from 'lucide-react';
import { Category, Product } from '../types/restaurant';
import { ProductCard } from '../components/ProductCard';

interface MenuPageProps {
  title: string;
  subtitle: string;
  products: Product[];
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
}

type SortOption = 'popularity' | 'price-asc' | 'price-desc' | 'rating';

export function MenuPage({
  title,
  subtitle,
  products,
  categories,
  selectedCategory,
  onSelectCategory,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onViewDetails,
}: MenuPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [dietFilter, setDietFilter] = useState<'All' | 'Veg' | 'Non-Veg'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('popularity');
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(9);

  const activeCategories = useMemo(
    () =>
      categories
        .filter((c) => c.Status === 'Active')
        .sort((a, b) => a.Display_Order - b.Display_Order),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'All' && p.Category !== selectedCategory) {
        return false;
      }
      if (dietFilter !== 'All' && p.Food_Type !== dietFilter) {
        return false;
      }
      if (wishlistOnly && !wishlistIds.includes(p.Product_ID)) {
        return false;
      }
      if (query) {
        const hay = `${p.Product_Name} ${p.Category} ${p.Description}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const priceA = a.Discount_Price || a.Price;
      const priceB = b.Discount_Price || b.Price;
      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'rating') return b.Rating - a.Rating;
      return b.Popularity - a.Popularity;
    });
  }, [
    products,
    selectedCategory,
    dietFilter,
    wishlistOnly,
    wishlistIds,
    searchQuery,
    sortBy,
  ]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const resetAll = () => {
    setSearchQuery('');
    onSelectCategory('All');
    setDietFilter('All');
    setWishlistOnly(false);
    setSortBy('popularity');
    setVisibleCount(9);
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] text-[#151515]">
      {/* Page Header */}
      <section className="border-b border-[#402819] bg-[#151515] py-12 text-[#FFF8E7]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wide text-[#D4A017]">
            ROYAL TASTE Kitchen
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#FFF8E7]/80 sm:text-base">
            {subtitle}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        {/* Search, Dietary & Sorting Bar */}
        <div className="flex flex-col gap-4 rounded-xl border border-[#402819]/15 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#402819]/60" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(9);
              }}
              placeholder="Search biryani, kebabs, butter chicken, pizza, dosa..."
              aria-label="Search menu dishes"
              className="w-full rounded-lg border border-[#402819]/20 bg-[#FFF8E7]/50 py-2.5 pr-4 pl-10 text-sm text-[#151515] placeholder:text-[#402819]/50 focus:border-[#D4A017] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Dietary Segmented Control */}
            <div className="inline-flex rounded-lg border border-[#402819]/20 bg-[#FFF8E7] p-1">
              {(['All', 'Veg', 'Non-Veg'] as const).map((diet) => (
                <button
                  key={diet}
                  type="button"
                  onClick={() => {
                    setDietFilter(diet);
                    setVisibleCount(9);
                  }}
                  className={`min-h-[34px] rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    dietFilter === diet
                      ? 'bg-[#151515] text-[#FFF8E7]'
                      : 'text-[#402819] hover:text-[#151515]'
                  }`}
                >
                  {diet}
                </button>
              ))}
            </div>

            {/* Wishlist Toggle */}
            <button
              type="button"
              onClick={() => {
                setWishlistOnly((prev) => !prev);
                setVisibleCount(9);
              }}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                wishlistOnly
                  ? 'border-[#D4A017] bg-[#151515] text-[#D4A017]'
                  : 'border-[#402819]/20 bg-white text-[#402819] hover:border-[#D4A017]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${wishlistOnly ? 'fill-current' : ''}`} />
              Saved ({wishlistIds.length})
            </button>

            {/* Sort Select */}
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#402819]/20 bg-white px-3 py-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#9A7009]" />
              <label htmlFor="menu-sort" className="sr-only">
                Sort dishes
              </label>
              <select
                id="menu-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent py-1 text-xs font-semibold text-[#151515] focus:outline-none"
              >
                <option value="popularity">Sort: Most Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onSelectCategory('All');
              setVisibleCount(9);
            }}
            className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'All'
                ? 'border-[#151515] bg-[#151515] text-[#D4A017]'
                : 'border-[#402819]/20 bg-white text-[#402819] hover:border-[#D4A017]'
            }`}
          >
            All Dishes ({products.length})
          </button>
          {activeCategories.map((cat) => {
            const count = products.filter(
              (p) => p.Category === cat.Category_Name
            ).length;
            const active = selectedCategory === cat.Category_Name;
            return (
              <button
                key={cat.Category_ID}
                type="button"
                onClick={() => {
                  onSelectCategory(cat.Category_Name);
                  setVisibleCount(9);
                }}
                className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#151515] bg-[#151515] text-[#D4A017]'
                    : 'border-[#402819]/20 bg-white text-[#402819] hover:border-[#D4A017]'
                }`}
              >
                {cat.Category_Name} ({count})
              </button>
            );
          })}
        </div>

        {/* Results Meta */}
        <div className="mt-6 flex items-center justify-between text-xs font-medium text-[#402819]/80">
          <p className="tabular-nums">
            Showing {displayedProducts.length} of {filteredProducts.length} dishes
          </p>
          {(searchQuery ||
            selectedCategory !== 'All' ||
            dietFilter !== 'All' ||
            wishlistOnly) && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 font-semibold text-[#151515] hover:text-[#D4A017]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>

        {/* Product Grid */}
        {displayedProducts.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#402819]/15 bg-white px-6 py-16 text-center">
            <h2 className="font-display text-2xl font-bold text-[#151515]">
              No matching dishes found
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#402819]/80">
              Try clearing your search term or selecting another culinary
              category.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-6 min-h-[42px] rounded-lg bg-[#151515] px-6 py-2.5 text-sm font-semibold text-[#FFF8E7] hover:bg-[#402819]"
            >
              Show All Dishes
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {displayedProducts.map((product) => (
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

            {hasMore && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 9)}
                  className="min-h-[46px] rounded-lg border border-[#151515] bg-[#151515] px-8 py-3 text-sm font-semibold text-[#FFF8E7] transition-colors hover:bg-[#402819]"
                >
                  Load More Dishes ({filteredProducts.length - visibleCount}{' '}
                  remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
