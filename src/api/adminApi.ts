import client from './client';
import {ApiResponse, Order, Product, Category, User} from '../types';

export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  totalUsers: number;
  totalProducts: number;
  pendingOrders: number;
  todayOrders: number;
  todayRevenue: number;
}

export interface ProductRequest {
  name: string;
  description?: string;
  price: number;
  mrp?: number;
  categoryId: number;
  brand?: string;
  unit?: string;
  imageUrl?: string;
  isActive?: boolean;
}

export interface CategoryRequest {
  name: string;
  description?: string;
  imageUrl?: string;
}

export const adminApi = {
  getDashboard: () =>
    client.get<ApiResponse<DashboardStats>>('/admin/dashboard'),

  // Orders
  getAllOrders: () =>
    client.get<ApiResponse<Order[]>>('/admin/orders'),

  updateOrderStatus: (orderId: number, status: string) =>
    client.put<ApiResponse<Order>>(`/admin/orders/${orderId}/status`, {status}),

  // Products
  getAllProducts: () =>
    client.get<ApiResponse<Product[]>>('/admin/products'),

  createProduct: (data: ProductRequest) =>
    client.post<ApiResponse<Product>>('/admin/products', data),

  updateProduct: (productId: number, data: Partial<ProductRequest>) =>
    client.put<ApiResponse<Product>>(`/admin/products/${productId}`, data),

  deleteProduct: (productId: number) =>
    client.delete<ApiResponse<void>>(`/admin/products/${productId}`),

  // Categories
  getAllCategories: () =>
    client.get<ApiResponse<Category[]>>('/admin/categories'),

  createCategory: (data: CategoryRequest) =>
    client.post<ApiResponse<Category>>('/admin/categories', data),

  updateCategory: (categoryId: number, data: CategoryRequest) =>
    client.put<ApiResponse<Category>>(`/admin/categories/${categoryId}`, data),

  deleteCategory: (categoryId: number) =>
    client.delete<ApiResponse<void>>(`/admin/categories/${categoryId}`),

  // Users
  getAllUsers: () =>
    client.get<ApiResponse<User[]>>('/admin/users'),

  // Inventory
  getInventory: () =>
    client.get<ApiResponse<any[]>>('/admin/inventory'),

  updateInventory: (inventoryId: number, quantity: number) =>
    client.put<ApiResponse<any>>(`/admin/inventory/${inventoryId}`, {quantity}),
};
