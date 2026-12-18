import { useCallback, useEffect, useMemo, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import {
  AppPage,
  CartItem,
  Category,
  Coupon,
  Customer,
  Order,
  Product,
  RestaurantSettings,
  ToastMessage,
} from './types/restaurant';
import {
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from './data/seedData';
import {
  loadBootstrapData,
  loadWishlistIds,
  saveWishlistIds,
} from './services/api';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ToastContainer } from './components/ToastContainer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { MenuPage } from './pages/MenuPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { OffersPage } from './pages/OffersPage';
import { MyOrdersPage } from './pages/MyOrdersPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage } from './pages/AuthPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { IntegrationSetupPage } from './pages/IntegrationSetupPage';

const CART_STORAGE_KEY = 'rt_cart';

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [trackingOrderId, setTrackingOrderId] = useState<string>('');

  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState<'sheets' | 'local'>('local');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [settings, setSettings] = useState<RestaurantSettings>(INITIAL_SETTINGS);

  const [cartItems, setCartItems] = useState<CartItem[]>(readStoredCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
    coupon?: Coupon;
  } | null>(null);

  const [wishlistIds, setWishlistIds] = useState<string[]>(loadWishlistIds);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [customerToken, setCustomerToken] = useState<string>('');

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (type: 'success' | 'error' | 'info', title: string, message?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await loadBootstrapData();
      setProducts(res.products);
      setCategories(res.categories);
      setCoupons(res.coupons);
      setSettings(res.settings);
      setDataSource(res.source);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleAddToCart = (product: Product, quantity = 1) => {
    if (product.Availability !== 'Available') {
      notify('error', 'Currently Unavailable', `${product.Product_Name} is out of stock.`);
      return;
    }
    setCartItems((prev) => {
      const existing = prev.find(
        (i) => i.product.Product_ID === product.Product_ID
      );
      if (existing) {
        return prev.map((i) =>
          i.product.Product_ID === product.Product_ID
            ? { ...i, quantity: Math.min(25, i.quantity + quantity) }
            : i
        );
      }
      return [...prev, { product, quantity }];
    });
    notify('success', 'Added to Cart', `${product.Product_Name} (×${quantity})`);
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((i) =>
        i.product.Product_ID === productId ? { ...i, quantity } : i
      )
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCartItems((prev) =>
      prev.filter((i) => i.product.Product_ID !== productId)
    );
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      saveWishlistIds(next);
      notify(
        'info',
        exists ? 'Removed from Wishlist' : 'Saved to Wishlist'
      );
      return next;
    });
  };

  const handleBrowseCategory = (categoryName: string) => {
    setSelectedCategory(categoryName);
    setCurrentPage('menu');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOrderSuccess = (_order: Order) => {
    setCartItems([]);
    setAppliedCoupon(null);
  };

  const handleTrackOrder = (orderId: string) => {
    setTrackingOrderId(orderId);
    setCurrentPage('my-orders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const whatsappHref = `https://wa.me/${settings.WhatsApp_Number.replace(
    /\D/g,
    ''
  )}?text=${encodeURIComponent(
    'Hello Royal Taste! I would like to place an order or ask about today’s menu.'
  )}`;

  return (
    <div className="flex min-h-screen flex-col bg-[#151515]">
      <Navbar
        currentPage={currentPage}
        onNavigate={(page) => {
          if (page === 'menu' || page === 'order-online') {
            setSelectedCategory('All');
          }
          setCurrentPage(page);
        }}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        customer={customer}
      />

      <main className="flex-1">
        {loading && products.length === 0 ? (
          <div className="mx-auto max-w-[1400px] px-6 py-20 text-center text-[#FFF8E7]">
            <p className="font-display text-2xl">
              Preparing Royal Taste Kitchen...
            </p>
          </div>
        ) : (
          <>
            {currentPage === 'home' && (
              <HomePage
                products={products}
                coupons={coupons}
                settings={settings}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={(p) => handleAddToCart(p, 1)}
                onViewDetails={setDetailProduct}
                onNavigate={setCurrentPage}
                onNotify={notify}
              />
            )}

            {currentPage === 'about' && (
              <AboutPage onNavigate={setCurrentPage} />
            )}

            {(currentPage === 'menu' || currentPage === 'order-online') && (
              <MenuPage
                title={
                  currentPage === 'order-online'
                    ? 'Order Online — Fresh From Our Kitchen'
                    : 'The Royal Taste Menu'
                }
                subtitle={
                  currentPage === 'order-online'
                    ? 'Select your favorites across 12 authentic kitchens, customize quantities, and enjoy insulated doorstep delivery.'
                    : 'Explore over 25 handcrafted dishes prepared to order with whole spices and pure A2 ghee.'
                }
                products={products}
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={(p) => handleAddToCart(p, 1)}
                onViewDetails={setDetailProduct}
              />
            )}

            {currentPage === 'categories' && (
              <CategoriesPage
                categories={categories}
                products={products}
                onBrowseCategory={handleBrowseCategory}
              />
            )}

            {currentPage === 'offers' && (
              <OffersPage
                products={products}
                coupons={coupons}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={(p) => handleAddToCart(p, 1)}
                onViewDetails={setDetailProduct}
                onNotify={notify}
              />
            )}

            {currentPage === 'my-orders' && (
              <MyOrdersPage
                initialOrderId={trackingOrderId}
                customer={customer}
                customerToken={customerToken}
              />
            )}

            {currentPage === 'contact' && (
              <ContactPage settings={settings} onNotify={notify} />
            )}

            {currentPage === 'auth' && (
              <AuthPage
                customer={customer}
                customerToken={customerToken}
                products={products}
                wishlistIds={wishlistIds}
                onAuthSuccess={(cust, tok) => {
                  setCustomer(cust);
                  setCustomerToken(tok);
                }}
                onLogout={() => {
                  setCustomer(null);
                  setCustomerToken('');
                  notify('info', 'Signed Out');
                }}
                onTrackOrder={handleTrackOrder}
                onNavigate={setCurrentPage}
                onNotify={notify}
              />
            )}

            {currentPage === 'checkout' && (
              <CheckoutPage
                items={cartItems}
                customer={customer}
                settings={settings}
                appliedCoupon={appliedCoupon}
                onOrderSuccess={handleOrderSuccess}
                onNavigate={setCurrentPage}
                onTrackOrder={handleTrackOrder}
                onNotify={notify}
              />
            )}

            {currentPage === 'admin' && (
              <AdminDashboardPage
                onDataRefresh={refreshData}
                onNotify={notify}
              />
            )}

            {currentPage === 'integration' && (
              <IntegrationSetupPage
                onDataRefresh={refreshData}
                onNotify={notify}
              />
            )}
          </>
        )}
      </main>

      <Footer
        settings={settings}
        dataSource={dataSource}
        onNavigate={setCurrentPage}
        onNotify={notify}
      />

      {/* Slide-Over Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        settings={settings}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={setAppliedCoupon}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveFromCart}
        onCheckout={() => setCurrentPage('checkout')}
        onExploreMenu={() => setCurrentPage('menu')}
      />

      {/* Product Details Modal */}
      <ProductDetailModal
        product={detailProduct}
        isWishlisted={
          detailProduct ? wishlistIds.includes(detailProduct.Product_ID) : false
        }
        onClose={() => setDetailProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
      />

      {/* Desktop WhatsApp Quick Concierge Button */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact Royal Taste on WhatsApp"
        className="fixed bottom-5 left-5 z-30 hidden items-center gap-2 rounded-full border border-[#D4A017]/50 bg-[#151515] px-4 py-2.5 text-xs font-semibold text-[#D4A017] shadow-lg transition-colors hover:bg-[#D4A017] hover:text-[#151515] md:inline-flex"
      >
        <MessageCircle className="h-4 w-4" />
        WhatsApp Concierge
      </a>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
