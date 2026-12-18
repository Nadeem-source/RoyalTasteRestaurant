/**
 * ROYAL TASTE – Restaurant & Food
 * Complete Google Apps Script Backend API + Google Sheets Database Initializer
 *
 * SETUP INSTRUCTIONS:
 * 1. Create a new Google Sheet and copy its Spreadsheet ID from the URL.
 * 2. Open Extensions -> Apps Script, replace Code.gs with this file.
 * 3. In Project Settings -> Script Properties, set:
 *    - SPREADSHEET_ID (optional if script is container-bound to the sheet)
 *    - ADMIN_EMAIL (e.g. owner@royaltaste-example.com)
 *    - ADMIN_SALT (any random 16+ char string)
 *    - ADMIN_PASSWORD_HASH (run setAdminCredentials('email', 'password') once from editor)
 * 4. Run setupDatabase() once from the Apps Script editor to create all 9 sheets + headers + seed data.
 * 5. Click Deploy -> New deployment -> Web App:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web App URL and paste it in the Royal Taste Admin -> Google Sheets Setup panel.
 */

var SHEETS = {
  PRODUCTS: 'Products',
  CATEGORIES: 'Categories',
  CUSTOMERS: 'Customers',
  CUSTOMER_AUTH: 'Customer_Auth',
  ORDERS: 'Orders',
  ORDER_ITEMS: 'Order_Items',
  PAYMENTS: 'Payments',
  COUPONS: 'Coupons',
  CONTACT_MESSAGES: 'Contact_Messages',
  RESTAURANT_SETTINGS: 'Restaurant_Settings',
  NEWSLETTER: 'Newsletter_Subscribers',
};

