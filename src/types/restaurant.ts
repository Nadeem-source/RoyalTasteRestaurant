export type FoodType = 'Veg' | 'Non-Veg';

export type AvailabilityStatus = 'Available' | 'Out of Stock';

export type OrderStatus =
  | 'Order Received'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'Cash on Delivery' | 'UPI';

export type PaymentStatus =
  | 'Pending (COD)'
  | 'Awaiting Verification'
  | 'Verified & Paid'
  | 'Failed';

export type AppPage =
  | 'home'
  | 'about'
  | 'menu'
  | 'categories'
  | 'offers'
  | 'order-online'
  | 'my-orders'
  | 'contact'
  | 'auth'
  | 'checkout'
  | 'admin'
  | 'integration';

export interface Product {
  Product_ID: string;
  Product_Name: string;
  Category: string;
  Description: string;
  Price: number;
  Discount_Price: number;
  Image_URL: string;
  Visual_Key: string;
  Food_Type: FoodType;
  Rating: number;
  Availability: AvailabilityStatus;
  Popularity: number;
  Is_Bestseller?: boolean;
  Is_Special_Offer?: boolean;
  Prep_Time?: string;
  Spice_Level?: 'Mild' | 'Medium' | 'Royal Spice' | 'Sweet' | 'Refreshing';
}

export interface Category {
  Category_ID: string;
  Category_Name: string;
  Description: string;
  Image_URL: string;
  Visual_Key: string;
  Display_Order: number;
  Status: 'Active' | 'Hidden';
}

export interface Customer {
  Customer_ID: string;
  Name: string;
  Email: string;
  Mobile: string;
  Address: string;
  Registration_Date: string;
}

export interface OrderItem {
  Item_ID: string;
  Order_ID: string;
  Product_ID: string;
  Product_Name: string;
  Quantity: number;
  Unit_Price: number;
  Total_Price: number;
}

export interface Order {
  Order_ID: string;
  Customer_ID: string;
  Customer_Name: string;
  Mobile: string;
  Email?: string;
  Delivery_Address: string;
  Landmark?: string;
  City?: string;
  Pincode?: string;
  Order_Notes?: string;
  Subtotal: number;
  Discount: number;
  Coupon_Code?: string;
  Delivery_Charge: number;
  Total_Amount: number;
  Payment_Method: PaymentMethod;
  Payment_Status: PaymentStatus;
  Transaction_Ref?: string;
  Order_Status: OrderStatus;
  Order_Date: string;
  Estimated_Delivery?: string;
  Items: OrderItem[];
}

export interface PaymentRecord {
  Payment_ID: string;
  Order_ID: string;
  Customer_ID: string;
  Amount: number;
  Payment_Method: PaymentMethod;
  Transaction_Ref: string;
  Payment_Status: PaymentStatus;
  Payment_Date: string;
}

export interface Coupon {
  Coupon_Code: string;
  Discount_Type: 'PERCENT' | 'FLAT';
  Discount_Value: number;
  Minimum_Order: number;
  Expiry_Date: string;
  Status: 'Active' | 'Inactive';
  Description?: string;
}

export interface ContactMessage {
  Message_ID: string;
  Name: string;
  Email: string;
  Mobile: string;
  Subject: string;
  Message: string;
  Created_At: string;
  Status: 'New' | 'Reviewed' | 'Resolved';
}

export interface RestaurantSettings {
  Restaurant_Name: string;
  Tagline: string;
  Address: string;
  City_Pincode: string;
  Phone: string;
  WhatsApp_Number: string;
  Email: string;
  Opening_Hours: string;
  Delivery_Charge: number;
  Free_Delivery_Threshold: number;
  Estimated_Delivery_Minutes: string;
  UPI_Enabled: boolean;
  UPI_VPA: string;
  UPI_Merchant_Name: string;
  Google_Maps_Embed_Note: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  organization: string;
  quote: string;
  beforeAfter: string;
  rating: number;
  image?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}
