import client from './client';
import {ApiResponse, Order} from '../types';

export interface PlaceOrderRequest {
  addressId: number;
  couponCode?: string;
  paymentMethod: 'COD' | 'ONLINE';
}

export const orderApi = {
  placeOrder: (data: PlaceOrderRequest) =>
    client.post<ApiResponse<Order>>('/orders', data),

  getMyOrders: () => client.get<ApiResponse<Order[]>>('/orders/my'),

  getOrderById: (orderId: number) =>
    client.get<ApiResponse<Order>>(`/orders/${orderId}`),

  cancelOrder: (orderId: number) =>
    client.put<ApiResponse<Order>>(`/orders/${orderId}/cancel`),
};