function getSpreadsheet_() {
  var props = PropertiesService.getScriptProperties();
  var sheetId = props.getProperty('SPREADSHEET_ID');
  if (sheetId && sheetId.trim() !== '') {
    return SpreadsheetApp.openById(sheetId.trim());
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function hashPassword_(password, salt) {
  var raw = salt + ':' + password;
  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    raw,
    Utilities.Charset.UTF_8
  );
  return digest
    .map(function (b) {
      var v = (b < 0 ? b + 256 : b).toString(16);
      return v.length === 1 ? '0' + v : v;
    })
    .join('');
}

function setAdminCredentials(email, password) {
  if (!email || !password || String(password).length < 8) {
    throw new Error('Provide valid email and password (min 8 chars).');
  }
  var salt = Utilities.getUuid().replace(/-/g, '');
  var hash = hashPassword_(String(password), salt);
  var props = PropertiesService.getScriptProperties();
  props.setProperties({
    ADMIN_EMAIL: String(email).trim().toLowerCase(),
    ADMIN_SALT: salt,
    ADMIN_PASSWORD_HASH: hash,
  });
  return 'Admin credentials saved securely in Script Properties.';
}

function createToken_(prefix, subject) {
  var token = prefix + '_' + Utilities.getUuid().replace(/-/g, '');
  CacheService.getScriptCache().put(token, JSON.stringify(subject), 21600); // 6 hours
  return token;
}

function verifyAdminToken_(token) {
  if (!token) return null;
  var cached = CacheService.getScriptCache().get(String(token));
  if (!cached) return null;
  var parsed = JSON.parse(cached);
  return parsed && parsed.role === 'admin' ? parsed : null;
}

function verifyCustomerToken_(token) {
  if (!token) return null;
  var cached = CacheService.getScriptCache().get(String(token));
  if (!cached) return null;
  var parsed = JSON.parse(cached);
  return parsed && parsed.role === 'customer' ? parsed : null;
}

function ensureSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function sheetToObjects_(sheet) {
  var data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  var headers = data[0];
  var rows = [];
  for (var i = 1; i < data.length; i++) {
    var rowObj = {};
    var empty = true;
    for (var j = 0; j < headers.length; j++) {
      var val = data[i][j];
      if (val !== '' && val !== null && val !== undefined) empty = false;
      rowObj[headers[j]] = val;
    }
    if (!empty) rows.push(rowObj);
  }
  return rows;
}

function setupDatabase() {
  var ss = getSpreadsheet_();
  var productsSheet = ensureSheet_(ss, SHEETS.PRODUCTS, [
    'Product_ID',
    'Product_Name',
    'Category',
    'Description',
    'Price',
    'Discount_Price',
    'Image_URL',
    'Food_Type',
    'Rating',
    'Availability',
    'Popularity',
  ]);
  var categoriesSheet = ensureSheet_(ss, SHEETS.CATEGORIES, [
    'Category_ID',
    'Category_Name',
    'Description',
    'Image_URL',
    'Display_Order',
    'Status',
  ]);
  ensureSheet_(ss, SHEETS.CUSTOMERS, [
    'Customer_ID',
    'Name',
    'Email',
    'Mobile',
    'Address',
    'Registration_Date',
  ]);
  ensureSheet_(ss, SHEETS.CUSTOMER_AUTH, [
    'Customer_ID',
    'Email',
    'Salt',
    'Password_Hash',
    'Updated_At',
  ]);
  ensureSheet_(ss, SHEETS.ORDERS, [
    'Order_ID',
    'Customer_ID',
    'Customer_Name',
    'Mobile',
    'Delivery_Address',
    'Subtotal',
    'Discount',
    'Delivery_Charge',
    'Total_Amount',
    'Payment_Method',
    'Payment_Status',
    'Order_Status',
    'Order_Date',
  ]);
  ensureSheet_(ss, SHEETS.ORDER_ITEMS, [
    'Item_ID',
    'Order_ID',
    'Product_ID',
    'Product_Name',
    'Quantity',
    'Unit_Price',
    'Total_Price',
  ]);
  ensureSheet_(ss, SHEETS.PAYMENTS, [
    'Payment_ID',
    'Order_ID',
    'Customer_ID',
    'Amount',
    'Payment_Method',
    'Transaction_Ref',
    'Payment_Status',
    'Payment_Date',
  ]);
  var couponsSheet = ensureSheet_(ss, SHEETS.COUPONS, [
    'Coupon_Code',
    'Discount_Type',
    'Discount_Value',
    'Minimum_Order',
    'Expiry_Date',
    'Status',
  ]);
  ensureSheet_(ss, SHEETS.CONTACT_MESSAGES, [
    'Message_ID',
    'Name',
    'Email',
    'Mobile',
    'Subject',
    'Message',
    'Created_At',
    'Status',
  ]);
  var settingsSheet = ensureSheet_(ss, SHEETS.RESTAURANT_SETTINGS, [
    'Setting_Key',
    'Setting_Value',
    'Updated_At',
  ]);
  ensureSheet_(ss, SHEETS.NEWSLETTER, ['Email', 'Subscribed_At']);

  if (categoriesSheet.getLastRow() <= 1) {
    var cats = [
      ['CAT-01', 'Indian Food', 'Slow-simmered heirloom curries and tandoor breads.', '', 1, 'Active'],
      ['CAT-02', 'Chinese Food', 'Wok-tossed noodles, dim sum, and Manchurian.', '', 2, 'Active'],
      ['CAT-03', 'Mughlai Food', 'Charcoal kebabs, kormas, and saffron gravies.', '', 3, 'Active'],
      ['CAT-04', 'Biryani', 'Aged basmati sealed in hammered copper handis.', '', 4, 'Active'],
      ['CAT-05', 'Pizza', '48-hour sourdough crusts baked in stone hearth.', '', 5, 'Active'],
      ['CAT-06', 'Burgers', 'Toasted artisan brioche buns and seared patties.', '', 6, 'Active'],
      ['CAT-07', 'Fast Food', 'Kathi rolls, loaded fries, and quick bites.', '', 7, 'Active'],
      ['CAT-08', 'South Indian', 'Crisp ghee roast dosas and fluffy idlis.', '', 8, 'Active'],
      ['CAT-09', 'Desserts', 'Warm gulab jamun and saffron rasmalai.', '', 9, 'Active'],
      ['CAT-10', 'Beverages', 'Saffron lassi and kulhad masala chai.', '', 10, 'Active'],
      ['CAT-11', 'Snacks', 'Flaky samosas and spiced paneer pakoras.', '', 11, 'Active'],
      ['CAT-12', 'Special Thali', 'Grand silver-platter chef banquets.', '', 12, 'Active'],
    ];
    categoriesSheet.getRange(2, 1, cats.length, 6).setValues(cats);
  }

  if (couponsSheet.getLastRow() <= 1) {
    var coupons = [
      ['ROYAL20', 'PERCENT', 20, 500, '2027-12-31', 'Active'],
      ['FEAST150', 'FLAT', 150, 900, '2027-12-31', 'Active'],
      ['WELCOME10', 'PERCENT', 10, 250, '2027-12-31', 'Active'],
    ];
    couponsSheet.getRange(2, 1, coupons.length, 6).setValues(coupons);
  }

  if (settingsSheet.getLastRow() <= 1) {
    var now = new Date().toISOString();
    var defaults = [
      ['Restaurant_Name', 'ROYAL TASTE – Restaurant & Food', now],
      ['Address', '42 Heritage Courtyard, MG Road District (Editable Placeholder)', now],
      ['City_Pincode', 'Bengaluru, Karnataka 560001', now],
      ['Phone', '+91 98000 00000', now],
      ['WhatsApp_Number', '919800000000', now],
      ['Email', 'reservations@royaltaste-example.com', now],
      ['Opening_Hours', 'Mon – Sun: 11:00 AM – 11:30 PM', now],
      ['Delivery_Charge', '49', now],
      ['Free_Delivery_Threshold', '799', now],
      ['UPI_Enabled', 'false', now],
      ['UPI_VPA', '', now],
    ];
    settingsSheet.getRange(2, 1, defaults.length, 3).setValues(defaults);
  }

  if (productsSheet.getLastRow() <= 1) {
    var sampleProducts = [
      ['RT-101', 'Nizami Saffron Chicken Dum Biryani', 'Biryani', 'Aged basmati layered with saffron chicken and mint.', 480, 419, '', 'Non-Veg', 4.9, 'Available', 98],
      ['RT-103', 'Old Delhi Royal Butter Chicken', 'Indian Food', 'Charred chicken tikka in smoked tomato butter gravy.', 460, 399, '', 'Non-Veg', 4.9, 'Available', 97],
      ['RT-104', '24-Hour Charcoal Dal Bukhara', 'Indian Food', 'Black urad lentils slow-simmered overnight over embers.', 360, 325, '', 'Veg', 4.9, 'Available', 92],
      ['RT-106', 'Awadhi Mutton Seekh Kebab Platter', 'Mughlai Food', 'Charcoal-grilled spiced lamb skewers with mint dip.', 520, 465, '', 'Non-Veg', 4.9, 'Available', 95],
      ['RT-112', 'Wood-Fired Burrata Margherita Pizza', 'Pizza', '48-hour sourdough crust with fresh mozzarella & basil.', 490, 429, '', 'Veg', 4.8, 'Available', 91],
      ['RT-118', 'Mysore Ghee Roast Masala Dosa', 'South Indian', 'Crisp fermented crepe brushed with A2 cow ghee.', 260, 225, '', 'Veg', 4.9, 'Available', 93],
      ['RT-126', 'Grand Maharaja Royal Veg Thali', 'Special Thali', 'Complete royal platter curated by our Master Chefs.', 650, 549, '', 'Veg', 4.9, 'Available', 96],
      ['RT-127', 'Sultanate Royal Non-Veg Feast Thali', 'Special Thali', 'Butter chicken, kebabs, biryani, naan, and rasmalai.', 790, 679, '', 'Non-Veg', 5.0, 'Available', 99],
    ];
    productsSheet.getRange(2, 1, sampleProducts.length, 11).setValues(sampleProducts);
  }

  return 'Royal Taste Google Sheets database initialized successfully.';
}

function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || 'ping';
    var ss = getSpreadsheet_();

    if (action === 'ping') {
      return jsonResponse_({
        ok: true,
        service: 'ROYAL TASTE – Google Apps Script API',
        spreadsheetName: ss.getName(),
        timestamp: new Date().toISOString(),
      });
    }

    if (action === 'getProducts') {
      var pSheet = ss.getSheetByName(SHEETS.PRODUCTS);
      return jsonResponse_({ ok: true, products: pSheet ? sheetToObjects_(pSheet) : [] });
    }

    if (action === 'getCategories') {
      var cSheet = ss.getSheetByName(SHEETS.CATEGORIES);
      return jsonResponse_({ ok: true, categories: cSheet ? sheetToObjects_(cSheet) : [] });
    }

    if (action === 'getSettings') {
      var sSheet = ss.getSheetByName(SHEETS.RESTAURANT_SETTINGS);
      var rows = sSheet ? sheetToObjects_(sSheet) : [];
      var map = {};
      rows.forEach(function (r) {
        map[r.Setting_Key] = r.Setting_Value;
      });
      return jsonResponse_({ ok: true, settings: map });
    }

    if (action === 'getBootstrapData') {
      var products = sheetToObjects_(ss.getSheetByName(SHEETS.PRODUCTS));
      var categories = sheetToObjects_(ss.getSheetByName(SHEETS.CATEGORIES));
      var coupons = sheetToObjects_(ss.getSheetByName(SHEETS.COUPONS)).filter(function (c) {
        return String(c.Status) === 'Active';
      });
      var settingsRows = sheetToObjects_(ss.getSheetByName(SHEETS.RESTAURANT_SETTINGS));
      var settingsMap = {};
      settingsRows.forEach(function (r) {
        settingsMap[r.Setting_Key] = r.Setting_Value;
      });
      return jsonResponse_({
        ok: true,
        products: products,
        categories: categories,
        coupons: coupons,
        settings: settingsMap,
      });
    }

    if (action === 'trackOrder') {
      var orderId = String((e.parameter && e.parameter.orderId) || '').trim().toUpperCase();
      if (!orderId) return jsonResponse_({ ok: false, error: 'Order ID is required.' });
      var orders = sheetToObjects_(ss.getSheetByName(SHEETS.ORDERS));
      var found = null;
      for (var i = 0; i < orders.length; i++) {
        if (String(orders[i].Order_ID).toUpperCase() === orderId) {
          found = orders[i];
          break;
        }
      }
      if (!found) return jsonResponse_({ ok: false, error: 'Order not found.' });
      var allItems = sheetToObjects_(ss.getSheetByName(SHEETS.ORDER_ITEMS));
      found.Items = allItems.filter(function (it) {
        return String(it.Order_ID).toUpperCase() === orderId;
      });
      return jsonResponse_({ ok: true, order: found });
    }

    if (action === 'validateCoupon') {
      var code = String((e.parameter && e.parameter.code) || '').trim().toUpperCase();
      var subtotal = Number((e.parameter && e.parameter.subtotal) || 0);
      var result = validateCouponInternal_(ss, code, subtotal);
      return jsonResponse_(result);
    }

    return jsonResponse_({ ok: false, error: 'Unknown GET action: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || String(err) });
  }
}

function validateCouponInternal_(ss, code, subtotal) {
  if (!code) return { ok: false, error: 'Enter a coupon code.' };
  var coupons = sheetToObjects_(ss.getSheetByName(SHEETS.COUPONS));
  var today = new Date().toISOString().slice(0, 10);
  for (var i = 0; i < coupons.length; i++) {
    var c = coupons[i];
    if (String(c.Coupon_Code).toUpperCase() === code) {
      if (String(c.Status) !== 'Active') {
        return { ok: false, error: 'Coupon is currently inactive.' };
      }
      if (c.Expiry_Date && String(c.Expiry_Date).slice(0, 10) < today) {
        return { ok: false, error: 'Coupon has expired.' };
      }
      var minOrder = Number(c.Minimum_Order || 0);
      if (subtotal < minOrder) {
        return { ok: false, error: 'Minimum order of ₹' + minOrder + ' required.' };
      }
      var val = Number(c.Discount_Value || 0);
      var discount =
        String(c.Discount_Type).toUpperCase() === 'PERCENT'
          ? Math.round((subtotal * val) / 100)
          : Math.min(subtotal, val);
      return { ok: true, coupon: c, discount: discount };
    }
  }
  return { ok: false, error: 'Invalid coupon code.' };
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var action = body.action || '';
    var ss = getSpreadsheet_();

    // --- CUSTOMER REGISTRATION ---
    if (action === 'registerCustomer') {
      var name = String(body.name || '').trim();
      var email = String(body.email || '').trim().toLowerCase();
      var mobile = String(body.mobile || '').trim();
      var address = String(body.address || '').trim();
      var password = String(body.password || '');

      if (!name || !email || !mobile || password.length < 6) {
        return jsonResponse_({
          ok: false,
          error: 'Name, email, mobile, and password (6+ chars) are required.',
        });
      }

      var custSheet = ss.getSheetByName(SHEETS.CUSTOMERS);
      var existing = sheetToObjects_(custSheet);
      for (var i = 0; i < existing.length; i++) {
        if (String(existing[i].Email).toLowerCase() === email) {
          return jsonResponse_({ ok: false, error: 'Email already registered.' });
        }
      }

      var customerId = 'CUST-' + Date.now();
      var regDate = new Date().toISOString();
      var salt = Utilities.getUuid().replace(/-/g, '');
      var hash = hashPassword_(password, salt);

      custSheet.appendRow([customerId, name, email, mobile, address, regDate]);
      ss.getSheetByName(SHEETS.CUSTOMER_AUTH).appendRow([
        customerId,
        email,
        salt,
        hash,
        regDate,
      ]);

      var customer = {
        Customer_ID: customerId,
        Name: name,
        Email: email,
        Mobile: mobile,
        Address: address,
        Registration_Date: regDate,
      };
      var token = createToken_('cust', { role: 'customer', customerId: customerId, email: email });
      return jsonResponse_({ ok: true, customer: customer, token: token });
    }

    // --- CUSTOMER LOGIN ---
    if (action === 'loginCustomer') {
      var loginEmail = String(body.email || '').trim().toLowerCase();
      var loginPassword = String(body.password || '');
      var authRows = sheetToObjects_(ss.getSheetByName(SHEETS.CUSTOMER_AUTH));
      var matchedAuth = null;
      for (var a = 0; a < authRows.length; a++) {
        if (String(authRows[a].Email).toLowerCase() === loginEmail) {
          matchedAuth = authRows[a];
          break;
        }
      }
      if (!matchedAuth) {
        return jsonResponse_({ ok: false, error: 'Invalid email or password.' });
      }
      var computed = hashPassword_(loginPassword, String(matchedAuth.Salt));
      if (computed !== String(matchedAuth.Password_Hash)) {
        return jsonResponse_({ ok: false, error: 'Invalid email or password.' });
      }
      var customers = sheetToObjects_(ss.getSheetByName(SHEETS.CUSTOMERS));
      var customerObj = null;
      for (var c = 0; c < customers.length; c++) {
        if (String(customers[c].Customer_ID) === String(matchedAuth.Customer_ID)) {
          customerObj = customers[c];
          break;
        }
      }
      var cToken = createToken_('cust', {
        role: 'customer',
        customerId: matchedAuth.Customer_ID,
        email: loginEmail,
      });
      return jsonResponse_({ ok: true, customer: customerObj, token: cToken });
    }

    // --- CUSTOMER PROFILE & ORDERS ---
    if (action === 'getCustomerOrders') {
      var sessionCust = verifyCustomerToken_(body.token);
      if (!sessionCust) return jsonResponse_({ ok: false, error: 'Authentication required.' });
      var allOrders = sheetToObjects_(ss.getSheetByName(SHEETS.ORDERS));
      var allItems = sheetToObjects_(ss.getSheetByName(SHEETS.ORDER_ITEMS));
      var mine = allOrders
        .filter(function (o) {
          return String(o.Customer_ID) === String(sessionCust.customerId);
        })
        .map(function (o) {
          o.Items = allItems.filter(function (it) {
            return String(it.Order_ID) === String(o.Order_ID);
          });
          return o;
        });
      return jsonResponse_({ ok: true, orders: mine });
    }

    // --- PLACE ORDER ---
    if (action === 'placeOrder') {
      var itemsInput = Array.isArray(body.items) ? body.items : [];
      if (itemsInput.length === 0) {
        return jsonResponse_({ ok: false, error: 'Cart cannot be empty.' });
      }
      var custName = String(body.customerName || '').trim();
      var mobile = String(body.mobile || '').trim();
      var address = String(body.deliveryAddress || '').trim();
      if (!custName || !mobile || !address) {
        return jsonResponse_({ ok: false, error: 'Name, mobile, and delivery address are required.' });
      }

      var productsList = sheetToObjects_(ss.getSheetByName(SHEETS.PRODUCTS));
      var productMap = {};
      productsList.forEach(function (p) {
        productMap[String(p.Product_ID)] = p;
      });

      var subtotal = 0;
      var normalizedItems = [];
      for (var k = 0; k < itemsInput.length; k++) {
        var reqItem = itemsInput[k];
        var prod = productMap[String(reqItem.Product_ID)];
        var qty = Math.max(1, Math.min(50, Number(reqItem.Quantity || 1)));
        if (!prod) {
          return jsonResponse_({ ok: false, error: 'Product not found: ' + reqItem.Product_ID });
        }
        if (String(prod.Availability) !== 'Available') {
          return jsonResponse_({ ok: false, error: prod.Product_Name + ' is out of stock.' });
        }
        var unitPrice = Number(prod.Discount_Price || prod.Price);
        var lineTotal = unitPrice * qty;
        subtotal += lineTotal;
        normalizedItems.push({
          Product_ID: prod.Product_ID,
          Product_Name: prod.Product_Name,
          Quantity: qty,
          Unit_Price: unitPrice,
          Total_Price: lineTotal,
        });
      }

      var discount = 0;
      var couponCode = String(body.couponCode || '').trim().toUpperCase();
      if (couponCode) {
        var couponRes = validateCouponInternal_(ss, couponCode, subtotal);
        if (couponRes.ok) discount = couponRes.discount;
      }

      var settingsRows = sheetToObjects_(ss.getSheetByName(SHEETS.RESTAURANT_SETTINGS));
      var settingsMap = {};
      settingsRows.forEach(function (r) {
        settingsMap[r.Setting_Key] = r.Setting_Value;
      });
      var baseDelivery = Number(settingsMap.Delivery_Charge || 49);
      var threshold = Number(settingsMap.Free_Delivery_Threshold || 799);
      var deliveryCharge = subtotal >= threshold ? 0 : baseDelivery;
      var totalAmount = Math.max(0, subtotal - discount + deliveryCharge);

      var paymentMethod = body.paymentMethod === 'UPI' ? 'UPI' : 'Cash on Delivery';
      var paymentStatus =
        paymentMethod === 'UPI' ? 'Awaiting Verification' : 'Pending (COD)';
      var txRef = String(body.transactionRef || '').trim();
      if (paymentMethod === 'UPI' && (!txRef || txRef.length < 8)) {
        return jsonResponse_({
          ok: false,
          error: 'Valid UPI Transaction Reference (UTR) is required for verification.',
        });
      }

      var orderId = 'RT-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000);
      var nowIso = new Date().toISOString();
      var customerId = String(body.customerId || 'GUEST');

      ss.getSheetByName(SHEETS.ORDERS).appendRow([
        orderId,
        customerId,
        custName,
        mobile,
        address,
        subtotal,
        discount,
        deliveryCharge,
        totalAmount,
        paymentMethod,
        paymentStatus,
        'Order Received',
        nowIso,
      ]);

      var itemsSheet = ss.getSheetByName(SHEETS.ORDER_ITEMS);
      normalizedItems.forEach(function (ni, idx) {
        itemsSheet.appendRow([
          'ITM-' + Date.now() + '-' + idx,
          orderId,
          ni.Product_ID,
          ni.Product_Name,
          ni.Quantity,
          ni.Unit_Price,
          ni.Total_Price,
        ]);
      });

      ss.getSheetByName(SHEETS.PAYMENTS).appendRow([
        'PAY-' + Date.now(),
        orderId,
        customerId,
        totalAmount,
        paymentMethod,
        txRef || 'COD',
        paymentStatus,
        nowIso,
      ]);

      return jsonResponse_({
        ok: true,
        order: {
          Order_ID: orderId,
          Customer_ID: customerId,
          Customer_Name: custName,
          Mobile: mobile,
          Delivery_Address: address,
          Subtotal: subtotal,
          Discount: discount,
          Delivery_Charge: deliveryCharge,
          Total_Amount: totalAmount,
          Payment_Method: paymentMethod,
          Payment_Status: paymentStatus,
          Order_Status: 'Order Received',
          Order_Date: nowIso,
          Items: normalizedItems,
        },
      });
    }

    // --- CONTACT & NEWSLETTER ---
    if (action === 'submitContactMessage') {
      var msgId = 'MSG-' + Date.now();
      ss.getSheetByName(SHEETS.CONTACT_MESSAGES).appendRow([
        msgId,
        String(body.name || ''),
        String(body.email || ''),
        String(body.mobile || ''),
        String(body.subject || ''),
        String(body.message || ''),
        new Date().toISOString(),
        'New',
      ]);
      return jsonResponse_({ ok: true, messageId: msgId });
    }

    if (action === 'subscribeNewsletter') {
      var subEmail = String(body.email || '').trim().toLowerCase();
      if (!subEmail) return jsonResponse_({ ok: false, error: 'Email required.' });
      ss.getSheetByName(SHEETS.NEWSLETTER).appendRow([subEmail, new Date().toISOString()]);
      return jsonResponse_({ ok: true });
    }

    // --- ADMIN LOGIN ---
    if (action === 'adminLogin') {
      var props = PropertiesService.getScriptProperties();
      var adminEmail = String(props.getProperty('ADMIN_EMAIL') || '').toLowerCase();
      var adminSalt = String(props.getProperty('ADMIN_SALT') || '');
      var adminHash = String(props.getProperty('ADMIN_PASSWORD_HASH') || '');
      if (!adminEmail || !adminHash) {
        return jsonResponse_({
          ok: false,
          error: 'Admin credentials not configured in Apps Script Properties. Run setAdminCredentials() first.',
        });
      }
      var reqEmail = String(body.email || '').trim().toLowerCase();
      var reqPass = String(body.password || '');
      if (reqEmail !== adminEmail || hashPassword_(reqPass, adminSalt) !== adminHash) {
        return jsonResponse_({ ok: false, error: 'Invalid administrator credentials.' });
      }
      var adminToken = createToken_('adm', { role: 'admin', email: adminEmail });
      return jsonResponse_({ ok: true, token: adminToken, email: adminEmail });
    }

    // --- PROTECTED ADMIN ROUTES ---
    var adminSession = verifyAdminToken_(body.adminToken);
    if (!adminSession) {
      return jsonResponse_({ ok: false, error: 'Unauthorized: Valid admin session required.' });
    }

    if (action === 'adminDashboard') {
      return jsonResponse_({
        ok: true,
        orders: sheetToObjects_(ss.getSheetByName(SHEETS.ORDERS)),
        orderItems: sheetToObjects_(ss.getSheetByName(SHEETS.ORDER_ITEMS)),
        customers: sheetToObjects_(ss.getSheetByName(SHEETS.CUSTOMERS)),
        products: sheetToObjects_(ss.getSheetByName(SHEETS.PRODUCTS)),
        categories: sheetToObjects_(ss.getSheetByName(SHEETS.CATEGORIES)),
        coupons: sheetToObjects_(ss.getSheetByName(SHEETS.COUPONS)),
        messages: sheetToObjects_(ss.getSheetByName(SHEETS.CONTACT_MESSAGES)),
        payments: sheetToObjects_(ss.getSheetByName(SHEETS.PAYMENTS)),
      });
    }

    if (action === 'adminUpdateOrderStatus') {
      var targetOrderId = String(body.orderId || '');
      var newStatus = String(body.orderStatus || '');
      var oSheet = ss.getSheetByName(SHEETS.ORDERS);
      var oData = oSheet.getDataRange().getValues();
      for (var r = 1; r < oData.length; r++) {
        if (String(oData[r][0]) === targetOrderId) {
          oSheet.getRange(r + 1, 12).setValue(newStatus);
          return jsonResponse_({ ok: true });
        }
      }
      return jsonResponse_({ ok: false, error: 'Order not found.' });
    }

    if (action === 'adminVerifyPayment') {
      var pOrderId = String(body.orderId || '');
      var pStatus = String(body.paymentStatus || 'Verified & Paid');
      var ordSheet = ss.getSheetByName(SHEETS.ORDERS);
      var ordRows = ordSheet.getDataRange().getValues();
      for (var orIdx = 1; orIdx < ordRows.length; orIdx++) {
        if (String(ordRows[orIdx][0]) === pOrderId) {
          ordSheet.getRange(orIdx + 1, 11).setValue(pStatus);
        }
      }
      var paySheet = ss.getSheetByName(SHEETS.PAYMENTS);
      var payRows = paySheet.getDataRange().getValues();
      for (var pyIdx = 1; pyIdx < payRows.length; pyIdx++) {
        if (String(payRows[pyIdx][1]) === pOrderId) {
          paySheet.getRange(pyIdx + 1, 7).setValue(pStatus);
        }
      }
      return jsonResponse_({ ok: true });
    }

    if (action === 'adminSaveProduct') {
      var prod = body.product;
      var pSheet2 = ss.getSheetByName(SHEETS.PRODUCTS);
      var pValues = pSheet2.getDataRange().getValues();
      var rowPayload = [
        prod.Product_ID,
        prod.Product_Name,
        prod.Category,
        prod.Description,
        Number(prod.Price),
        Number(prod.Discount_Price),
        prod.Image_URL || '',
        prod.Food_Type,
        Number(prod.Rating || 4.8),
        prod.Availability || 'Available',
        Number(prod.Popularity || 80),
      ];
      for (var pr = 1; pr < pValues.length; pr++) {
        if (String(pValues[pr][0]) === String(prod.Product_ID)) {
          pSheet2.getRange(pr + 1, 1, 1, rowPayload.length).setValues([rowPayload]);
          return jsonResponse_({ ok: true });
        }
      }
      pSheet2.appendRow(rowPayload);
      return jsonResponse_({ ok: true });
    }

    if (action === 'adminDeleteProduct') {
      var delId = String(body.productId || '');
      var delSheet = ss.getSheetByName(SHEETS.PRODUCTS);
      var delRows = delSheet.getDataRange().getValues();
      for (var d = 1; d < delRows.length; d++) {
        if (String(delRows[d][0]) === delId) {
          delSheet.deleteRow(d + 1);
          return jsonResponse_({ ok: true });
        }
      }
      return jsonResponse_({ ok: false, error: 'Product not found.' });
    }

    return jsonResponse_({ ok: false, error: 'Unknown POST action: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || String(err) });
  }
}
