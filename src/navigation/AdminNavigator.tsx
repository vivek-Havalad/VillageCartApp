import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Text, View} from 'react-native';
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import AdminOrdersScreen from '../screens/admin/AdminOrdersScreen';
import AdminProductsScreen from '../screens/admin/AdminProductsScreen';
import AdminCategoriesScreen from '../screens/admin/AdminCategoriesScreen';
import AdminUsersScreen from '../screens/admin/AdminUsersScreen';
import {COLORS} from '../constants';

const Tab = createBottomTabNavigator();

interface TabIconProps {
  icon: string;
  focused: boolean;
  label: string;
}

function TabIcon({icon, focused, label}: TabIconProps) {
  return (
    <View style={{alignItems: 'center', gap: 2}}>
      <Text style={{fontSize: 20}}>{icon}</Text>
      <Text
        style={{
          fontSize: 10,
          fontWeight: focused ? '700' : '500',
          color: focused ? COLORS.primary : COLORS.textSecondary,
        }}>
        {label}
      </Text>
    </View>
  );
}

export default function AdminNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        tabBarShowLabel: false,
        tabBarStyle: {
          height: 64,
          paddingBottom: 8,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          backgroundColor: COLORS.white,
        },
        headerStyle: {backgroundColor: COLORS.primary},
        headerTintColor: COLORS.white,
        headerTitleStyle: {fontWeight: '700'},
      }}>
      <Tab.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{
          headerShown: false,
          title: 'Dashboard',
          tabBarIcon: ({focused}) => (
            <TabIcon icon="📊" focused={focused} label="Dashboard" />
          ),
        }}
      />
      <Tab.Screen
        name="AdminOrders"
        component={AdminOrdersScreen}
        options={{
          title: 'Orders',
          tabBarIcon: ({focused}) => (
            <TabIcon icon="📦" focused={focused} label="Orders" />
          ),
        }}
      />
      <Tab.Screen
        name="AdminProducts"
        component={AdminProductsScreen}
        options={{
          title: 'Products',
          tabBarIcon: ({focused}) => (
            <TabIcon icon="🛍️" focused={focused} label="Products" />
          ),
        }}
      />
      <Tab.Screen
        name="AdminCategories"
        component={AdminCategoriesScreen}
        options={{
          title: 'Categories',
          tabBarIcon: ({focused}) => (
            <TabIcon icon="🏷️" focused={focused} label="Categories" />
          ),
        }}
      />
      <Tab.Screen
        name="AdminUsers"
        component={AdminUsersScreen}
        options={{
          title: 'Users',
          tabBarIcon: ({focused}) => (
            <TabIcon icon="👥" focused={focused} label="Users" />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
