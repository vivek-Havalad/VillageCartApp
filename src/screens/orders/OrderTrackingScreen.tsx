import React, {useEffect, useCallback} from 'react';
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
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../utils/hooks';
import {fetchOrderById, cancelOrder} from '../../store/slices/orderSlice';
import {COLORS, ORDER_STATUS_STEPS, ORDER_STATUS_LABELS} from '../../constants';
import {OrderStatus} from '../../types';

type NavProp = NativeStackNavigationProp<any>;
type RouteType = RouteProp<{OrderTracking: {orderId: number}}, 'OrderTracking'>;

const STATUS_STEPS: OrderStatus[] = [
  'PLACED',
  'CONFIRMED',
  'PACKING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];

const STATUS_ICONS: Record<string, string> = {
  PLACED: '📋',
  CONFIRMED: '✅',
  PACKING: '📦',
  OUT_FOR_DELIVERY: '🛵',
  DELIVERED: '🎉',
  CANCELLED: '❌',
};

export default function OrderTrackingScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteType>();
  const {orderId} = route.params;
  const dispatch = useAppDispatch();
  const {currentOrder, isLoading} = useAppSelector(state => state.orders);

  const load = useCallback(() => {
    dispatch(fetchOrderById(orderId));
  }, [orderId, dispatch]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, [load]);

  const handleCancel = () => {
    Alert.alert('Cancel Order', 'Are you sure you want to cancel this order?', [
      {text: 'No', style: 'cancel'},
      {
        text: 'Cancel Order',
        style: 'destructive',
        onPress: async () => {
          await dispatch(cancelOrder(orderId));
        },
      },
    ]);
  };

  if (isLoading && !currentOrder) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!currentOrder) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Order not found</Text>
      </View>
    );
  }

  const order = currentOrder;
  const isCancelled = order.status === 'CANCELLED';
  const currentStep = isCancelled ? -1 : ORDER_STATUS_STEPS[order.status] ?? 0;

  const eta =
    order.status === 'PLACED' || order.status === 'CONFIRMED'
      ? '20-25 min'
      : order.status === 'PACKING'
      ? '15-20 min'
      : order.status === 'OUT_FOR_DELIVERY'
      ? '5-10 min'
      : order.status === 'DELIVERED'
      ? 'Delivered!'
      : null;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order #{order.orderId}</Text>
        <TouchableOpacity onPress={load}>
          <Text style={styles.refreshIcon}>🔄</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ETA Card */}
        {!isCancelled && eta && (
          <View style={styles.etaCard}>
            <Text style={styles.etaEmoji}>{STATUS_ICONS[order.status]}</Text>
            <View style={styles.etaInfo}>
              <Text style={styles.etaTitle}>{ORDER_STATUS_LABELS[order.status]}</Text>
              {order.status !== 'DELIVERED' && (
                <Text style={styles.etaTime}>Arriving in {eta}</Text>
              )}
            </View>
          </View>
        )}

        {isCancelled && (
          <View style={[styles.etaCard, styles.cancelledCard]}>
            <Text style={styles.etaEmoji}>❌</Text>
            <View style={styles.etaInfo}>
              <Text style={styles.cancelledTitle}>Order Cancelled</Text>
              <Text style={styles.cancelledSub}>
                Refund will be processed if applicable
              </Text>
            </View>
          </View>
        )}

        {/* Progress Steps */}
        {!isCancelled && (
          <View style={styles.stepsCard}>
            {STATUS_STEPS.map((step, idx) => {
              const done = idx <= currentStep;
              const active = idx === currentStep;
              return (
                <View key={step} style={styles.stepRow}>
                  <View style={styles.stepLeft}>
                    <View
                      style={[
                        styles.stepDot,
                        done && styles.stepDotDone,
                        active && styles.stepDotActive,
                      ]}>
                      {done ? (
                        <Text style={styles.stepCheck}>✓</Text>
                      ) : (
                        <View style={styles.stepDotInner} />
                      )}
                    </View>
                    {idx < STATUS_STEPS.length - 1 && (
                      <View
                        style={[styles.stepLine, done && idx < currentStep && styles.stepLineDone]}
                      />
                    )}
                  </View>
                  <View style={styles.stepRight}>
                    <Text style={[styles.stepLabel, active && styles.stepLabelActive]}>
                      {STATUS_ICONS[step]} {ORDER_STATUS_LABELS[step]}
                    </Text>
                    {active && (
                      <Text style={styles.stepSub}>In progress...</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Order Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Items</Text>
          {order.orderItems.map(item => (
            <View key={item.orderItemId} style={styles.orderItem}>
              <Text style={styles.orderItemName} numberOfLines={1}>
                {item.product.name}
              </Text>
              <Text style={styles.orderItemQty}>x{item.quantity}</Text>
              <Text style={styles.orderItemPrice}>₹{item.totalPrice}</Text>
            </View>
          ))}
        </View>

        {/* Delivery Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Delivery Address</Text>
          <Text style={styles.addressText}>
            {order.address.houseNumber}, {order.address.street}
          </Text>
          <Text style={styles.addressText2}>
            {order.address.city}, {order.address.state} - {order.address.pincode}
          </Text>
        </View>

        {/* Bill */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🧾 Payment</Text>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Items Total</Text>
            <Text style={styles.billValue}>₹{order.totalAmount}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery</Text>
            <Text style={styles.billValue}>
              {order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`}
            </Text>
          </View>
          {order.discount > 0 && (
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Discount</Text>
              <Text style={[styles.billValue, styles.greenText]}>-₹{order.discount}</Text>
            </View>
          )}
          <View style={styles.billDivider} />
          <View style={styles.billRow}>
            <Text style={styles.grandLabel}>Total Paid</Text>
            <Text style={styles.grandValue}>
              ₹{order.totalAmount + order.deliveryFee - order.discount}
            </Text>
          </View>
          <View style={styles.paymentStatusRow}>
            <Text style={styles.paymentLabel}>Payment: </Text>
            <Text
              style={[
                styles.paymentStatus,
                order.paymentStatus === 'SUCCESS' && styles.successText,
                order.paymentStatus === 'FAILED' && styles.dangerText,
              ]}>
              {order.paymentStatus}
            </Text>
          </View>
        </View>

        {/* Cancel Button */}
        {(order.status === 'PLACED' || order.status === 'CONFIRMED') && (
          <View style={styles.cancelSection}>
            <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
              <Text style={styles.cancelBtnText}>Cancel Order</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{height: 32}} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  errorText: {fontSize: 16, color: COLORS.textSecondary},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {padding: 4},
  backText: {fontSize: 22, color: COLORS.textPrimary},
  headerTitle: {fontSize: 16, fontWeight: '700', color: COLORS.textPrimary},
  refreshIcon: {fontSize: 20},
  etaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    margin: 14,
    borderRadius: 14,
    padding: 16,
    gap: 14,
  },
  cancelledCard: {backgroundColor: COLORS.danger},
  etaEmoji: {fontSize: 36},
  etaInfo: {flex: 1},
  etaTitle: {fontSize: 18, fontWeight: '800', color: COLORS.white},
  etaTime: {fontSize: 14, color: '#C8E6C9', marginTop: 2},
  cancelledTitle: {fontSize: 18, fontWeight: '800', color: COLORS.white},
  cancelledSub: {fontSize: 13, color: '#FFCDD2', marginTop: 2},
  stepsCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 14,
    marginBottom: 8,
    borderRadius: 14,
    padding: 16,
  },
  stepRow: {flexDirection: 'row', marginBottom: 0},
  stepLeft: {alignItems: 'center', marginRight: 14, width: 24},
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  stepDotDone: {backgroundColor: COLORS.primary, borderColor: COLORS.primary},
  stepDotActive: {borderColor: COLORS.primary, borderWidth: 3},
  stepDotInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  stepCheck: {color: COLORS.white, fontSize: 12, fontWeight: '700'},
  stepLine: {
    flex: 1,
    width: 2,
    backgroundColor: COLORS.border,
    marginVertical: 2,
    minHeight: 32,
  },
  stepLineDone: {backgroundColor: COLORS.primary},
  stepRight: {flex: 1, paddingBottom: 28},
  stepLabel: {fontSize: 14, color: COLORS.textSecondary, fontWeight: '500'},
  stepLabelActive: {color: COLORS.textPrimary, fontWeight: '700'},
  stepSub: {fontSize: 12, color: COLORS.primary, marginTop: 2},
  section: {
    backgroundColor: COLORS.white,
    marginHorizontal: 14,
    marginBottom: 8,
    borderRadius: 14,
    padding: 16,
  },
  sectionTitle: {fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 10},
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
  addressText: {fontSize: 14, fontWeight: '500', color: COLORS.textPrimary},
  addressText2: {fontSize: 13, color: COLORS.textSecondary, marginTop: 2},
  billRow: {flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6},
  billLabel: {fontSize: 13, color: COLORS.textSecondary},
  billValue: {fontSize: 13, fontWeight: '600', color: COLORS.textPrimary},
  greenText: {color: COLORS.primary},
  billDivider: {height: 1, backgroundColor: COLORS.border, marginVertical: 8},
  grandLabel: {fontSize: 14, fontWeight: '700', color: COLORS.textPrimary},
  grandValue: {fontSize: 15, fontWeight: '800', color: COLORS.textPrimary},
  paymentStatusRow: {flexDirection: 'row', marginTop: 6, alignItems: 'center'},
  paymentLabel: {fontSize: 13, color: COLORS.textSecondary},
  paymentStatus: {fontSize: 13, fontWeight: '700', color: COLORS.textPrimary},
  successText: {color: COLORS.success},
  dangerText: {color: COLORS.danger},
  cancelSection: {
    marginHorizontal: 14,
    marginBottom: 8,
  },
  cancelBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.danger,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelBtnText: {color: COLORS.danger, fontSize: 15, fontWeight: '700'},
});
