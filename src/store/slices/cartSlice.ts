import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {cartApi} from '../../api/cartApi';
import {CartState} from '../../types';

const initialState: CartState = {
  cart: null,
  isLoading: false,
  error: null,
};

export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, {rejectWithValue}) => {
    try {
      const res = await cartApi.getCart();
      return res.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch cart');
    }
  },
);

export const addToCart = createAsyncThunk(
  'cart/addItem',
  async ({productId, quantity}: {productId: number; quantity: number}, {rejectWithValue}) => {
    try {
      const res = await cartApi.addItem(productId, quantity);
      return res.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to add item');
    }
  },
);

export const updateCartItem = createAsyncThunk(
  'cart/updateItem',
  async ({productId, quantity}: {productId: number; quantity: number}, {rejectWithValue}) => {
    try {
      const res = await cartApi.updateItem(productId, quantity);
      return res.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update item');
    }
  },
);

export const removeFromCart = createAsyncThunk(
  'cart/removeItem',
  async (productId: number, {rejectWithValue}) => {
    try {
      const res = await cartApi.removeItem(productId);
      return res.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to remove item');
    }
  },
);

export const clearCart = createAsyncThunk(
  'cart/clearCart',
  async (_, {rejectWithValue}) => {
    try {
      await cartApi.clearCart();
      return null;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to clear cart');
    }
  },
);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearCartState: state => {
      state.cart = null;
      state.error = null;
    },
  },
  extraReducers: builder => {
    const setLoading = (state: CartState) => {
      state.isLoading = true;
      state.error = null;
    };
    const setCart = (state: CartState, action: any) => {
      state.isLoading = false;
      state.cart = action.payload;
    };
    const setError = (state: CartState, action: any) => {
      state.isLoading = false;
      state.error = action.payload as string;
    };

    builder
      .addCase(fetchCart.pending, setLoading)
      .addCase(fetchCart.fulfilled, setCart)
      .addCase(fetchCart.rejected, setError)
      .addCase(addToCart.pending, setLoading)
      .addCase(addToCart.fulfilled, setCart)
      .addCase(addToCart.rejected, setError)
      .addCase(updateCartItem.pending, setLoading)
      .addCase(updateCartItem.fulfilled, setCart)
      .addCase(updateCartItem.rejected, setError)
      .addCase(removeFromCart.pending, setLoading)
      .addCase(removeFromCart.fulfilled, setCart)
      .addCase(removeFromCart.rejected, setError)
      .addCase(clearCart.fulfilled, state => {
        state.isLoading = false;
        state.cart = null;
      });
  },
});

export const {clearCartState} = cartSlice.actions;
export default cartSlice.reducer;
