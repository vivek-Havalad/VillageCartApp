export interface User {
  userId: number;
  name: string;
  phone: string;
  email?: string;
  role: 'USER' | 'ADMIN' | 'DELIVERY_PARTNER';
  isActive: boolean;
  createdAt: string;
}

export interface Category {
  categoryId: number;
  name: string;
  description?: string;
  imageUrl?: string;
}

export interface Product {
  productId: number;
  name: string;
  description?: string;
  price: number;
  mrp?: number;
  imageUrl?: string;
  category: Category;
  brand?: string;
  unit?: string;
  isActive: boolean;
  averageRating?: number;
  reviewCount?: number;
}

export interface CartItem {
  cartItemId: number;
  productId: number;
  productName: string;
  price: number;
  quantity: number;
  itemTotal: number;
}

export interface Cart {
  cartId: number;
  userId: number;
  items: CartItem[];
  subTotal: number;
  itemCount: number;
}

export interface Address {
  addressId: number;
  userId: number;
  houseNumber: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  isDefault: boolean;
  label?: string;
}

export interface OrderItem {
  orderItemId: number;
  product: Product;
  quantity: number;
  price: number;
  totalPrice: number;
}

export type OrderStatus =
  | 'PENDING'
  | 'PLACED'
  | 'CONFIRMED'
  | 'PACKING'
  | 'PREPARING'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED';

export interface Order {
  orderId: number;
  user: User;
  address: Address;
  orderItems: OrderItem[];
  totalAmount: number;
  deliveryFee: number;
  discount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  couponCode?: string;
}

export interface Coupon {
  couponId: number;
  code: string;
  description?: string;
  discountType: 'FLAT' | 'PERCENTAGE';
  discountValue: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  isActive: boolean;
  expiryDate: string;
}

export interface Notification {
  notificationId: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

export interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  error: string | null;
}

export interface ProductState {
  products: Product[];
  categories: Category[];
  selectedProduct: Product | null;
  isLoading: boolean;
  error: string | null;
  searchResults: Product[];
}

export interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  isLoading: boolean;
  error: string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
