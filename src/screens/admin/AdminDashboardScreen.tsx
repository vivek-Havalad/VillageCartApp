import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  StatusBar,
  Alert,
} from 'react-native';
import {useAppDispatch, useAppSelector} from '../../utils/hooks';
import {logout} from '../../store/slices/authSlice';
import {clearCartState} from '../../store/slices/cartSlice';
import {adminApi, DashboardStats} from '../../api/adminApi';
import {COLORS} from '../../constants';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  color: string;
}

function StatCard({label, value, icon, color}: StatCardProps) {
  return (
    <View style={[styles.statCard, {borderLeftColor: color}]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, {color}]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function AdminDashboardScreen() {
  const dispatch = useAppDispatch();
  const {user} = useAppSelector(state => state.auth);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getDashboard();
      setStats(res.data.data);
    } catch {
      // Use mock data if endpoint not ready
      setStats({
        totalOrders: 0,
        totalRevenue: 0,
        totalUsers: 0,
        totalProducts: 0,
        pendingOrders: 0,
        todayOrders: 0,
        todayRevenue: 0,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          dispatch(logout());
          dispatch(clearCartState());
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primaryDark} />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Admin Panel</Text>
          <Text style={styles.headerSub}>Welcome, {user?.name}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={load} colors={[COLORS.primary]} />
          }>

          <View style={styles.todayBanner}>
            <View style={styles.todayItem}>
              <Text style={styles.todayValue}>
                {stats?.todayOrders ?? 0}
              </Text>
              <Text style={styles.todayLabel}>Today's Orders</Text>
            </View>
            <View style={styles.todayDivider} />
            <View style={styles.todayItem}>
              <Text style={styles.todayValue}>
                ₹{stats?.todayRevenue?.toLocaleString() ?? 0}
              </Text>
              <Text style={styles.todayLabel}>Today's Revenue</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              label="Total Orders"
              value={stats?.totalOrders ?? 0}
              icon="📦"
              color="#2196F3"
            />
            <StatCard
              label="Total Revenue"
              value={`₹${stats?.totalRevenue?.toLocaleString() ?? 0}`}
              icon="💰"
              color={COLORS.primary}
            />
            <StatCard
              label="Total Users"
              value={stats?.totalUsers ?? 0}
              icon="👥"
              color="#9C27B0"
            />
            <StatCard
              label="Products"
              value={stats?.totalProducts ?? 0}
              icon="🛍️"
              color={COLORS.warning}
            />
          </View>

          {(stats?.pendingOrders ?? 0) > 0 && (
            <View style={styles.alertCard}>
              <Text style={styles.alertIcon}>⚠️</Text>
              <Text style={styles.alertText}>
                <Text style={styles.alertBold}>{stats?.pendingOrders}</Text> orders pending action
              </Text>
            </View>
          )}

          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {[
              {icon: '📋', label: 'Manage Orders'},
              {icon: '🛒', label: 'Manage Products'},
              {icon: '🏷️', label: 'Categories'},
              {icon: '👤', label: 'Users'},
            ].map(item => (
              <View key={item.label} style={styles.actionCard}>
                <Text style={styles.actionIcon}>{item.icon}</Text>
                <Text style={styles.actionLabel}>{item.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.bottomPad} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {fontSize: 22, fontWeight: '800', color: COLORS.white},
  headerSub: {fontSize: 13, color: '#C8E6C9', marginTop: 2},
  logoutBtn: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  logoutText: {color: COLORS.white, fontWeight: '600', fontSize: 13},
  todayBanner: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    margin: 14,
    borderRadius: 14,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  todayItem: {flex: 1, alignItems: 'center'},
  todayValue: {fontSize: 26, fontWeight: '900', color: COLORS.textPrimary},
  todayLabel: {fontSize: 12, color: COLORS.textSecondary, marginTop: 4},
  todayDivider: {width: 1, backgroundColor: COLORS.border},
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginHorizontal: 14,
    marginTop: 8,
    marginBottom: 10,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
    gap: 8,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 4,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  statIcon: {fontSize: 22, marginBottom: 8},
  statValue: {fontSize: 22, fontWeight: '900'},
  statLabel: {fontSize: 12, color: COLORS.textSecondary, marginTop: 4},
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    marginHorizontal: 14,
    marginBottom: 12,
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.warning,
    gap: 10,
  },
  alertIcon: {fontSize: 20},
  alertText: {fontSize: 14, color: COLORS.textPrimary},
  alertBold: {fontWeight: '800', color: COLORS.warning},
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
    gap: 8,
  },
  actionCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  actionIcon: {fontSize: 28, marginBottom: 8},
  actionLabel: {fontSize: 13, fontWeight: '600', color: COLORS.textPrimary, textAlign: 'center'},
  bottomPad: {height: 24},
});
