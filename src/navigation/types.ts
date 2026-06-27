export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  HomeMain: undefined;
  ProductList: {categoryId: number; categoryName: string};
  ProductDetail: {productId: number};
  Search: undefined;
};

export type OrdersStackParamList = {
  OrderHistory: undefined;
  OrderTracking: {orderId: number};
};

export type ProfileStackParamList = {
  ProfileMain: undefined;
  AddressManage: undefined;
  AddAddress: undefined;
};

export type CartStackParamList = {
  CartMain: undefined;
  Checkout: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  SearchTab: undefined;
  CartTab: undefined;
  OrdersTab: undefined;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};
