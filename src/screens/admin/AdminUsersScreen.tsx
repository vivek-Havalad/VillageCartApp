import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Alert,
  StatusBar,
} from 'react-native';
import {adminApi} from '../../api/adminApi';
import {User} from '../../types';
import {COLORS} from '../../constants';

const ROLE_COLORS: Record<string, {bg: string; text: string}> = {
  ADMIN: {bg: '#EDE7F6', text: '#5E35B1'},
  DELIVERY_PARTNER: {bg: '#E3F2FD', text: '#1565C0'},
  USER: {bg: '#E8F5E9', text: COLORS.primary},
};

export default function AdminUsersScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getAllUsers();
      setUsers(res.data.data || []);
    } catch {
      Alert.alert('Error', 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = query.trim()
    ? users.filter(
        u =>
          u.name.toLowerCase().includes(query.toLowerCase()) ||
          u.phone?.includes(query) ||
          u.email?.toLowerCase().includes(query.toLowerCase()),
      )
    : users;

  const getInitials = (name: string) =>
    name
      .split(' ')
      .slice(0, 2)
      .map(w => w[0])
      .join('')
      .toUpperCase();

  const AVATAR_COLORS = ['#FF7043', '#42A5F5', '#66BB6A', '#AB47BC', '#FFA726', '#26C6DA'];

  const renderUser = ({item, index}: {item: User; index: number}) => {
    const roleStyle = ROLE_COLORS[item.role] || ROLE_COLORS.USER;
    const avatarColor = AVATAR_COLORS[index % AVATAR_COLORS.length];
    return (
      <View style={styles.userCard}>
        <View style={[styles.avatar, {backgroundColor: avatarColor}]}>
          <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name}</Text>
          <Text style={styles.userPhone}>{item.phone}</Text>
          {item.email ? (
            <Text style={styles.userEmail} numberOfLines={1}>{item.email}</Text>
          ) : null}
        </View>
        <View style={[styles.roleBadge, {backgroundColor: roleStyle.bg}]}>
          <Text style={[styles.roleText, {color: roleStyle.text}]}>
            {item.role === 'DELIVERY_PARTNER' ? 'Delivery' : item.role}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Search by name, phone or email"
          placeholderTextColor={COLORS.textSecondary}
          autoCapitalize="none"
        />
      </View>
      <View style={styles.statsRow}>
        <Text style={styles.statsText}>
          {filtered.length} of {users.length} users
        </Text>
        {[
          {role: 'ADMIN', label: 'Admins'},
          {role: 'USER', label: 'Users'},
          {role: 'DELIVERY_PARTNER', label: 'Delivery'},
        ].map(({role, label}) => {
          const count = users.filter(u => u.role === role).length;
          const style = ROLE_COLORS[role];
          return count > 0 ? (
            <View key={role} style={[styles.roleStat, {backgroundColor: style.bg}]}>
              <Text style={[styles.roleStatText, {color: style.text}]}>
                {count} {label}
              </Text>
            </View>
          ) : null;
        })}
      </View>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => String(item.userId)}
          renderItem={renderUser}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={load} colors={[COLORS.primary]} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No users found</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  searchIcon: {fontSize: 16},
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    flexWrap: 'wrap',
  },
  statsText: {fontSize: 13, color: COLORS.textSecondary, fontWeight: '500', marginRight: 4},
  roleStat: {paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20},
  roleStatText: {fontSize: 11, fontWeight: '700'},
  list: {padding: 12, gap: 10},
  userCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {fontSize: 16, fontWeight: '800', color: COLORS.white},
  userInfo: {flex: 1},
  userName: {fontSize: 14, fontWeight: '700', color: COLORS.textPrimary},
  userPhone: {fontSize: 13, color: COLORS.textSecondary, marginTop: 2},
  userEmail: {fontSize: 12, color: COLORS.textSecondary, marginTop: 1},
  roleBadge: {paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20},
  roleText: {fontSize: 11, fontWeight: '700'},
  empty: {alignItems: 'center', paddingTop: 60},
  emptyText: {fontSize: 15, color: COLORS.textSecondary},
});
