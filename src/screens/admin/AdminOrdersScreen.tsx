import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Modal,
  StatusBar,
  Alert,
} from 'react-native';
import {adminApi} from '../../api/adminApi';
import {Order, OrderStatus} from '../../types';
import {COLORS, ORDER_STATUS_LABELS} from '../../constants';

const STATUS_OPTIONS: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#FF9800',
  PLACED: '#FF9800',
  CONFIRMED: '#2196F3',
  PACKING: '#9C27B0',
  PREPARING: '#9C27B0',
  OUT_FOR_DELIVERY: '#03A9F4',
  DELIVERED: COLORS.primary,
  CANCELLED: COLORS.danger,
};

interface StatusModalProps {
  order: Order | null;
  onClose: () => void;
  onUpdate: (orderId: number, status: OrderStatus) => void;
}

function StatusModal({order, onClose, onUpdate}: StatusModalProps) {
  if (!order) return null;
  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          <Text style={styles.modalTitle}>Update Order #{order.orderId}</Text>
          <Text style={styles.modalSub}>
            Current: {ORDER_STATUS_LABELS[order.status] || order.status}
          </Text>
          {STATUS_OPTIONS.map(s => (
            <TouchableOpacity
              key={s}
              style={[styles.statusOption, order.status === s && styles.statusOptionActive]}
              onPress={() => onUpdate(order.orderId, s)}>
              <View style={[styles.statusDot, {backgroundColor: STATUS_COLORS[s]}]} />
              <Text
                style={[
                  styles.statusOptionText,
                  order.status === s && styles.statusOptionTextActive,
                ]}>
                {ORDER_STATUS_LABELS[s] || s}
              </Text>
              {order.status === s && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function AdminOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getAllOrders();
      setOrders(res.data.data || []);
    } catch {
      Alert.alert('Error', 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusUpdate = async (orderId: number, status: OrderStatus) => {
    try {
      await adminApi.updateOrderStatus(orderId, status);
      setOrders(prev =>
        prev.map(o => (o.orderId === orderId ? {...o, status} : o)),
      );
      setSelectedOrder(null);
    } catch {
      Alert.alert('Error', 'Failed to update order status');
    }
  };

  const filtered =
    filterStatus === 'ALL'
      ? orders
      : orders.filter(o => o.status === filterStatus);

  const renderOrder = ({item}: {item: Order}) => (
    <TouchableOpacity style={styles.orderCard} onPress={() => setSelectedOrder(item)}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>Order #{item.orderId}</Text>
        <View style={[styles.statusChip, {backgroundColor: (STATUS_COLORS[item.status] || COLORS.gray) + '20'}]}>
          <Text style={[styles.statusChipText, {color: STATUS_COLORS[item.status] || COLORS.gray}]}>
            {ORDER_STATUS_LABELS[item.status] || item.status}
          </Text>
        </View>
      </View>
      <Text style={styles.orderUser}>
        {item.user?.name} · {item.user?.phone}
      </Text>
      <View style={styles.orderFooter}>
        <Text style={styles.orderAmount}>₹{item.totalAmount}</Text>
        <Text style={styles.orderDate}>
          {new Date(item.createdAt).toLocaleDateString('en-IN')}
        </Text>
        <TouchableOpacity style={styles.updateBtn} onPress={() => setSelectedOrder(item)}>
          <Text style={styles.updateBtnText}>Update Status</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <View style={styles.filterBar}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={['ALL', ...STATUS_OPTIONS]}
          keyExtractor={s => s}
          contentContainerStyle={styles.filterList}
          renderItem={({item: s}) => (
            <TouchableOpacity
              style={[styles.filterChip, filterStatus === s && styles.filterChipActive]}
              onPress={() => setFilterStatus(s)}>
              <Text
                style={[
                  styles.filterChipText,
                  filterStatus === s && styles.filterChipTextActive,
                ]}>
                {s === 'ALL' ? 'All' : ORDER_STATUS_LABELS[s] || s}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => String(item.orderId)}
          renderItem={renderOrder}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={load} colors={[COLORS.primary]} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No orders found</Text>
            </View>
          }
        />
      )}
      <StatusModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onUpdate={handleStatusUpdate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  filterBar: {
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterList: {paddingHorizontal: 12, paddingVertical: 10, gap: 8},
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {backgroundColor: COLORS.primary, borderColor: COLORS.primary},
  filterChipText: {fontSize: 12, fontWeight: '600', color: COLORS.textSecondary},
  filterChipTextActive: {color: COLORS.white},
  list: {padding: 12, gap: 10},
  orderCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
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
    marginBottom: 6,
  },
  orderId: {fontSize: 15, fontWeight: '700', color: COLORS.textPrimary},
  statusChip: {paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20},
  statusChipText: {fontSize: 12, fontWeight: '700'},
  orderUser: {fontSize: 13, color: COLORS.textSecondary, marginBottom: 10},
  orderFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orderAmount: {fontSize: 15, fontWeight: '800', color: COLORS.textPrimary},
  orderDate: {fontSize: 12, color: COLORS.textSecondary},
  updateBtn: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  updateBtnText: {fontSize: 12, fontWeight: '700', color: COLORS.primary},
  empty: {alignItems: 'center', paddingTop: 60},
  emptyText: {fontSize: 15, color: COLORS.textSecondary},
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 36,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  modalSub: {fontSize: 13, color: COLORS.textSecondary, marginBottom: 16},
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 10,
    marginBottom: 6,
    backgroundColor: COLORS.background,
    gap: 12,
  },
  statusOptionActive: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  statusDot: {width: 10, height: 10, borderRadius: 5},
  statusOptionText: {flex: 1, fontSize: 14, color: COLORS.textPrimary, fontWeight: '500'},
  statusOptionTextActive: {fontWeight: '700', color: COLORS.primary},
  checkmark: {fontSize: 16, color: COLORS.primary},
  cancelBtn: {
    marginTop: 12,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  cancelBtnText: {fontSize: 14, fontWeight: '600', color: COLORS.textSecondary},
});
