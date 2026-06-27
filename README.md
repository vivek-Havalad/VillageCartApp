# VillageCart — Quick Commerce Grocery App

A Blinkit-style quick commerce grocery delivery Android app built with React Native. Supports user shopping flow and a separate admin panel for managing orders, products, categories, and users.

## Features

### User Flow
- Phone number + password authentication (JWT)
- Browse products by category
- Search products with live debounced results
- Add to cart, update quantity, remove items
- Apply coupon codes
- Save and manage delivery addresses
- Place orders (COD / Online)
- Real-time order tracking with 5-step progress
- Order history

### Admin Flow
- Dashboard with stats (today's orders, revenue, total users, products)
- Manage all orders — update status (Pending → Confirmed → Preparing → Out for Delivery → Delivered)
- Full product CRUD — add/edit/delete with category, brand, unit, image URL, active toggle
- Category CRUD — add/edit/delete categories
- User directory — search by name, phone, or email; view roles

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native 0.86 (Bare, no Expo) |
| Language | TypeScript |
| State Management | Redux Toolkit + React Redux |
| Navigation | React Navigation v7 (Native Stack + Bottom Tabs) |
| HTTP Client | Axios with JWT Bearer interceptor |
| Storage | AsyncStorage (token + user session) |
| Backend | Spring Boot (separate repo) |

## Project Structure

```
src/
├── api/           # Axios client + endpoint modules (auth, cart, products, orders, admin)
├── constants/     # Colors, API base URL, order status labels
├── navigation/    # AppNavigator, AuthNavigator, MainNavigator, AdminNavigator
├── screens/
│   ├── auth/      # LoginScreen, RegisterScreen
│   ├── home/      # HomeScreen
│   ├── search/    # SearchScreen
│   ├── products/  # ProductListScreen, ProductDetailScreen
│   ├── cart/      # CartScreen
│   ├── orders/    # CheckoutScreen, OrderTrackingScreen, OrderHistoryScreen
│   ├── profile/   # ProfileScreen, AddressScreen
│   └── admin/     # AdminDashboardScreen, AdminOrdersScreen, AdminProductsScreen,
│                  # AdminCategoriesScreen, AdminUsersScreen
├── store/
│   ├── slices/    # authSlice, cartSlice, productSlice, orderSlice
│   └── index.ts   # Redux store
├── types/         # TypeScript interfaces
└── utils/         # Typed Redux hooks
```

## Prerequisites

- Node.js >= 22
- Java 21 (project is pinned — Java 26+ breaks Android Gradle Plugin)
- Android Studio with SDK Platform API 36
- Android emulator (Pixel 9 recommended) or physical device

## Backend

This app connects to a Spring Boot REST API. See the backend repo for setup:
[VillageCart Backend](https://github.com/vivek-Havalad/VillageCart)

The app expects the backend running at `http://10.0.2.2:8080/api` (Android emulator localhost mapping).

## Getting Started

**1. Install dependencies**
```bash
npm install
```

**2. Configure the backend URL**

Edit `src/constants/index.ts`:
```ts
export const API_BASE_URL = 'http://10.0.2.2:8080/api'; // Android emulator
// For physical device, replace with your machine's local IP:
// export const API_BASE_URL = 'http://192.168.x.x:8080/api';
```

**3. Pin Java 21 (required)**

In `android/gradle.properties`, set:
```
org.gradle.java.home=/path/to/java-21
```

**4. Start Metro**
```bash
npx react-native start --reset-cache
```

**5. Run on Android**
```bash
npx react-native run-android
```

## Role-Based Navigation

Login with an account that has `role: ADMIN` to access the admin panel. Regular users land on the shopping flow. The `AppNavigator` reads the role from the JWT response and routes accordingly.

## API Summary

| Resource | Endpoints |
|----------|-----------|
| Auth | `POST /auth/login`, `POST /auth/register` |
| Products | `GET /products`, `GET /products/{id}`, `GET /products/category/{id}`, `GET /products/search` |
| Categories | `GET /categories` |
| Cart | `GET /cart`, `POST /cart/items`, `PUT /cart/items/{productId}`, `DELETE /cart/items/{productId}` |
| Orders | `POST /orders`, `GET /orders/my`, `GET /orders/{id}`, `PUT /orders/{id}/cancel` |
| Addresses | `GET /addresses`, `POST /addresses`, `PUT /addresses/{id}`, `DELETE /addresses/{id}` |
| Admin | `GET /admin/dashboard`, `GET /admin/orders`, `PUT /admin/orders/{id}/status`, `CRUD /admin/products`, `CRUD /admin/categories`, `GET /admin/users` |

## Screenshots

> Add screenshots here after running the app.
