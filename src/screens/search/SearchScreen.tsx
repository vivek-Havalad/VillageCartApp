import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../utils/hooks';
import {searchProducts, clearSearch} from '../../store/slices/productSlice';
import {COLORS} from '../../constants';
import {Product} from '../../types';

type NavProp = NativeStackNavigationProp<any>;

const QUICK_SEARCHES = ['Tomato', 'Milk', 'Bread', 'Eggs', 'Rice', 'Onion', 'Apple', 'Banana'];

export default function SearchScreen() {
  const navigation = useNavigation<NavProp>();
  const dispatch = useAppDispatch();
  const {searchResults, isLoading} = useAppSelector(state => state.products);
  const [query, setQuery] = useState('');

  useEffect(() => {
    return () => {
      dispatch(clearSearch());
    };
  }, [dispatch]);

  useEffect(() => {
    if (query.trim().length >= 2) {
      const timer = setTimeout(() => {
        dispatch(searchProducts(query.trim()));
      }, 400);
      return () => clearTimeout(timer);
    } else {
      dispatch(clearSearch());
    }
  }, [query, dispatch]);

  const goToProduct = (product: Product) => {
    navigation.navigate('ProductDetail', {productId: product.productId});
  };

  const renderProduct = ({item}: {item: Product}) => {
    const discount =
      item.mrp && item.mrp > item.price
        ? Math.round(((item.mrp - item.price) / item.mrp) * 100)
        : null;

    return (
      <TouchableOpacity style={styles.resultItem} onPress={() => goToProduct(item)}>
        <View style={styles.resultImageBox}>
          <Text style={styles.resultEmoji}>🛍️</Text>
        </View>
        <View style={styles.resultInfo}>
          <Text style={styles.resultName}>{item.name}</Text>
          <Text style={styles.resultUnit}>{item.unit || '1 pc'}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.resultPrice}>₹{item.price}</Text>
            {item.mrp && item.mrp > item.price && (
              <Text style={styles.resultMrp}>₹{item.mrp}</Text>
            )}
            {discount && (
              <View style={styles.discountChip}>
                <Text style={styles.discountText}>{discount}% off</Text>
              </View>
            )}
          </View>
        </View>
        <Text style={styles.arrow}>›</Text>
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
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.input}
            placeholder="Search groceries..."
            placeholderTextColor={COLORS.gray}
            value={query}
            onChangeText={setQuery}
            autoFocus
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {query.length === 0 && (
        <View style={styles.suggestions}>
          <Text style={styles.suggestTitle}>Popular Searches</Text>
          <View style={styles.chips}>
            {QUICK_SEARCHES.map(term => (
              <TouchableOpacity
                key={term}
                style={styles.chip}
                onPress={() => setQuery(term)}>
                <Text style={styles.chipText}>{term}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {isLoading && query.length >= 2 && (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      )}

      {!isLoading && searchResults.length === 0 && query.length >= 2 && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyEmoji}>🔍</Text>
          <Text style={styles.emptyTitle}>No results for "{query}"</Text>
          <Text style={styles.emptySubtitle}>Try searching with different keywords</Text>
        </View>
      )}

      <FlatList
        data={searchResults}
        keyExtractor={item => item.productId.toString()}
        renderItem={renderProduct}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.white},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 48,
    paddingBottom: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  backBtn: {padding: 4},
  backText: {fontSize: 22, color: COLORS.textPrimary},
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 42,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  searchIcon: {fontSize: 15},
  input: {flex: 1, fontSize: 15, color: COLORS.textPrimary},
  clearIcon: {fontSize: 16, color: COLORS.gray, padding: 2},
  suggestions: {padding: 16},
  suggestTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  chip: {
    backgroundColor: COLORS.background,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipText: {fontSize: 13, color: COLORS.textPrimary},
  loadingBox: {padding: 40, alignItems: 'center'},
  emptyBox: {padding: 40, alignItems: 'center'},
  emptyEmoji: {fontSize: 40, marginBottom: 12},
  emptyTitle: {fontSize: 16, fontWeight: '700', color: COLORS.textPrimary},
  emptySubtitle: {fontSize: 13, color: COLORS.textSecondary, marginTop: 6},
  list: {padding: 14},
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
    gap: 12,
  },
  resultImageBox: {
    width: 60,
    height: 60,
    backgroundColor: COLORS.lightGray,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultEmoji: {fontSize: 28},
  resultInfo: {flex: 1},
  resultName: {fontSize: 14, fontWeight: '600', color: COLORS.textPrimary},
  resultUnit: {fontSize: 11, color: COLORS.gray, marginTop: 2},
  priceRow: {flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6},
  resultPrice: {fontSize: 14, fontWeight: '800', color: COLORS.textPrimary},
  resultMrp: {
    fontSize: 12,
    color: COLORS.gray,
    textDecorationLine: 'line-through',
  },
  discountChip: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  discountText: {fontSize: 10, color: COLORS.primary, fontWeight: '700'},
  arrow: {fontSize: 20, color: COLORS.gray},
});
