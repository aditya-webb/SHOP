export interface Review {
  id: string;
  productId: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  discount: number;
  category: "Electronics" | "Fashion" | "Shoes" | "Watches" | "Beauty" | "Home Decor";
  stock: number;
  ratingValue: number;
  ratingCount: number;
  reviews: Review[];
  createdAt: string;
}

export interface CartItem {
  productId: string;
  title: string;
  price: number; // original price
  discount: number;
  image: string;
  quantity: number;
  stock: number;
}

export interface ShippingInfo {
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number; // final calculated price after discount
  image: string;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  user: {
    name: string;
    email: string;
  };
  products: OrderItem[];
  payment: {
    method: "Razorpay" | "Stripe" | "Cash on Delivery";
    status: "Pending" | "Paid" | "Failed";
    id?: string;
  };
  shipping: ShippingInfo;
  status: "Placed" | "Processing" | "Shipped" | "Out for Delivery" | "Delivered";
  subtotal: number;
  tax: number;
  shippingFee: number;
  discountAmount: number;
  total: number;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
  wishlist: string[];
}

export interface AuthState {
  token: string | null;
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
}

export interface AdminStats {
  totalRevenue: number;
  totalOrders: number;
  customersCount: number;
  lowStockCount: number;
  lowStockAlerts: { id: string; title: string; stock: number }[];
  monthlySales: { month: string; sales: number }[];
  categoryDistribution: { name: string; count: number }[];
  topSelling: { id: string; title: string; price: number; stock: number; rating: number }[];
}
