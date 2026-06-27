import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../utils/hooks';
import {placeOrder} from '../../store/slices/orderSlice';
import {clearCartState} from '../../store/slices/cartSlice';
import {addressApi} from '../../api/addressApi';
import {COLORS, DELIVERY_FEE, FREE_DELIVERY_THRESHOLD} from '../../constants';
import {Address} from '../../types';

type NavProp = NativeStackNavigationProp<any>;

export default function CheckoutScreen() {
  const navigation = useNavigation<NavProp>();
  const dispatch = useAppDispatch();
  const {cart} = useAppSelector(state => state.cart);
  const {isLoading} = useAppSelector(state => state.orders);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'ONLINE'>('COD');
  const [loadingAddresses, setLoadingAddresses] = useState(true);

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      const res = await addressApi.getAll();
      const addrs = res.data.data;
      setAddresses(addrs);
      const def = addrs.find(a => a.isDefault);
      if (def) {
        setSelectedAddressId(def.addressId);
      } else if (addrs.length > 0) {
        setSelectedAddressId(addrs[0].addressId);
      }
    } catch {
      Alert.alert('Error', 'Failed to load addresses');
    } finally {
      setLoadingAddresses(false);
    }
  };

  const totalAmount = cart?.subTotal ?? 0;
  const deliveryFee = totalAmount >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const grandTotal = totalAmount + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      Alert.alert('Error', 'Please select a delivery address');
      return;
    }
    const result = await dispatch(
      placeOrder({addressId: selectedAddressId, paymentMethod}),
    );
    if (placeOrder.fulfilled.match(result)) {
      dispatch(clearCartState());
      navigation.replace('OrderTracking', {orderId: result.payload.orderId});
    } else {
      Alert.alert('Error', 'Failed to place order. Please try again.');
    }
  };

  if (loadingAddresses) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Delivery Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📍 Delivery Address</Text>
            <TouchableOpacity onPress={() => navigation.navigate('AddressManage')}>
              <Text style={styles.addLink}>+ Add New</Text>
            </TouchableOpacity>
          </View>

          {addresses.length === 0 ? (
            <TouchableOpacity
              style={styles.addAddressBtn}
              onPress={() => navigation.navigate('AddressManage')}>
              <Text style={styles.addAddressBtnText}>Add a delivery address</Text>
            </TouchableOpacity>
          ) : (
            addresses.map(addr => (
              <TouchableOpacity
                key={addr.addressId}
                style={[
                  styles.addressCard,
                  selectedAddressId === addr.addressId && styles.selectedAddress,
                ]}
                onPress={() => setSelectedAddressId(addr.addressId)}>
                <View style={styles.radioRow}>
                  <View
                    style={[
                      styles.radio,
                      selectedAddressId === addr.addressId && styles.radioSelected,
                    ]}
                  />
                  <View style={styles.addressInfo}>
                    {addr.label && (
                      <View style={styles.labelChip}>
                        <Text style={styles.labelText}>{addr.label}</Text>
                      </View>
                    )}
                    <Text style={styles.addressLine}>
                      {addr.houseNumber}, {addr.street}
                    </Text>
                    <Text style={styles.addressLine2}>
                      {addr.city}, {addr.state} - {addr.pincode}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🛒 Order Summary</Text>
          {cart?.items.map(item => (
            <View key={item.cartItemId} style={styles.orderItem}>
              <Text style={styles.orderItemName} numberOfLines={1}>
                {item.productName}
              </Text>
              <Text style={styles.orderItemQty}>x{item.quantity}</Text>
              <Text style={styles.orderItemPrice}>₹{item.itemTotal}</Text>
            </View>
          ))}
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💳 Payment Method</Text>
          {(['COD', 'ONLINE'] as const).map(method => (
            <TouchableOpacity
              key={method}
              style={[
                styles.paymentCard,
                paymentMethod === method && styles.selectedPayment,
              ]}
              onPress={() => setPaymentMethod(method)}>
              <View
                style={[
                  styles.radio,
                  paymentMethod === method && styles.radioSelected,
                ]}
              />
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentTitle}>
                  {method === 'COD' ? '💵 Cash on Delivery' : '📱 Online Payment'}
                </Text>
                <Text style={styles.paymentSubtitle}>
                  {method === 'COD'
                    ? 'Pay when your order arrives'
                    : 'UPI, Debit/Credit Card, Net Banking'}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Bill Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🧾 Bill Details</Text>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item Total</Text>
            <Text style={styles.billValue}>₹{totalAmount}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Fee</Text>
            <Text
              style={[
                styles.billValue,
                deliveryFee === 0 && styles.freeText,
              ]}>
              {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
            </Text>
          </View>
          <View style={styles.billDivider} />
          <View style={styles.billRow}>
            <Text style={styles.grandLabel}>Grand Total</Text>
            <Text style={styles.grandValue}>₹{grandTotal}</Text>
          </View>
        </View>

        <View style={{height: 100}} />
      </ScrollView>

      <View style={styles.placeOrderBar}>
        <View>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalAmount}>₹{grandTotal}</Text>
        </View>
        <TouchableOpacity
          style={[styles.placeOrderBtn, isLoading && styles.disabledBtn]}
          onPress={handlePlaceOrder}
          disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.placeOrderText}>Place Order</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  backBtn: {padding: 4},
  backText: {fontSize: 22, color: COLORS.textPrimary},
  headerTitle: {fontSize: 18, fontWeight: '700', color: COLORS.textPrimary},
  section: {
    backgroundColor: COLORS.white,
    marginTop: 8,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  addLink: {fontSize: 13, color: COLORS.primary, fontWeight: '600'},
  addAddressBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },
  addAddressBtnText: {color: COLORS.primary, fontWeight: '600'},
  addressCard: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  selectedAddress: {borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight},
  radioRow: {flexDirection: 'row', alignItems: 'flex-start', gap: 12},
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: COLORS.gray,
    marginTop: 2,
  },
  radioSelected: {borderColor: COLORS.primary, backgroundColor: COLORS.primary},
  addressInfo: {flex: 1},
  labelChip: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginBottom: 4,
  },
  labelText: {color: COLORS.white, fontSize: 10, fontWeight: '700'},
  addressLine: {fontSize: 14, fontWeight: '600', color: COLORS.textPrimary},
  addressLine2: {fontSize: 13, color: COLORS.textSecondary, marginTop: 2},
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  orderItemName: {flex: 1, fontSize: 13, color: COLORS.textPrimary},
  orderItemQty: {fontSize: 13, color: COLORS.gray, marginHorizontal: 10},
  orderItemPrice: {fontSize: 13, fontWeight: '600', color: COLORS.textPrimary},
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    gap: 12,
  },
  selectedPayment: {borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight},
  paymentInfo: {flex: 1},
  paymentTitle: {fontSize: 14, fontWeight: '600', color: COLORS.textPrimary},
  paymentSubtitle: {fontSize: 12, color: COLORS.textSecondary, marginTop: 2},
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  billLabel: {fontSize: 14, color: COLORS.textSecondary},
  billValue: {fontSize: 14, fontWeight: '600', color: COLORS.textPrimary},
  freeText: {color: COLORS.primary, fontWeight: '700'},
  billDivider: {height: 1, backgroundColor: COLORS.border, marginVertical: 8},
  grandLabel: {fontSize: 15, fontWeight: '800', color: COLORS.textPrimary},
  grandValue: {fontSize: 16, fontWeight: '900', color: COLORS.textPrimary},
  placeOrderBar: {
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
  placeOrderBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  disabledBtn: {opacity: 0.7},
  placeOrderText: {color: COLORS.white, fontSize: 15, fontWeight: '700'},
});
