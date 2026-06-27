import React, {useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../utils/hooks';
import {fetchMyOrders} from '../../store/slices/orderSlice';
import {COLORS, ORDER_STATUS_LABELS} from '../../constants';
import {Order} from '../../types';

type NavProp = NativeStackNavigationProp<any>;

const STATUS_COLORS: Record<string, string> = {
  PLACED: COLORS.warning,
  CONFIRMED: COLORS.primary,
  PACKING: COLORS.secondary,
  OUT_FOR_DELIVERY: '#2196F3',
  DELIVERED: COLORS.success,
  CANCELLED: COLORS.danger,
};

export default function OrderHistoryScreen() {
  const navigation = useNavigation<NavProp>();
  const dispatch = useAppDispatch();
  const {orders, isLoading} = useAppSelector(state => state.orders);

  const load = useCallback(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  const renderOrder = ({item}: {item: Order}) => {
    const statusColor = STATUS_COLORS[item.status] ?? COLORS.gray;
    const itemCount = item.orderItems?.length ?? 0;
    const dateStr = new Date(item.createdAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    return (
      <TouchableOpacity
        style={styles.orderCard}
        onPress={() => navigation.navigate('OrderTracking', {orderId: item.orderId})}>
        <View style={styles.orderHeader}>
          <Text style={styles.orderId}>Order #{item.orderId}</Text>
          <View style={[styles.statusChip, {backgroundColor: statusColor + '20'}]}>
            <Text style={[styles.statusText, {color: statusColor}]}>
              {ORDER_STATUS_LABELS[item.status]}
            </Text>
          </View>
        </View>

        <Text style={styles.orderDate}>{dateStr}</Text>

        <View style={styles.orderItems}>
          {item.orderItems?.slice(0, 2).map(oi => (
            <Text key={oi.orderItemId} style={styles.orderItemText} numberOfLines={1}>
              • {oi.product.name} x{oi.quantity}
            </Text>
          ))}
          {itemCount > 2 && (
            <Text style={styles.moreItems}>+{itemCount - 2} more items</Text>
          )}
        </View>

        <View style={styles.orderFooter}>
          <Text style={styles.orderTotal}>₹{item.totalAmount}</Text>
          <Text style={styles.trackBtn}>
            {item.status === 'DELIVERED' ? 'View Details →' : 'Track Order →'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Orders</Text>
      </View>

      {isLoading && orders.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyEmoji}>📦</Text>
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptySubtitle}>Your order history will appear here</Text>
          <TouchableOpacity
            style={styles.shopBtn}
            onPress={() => navigation.navigate('HomeTab')}>
            <Text style={styles.shopBtnText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={o => o.orderId.toString()}
          renderItem={renderOrder}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={load}
              colors={[COLORS.primary]}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  header: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {fontSize: 20, fontWeight: '800', color: COLORS.textPrimary},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  emptyBox: {flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32},
  emptyEmoji: {fontSize: 64, marginBottom: 16},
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
  list: {padding: 14, gap: 12},
  orderCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  orderId: {fontSize: 15, fontWeight: '700', color: COLORS.textPrimary},
  statusChip: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusText: {fontSize: 12, fontWeight: '700'},
  orderDate: {fontSize: 12, color: COLORS.textSecondary, marginBottom: 10},
  orderItems: {marginBottom: 10},
  orderItemText: {fontSize: 13, color: COLORS.textSecondary, marginBottom: 2},
  moreItems: {fontSize: 12, color: COLORS.primary, fontWeight: '600', marginTop: 2},
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
    paddingTop: 10,
  },
  orderTotal: {fontSize: 16, fontWeight: '800', color: COLORS.textPrimary},
  trackBtn: {fontSize: 13, color: COLORS.primary, fontWeight: '600'},
});
