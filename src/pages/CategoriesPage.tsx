import { ArrowRight } from 'lucide-react';
import { Category, Product } from '../types/restaurant';
import { DishVisual } from '../components/DishVisual';

interface CategoriesPageProps {
  categories: Category[];
  products: Product[];
  onBrowseCategory: (categoryName: string) => void;
}

export function CategoriesPage({
  categories,
  products,
  onBrowseCategory,
}: CategoriesPageProps) {
  const active = [...categories]
    .filter((c) => c.Status === 'Active')
    .sort((a, b) => a.Display_Order - b.Display_Order);

  return (
    <div className="min-h-screen bg-[#FFF8E7] text-[#151515]">
      <section className="border-b border-[#402819] bg-[#151515] py-12 text-[#FFF8E7]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wide text-[#D4A017]">
            12 Culinary Kitchens
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-5xl">
            Explore Food Categories
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#FFF8E7]/80 sm:text-base">
            From charcoal-sealed Hyderabadi dum biryanis and Mughlai kebabs to
            sourdough pizzas, South Indian dosas, and royal thalis.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {active.map((cat) => {
            const count = products.filter(
              (p) => p.Category === cat.Category_Name
            ).length;
            return (
              <button
                key={cat.Category_ID}
                type="button"
                onClick={() => onBrowseCategory(cat.Category_Name)}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#402819]/15 bg-white text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4A017] hover:shadow-md"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <DishVisual
                    imageUrl={cat.Image_URL}
                    visualKey={cat.Visual_Key}
                    alt={cat.Category_Name}
                    className="h-full w-full"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold text-[#9A7009] tabular-nums">
                      {count} {count === 1 ? 'Dish' : 'Dishes'} Available
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold text-[#151515]">
                      {cat.Category_Name}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#402819]/80">
                      {cat.Description}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#151515] group-hover:text-[#D4A017]">
                    Browse {cat.Category_Name}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
