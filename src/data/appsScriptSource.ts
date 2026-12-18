export const SHEET_SCHEMAS = [
  {
    name: 'Products',
    headers: [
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
    ],
  },
  {
    name: 'Categories',
    headers: [
      'Category_ID',
      'Category_Name',
      'Description',
      'Image_URL',
      'Display_Order',
      'Status',
    ],
  },
  {
    name: 'Customers',
    headers: [
      'Customer_ID',
      'Name',
      'Email',
      'Mobile',
      'Address',
      'Registration_Date',
    ],
  },
  {
    name: 'Orders',
    headers: [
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
    ],
  },
  {
    name: 'Order_Items',
    headers: [
      'Item_ID',
      'Order_ID',
      'Product_ID',
      'Product_Name',
      'Quantity',
      'Unit_Price',
      'Total_Price',
    ],
  },
  {
    name: 'Payments',
    headers: [
      'Payment_ID',
      'Order_ID',
      'Customer_ID',
      'Amount',
      'Payment_Method',
      'Transaction_Ref',
      'Payment_Status',
      'Payment_Date',
    ],
  },
  {
    name: 'Coupons',
    headers: [
      'Coupon_Code',
      'Discount_Type',
      'Discount_Value',
      'Minimum_Order',
      'Expiry_Date',
      'Status',
    ],
  },
  {
    name: 'Contact_Messages',
    headers: [
      'Message_ID',
      'Name',
      'Email',
      'Mobile',
      'Subject',
      'Message',
      'Created_At',
      'Status',
    ],
  },
  {
    name: 'Restaurant_Settings',
    headers: ['Setting_Key', 'Setting_Value', 'Updated_At'],
  },
];

export const APPS_SCRIPT_CODE = `// ROYAL TASTE – Google Apps Script Backend (Code.gs)
// Paste this into Extensions -> Apps Script in your Google Sheet,
// run setupDatabase() once, call setAdminCredentials('admin@example.com', 'YourStrongPass'),
// and Deploy -> New deployment -> Web App (Execute as: Me, Access: Anyone).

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
  NEWSLETTER: 'Newsletter_Subscribers'
};

function getSpreadsheet_() {
  var props = PropertiesService.getScriptProperties();
  var sheetId = props.getProperty('SPREADSHEET_ID');
  return sheetId ? SpreadsheetApp.openById(sheetId.trim()) : SpreadsheetApp.getActiveSpreadsheet();
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

function hashPassword_(password, salt) {
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + password, Utilities.Charset.UTF_8);
  return digest.map(function (b) { var v = (b < 0 ? b + 256 : b).toString(16); return v.length === 1 ? '0' + v : v; }).join('');
}

function setAdminCredentials(email, password) {
  var salt = Utilities.getUuid().replace(/-/g, '');
  var hash = hashPassword_(String(password), salt);
  PropertiesService.getScriptProperties().setProperties({
    ADMIN_EMAIL: String(email).trim().toLowerCase(),
    ADMIN_SALT: salt,
    ADMIN_PASSWORD_HASH: hash
  });
}

function setupDatabase() {
  var ss = getSpreadsheet_();
  var ensure = function (name, headers) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.appendRow(headers);
      sh.getRange(1, 1, 1, headers.length).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
    return sh;
  };
  ensure(SHEETS.PRODUCTS, ['Product_ID','Product_Name','Category','Description','Price','Discount_Price','Image_URL','Food_Type','Rating','Availability','Popularity']);
  ensure(SHEETS.CATEGORIES, ['Category_ID','Category_Name','Description','Image_URL','Display_Order','Status']);
  ensure(SHEETS.CUSTOMERS, ['Customer_ID','Name','Email','Mobile','Address','Registration_Date']);
  ensure(SHEETS.CUSTOMER_AUTH, ['Customer_ID','Email','Salt','Password_Hash','Updated_At']);
  ensure(SHEETS.ORDERS, ['Order_ID','Customer_ID','Customer_Name','Mobile','Delivery_Address','Subtotal','Discount','Delivery_Charge','Total_Amount','Payment_Method','Payment_Status','Order_Status','Order_Date']);
  ensure(SHEETS.ORDER_ITEMS, ['Item_ID','Order_ID','Product_ID','Product_Name','Quantity','Unit_Price','Total_Price']);
  ensure(SHEETS.PAYMENTS, ['Payment_ID','Order_ID','Customer_ID','Amount','Payment_Method','Transaction_Ref','Payment_Status','Payment_Date']);
  ensure(SHEETS.COUPONS, ['Coupon_Code','Discount_Type','Discount_Value','Minimum_Order','Expiry_Date','Status']);
  ensure(SHEETS.CONTACT_MESSAGES, ['Message_ID','Name','Email','Mobile','Subject','Message','Created_At','Status']);
  ensure(SHEETS.RESTAURANT_SETTINGS, ['Setting_Key','Setting_Value','Updated_At']);
  ensure(SHEETS.NEWSLETTER, ['Email','Subscribed_At']);
}
// See /google-apps-script/Code.gs in the project workspace for full doGet/doPost implementation.`;
