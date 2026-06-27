import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  StatusBar,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../utils/hooks';
import {fetchProductsByCategory} from '../../store/slices/productSlice';
import {addToCart, updateCartItem, removeFromCart} from '../../store/slices/cartSlice';
import {COLORS} from '../../constants';
import {Product} from '../../types';

type NavProp = NativeStackNavigationProp<any>;
type RouteType = RouteProp<{ProductList: {categoryId: number; categoryName: string}}, 'ProductList'>;

export default function ProductListScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteType>();
  const {categoryId, categoryName} = route.params;
  const dispatch = useAppDispatch();
  const {products, isLoading} = useAppSelector(state => state.products);
  const cartItems = useAppSelector(state => state.cart.cart?.items ?? []);

  useEffect(() => {
    dispatch(fetchProductsByCategory(categoryId));
  }, [categoryId, dispatch]);

  const getCartQuantity = (productId: number) => {
    const item = cartItems.find(ci => ci.productId === productId);
    return item?.quantity ?? 0;
  };

  const handleAdd = (productId: number) => {
    dispatch(addToCart({productId, quantity: 1}));
  };

  const handleDecrement = (productId: number, qty: number) => {
    if (qty <= 1) {
      dispatch(removeFromCart(productId));
    } else {
      dispatch(updateCartItem({productId, quantity: qty - 1}));
    }
  };

  const renderProduct = ({item}: {item: Product}) => {
    const qty = getCartQuantity(item.productId);
    const discount =
      item.mrp && item.mrp > item.price
        ? Math.round(((item.mrp - item.price) / item.mrp) * 100)
        : null;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('ProductDetail', {productId: item.productId})}>
        <View style={styles.imageBox}>
          {item.imageUrl ? (
            <Image source={{uri: item.imageUrl}} style={styles.image} />
          ) : (
            <Text style={styles.emoji}>🛍️</Text>
          )}
          {discount && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{discount}% off</Text>
            </View>
          )}
        </View>
        <View style={styles.info}>
          <Text style={styles.unit}>{item.unit || '1 pc'}</Text>
          <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{item.price}</Text>
            {item.mrp && item.mrp > item.price && (
              <Text style={styles.mrp}>₹{item.mrp}</Text>
            )}
          </View>
          {qty === 0 ? (
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => handleAdd(item.productId)}>
              <Text style={styles.addBtnText}>ADD</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.qtyRow}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => handleDecrement(item.productId, qty)}>
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyText}>{qty}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => handleAdd(item.productId)}>
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{categoryName}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Search')}>
          <Text style={styles.searchIcon}>🔍</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : products.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={styles.emptyText}>No products in this category</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={p => p.productId.toString()}
          renderItem={renderProduct}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingTop: 48,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {padding: 4, marginRight: 10},
  backText: {fontSize: 22, color: COLORS.textPrimary},
  title: {flex: 1, fontSize: 18, fontWeight: '700', color: COLORS.textPrimary},
  searchIcon: {fontSize: 22},
  loadingBox: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  emptyBox: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  emptyEmoji: {fontSize: 48, marginBottom: 12},
  emptyText: {fontSize: 16, color: COLORS.textSecondary},
  list: {padding: 10},
  row: {justifyContent: 'space-between', marginBottom: 10},
  card: {
    flex: 1,
    maxWidth: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  imageBox: {
    height: 120,
    backgroundColor: COLORS.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  image: {width: '100%', height: '100%', resizeMode: 'cover'},
  emoji: {fontSize: 40},
  discountBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: COLORS.danger,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  discountText: {color: COLORS.white, fontSize: 10, fontWeight: '700'},
  info: {padding: 8},
  unit: {fontSize: 11, color: COLORS.gray, marginBottom: 2},
  name: {fontSize: 13, fontWeight: '600', color: COLORS.textPrimary, lineHeight: 18},
  priceRow: {flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6},
  price: {fontSize: 14, fontWeight: '800', color: COLORS.textPrimary},
  mrp: {fontSize: 12, color: COLORS.gray, textDecorationLine: 'line-through'},
  addBtn: {
    marginTop: 8,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  addBtnText: {color: COLORS.primary, fontSize: 13, fontWeight: '700'},
  qtyRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    overflow: 'hidden',
  },
  qtyBtn: {flex: 1, alignItems: 'center', paddingVertical: 6},
  qtyBtnText: {color: COLORS.white, fontSize: 18, fontWeight: '700'},
  qtyText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
});
