import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StatusBar,
  TextInput,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../utils/hooks';
import {fetchCart, updateCartItem, removeFromCart} from '../../store/slices/cartSlice';
import {COLORS, DELIVERY_FEE, FREE_DELIVERY_THRESHOLD} from '../../constants';
import {CartItem} from '../../types';

type NavProp = NativeStackNavigationProp<any>;

export default function CartScreen() {
  const navigation = useNavigation<NavProp>();
  const dispatch = useAppDispatch();
  const {cart, isLoading} = useAppSelector(state => state.cart);
  const [coupon, setCoupon] = useState('');

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const handleRemove = (productId: number) => {
    Alert.alert('Remove Item', 'Remove this item from cart?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Remove', style: 'destructive', onPress: () => dispatch(removeFromCart(productId))},
    ]);
  };

  const handleQuantityChange = (productId: number, qty: number) => {
    if (qty === 0) {
      dispatch(removeFromCart(productId));
    } else {
      dispatch(updateCartItem({productId, quantity: qty}));
    }
  };

  const totalAmount = cart?.subTotal ?? 0;
  const actualDeliveryFee = totalAmount >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const grandTotal = totalAmount + actualDeliveryFee;

  const renderItem = ({item}: {item: CartItem}) => (
    <View style={styles.cartItem}>
      <View style={styles.itemImageBox}>
        <Text style={styles.itemEmoji}>🛍️</Text>
      </View>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName} numberOfLines={2}>{item.productName}</Text>
        <Text style={styles.itemPrice}>₹{item.price} × {item.quantity}</Text>
      </View>
      <View style={styles.itemRight}>
        <TouchableOpacity onPress={() => handleRemove(item.productId)}>
          <Text style={styles.removeIcon}>🗑️</Text>
        </TouchableOpacity>
        <View style={styles.qtyRow}>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => handleQuantityChange(item.productId, item.quantity - 1)}>
            <Text style={styles.qtyBtnText}>−</Text>
          </TouchableOpacity>
          <Text style={styles.qtyText}>{item.quantity}</Text>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => handleQuantityChange(item.productId, item.quantity + 1)}>
            <Text style={styles.qtyBtnText}>+</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.itemTotal}>₹{item.itemTotal}</Text>
      </View>
    </View>
  );

  if (isLoading && !cart) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Cart</Text>
        </View>
        <View style={styles.emptyBody}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>Add items to start shopping</Text>
          <TouchableOpacity
            style={styles.shopBtn}
            onPress={() => navigation.navigate('HomeTab')}>
            <Text style={styles.shopBtnText}>Browse Products</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Cart</Text>
        <Text style={styles.itemCount}>{cart.itemCount} items</Text>
      </View>

      {totalAmount < FREE_DELIVERY_THRESHOLD && (
        <View style={styles.freeDeliveryBanner}>
          <Text style={styles.freeDeliveryText}>
            Add items worth{' '}
            <Text style={styles.freeDeliveryAmount}>
              ₹{FREE_DELIVERY_THRESHOLD - totalAmount}
            </Text>{' '}
            more for free delivery!
          </Text>
        </View>
      )}

      <FlatList
        data={cart.items}
        keyExtractor={item => item.cartItemId.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          <View>
            {/* Coupon */}
            <View style={styles.couponBox}>
              <TextInput
                style={styles.couponInput}
                placeholder="Enter coupon code"
                placeholderTextColor={COLORS.gray}
                value={coupon}
                onChangeText={setCoupon}
                autoCapitalize="characters"
              />
              <TouchableOpacity style={styles.applyBtn}>
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>

            {/* Bill Summary */}
            <View style={styles.billBox}>
              <Text style={styles.billTitle}>Bill Summary</Text>
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Item Total</Text>
                <Text style={styles.billValue}>₹{totalAmount}</Text>
              </View>
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Delivery Fee</Text>
                <View style={styles.deliveryFeeRow}>
                  {actualDeliveryFee === 0 ? (
                    <>
                      <Text style={styles.strikeThrough}>₹{DELIVERY_FEE}</Text>
                      <Text style={styles.freeText}>FREE</Text>
                    </>
                  ) : (
                    <Text style={styles.billValue}>₹{actualDeliveryFee}</Text>
                  )}
                </View>
              </View>
              <View style={styles.billDivider} />
              <View style={styles.billRow}>
                <Text style={styles.grandTotalLabel}>Grand Total</Text>
                <Text style={styles.grandTotalValue}>₹{grandTotal}</Text>
              </View>
            </View>
          </View>
        }
      />

      <View style={styles.checkoutBar}>
        <View>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalAmount}>₹{grandTotal}</Text>
        </View>
        <TouchableOpacity
          style={styles.checkoutBtn}
          onPress={() => navigation.navigate('Checkout')}>
          <Text style={styles.checkoutBtnText}>Proceed to Checkout →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  emptyContainer: {flex: 1, backgroundColor: COLORS.white},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {fontSize: 20, fontWeight: '800', color: COLORS.textPrimary},
  itemCount: {fontSize: 14, color: COLORS.textSecondary, fontWeight: '500'},
  emptyBody: {flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32},
  emptyEmoji: {fontSize: 72, marginBottom: 16},
  emptyTitle: {fontSize: 20, fontWeight: '700', color: COLORS.textPrimary},
  emptySubtitle: {fontSize: 14, color: COLORS.textSecondary, marginTop: 6},
  shopBtn: {
    marginTop: 24,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  shopBtnText: {color: COLORS.white, fontSize: 15, fontWeight: '700'},
  freeDeliveryBanner: {
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  freeDeliveryText: {fontSize: 12, color: COLORS.textPrimary, textAlign: 'center'},
  freeDeliveryAmount: {fontWeight: '800', color: COLORS.primary},
  list: {paddingBottom: 20},
  cartItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: 14,
    marginBottom: 1,
    alignItems: 'center',
  },
  itemImageBox: {
    width: 64,
    height: 64,
    backgroundColor: COLORS.lightGray,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemEmoji: {fontSize: 28},
  itemInfo: {flex: 1},
  itemName: {fontSize: 14, fontWeight: '600', color: COLORS.textPrimary},
  itemUnit: {fontSize: 11, color: COLORS.gray, marginTop: 2},
  itemPrice: {fontSize: 13, color: COLORS.textSecondary, marginTop: 4},
  itemRight: {alignItems: 'center', gap: 6},
  removeIcon: {fontSize: 18},
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    overflow: 'hidden',
  },
  qtyBtn: {paddingHorizontal: 10, paddingVertical: 5},
  qtyBtnText: {fontSize: 18, color: COLORS.white, fontWeight: '700'},
  qtyText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.white,
    paddingHorizontal: 6,
    minWidth: 24,
    textAlign: 'center',
  },
  itemTotal: {fontSize: 14, fontWeight: '800', color: COLORS.textPrimary},
  couponBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    marginTop: 8,
    padding: 14,
    gap: 10,
  },
  couponInput: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  applyBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  applyBtnText: {color: COLORS.white, fontWeight: '700', fontSize: 14},
  billBox: {
    backgroundColor: COLORS.white,
    marginTop: 8,
    padding: 16,
  },
  billTitle: {fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 12},
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  billLabel: {fontSize: 14, color: COLORS.textSecondary},
  billValue: {fontSize: 14, fontWeight: '600', color: COLORS.textPrimary},
  deliveryFeeRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  strikeThrough: {fontSize: 13, color: COLORS.gray, textDecorationLine: 'line-through'},
  freeText: {fontSize: 13, color: COLORS.primary, fontWeight: '700'},
  billDivider: {height: 1, backgroundColor: COLORS.border, marginVertical: 8},
  grandTotalLabel: {fontSize: 15, fontWeight: '800', color: COLORS.textPrimary},
  grandTotalValue: {fontSize: 16, fontWeight: '900', color: COLORS.textPrimary},
  checkoutBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    elevation: 8,
  },
  totalLabel: {fontSize: 12, color: COLORS.textSecondary},
  totalAmount: {fontSize: 18, fontWeight: '800', color: COLORS.textPrimary},
  checkoutBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 14,
  },
  checkoutBtnText: {color: COLORS.white, fontSize: 15, fontWeight: '700'},
});
