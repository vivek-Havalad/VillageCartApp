import client from './client';
import {ApiResponse, Cart} from '../types';

export const cartApi = {
  getCart: () =>
    client.get<ApiResponse<Cart>>('/cart'),

  addItem: (productId: number, quantity: number) =>
    client.post<ApiResponse<Cart>>('/cart/items', null, {params: {productId, quantity}}),

  updateItem: (productId: number, quantity: number) =>
    client.put<ApiResponse<Cart>>(`/cart/items/${productId}`, null, {params: {quantity}}),

  removeItem: (productId: number) =>
    client.delete<ApiResponse<Cart>>(`/cart/items/${productId}`),

  clearCart: () =>
    client.delete<ApiResponse<void>>('/cart'),
};
