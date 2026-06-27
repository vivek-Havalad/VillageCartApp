import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {orderApi, PlaceOrderRequest} from '../../api/orderApi';
import {OrderState} from '../../types';

const initialState: OrderState = {
  orders: [],
  currentOrder: null,
  isLoading: false,
  error: null,
};

export const placeOrder = createAsyncThunk(
  'orders/place',
  async (data: PlaceOrderRequest, {rejectWithValue}) => {
    try {
      const res = await orderApi.placeOrder(data);
      return res.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to place order');
    }
  },
);

export const fetchMyOrders = createAsyncThunk(
  'orders/fetchMy',
  async (_, {rejectWithValue}) => {
    try {
      const res = await orderApi.getMyOrders();
      return res.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load orders');
    }
  },
);

export const fetchOrderById = createAsyncThunk(
  'orders/fetchById',
  async (orderId: number, {rejectWithValue}) => {
    try {
      const res = await orderApi.getOrderById(orderId);
      return res.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load order');
    }
  },
);

export const cancelOrder = createAsyncThunk(
  'orders/cancel',
  async (orderId: number, {rejectWithValue}) => {
    try {
      const res = await orderApi.cancelOrder(orderId);
      return res.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to cancel order');
    }
  },
);

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearCurrentOrder: state => {
      state.currentOrder = null;
    },
    clearError: state => {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(placeOrder.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentOrder = action.payload;
        state.orders = [action.payload, ...state.orders];
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchMyOrders.pending, state => {
        state.isLoading = true;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload;
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.currentOrder = action.payload;
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.currentOrder = action.payload;
        const idx = state.orders.findIndex(o => o.orderId === action.payload.orderId);
        if (idx !== -1) {
          state.orders[idx] = action.payload;
        }
      });
  },
});

export const {clearCurrentOrder, clearError} = orderSlice.actions;
export default orderSlice.reducer;
