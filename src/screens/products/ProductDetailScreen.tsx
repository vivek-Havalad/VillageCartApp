import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StatusBar,
  Alert,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../utils/hooks';
import {fetchProductById} from '../../store/slices/productSlice';
import {addToCart, updateCartItem, removeFromCart} from '../../store/slices/cartSlice';
import {COLORS} from '../../constants';

type NavProp = NativeStackNavigationProp<any>;
type RouteType = RouteProp<{ProductDetail: {productId: number}}, 'ProductDetail'>;

export default function ProductDetailScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteType>();
  const {productId} = route.params;
  const dispatch = useAppDispatch();
  const {selectedProduct, isLoading} = useAppSelector(state => state.products);
  const cartItems = useAppSelector(state => state.cart.cart?.items ?? []);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    dispatch(fetchProductById(productId));
  }, [productId, dispatch]);

  const cartItem = cartItems.find(ci => ci.productId === productId);
  const qty = cartItem?.quantity ?? 0;

  const handleAdd = async () => {
    setAdding(true);
    await dispatch(addToCart({productId, quantity: 1}));
    setAdding(false);
  };

  const handleIncrement = () => {
    dispatch(updateCartItem({productId, quantity: qty + 1}));
  };

  const handleDecrement = () => {
    if (qty <= 1) {
      dispatch(removeFromCart(productId));
    } else {
      dispatch(updateCartItem({productId, quantity: qty - 1}));
    }
  };

  if (isLoading || !selectedProduct) {
    return (
      <View style={styles.loadingBox}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const product = selectedProduct;
  const discount =
    product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : null;
  const savings = product.mrp ? product.mrp - product.price : 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('CartTab')}>
          <Text style={styles.cartIcon}>🛒</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.imageBox}>
          {product.imageUrl ? (
            <Image source={{uri: product.imageUrl}} style={styles.image} />
          ) : (
            <Text style={styles.placeholderEmoji}>🛍️</Text>
          )}
          {discount && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountBadgeText}>{discount}% OFF</Text>
            </View>
          )}
        </View>

        <View style={styles.body}>
          <Text style={styles.categoryText}>
            {product.category?.name || 'General'}
          </Text>
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.unit}>{product.unit || '1 unit'}</Text>

          {product.brand && (
            <Text style={styles.brand}>Brand: {product.brand}</Text>
          )}

          <View style={styles.priceBlock}>
            <Text style={styles.price}>₹{product.price}</Text>
            {product.mrp && product.mrp > product.price && (
              <>
                <Text style={styles.mrp}>₹{product.mrp}</Text>
                <View style={styles.savingsChip}>
                  <Text style={styles.savingsText}>Save ₹{savings}</Text>
                </View>
              </>
            )}
          </View>

          <View style={styles.deliveryInfo}>
            <View style={styles.deliveryItem}>
              <Text style={styles.deliveryIcon}>⚡</Text>
              <View>
                <Text style={styles.deliveryLabel}>Delivery in</Text>
                <Text style={styles.deliveryValue}>10-20 mins</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.deliveryItem}>
              <Text style={styles.deliveryIcon}>🏪</Text>
              <View>
                <Text style={styles.deliveryLabel}>From</Text>
                <Text style={styles.deliveryValue}>Nearest Store</Text>
              </View>
            </View>
          </View>

          {product.description && (
            <View style={styles.descBlock}>
              <Text style={styles.descTitle}>About this product</Text>
              <Text style={styles.descText}>{product.description}</Text>
            </View>
          )}

          {product.averageRating && (
            <View style={styles.ratingBlock}>
              <Text style={styles.ratingLabel}>Rating</Text>
              <View style={styles.ratingRow}>
                <Text style={styles.ratingValue}>
                  ⭐ {product.averageRating.toFixed(1)}
                </Text>
                {product.reviewCount && (
                  <Text style={styles.reviewCount}>
                    ({product.reviewCount} reviews)
                  </Text>
                )}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Add to cart sticky bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomPriceBlock}>
          <Text style={styles.bottomPrice}>₹{product.price}</Text>
          {product.mrp && product.mrp > product.price && (
            <Text style={styles.bottomMrp}>₹{product.mrp}</Text>
          )}
        </View>

        {qty === 0 ? (
          <TouchableOpacity
            style={[styles.addToCartBtn, adding && styles.disabledBtn]}
            onPress={handleAdd}
            disabled={adding}>
            {adding ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.addToCartText}>Add to Cart</Text>
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.qtyController}>
            <TouchableOpacity style={styles.qtyBtn} onPress={handleDecrement}>
              <Text style={styles.qtyBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{qty}</Text>
            <TouchableOpacity style={styles.qtyBtn} onPress={handleIncrement}>
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.white},
  loadingBox: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 8,
    backgroundColor: COLORS.white,
  },
  backBtn: {padding: 4},
  backText: {fontSize: 22, color: COLORS.textPrimary},
  cartIcon: {fontSize: 24},
  imageBox: {
    height: 260,
    backgroundColor: COLORS.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  image: {width: '100%', height: '100%', resizeMode: 'contain'},
  placeholderEmoji: {fontSize: 80},
  discountBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: COLORS.danger,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  discountBadgeText: {color: COLORS.white, fontSize: 13, fontWeight: '800'},
  body: {padding: 16},
  categoryText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  productName: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 28,
  },
  unit: {fontSize: 13, color: COLORS.gray, marginTop: 4},
  brand: {fontSize: 13, color: COLORS.textSecondary, marginTop: 4},
  priceBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
    marginBottom: 18,
  },
  price: {fontSize: 26, fontWeight: '900', color: COLORS.textPrimary},
  mrp: {fontSize: 16, color: COLORS.gray, textDecorationLine: 'line-through'},
  savingsChip: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  savingsText: {color: COLORS.primary, fontSize: 12, fontWeight: '700'},
  deliveryInfo: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
  },
  deliveryItem: {flexDirection: 'row', alignItems: 'center', flex: 1, gap: 8},
  deliveryIcon: {fontSize: 22},
  deliveryLabel: {fontSize: 11, color: COLORS.textSecondary},
  deliveryValue: {fontSize: 13, fontWeight: '700', color: COLORS.textPrimary},
  divider: {width: 1, backgroundColor: COLORS.border, marginHorizontal: 10},
  descBlock: {marginBottom: 18},
  descTitle: {fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 6},
  descText: {fontSize: 13, color: COLORS.textSecondary, lineHeight: 20},
  ratingBlock: {marginBottom: 20},
  ratingLabel: {fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4},
  ratingRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  ratingValue: {fontSize: 16, fontWeight: '700', color: COLORS.textPrimary},
  reviewCount: {fontSize: 13, color: COLORS.gray},
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingBottom: 24,
  },
  bottomPriceBlock: {flexDirection: 'row', alignItems: 'center', gap: 8},
  bottomPrice: {fontSize: 20, fontWeight: '800', color: COLORS.textPrimary},
  bottomMrp: {fontSize: 14, color: COLORS.gray, textDecorationLine: 'line-through'},
  addToCartBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  disabledBtn: {opacity: 0.7},
  addToCartText: {color: COLORS.white, fontSize: 15, fontWeight: '700'},
  qtyController: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    overflow: 'hidden',
  },
  qtyBtn: {paddingHorizontal: 20, paddingVertical: 12},
  qtyBtnText: {fontSize: 20, color: COLORS.white, fontWeight: '700'},
  qtyValue: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.white,
    paddingHorizontal: 8,
    minWidth: 36,
    textAlign: 'center',
  },
});
