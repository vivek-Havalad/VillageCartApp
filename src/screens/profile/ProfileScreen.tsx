import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../utils/hooks';
import {logout} from '../../store/slices/authSlice';
import {clearCartState} from '../../store/slices/cartSlice';
import {COLORS} from '../../constants';

type NavProp = NativeStackNavigationProp<any>;

interface MenuItemProps {
  icon: string;
  label: string;
  onPress: () => void;
  danger?: boolean;
}

function MenuItem({icon, label, onPress, danger}: MenuItemProps) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <Text style={styles.menuIcon}>{icon}</Text>
      <Text style={[styles.menuLabel, danger && styles.dangerText]}>{label}</Text>
      <Text style={styles.menuArrow}>›</Text>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const navigation = useNavigation<NavProp>();
  const dispatch = useAppDispatch();
  const {user} = useAppSelector(state => state.auth);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await dispatch(logout());
          dispatch(clearCartState());
        },
      },
    ]);
  };

  const avatar = user?.name?.charAt(0)?.toUpperCase() ?? 'U';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{avatar}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name ?? 'User'}</Text>
            <Text style={styles.userPhone}>+91 {user?.phone}</Text>
            {user?.email && (
              <Text style={styles.userEmail}>{user.email}</Text>
            )}
          </View>
        </View>

        {/* Orders Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Activity</Text>
          <MenuItem
            icon="📦"
            label="My Orders"
            onPress={() => navigation.navigate('OrdersTab')}
          />
          <MenuItem
            icon="📍"
            label="Saved Addresses"
            onPress={() => navigation.navigate('AddressManage')}
          />
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <MenuItem
            icon="❓"
            label="Help & FAQ"
            onPress={() => Alert.alert('Help', 'Help center coming soon!')}
          />
          <MenuItem
            icon="📞"
            label="Contact Us"
            onPress={() => Alert.alert('Contact', 'Call us at +91 9999999999')}
          />
          <MenuItem
            icon="⭐"
            label="Rate the App"
            onPress={() => Alert.alert('Rate', 'Thank you for using VillageCart!')}
          />
        </View>

        {/* Legal Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Legal</Text>
          <MenuItem
            icon="📄"
            label="Terms & Conditions"
            onPress={() => Alert.alert('Terms', 'Terms & Conditions')}
          />
          <MenuItem
            icon="🔒"
            label="Privacy Policy"
            onPress={() => Alert.alert('Privacy', 'Privacy Policy')}
          />
        </View>

        {/* Logout */}
        <View style={styles.section}>
          <MenuItem
            icon="🚪"
            label="Logout"
            onPress={handleLogout}
            danger
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>VillageCart v1.0.0</Text>
          <Text style={styles.footerSub}>Groceries delivered in minutes 🚀</Text>
        </View>
      </ScrollView>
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
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 20,
    marginBottom: 8,
    gap: 16,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {fontSize: 28, fontWeight: '800', color: COLORS.white},
  userInfo: {flex: 1},
  userName: {fontSize: 18, fontWeight: '700', color: COLORS.textPrimary},
  userPhone: {fontSize: 14, color: COLORS.textSecondary, marginTop: 2},
  userEmail: {fontSize: 13, color: COLORS.textSecondary, marginTop: 2},
  section: {
    backgroundColor: COLORS.white,
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingVertical: 6,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
    gap: 14,
  },
  menuIcon: {fontSize: 20},
  menuLabel: {flex: 1, fontSize: 15, color: COLORS.textPrimary, fontWeight: '500'},
  menuArrow: {fontSize: 20, color: COLORS.gray},
  dangerText: {color: COLORS.danger},
  footer: {alignItems: 'center', padding: 24},
  footerText: {fontSize: 13, color: COLORS.gray, fontWeight: '600'},
  footerSub: {fontSize: 12, color: COLORS.textMuted, marginTop: 4},
});
