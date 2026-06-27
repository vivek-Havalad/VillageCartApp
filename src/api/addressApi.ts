import client from './client';
import {ApiResponse, Address} from '../types';

export interface AddressRequest {
  houseNumber: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  label?: string;
  isDefault?: boolean;
}

export const addressApi = {
  getAll: () => client.get<ApiResponse<Address[]>>('/addresses'),

  add: (data: AddressRequest) =>
    client.post<ApiResponse<Address>>('/addresses', data),

  update: (addressId: number, data: AddressRequest) =>
    client.put<ApiResponse<Address>>(`/addresses/${addressId}`, data),

  delete: (addressId: number) =>
    client.delete<ApiResponse<void>>(`/addresses/${addressId}`),

  setDefault: (addressId: number) =>
    client.put<ApiResponse<Address>>(`/addresses/${addressId}/default`),
};
