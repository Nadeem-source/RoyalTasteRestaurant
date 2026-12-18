import { FormEvent, useState } from 'react';
import { MapPin, Phone, Clock, Mail, MessageCircle, Database } from 'lucide-react';
import { AppPage, RestaurantSettings } from '../types/restaurant';
import { subscribeNewsletterEmail } from '../services/api';

interface FooterProps {
  settings: RestaurantSettings;
  dataSource: 'sheets' | 'local';
  onNavigate: (page: AppPage) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

export function Footer({
  settings,
  dataSource,
  onNavigate,
  onNotify,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await subscribeNewsletterEmail(email);
      setEmail('');
      onNotify(
        'success',
        'Subscribed to Royal Taste',
        'You will receive seasonal tasting menus and exclusive dining offers.'
      );
    } catch (err) {
      onNotify(
        'error',
        'Subscription Error',
        err instanceof Error ? err.message : 'Unable to subscribe.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const navClick = (page: AppPage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const whatsappHref = `https://wa.me/${settings.WhatsApp_Number.replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hello Royal Taste! I would like to inquire about placing an order.'
  )}`;

  return (
    <footer className="border-t border-[#402819] bg-[#151515] text-[#FFF8E7]">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Story */}
          <div>
            <h2 className="font-display text-2xl font-bold text-[#D4A017]">
              ROYAL TASTE
            </h2>
            <p className="mt-1 text-xs font-medium text-[#FFF8E7]/70">
              Restaurant &amp; Food
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#FFF8E7]/75">
              Fresh Ingredients, Delicious Food, Unforgettable Moments. Crafted by
              our master culinary brigade using heirloom spices and open-hearth
              traditions.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-medium text-[#D4A017]">
              <a
                href="#instagram"
                onClick={(e) => {
                  e.preventDefault();
                  onNotify('info', 'Instagram', '@royaltaste.dining');
                }}
                className="hover:underline"
              >
                Instagram
              </a>
              <span aria-hidden="true" className="text-[#402819]">·</span>
              <a
                href="#facebook"
                onClick={(e) => {
                  e.preventDefault();
                  onNotify('info', 'Facebook', 'Royal Taste Official');
                }}
                className="hover:underline"
              >
                Facebook
              </a>
              <span aria-hidden="true" className="text-[#402819]">·</span>
              <a
                href="#youtube"
                onClick={(e) => {
                  e.preventDefault();
                  onNotify('info', 'YouTube', 'Royal Taste Kitchen');
                }}
                className="hover:underline"
              >
                YouTube
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-base font-semibold text-[#FFF8E7]">
              Explore &amp; Order
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#FFF8E7]/75">
              <li>
                <button type="button" onClick={() => navClick('menu')} className="hover:text-[#D4A017]">
                  Full Menu
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navClick('categories')} className="hover:text-[#D4A017]">
                  12 Cuisine Categories
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navClick('offers')} className="hover:text-[#D4A017]">
                  Special Offers &amp; Coupons
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navClick('my-orders')} className="hover:text-[#D4A017]">
                  Track My Order
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navClick('about')} className="hover:text-[#D4A017]">
                  About Our Chefs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navClick('integration')}
                  className="inline-flex items-center gap-1.5 text-[#D4A017] hover:underline"
                >
                  <Database className="h-3.5 w-3.5" />
                  Google Sheets &amp; Apps Script Setup
                </button>
              </li>
            </ul>
          </div>

          {/* Location & Hours */}
          <div>
            <h3 className="font-display text-base font-semibold text-[#FFF8E7]">
              Visit &amp; Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#FFF8E7]/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4A017]" />
                <span>
                  {settings.Address}, {settings.City_Pincode}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#D4A017]" />
                <span>{settings.Opening_Hours}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#D4A017]" />
                <span>{settings.Phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#D4A017]" />
                <span>{settings.Email}</span>
              </li>
            </ul>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D4A017]/50 px-3.5 py-2 text-xs font-semibold text-[#D4A017] transition-colors hover:bg-[#D4A017] hover:text-[#151515]"
            >
              <MessageCircle className="h-4 w-4" />
              Order via WhatsApp
            </a>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-display text-base font-semibold text-[#FFF8E7]">
              Chef&apos;s Table Newsletter
            </h3>
            <p className="mt-3 text-sm text-[#FFF8E7]/75">
              Receive seasonal tasting menus, festive thali previews, and member
              coupon drops.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 space-y-2.5">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#402819] bg-[#1F1A17] px-3.5 py-2.5 text-sm text-[#FFF8E7] placeholder:text-[#FFF8E7]/40 focus:border-[#D4A017] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[40px] rounded-lg bg-[#D4A017] px-4 py-2 text-sm font-semibold text-[#151515] transition-colors hover:bg-[#E2B128] disabled:opacity-60"
              >
                {submitting ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#402819] pt-6 text-xs text-[#FFF8E7]/60 sm:flex-row">
          <p>
            © {new Date().getFullYear()} ROYAL TASTE – Restaurant &amp; Food. All
            rights reserved.
          </p>
          <p>
            Data Mode:{' '}
            <span className="font-medium text-[#D4A017]">
              {dataSource === 'sheets'
                ? 'Connected to Google Sheets'
                : 'Local Demo Storage (Connect Google Sheets in Setup)'}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
