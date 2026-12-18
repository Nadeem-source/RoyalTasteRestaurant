import {
  Category,
  ContactMessage,
  Coupon,
  Customer,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  Product,
  RestaurantSettings,
} from '../types/restaurant';
import {
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  SAMPLE_DEMO_ORDERS,
} from '../data/seedData';
import { generateSalt, hashPasswordWithSalt } from './crypto';

const KEYS = {
  APPS_SCRIPT_URL: 'rt_apps_script_url',
  PRODUCTS: 'rt_db_products',
  CATEGORIES: 'rt_db_categories',
  COUPONS: 'rt_db_coupons',
  ORDERS: 'rt_db_orders',
  PAYMENTS: 'rt_db_payments',
  CUSTOMERS: 'rt_db_customers',
  CUSTOMER_AUTH: 'rt_db_customer_auth',
  MESSAGES: 'rt_db_messages',
  NEWSLETTER: 'rt_db_newsletter',
  SETTINGS: 'rt_db_settings',
  ADMIN_AUTH: 'rt_db_admin_auth',
  WISHLIST: 'rt_wishlist',
  CART: 'rt_cart',
};

interface StoredAuthRecord {
  customerId: string;
  email: string;
  salt: string;
  hash: string;
}

interface StoredAdminClaim {
  email: string;
  salt: string;
  hash: string;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getAppsScriptUrl(): string {
  return (localStorage.getItem(KEYS.APPS_SCRIPT_URL) || '').trim();
}

export function setAppsScriptUrl(url: string): void {
  const clean = url.trim();
  if (!clean) {
    localStorage.removeItem(KEYS.APPS_SCRIPT_URL);
  } else {
    localStorage.setItem(KEYS.APPS_SCRIPT_URL, clean);
  }
}

export function isValidAppsScriptUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'script.google.com' ||
        parsed.hostname.endsWith('.googleusercontent.com'))
    );
  } catch {
    return false;
  }
}

async function callAppsScriptGet<T>(
  action: string,
  params: Record<string, string> = {}
): Promise<T> {
  const baseUrl = getAppsScriptUrl();
  if (!baseUrl) throw new Error('Google Apps Script URL is not configured.');
  const url = new URL(baseUrl);
  url.searchParams.set('action', action);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), { method: 'GET' });
  if (!res.ok) {
    throw new Error(`Apps Script HTTP ${res.status}`);
  }
  const data = await res.json();
  if (!data.ok) {
    throw new Error(data.error || 'Apps Script request failed.');
  }
  return data as T;
}

async function callAppsScriptPost<T>(
  action: string,
  payload: Record<string, unknown> = {}
): Promise<T> {
  const baseUrl = getAppsScriptUrl();
  if (!baseUrl) throw new Error('Google Apps Script URL is not configured.');
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, ...payload }),
  });
  if (!res.ok) {
    throw new Error(`Apps Script HTTP ${res.status}`);
  }
  const data = await res.json();
  if (!data.ok) {
    throw new Error(data.error || 'Apps Script request failed.');
  }
  return data as T;
}

export function seedLocalStoreIfEmpty(): void {
  if (!localStorage.getItem(KEYS.PRODUCTS)) {
    writeJson(KEYS.PRODUCTS, INITIAL_PRODUCTS);
  }
  if (!localStorage.getItem(KEYS.CATEGORIES)) {
    writeJson(KEYS.CATEGORIES, INITIAL_CATEGORIES);
  }
  if (!localStorage.getItem(KEYS.COUPONS)) {
    writeJson(KEYS.COUPONS, INITIAL_COUPONS);
  }
  if (!localStorage.getItem(KEYS.ORDERS)) {
    writeJson(KEYS.ORDERS, SAMPLE_DEMO_ORDERS);
  }
  if (!localStorage.getItem(KEYS.SETTINGS)) {
    writeJson(KEYS.SETTINGS, INITIAL_SETTINGS);
  }
  if (!localStorage.getItem(KEYS.CUSTOMERS)) {
    const seedCustomers: Customer[] = [
      {
        Customer_ID: 'CUST-DEMO-01',
        Name: 'Aarav Mehta',
        Email: 'aarav.mehta@example.com',
        Mobile: '+91 98111 22334',
        Address: '18 Residency Enclave, Indiranagar, Bengaluru',
        Registration_Date: '2026-10-12T10:30:00.000Z',
      },
      {
        Customer_ID: 'CUST-DEMO-02',
        Name: 'Vikramaditya Singh',
        Email: 'vikram.singh@example.com',
        Mobile: '+91 98222 33445',
        Address: '702 Crestwood Towers, Lavelle Road, Bengaluru',
        Registration_Date: '2026-11-05T14:15:00.000Z',
      },
    ];
    writeJson(KEYS.CUSTOMERS, seedCustomers);
  }
  if (!localStorage.getItem(KEYS.MESSAGES)) {
    writeJson<ContactMessage[]>(KEYS.MESSAGES, []);
  }
  if (!localStorage.getItem(KEYS.PAYMENTS)) {
    writeJson<PaymentRecord[]>(KEYS.PAYMENTS, []);
  }
}

