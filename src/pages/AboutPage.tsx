import { Award, Leaf, ShieldCheck, Utensils, ArrowRight } from 'lucide-react';
import { AppPage } from '../types/restaurant';
import { BRAND_IMAGES } from '../data/seedData';

interface AboutPageProps {
  onNavigate: (page: AppPage) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="min-h-screen bg-[#FFF8E7] text-[#151515]">
      <section className="border-b border-[#402819] bg-[#151515] py-14 text-[#FFF8E7]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wide text-[#D4A017]">
            Our Culinary Heritage
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-5xl">
            About ROYAL TASTE – Restaurant &amp; Food
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#FFF8E7]/80 sm:text-base">
            Founded on the timeless craft of royal Indian kitchens and global
            hearth cooking, led by our male master chefs, proprietors, and
            hospitality stewards.
          </p>
        </div>
      </section>

      {/* Our Story & Male Brigade */}
      <section className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-[#402819]/15">
            <img
              src={BRAND_IMAGES.aboutMaleTeam}
              alt="Male Owner, Head Chef, and Sous Chef of Royal Taste"
              referrerPolicy="no-referrer"
              className="h-full min-h-[360px] w-full object-cover object-center"
            />
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#9A7009]">Our Story</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#151515]">
              From Royal Copper Handis to Modern Doorstep Hospitality
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#402819]">
              ROYAL TASTE began with a singular conviction: fine dining should
              never lose its soul when delivered to your home. Our male
              culinary brigade wakes at dawn to dry-roast whole Tellicherry
              peppercorns, Kashmiri saffron, and stone-ground masalas before
              sealing our signature dum biryanis and slow-simmering black
              lentils over glowing charcoal.
            </p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="rounded-xl border border-[#402819]/15 bg-white p-5">
                <h3 className="font-display text-lg font-bold text-[#151515]">
                  Our Mission
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#402819]/85">
                  To deliver uncompromising flavor, spotless hygiene, and warm
                  courtesy in every dish—whether plated in our dining room or
                  sealed for home delivery.
                </p>
              </div>
              <div className="rounded-xl border border-[#402819]/15 bg-white p-5">
                <h3 className="font-display text-lg font-bold text-[#151515]">
                  Our Vision
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#402819]/85">
                  To set the gold standard for multi-cuisine luxury ordering
                  where heritage recipes and modern speed coexist seamlessly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Culinary Pillars */}
      <section className="border-y border-[#402819]/15 bg-white py-16">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-[#9A7009]">
              Why Choose Us
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-[#151515]">
              The Royal Taste Standard
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#402819]/15 bg-[#FFF8E7]/60 p-6">
              <Leaf className="h-6 w-6 text-[#D4A017]" />
              <h3 className="mt-4 font-display text-lg font-bold">
                Fresh Ingredients
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#402819]/85">
                Farm-sourced morning produce, pure A2 cow ghee, single-origin
                saffron, and cold-pressed oils with zero artificial colors.
              </p>
            </div>
            <div className="rounded-xl border border-[#402819]/15 bg-[#FFF8E7]/60 p-6">
              <Utensils className="h-6 w-6 text-[#D4A017]" />
              <h3 className="mt-4 font-display text-lg font-bold">
                Quality Food
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#402819]/85">
                Every curry, kebab, sourdough pizza, and dosa is prepared fresh
                to order by specialized male station chefs.
              </p>
            </div>
            <div className="rounded-xl border border-[#402819]/15 bg-[#FFF8E7]/60 p-6">
              <Award className="h-6 w-6 text-[#D4A017]" />
              <h3 className="mt-4 font-display text-lg font-bold">
                Professional Service
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#402819]/85">
                Dedicated male stewards and in-house uniformed delivery
                specialists ensure punctual, spill-proof presentation.
              </p>
            </div>
            <div className="rounded-xl border border-[#402819]/15 bg-[#FFF8E7]/60 p-6">
              <ShieldCheck className="h-6 w-6 text-[#D4A017]" />
              <h3 className="mt-4 font-display text-lg font-bold">
                Sealed Kitchen Hygiene
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#402819]/85">
                Tamper-evident thermal packaging, transparent pricing, and
                real-time order status tracking from hearth to doorstep.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Executive Chef & Delivery Spotlight */}
      <section className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-[#402819]/20 bg-[#151515] text-[#FFF8E7]">
            <img
              src={BRAND_IMAGES.heroMaleChef}
              alt="Executive Male Chef plating saffron biryani"
              referrerPolicy="no-referrer"
              className="aspect-[16/10] w-full object-cover"
            />
            <div className="p-6">
              <p className="text-xs font-semibold text-[#D4A017]">
                Executive Kitchen Leadership
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold">
                Chef Raghavendra &amp; Culinary Brigade
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#FFF8E7]/80">
                Over two decades of royal Awadhi, Mughlai, and contemporary
                kitchen mastery guiding every recipe on our menu.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#402819]/20 bg-[#151515] text-[#FFF8E7]">
            <img
              src={BRAND_IMAGES.maleDeliveryPartner}
              alt="Male Royal Taste delivery specialist"
              referrerPolicy="no-referrer"
              className="aspect-[16/10] w-full object-cover object-top"
            />
            <div className="p-6">
              <p className="text-xs font-semibold text-[#D4A017]">
                Dedicated Dispatch Team
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold">
                Insulated Direct Delivery
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#FFF8E7]/80">
                Our male delivery professionals maintain strict temperature
                discipline so naans stay blistered and biryanis arrive aromatic.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4A017] px-5 py-2 text-xs font-bold text-[#151515] hover:bg-[#E2B128]"
              >
                Explore the Menu
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
