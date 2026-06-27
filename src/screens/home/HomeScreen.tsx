import React, {useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  StatusBar,
  Image,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../utils/hooks';
import {fetchProducts, fetchCategories} from '../../store/slices/productSlice';
import {COLORS} from '../../constants';
import {Product, Category} from '../../types';

type NavProp = NativeStackNavigationProp<any>;

const BANNER_COLORS = ['#FFF3E0', '#E8F5E9', '#E3F2FD', '#FCE4EC', '#F3E5F5'];
const BANNER_ITEMS = [
  {id: 1, title: 'Fresh Vegetables', subtitle: 'Up to 30% off', emoji: '🥦', bg: '#E8F5E9'},
  {id: 2, title: 'Dairy Products', subtitle: 'Free delivery', emoji: '🥛', bg: '#FFF3E0'},
  {id: 3, title: 'Fruits & More', subtitle: 'Farm fresh', emoji: '🍎', bg: '#FCE4EC'},
];

function Banner() {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.bannerScroll}
      contentContainerStyle={styles.bannerContent}>
      {BANNER_ITEMS.map(item => (
        <View key={item.id} style={[styles.bannerCard, {backgroundColor: item.bg}]}>
          <View style={styles.bannerText}>
            <Text style={styles.bannerTitle}>{item.title}</Text>
            <Text style={styles.bannerSubtitle}>{item.subtitle}</Text>
            <TouchableOpacity style={styles.bannerBtn}>
              <Text style={styles.bannerBtnText}>Shop now →</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.bannerEmoji}>{item.emoji}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

function CategoryCard({item, onPress}: {item: Category; onPress: () => void}) {
  const emojiMap: Record<string, string> = {
    vegetables: '🥦', fruits: '🍎', dairy: '🥛', bakery: '🍞',
    beverages: '🧃', snacks: '🍿', household: '🧹', personal: '🧴',
    meat: '🥩', frozen: '❄️',
  };
  const key = item.name?.toLowerCase() ?? '';
  const emoji = Object.entries(emojiMap).find(([k]) => key.includes(k))?.[1] ?? '🛒';

  return (
    <TouchableOpacity style={styles.categoryCard} onPress={onPress}>
      <View style={styles.categoryIconBox}>
        <Text style={styles.categoryEmoji}>{emoji}</Text>
      </View>
      <Text style={styles.categoryName} numberOfLines={2}>{item.name}</Text>
    </TouchableOpacity>
  );
}

function ProductCard({item, onPress}: {item: Product; onPress: () => void}) {
  const discount = item.mrp && item.mrp > item.price
    ? Math.round(((item.mrp - item.price) / item.mrp) * 100)
    : null;

  return (
    <TouchableOpacity style={styles.productCard} onPress={onPress}>
      <View style={styles.productImageBox}>
        {item.imageUrl ? (
          <Image source={{uri: item.imageUrl}} style={styles.productImage} />
        ) : (
          <Text style={styles.productEmoji}>🛍️</Text>
        )}
        {discount && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{discount}% off</Text>
          </View>
        )}
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productUnit}>{item.unit || '1 pc'}</Text>
        <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.productPrice}>₹{item.price}</Text>
          {item.mrp && item.mrp > item.price && (
            <Text style={styles.productMrp}>₹{item.mrp}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const navigation = useNavigation<NavProp>();
  const dispatch = useAppDispatch();
  const {products, categories, isLoading} = useAppSelector(state => state.products);
  const {user} = useAppSelector(state => state.auth);

  const loadData = useCallback(() => {
    dispatch(fetchProducts());
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const goToSearch = () => navigation.navigate('Search');
  const goToProductList = (cat: Category) =>
    navigation.navigate('ProductList', {
      categoryId: cat.categoryId,
      categoryName: cat.name,
    });
  const goToProduct = (product: Product) =>
    navigation.navigate('ProductDetail', {productId: product.productId});

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.locationRow}>
          <Text style={styles.locationIcon}>📍</Text>
          <View>
            <Text style={styles.deliveryLabel}>Deliver to</Text>
            <Text style={styles.locationText} numberOfLines={1}>
              {user?.name ? `${user.name}'s location` : 'Select location'}
            </Text>
          </View>
          <Text style={styles.chevron}>▼</Text>
        </View>
        <TouchableOpacity style={styles.notifBtn}>
          <Text style={styles.notifIcon}>🔔</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <TouchableOpacity style={styles.searchBar} onPress={goToSearch} activeOpacity={0.8}>
        <Text style={styles.searchIcon}>🔍</Text>
        <Text style={styles.searchPlaceholder}>Search for groceries...</Text>
      </TouchableOpacity>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadData} colors={[COLORS.primary]} />
        }>
        {/* Delivery Banner */}
        <View style={styles.deliveryBanner}>
          <Text style={styles.deliveryBannerIcon}>⚡</Text>
          <Text style={styles.deliveryBannerText}>
            Delivery in <Text style={styles.boldGreen}>10-20 minutes</Text>
          </Text>
        </View>

        <Banner />

        {/* Categories */}
        {categories.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Shop by Category</Text>
            </View>
            <FlatList
              data={categories}
              keyExtractor={c => c.categoryId.toString()}
              renderItem={({item}) => (
                <CategoryCard item={item} onPress={() => goToProductList(item)} />
              )}
              numColumns={4}
              scrollEnabled={false}
              columnWrapperStyle={styles.categoryRow}
            />
          </View>
        )}

        {/* Featured Products */}
        {products.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Fresh Picks</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={products.slice(0, 6)}
              keyExtractor={p => p.productId.toString()}
              renderItem={({item}) => (
                <ProductCard item={item} onPress={() => goToProduct(item)} />
              )}
              numColumns={2}
              scrollEnabled={false}
              columnWrapperStyle={styles.productRow}
            />
          </View>
        )}

        {/* Popular Products */}
        {products.length > 6 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Popular Near You</Text>
            </View>
            <FlatList
              data={products.slice(6)}
              keyExtractor={p => p.productId.toString()}
              renderItem={({item}) => (
                <ProductCard item={item} onPress={() => goToProduct(item)} />
              )}
              numColumns={2}
              scrollEnabled={false}
              columnWrapperStyle={styles.productRow}
            />
          </View>
        )}

        <View style={styles.bottomPad} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 12,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  locationIcon: {fontSize: 16, marginRight: 6},
  deliveryLabel: {fontSize: 11, color: COLORS.textSecondary, fontWeight: '500'},
  locationText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    maxWidth: 200,
  },
  chevron: {fontSize: 10, color: COLORS.primary, marginLeft: 4},
  notifBtn: {padding: 4},
  notifIcon: {fontSize: 22},
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    marginHorizontal: 14,
    marginVertical: 10,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  searchIcon: {fontSize: 16, marginRight: 8},
  searchPlaceholder: {fontSize: 14, color: COLORS.gray},
  deliveryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    marginHorizontal: 14,
    marginBottom: 10,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  deliveryBannerIcon: {fontSize: 16, marginRight: 6},
  deliveryBannerText: {fontSize: 13, color: COLORS.black, fontWeight: '500'},
  boldGreen: {color: COLORS.primaryDark, fontWeight: '800'},
  bannerScroll: {marginBottom: 4},
  bannerContent: {paddingHorizontal: 14, gap: 12},
  bannerCard: {
    width: 260,
    borderRadius: 14,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bannerText: {flex: 1},
  bannerTitle: {fontSize: 16, fontWeight: '800', color: COLORS.textPrimary},
  bannerSubtitle: {fontSize: 12, color: COLORS.textSecondary, marginTop: 2},
  bannerBtn: {
    marginTop: 10,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  },
  bannerBtnText: {color: COLORS.white, fontSize: 12, fontWeight: '700'},
  bannerEmoji: {fontSize: 52, marginLeft: 8},
  section: {
    backgroundColor: COLORS.white,
    marginHorizontal: 14,
    marginVertical: 6,
    borderRadius: 14,
    padding: 14,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {fontSize: 16, fontWeight: '700', color: COLORS.textPrimary},
  seeAll: {fontSize: 13, color: COLORS.primary, fontWeight: '600'},
  categoryRow: {justifyContent: 'space-between', marginBottom: 10},
  categoryCard: {
    flex: 1,
    alignItems: 'center',
    maxWidth: '23%',
  },
  categoryIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  categoryEmoji: {fontSize: 26},
  categoryName: {
    fontSize: 11,
    color: COLORS.textPrimary,
    textAlign: 'center',
    fontWeight: '500',
  },
  productRow: {justifyContent: 'space-between', marginBottom: 12},
  productCard: {
    flex: 1,
    maxWidth: '48%',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  productImageBox: {
    height: 120,
    backgroundColor: COLORS.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  productImage: {width: '100%', height: '100%', resizeMode: 'cover'},
  productEmoji: {fontSize: 40},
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
  productInfo: {padding: 8},
  productUnit: {fontSize: 11, color: COLORS.gray, marginBottom: 2},
  productName: {fontSize: 13, fontWeight: '600', color: COLORS.textPrimary, lineHeight: 18},
  priceRow: {flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6},
  productPrice: {fontSize: 14, fontWeight: '800', color: COLORS.textPrimary},
  productMrp: {
    fontSize: 12,
    color: COLORS.gray,
    textDecorationLine: 'line-through',
  },
  bottomPad: {height: 20},
});
