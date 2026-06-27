import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {authApi, LoginRequest, RegisterRequest} from '../../api/authApi';
import {AuthState, User} from '../../types';

const initialState: AuthState = {
  token: null,
  user: null,
  isLoading: false,
  error: null,
};

function base64Decode(str: string): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const lookup: Record<string, number> = {};
  for (let i = 0; i < chars.length; i++) {
    lookup[chars[i]] = i;
  }
  const clean = str.replace(/[^A-Za-z0-9+/]/g, '');
  let result = '';
  for (let i = 0; i < clean.length; i += 4) {
    const b0 = lookup[clean[i]] ?? 0;
    const b1 = lookup[clean[i + 1]] ?? 0;
    const b2 = lookup[clean[i + 2]] ?? 0;
    const b3 = lookup[clean[i + 3]] ?? 0;
    result += String.fromCharCode((b0 << 2) | (b1 >> 4));
    if (clean[i + 2]) result += String.fromCharCode(((b1 & 0xf) << 4) | (b2 >> 2));
    if (clean[i + 3]) result += String.fromCharCode(((b2 & 0x3) << 6) | b3);
  }
  return result;
}

function decodeJwtPayload(token: string): Record<string, any> | null {
  try {
    const base64 = token.split('.')[1];
    const normalized = base64.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(base64Decode(normalized));
  } catch {
    return null;
  }
}

function buildUser(data: any, token: string): User {
  // data is the flat AuthResponse from backend
  const jwtPayload = decodeJwtPayload(token);
  const role = data.role || jwtPayload?.role || 'USER';
  return {
    userId: data.userId,
    name: data.name,
    phone: data.phone,
    email: data.email,
    role: role as User['role'],
    isActive: true,
    createdAt: new Date().toISOString(),
  };
}

export const login = createAsyncThunk(
  'auth/login',
  async (data: LoginRequest, {rejectWithValue}) => {
    try {
      const res = await authApi.login(data);
      const responseData = res.data.data;
      const token = responseData.token;
      const user = buildUser(responseData, token);
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));
      return {token, user};
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Login failed');
    }
  },
);

export const register = createAsyncThunk(
  'auth/register',
  async (data: RegisterRequest, {rejectWithValue}) => {
    try {
      const res = await authApi.register(data);
      const responseData = res.data.data;
      const token = responseData.token;
      const user = buildUser(responseData, token);
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));
      return {token, user};
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Registration failed');
    }
  },
);

export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, {rejectWithValue}) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      if (!token || !userStr) {
        return rejectWithValue('No session');
      }
      let user = JSON.parse(userStr) as User;
      // Re-derive role from JWT in case it was missing when originally saved
      if (!user.role) {
        const jwtPayload = decodeJwtPayload(token);
        if (jwtPayload?.role) {
          user = {...user, role: jwtPayload.role as User['role']};
          await AsyncStorage.setItem('user', JSON.stringify(user));
        }
      }
      return {token, user};
    } catch {
      return rejectWithValue('Failed to restore session');
    }
  },
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await AsyncStorage.removeItem('token');
  await AsyncStorage.removeItem('user');
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: state => {
      state.error = null;
    },
    updateUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(login.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(register.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(restoreSession.pending, state => {
        state.isLoading = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(restoreSession.rejected, state => {
        state.isLoading = false;
        state.token = null;
        state.user = null;
      })
      .addCase(logout.fulfilled, state => {
        state.token = null;
        state.user = null;
      });
  },
});

export const {clearError, updateUser} = authSlice.actions;
export default authSlice.reducer;
