import client from './client';
import {ApiResponse, Product, Category} from '../types';

export const productApi = {
  getAll: (page = 0, size = 20) =>
    client.get<ApiResponse<Product[]>>(`/products?page=${page}&size=${size}`),

  getById: (productId: number) =>
    client.get<ApiResponse<Product>>(`/products/${productId}`),

  getByCategory: (categoryId: number) =>
    client.get<ApiResponse<Product[]>>(`/products/category/${categoryId}`),

  search: (query: string) =>
    client.get<ApiResponse<Product[]>>(`/products/search?query=${query}`),

  getCategories: () =>
    client.get<ApiResponse<Category[]>>('/categories'),
};