export async function testAppsScriptConnection(
  urlToTest: string
): Promise<{ ok: boolean; message: string; spreadsheetName?: string }> {
  if (!isValidAppsScriptUrl(urlToTest)) {
    return {
      ok: false,
      message:
        'Please enter a valid Google Apps Script Web App URL starting with https://script.google.com/...',
    };
  }
  try {
    const url = new URL(urlToTest.trim());
    url.searchParams.set('action', 'ping');
    const res = await fetch(url.toString(), { method: 'GET' });
    if (!res.ok) {
      return { ok: false, message: `Server responded with status ${res.status}.` };
    }
    const data = await res.json();
    if (!data.ok) {
      return { ok: false, message: data.error || 'Ping returned an error.' };
    }
    return {
      ok: true,
      spreadsheetName: data.spreadsheetName,
      message: `Connected to "${data.spreadsheetName || 'Google Sheet'}" successfully.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? `Connection failed: ${err.message}. Ensure Web App access is set to "Anyone".`
          : 'Unable to reach Apps Script Web App.',
    };
  }
}

export async function loadBootstrapData(): Promise<{
  products: Product[];
  categories: Category[];
  coupons: Coupon[];
  settings: RestaurantSettings;
  source: 'sheets' | 'local';
}> {
  seedLocalStoreIfEmpty();
  const url = getAppsScriptUrl();
  if (url) {
    try {
      const remote = await callAppsScriptGet<{
        ok: true;
        products: Product[];
        categories: Category[];
        coupons: Coupon[];
        settings: Record<string, string>;
      }>('getBootstrapData');

      const mergedSettings: RestaurantSettings = {
        ...INITIAL_SETTINGS,
        ...remote.settings,
        Delivery_Charge: Number(
          remote.settings.Delivery_Charge ?? INITIAL_SETTINGS.Delivery_Charge
        ),
        Free_Delivery_Threshold: Number(
          remote.settings.Free_Delivery_Threshold ??
            INITIAL_SETTINGS.Free_Delivery_Threshold
        ),
        UPI_Enabled:
          String(remote.settings.UPI_Enabled) === 'true' &&
          Boolean(remote.settings.UPI_VPA),
      };

      const mappedProducts = (remote.products || []).map((p) => ({
        ...p,
        Price: Number(p.Price),
        Discount_Price: Number(p.Discount_Price || p.Price),
        Rating: Number(p.Rating || 4.8),
        Popularity: Number(p.Popularity || 80),
        Visual_Key: p.Visual_Key || p.Category?.toLowerCase().replace(/\s+/g, '') || 'indian',
      }));

      return {
        products: mappedProducts.length > 0 ? mappedProducts : readJson(KEYS.PRODUCTS, INITIAL_PRODUCTS),
        categories:
          remote.categories && remote.categories.length > 0
            ? remote.categories.map((c) => ({
                ...c,
                Display_Order: Number(c.Display_Order || 1),
                Visual_Key:
                  c.Visual_Key ||
                  c.Category_Name.toLowerCase().replace(/\s+/g, ''),
              }))
            : readJson(KEYS.CATEGORIES, INITIAL_CATEGORIES),
        coupons:
          remote.coupons && remote.coupons.length > 0
            ? remote.coupons.map((c) => ({
                ...c,
                Discount_Value: Number(c.Discount_Value),
                Minimum_Order: Number(c.Minimum_Order),
              }))
            : readJson(KEYS.COUPONS, INITIAL_COUPONS),
        settings: mergedSettings,
        source: 'sheets',
      };
    } catch {
      // Fall back safely to local store if remote unreachable
    }
  }

  return {
    products: readJson(KEYS.PRODUCTS, INITIAL_PRODUCTS),
    categories: readJson(KEYS.CATEGORIES, INITIAL_CATEGORIES),
    coupons: readJson(KEYS.COUPONS, INITIAL_COUPONS),
    settings: readJson(KEYS.SETTINGS, INITIAL_SETTINGS),
    source: 'local',
  };
}

export async function validateCouponCode(
  code: string,
  subtotal: number
): Promise<{ ok: boolean; discount: number; coupon?: Coupon; error?: string }> {
  const cleanCode = code.trim().toUpperCase();
  if (!cleanCode) return { ok: false, discount: 0, error: 'Enter a coupon code.' };

  if (getAppsScriptUrl()) {
    try {
      const res = await callAppsScriptGet<{
        ok: true;
        coupon: Coupon;
        discount: number;
      }>('validateCoupon', { code: cleanCode, subtotal: String(subtotal) });
      return { ok: true, discount: res.discount, coupon: res.coupon };
    } catch (err) {
      return {
        ok: false,
        discount: 0,
        error: err instanceof Error ? err.message : 'Coupon check failed.',
      };
    }
  }

  const coupons = readJson<Coupon[]>(KEYS.COUPONS, INITIAL_COUPONS);
  const match = coupons.find((c) => c.Coupon_Code.toUpperCase() === cleanCode);
  if (!match) return { ok: false, discount: 0, error: 'Invalid coupon code.' };
  if (match.Status !== 'Active') {
    return { ok: false, discount: 0, error: 'This coupon is currently inactive.' };
  }
  const today = new Date().toISOString().slice(0, 10);
  if (match.Expiry_Date && match.Expiry_Date < today) {
    return { ok: false, discount: 0, error: 'This coupon has expired.' };
  }
  if (subtotal < match.Minimum_Order) {
    return {
      ok: false,
      discount: 0,
      error: `Minimum order of ₹${match.Minimum_Order} required.`,
    };
  }
  const discount =
    match.Discount_Type === 'PERCENT'
      ? Math.round((subtotal * match.Discount_Value) / 100)
      : Math.min(subtotal, match.Discount_Value);
  return { ok: true, discount, coupon: match };
}

export async function registerCustomerAccount(input: {
  name: string;
  email: string;
  mobile: string;
  address: string;
  password: string;
}): Promise<{ customer: Customer; token: string }> {
  if (getAppsScriptUrl()) {
    const res = await callAppsScriptPost<{
      ok: true;
      customer: Customer;
      token: string;
    }>('registerCustomer', input);
    return { customer: res.customer, token: res.token };
  }

  const emailLower = input.email.trim().toLowerCase();
  const customers = readJson<Customer[]>(KEYS.CUSTOMERS, []);
  if (customers.some((c) => c.Email.toLowerCase() === emailLower)) {
    throw new Error('An account with this email already exists.');
  }
  if (input.password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const customerId = `CUST-${Date.now().toString().slice(-6)}`;
  const customer: Customer = {
    Customer_ID: customerId,
    Name: input.name.trim(),
    Email: emailLower,
    Mobile: input.mobile.trim(),
    Address: input.address.trim(),
    Registration_Date: new Date().toISOString(),
  };

  const salt = generateSalt();
  const hash = await hashPasswordWithSalt(input.password, salt);
  const authRecords = readJson<StoredAuthRecord[]>(KEYS.CUSTOMER_AUTH, []);
  authRecords.push({ customerId, email: emailLower, salt, hash });

  customers.push(customer);
  writeJson(KEYS.CUSTOMERS, customers);
  writeJson(KEYS.CUSTOMER_AUTH, authRecords);

  return { customer, token: `local_cust_${customerId}` };
}

export async function loginCustomerAccount(
  email: string,
  password: string
): Promise<{ customer: Customer; token: string }> {
  if (getAppsScriptUrl()) {
    const res = await callAppsScriptPost<{
      ok: true;
      customer: Customer;
      token: string;
    }>('loginCustomer', { email, password });
    return { customer: res.customer, token: res.token };
  }

  const emailLower = email.trim().toLowerCase();
  const authRecords = readJson<StoredAuthRecord[]>(KEYS.CUSTOMER_AUTH, []);
  const matched = authRecords.find((a) => a.email === emailLower);
  if (!matched) {
    throw new Error('Invalid email or password.');
  }
  const computed = await hashPasswordWithSalt(password, matched.salt);
  if (computed !== matched.hash) {
    throw new Error('Invalid email or password.');
  }
  const customers = readJson<Customer[]>(KEYS.CUSTOMERS, []);
  const customer = customers.find((c) => c.Customer_ID === matched.customerId);
  if (!customer) {
    throw new Error('Customer record not found.');
  }
  return { customer, token: `local_cust_${customer.Customer_ID}` };
}

export async function updateCustomerProfileLocal(
  updated: Customer
): Promise<Customer> {
  const customers = readJson<Customer[]>(KEYS.CUSTOMERS, []);
  const next = customers.map((c) =>
    c.Customer_ID === updated.Customer_ID ? updated : c
  );
  writeJson(KEYS.CUSTOMERS, next);
  return updated;
}

export async function placeCustomerOrder(input: {
  customerId: string;
  customerName: string;
  mobile: string;
  email: string;
  deliveryAddress: string;
  landmark: string;
  city: string;
  pincode: string;
  orderNotes: string;
  items: { product: Product; quantity: number }[];
  couponCode: string;
  paymentMethod: PaymentMethod;
  transactionRef?: string;
}): Promise<Order> {
  if (getAppsScriptUrl()) {
    const res = await callAppsScriptPost<{ ok: true; order: Order }>(
      'placeOrder',
      {
        customerId: input.customerId,
        customerName: input.customerName,
        mobile: input.mobile,
        deliveryAddress: `${input.deliveryAddress}${
          input.landmark ? `, ${input.landmark}` : ''
        }, ${input.city} - ${input.pincode}`,
        items: input.items.map((i) => ({
          Product_ID: i.product.Product_ID,
          Quantity: i.quantity,
        })),
        couponCode: input.couponCode,
        paymentMethod: input.paymentMethod,
        transactionRef: input.transactionRef || '',
      }
    );
    return res.order;
  }

  const settings = readJson<RestaurantSettings>(KEYS.SETTINGS, INITIAL_SETTINGS);
  const subtotal = input.items.reduce(
    (sum, item) =>
      sum + (item.product.Discount_Price || item.product.Price) * item.quantity,
    0
  );

  let discount = 0;
  if (input.couponCode) {
    const couponCheck = await validateCouponCode(input.couponCode, subtotal);
    if (couponCheck.ok) discount = couponCheck.discount;
  }

  const deliveryCharge =
    subtotal >= settings.Free_Delivery_Threshold ? 0 : settings.Delivery_Charge;
  const totalAmount = Math.max(0, subtotal - discount + deliveryCharge);

  if (
    input.paymentMethod === 'UPI' &&
    (!settings.UPI_Enabled || !settings.UPI_VPA)
  ) {
    throw new Error(
      'UPI payment is not configured yet. Please select Cash on Delivery or configure Merchant UPI in Admin Settings.'
    );
  }

  if (
    input.paymentMethod === 'UPI' &&
    (!input.transactionRef || input.transactionRef.trim().length < 8)
  ) {
    throw new Error(
      'Please enter a valid UPI Transaction Reference (UTR) to submit for verification.'
    );
  }

  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = Math.floor(1000 + Math.random() * 9000);
  const orderId = `RT-${datePart}-${randPart}`;

  const paymentStatus: PaymentStatus =
    input.paymentMethod === 'UPI' ? 'Awaiting Verification' : 'Pending (COD)';

  const orderItems = input.items.map((item, idx) => {
    const unit = item.product.Discount_Price || item.product.Price;
    return {
      Item_ID: `ITM-${Date.now()}-${idx}`,
      Order_ID: orderId,
      Product_ID: item.product.Product_ID,
      Product_Name: item.product.Product_Name,
      Quantity: item.quantity,
      Unit_Price: unit,
      Total_Price: unit * item.quantity,
    };
  });

  const newOrder: Order = {
    Order_ID: orderId,
    Customer_ID: input.customerId || 'GUEST',
    Customer_Name: input.customerName.trim(),
    Mobile: input.mobile.trim(),
    Email: input.email.trim(),
    Delivery_Address: input.deliveryAddress.trim(),
    Landmark: input.landmark.trim(),
    City: input.city.trim(),
    Pincode: input.pincode.trim(),
    Order_Notes: input.orderNotes.trim(),
    Subtotal: subtotal,
    Discount: discount,
    Coupon_Code: input.couponCode || undefined,
    Delivery_Charge: deliveryCharge,
    Total_Amount: totalAmount,
    Payment_Method: input.paymentMethod,
    Payment_Status: paymentStatus,
    Transaction_Ref: input.transactionRef?.trim(),
    Order_Status: 'Order Received',
    Order_Date: now.toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }),
    Estimated_Delivery: settings.Estimated_Delivery_Minutes || '30–40 mins',
    Items: orderItems,
  };

  const orders = readJson<Order[]>(KEYS.ORDERS, []);
  orders.unshift(newOrder);
  writeJson(KEYS.ORDERS, orders);

  const payments = readJson<PaymentRecord[]>(KEYS.PAYMENTS, []);
  payments.unshift({
    Payment_ID: `PAY-${Date.now()}`,
    Order_ID: orderId,
    Customer_ID: newOrder.Customer_ID,
    Amount: totalAmount,
    Payment_Method: input.paymentMethod,
    Transaction_Ref: input.transactionRef?.trim() || 'COD',
    Payment_Status: paymentStatus,
    Payment_Date: now.toISOString(),
  });
  writeJson(KEYS.PAYMENTS, payments);

  return newOrder;
}

export async function trackOrderById(orderId: string): Promise<Order | null> {
  const clean = orderId.trim().toUpperCase();
  if (!clean) return null;

  if (getAppsScriptUrl()) {
    try {
      const res = await callAppsScriptGet<{ ok: true; order: Order }>(
        'trackOrder',
        { orderId: clean }
      );
      return res.order;
    } catch {
      return null;
    }
  }

  const orders = readJson<Order[]>(KEYS.ORDERS, SAMPLE_DEMO_ORDERS);
  return orders.find((o) => o.Order_ID.toUpperCase() === clean) || null;
}

export async function getOrdersForCustomer(
  customerId: string,
  token?: string
): Promise<Order[]> {
  if (getAppsScriptUrl() && token && !token.startsWith('local_')) {
    try {
      const res = await callAppsScriptPost<{ ok: true; orders: Order[] }>(
        'getCustomerOrders',
        { token }
      );
      return res.orders;
    } catch {
      // fall through
    }
  }
  const orders = readJson<Order[]>(KEYS.ORDERS, SAMPLE_DEMO_ORDERS);
  return orders.filter((o) => o.Customer_ID === customerId);
}

export async function submitContactInquiry(input: {
  name: string;
  email: string;
  mobile: string;
  subject: string;
  message: string;
}): Promise<ContactMessage> {
  if (getAppsScriptUrl()) {
    await callAppsScriptPost('submitContactMessage', input);
  }
  const record: ContactMessage = {
    Message_ID: `MSG-${Date.now().toString().slice(-6)}`,
    Name: input.name.trim(),
    Email: input.email.trim(),
    Mobile: input.mobile.trim(),
    Subject: input.subject.trim(),
    Message: input.message.trim(),
    Created_At: new Date().toLocaleString('en-IN'),
    Status: 'New',
  };
  const messages = readJson<ContactMessage[]>(KEYS.MESSAGES, []);
  messages.unshift(record);
  writeJson(KEYS.MESSAGES, messages);
  return record;
}

export async function subscribeNewsletterEmail(email: string): Promise<void> {
  const clean = email.trim().toLowerCase();
  if (!clean || !clean.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  if (getAppsScriptUrl()) {
    await callAppsScriptPost('subscribeNewsletter', { email: clean });
  }
  const list = readJson<string[]>(KEYS.NEWSLETTER, []);
  if (!list.includes(clean)) {
    list.push(clean);
    writeJson(KEYS.NEWSLETTER, list);
  }
}

// --- ADMIN OPERATIONS ---

export function isLocalAdminClaimed(): boolean {
  return Boolean(localStorage.getItem(KEYS.ADMIN_AUTH));
}

export async function claimLocalAdminAccount(
  email: string,
  password: string
): Promise<{ token: string; email: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail.includes('@') || password.length < 8) {
    throw new Error('Enter a valid email and passcode of at least 8 characters.');
  }
  if (isLocalAdminClaimed()) {
    throw new Error('Administrator account has already been claimed.');
  }
  const salt = generateSalt();
  const hash = await hashPasswordWithSalt(password, salt);
  writeJson<StoredAdminClaim>(KEYS.ADMIN_AUTH, {
    email: cleanEmail,
    salt,
    hash,
  });
  return { token: `local_adm_${Date.now()}`, email: cleanEmail };
}

export async function loginAdminAccount(
  email: string,
  password: string
): Promise<{ token: string; email: string }> {
  if (getAppsScriptUrl()) {
    const res = await callAppsScriptPost<{
      ok: true;
      token: string;
      email: string;
    }>('adminLogin', { email, password });
    return { token: res.token, email: res.email };
  }

  const stored = readJson<StoredAdminClaim | null>(KEYS.ADMIN_AUTH, null);
  if (!stored) {
    throw new Error('No administrator account configured yet.');
  }
  const cleanEmail = email.trim().toLowerCase();
  const computed = await hashPasswordWithSalt(password, stored.salt);
  if (cleanEmail !== stored.email || computed !== stored.hash) {
    throw new Error('Invalid administrator email or passcode.');
  }
  return { token: `local_adm_${Date.now()}`, email: stored.email };
}

export async function fetchAdminDashboardData(adminToken: string): Promise<{
  orders: Order[];
  customers: Customer[];
  products: Product[];
  categories: Category[];
  coupons: Coupon[];
  messages: ContactMessage[];
  settings: RestaurantSettings;
}> {
  if (getAppsScriptUrl() && !adminToken.startsWith('local_')) {
    const res = await callAppsScriptPost<{
      ok: true;
      orders: Order[];
      orderItems: Array<{
        Item_ID: string;
        Order_ID: string;
        Product_ID: string;
        Product_Name: string;
        Quantity: number;
        Unit_Price: number;
        Total_Price: number;
      }>;
      customers: Customer[];
      products: Product[];
      categories: Category[];
      coupons: Coupon[];
      messages: ContactMessage[];
    }>('adminDashboard', { adminToken });

    const enrichedOrders = res.orders.map((o) => ({
      ...o,
      Subtotal: Number(o.Subtotal),
      Discount: Number(o.Discount),
      Delivery_Charge: Number(o.Delivery_Charge),
      Total_Amount: Number(o.Total_Amount),
      Items: (res.orderItems || []).filter((it) => it.Order_ID === o.Order_ID),
    }));

    return {
      orders: enrichedOrders.reverse(),
      customers: res.customers || [],
      products: (res.products || []).map((p) => ({
        ...p,
        Price: Number(p.Price),
        Discount_Price: Number(p.Discount_Price || p.Price),
        Rating: Number(p.Rating || 4.8),
        Popularity: Number(p.Popularity || 80),
        Visual_Key: p.Category?.toLowerCase().replace(/\s+/g, '') || 'indian',
      })),
      categories: res.categories || [],
      coupons: res.coupons || [],
      messages: res.messages || [],
      settings: readJson(KEYS.SETTINGS, INITIAL_SETTINGS),
    };
  }

  return {
    orders: readJson(KEYS.ORDERS, SAMPLE_DEMO_ORDERS),
    customers: readJson(KEYS.CUSTOMERS, []),
    products: readJson(KEYS.PRODUCTS, INITIAL_PRODUCTS),
    categories: readJson(KEYS.CATEGORIES, INITIAL_CATEGORIES),
    coupons: readJson(KEYS.COUPONS, INITIAL_COUPONS),
    messages: readJson(KEYS.MESSAGES, []),
    settings: readJson(KEYS.SETTINGS, INITIAL_SETTINGS),
  };
}

export async function adminSaveProductRecord(
  adminToken: string,
  product: Product
): Promise<Product[]> {
  if (getAppsScriptUrl() && !adminToken.startsWith('local_')) {
    await callAppsScriptPost('adminSaveProduct', { adminToken, product });
  }
  const products = readJson<Product[]>(KEYS.PRODUCTS, INITIAL_PRODUCTS);
  const exists = products.some((p) => p.Product_ID === product.Product_ID);
  const updated = exists
    ? products.map((p) => (p.Product_ID === product.Product_ID ? product : p))
    : [product, ...products];
  writeJson(KEYS.PRODUCTS, updated);
  return updated;
}

export async function adminDeleteProductRecord(
  adminToken: string,
  productId: string
): Promise<Product[]> {
  if (getAppsScriptUrl() && !adminToken.startsWith('local_')) {
    await callAppsScriptPost('adminDeleteProduct', { adminToken, productId });
  }
  const products = readJson<Product[]>(KEYS.PRODUCTS, INITIAL_PRODUCTS);
  const updated = products.filter((p) => p.Product_ID !== productId);
  writeJson(KEYS.PRODUCTS, updated);
  return updated;
}

export async function adminSaveCategoryRecord(
  category: Category
): Promise<Category[]> {
  const categories = readJson<Category[]>(KEYS.CATEGORIES, INITIAL_CATEGORIES);
  const exists = categories.some((c) => c.Category_ID === category.Category_ID);
  const updated = exists
    ? categories.map((c) => (c.Category_ID === category.Category_ID ? category : c))
    : [...categories, category];
  writeJson(KEYS.CATEGORIES, updated);
  return updated;
}

export async function adminUpdateOrderStatusRecord(
  adminToken: string,
  orderId: string,
  orderStatus: OrderStatus
): Promise<Order[]> {
  if (getAppsScriptUrl() && !adminToken.startsWith('local_')) {
    await callAppsScriptPost('adminUpdateOrderStatus', {
      adminToken,
      orderId,
      orderStatus,
    });
  }
  const orders = readJson<Order[]>(KEYS.ORDERS, SAMPLE_DEMO_ORDERS);
  const updated = orders.map((o) =>
    o.Order_ID === orderId ? { ...o, Order_Status: orderStatus } : o
  );
  writeJson(KEYS.ORDERS, updated);
  return updated;
}

export async function adminVerifyOrderPayment(
  adminToken: string,
  orderId: string,
  paymentStatus: PaymentStatus
): Promise<Order[]> {
  if (getAppsScriptUrl() && !adminToken.startsWith('local_')) {
    await callAppsScriptPost('adminVerifyPayment', {
      adminToken,
      orderId,
      paymentStatus,
    });
  }
  const orders = readJson<Order[]>(KEYS.ORDERS, SAMPLE_DEMO_ORDERS);
  const updated = orders.map((o) =>
    o.Order_ID === orderId ? { ...o, Payment_Status: paymentStatus } : o
  );
  writeJson(KEYS.ORDERS, updated);
  return updated;
}

export async function adminSaveCouponRecord(coupon: Coupon): Promise<Coupon[]> {
  const coupons = readJson<Coupon[]>(KEYS.COUPONS, INITIAL_COUPONS);
  const exists = coupons.some(
    (c) => c.Coupon_Code.toUpperCase() === coupon.Coupon_Code.toUpperCase()
  );
  const updated = exists
    ? coupons.map((c) =>
        c.Coupon_Code.toUpperCase() === coupon.Coupon_Code.toUpperCase()
          ? coupon
          : c
      )
    : [...coupons, coupon];
  writeJson(KEYS.COUPONS, updated);
  return updated;
}

export async function adminDeleteCouponRecord(
  code: string
): Promise<Coupon[]> {
  const coupons = readJson<Coupon[]>(KEYS.COUPONS, INITIAL_COUPONS);
  const updated = coupons.filter((c) => c.Coupon_Code !== code);
  writeJson(KEYS.COUPONS, updated);
  return updated;
}

export async function adminSaveRestaurantSettings(
  settings: RestaurantSettings
): Promise<RestaurantSettings> {
  writeJson(KEYS.SETTINGS, settings);
  return settings;
}

export function loadWishlistIds(): string[] {
  return readJson<string[]>(KEYS.WISHLIST, []);
}

export function saveWishlistIds(ids: string[]): void {
  writeJson(KEYS.WISHLIST, ids);
}
