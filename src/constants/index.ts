export const API_BASE_URL = 'http://10.0.2.2:8080/api'; // Android emulator → localhost

export const COLORS = {
  primary: '#0C831F',      // Blinkit green
  primaryDark: '#0A6B19',
  primaryLight: '#E8F5E9',
  secondary: '#F8C300',    // Blinkit yellow
  accent: '#FF6B35',
  background: '#F5F5F5',
  white: '#FFFFFF',
  black: '#1A1A1A',
  gray: '#9E9E9E',
  lightGray: '#EEEEEE',
  darkGray: '#616161',
  danger: '#E53935',
  success: '#2E7D32',
  warning: '#F57C00',
  textPrimary: '#1A1A1A',
  textSecondary: '#616161',
  textMuted: '#9E9E9E',
  border: '#E0E0E0',
  cardBackground: '#FFFFFF',
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
};

export const ORDER_STATUS_STEPS: Record<string, number> = {
  PLACED: 0,
  CONFIRMED: 1,
  PACKING: 2,
  OUT_FOR_DELIVERY: 3,
  DELIVERED: 4,
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  PLACED: 'Order Placed',
  CONFIRMED: 'Confirmed',
  PACKING: 'Packing',
  PREPARING: 'Preparing',
  OUT_FOR_DELIVERY: 'On the Way',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export const DELIVERY_FEE = 20;
export const FREE_DELIVERY_THRESHOLD = 199;
