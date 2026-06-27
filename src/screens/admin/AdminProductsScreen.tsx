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
  TextInput,
  ScrollView,
  Alert,
  Switch,
  StatusBar,
} from 'react-native';
import {adminApi, ProductRequest} from '../../api/adminApi';
import {Product, Category} from '../../types';
import {COLORS} from '../../constants';
import {productApi} from '../../api/productApi';

const emptyForm: ProductRequest = {
  name: '',
  description: '',
  price: 0,
  mrp: 0,
  categoryId: 0,
  brand: '',
  unit: '',
  imageUrl: '',
  isActive: true,
};

interface ProductFormProps {
  visible: boolean;
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSave: (data: ProductRequest) => Promise<void>;
}

function ProductForm({visible, product, categories, onClose, onSave}: ProductFormProps) {
  const [form, setForm] = useState<ProductRequest>(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        description: product.description || '',
        price: product.price,
        mrp: product.mrp || 0,
        categoryId: product.category?.categoryId ?? 0,
        brand: product.brand || '',
        unit: product.unit || '',
        imageUrl: product.imageUrl || '',
        isActive: product.isActive ?? true,
      });
    } else {
      setForm(emptyForm);
    }
  }, [product, visible]);

  const set = (key: keyof ProductRequest, value: any) =>
    setForm(f => ({...f, [key]: value}));

  const handleSave = async () => {
    if (!form.name.trim()) {
      Alert.alert('Validation', 'Product name is required');
      return;
    }
    if (form.price <= 0) {
      Alert.alert('Validation', 'Price must be greater than 0');
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.formContainer}>
        <View style={styles.formHeader}>
          <Text style={styles.formTitle}>{product ? 'Edit Product' : 'Add Product'}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>
        <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.fieldLabel}>Product Name *</Text>
          <TextInput
            style={styles.input}
            value={form.name}
            onChangeText={v => set('name', v)}
            placeholder="e.g. Tata Salt 1kg"
            placeholderTextColor={COLORS.textSecondary}
          />

          <Text style={styles.fieldLabel}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={form.description}
            onChangeText={v => set('description', v)}
            placeholder="Product description"
            placeholderTextColor={COLORS.textSecondary}
            multiline
            numberOfLines={3}
          />

          <View style={styles.row}>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Price (₹) *</Text>
              <TextInput
                style={styles.input}
                value={form.price ? String(form.price) : ''}
                onChangeText={v => set('price', parseFloat(v) || 0)}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>MRP (₹)</Text>
              <TextInput
                style={styles.input}
                value={form.mrp ? String(form.mrp) : ''}
                onChangeText={v => set('mrp', parseFloat(v) || 0)}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>
          </View>

          <Text style={styles.fieldLabel}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryRow}>
            {categories.map(c => (
              <TouchableOpacity
                key={c.categoryId}
                style={[styles.catChip, form.categoryId === c.categoryId && styles.catChipActive]}
                onPress={() => set('categoryId', c.categoryId)}>
                <Text style={[styles.catChipText, form.categoryId === c.categoryId && styles.catChipTextActive]}>
                  {c.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.row}>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Brand</Text>
              <TextInput
                style={styles.input}
                value={form.brand}
                onChangeText={v => set('brand', v)}
                placeholder="e.g. Amul"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Unit</Text>
              <TextInput
                style={styles.input}
                value={form.unit}
                onChangeText={v => set('unit', v)}
                placeholder="e.g. 1kg, 500ml"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>
          </View>

          <Text style={styles.fieldLabel}>Image URL</Text>
          <TextInput
            style={styles.input}
            value={form.imageUrl}
            onChangeText={v => set('imageUrl', v)}
            placeholder="https://..."
            placeholderTextColor={COLORS.textSecondary}
            autoCapitalize="none"
          />

          <View style={styles.switchRow}>
            <Text style={styles.fieldLabel}>Active</Text>
            <Switch
              value={form.isActive}
              onValueChange={v => set('isActive', v)}
              trackColor={{false: COLORS.border, true: COLORS.primary}}
              thumbColor={COLORS.white}
            />
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}>
            {saving ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.saveBtnText}>{product ? 'Save Changes' : 'Add Product'}</Text>
            )}
          </TouchableOpacity>
          <View style={styles.bottomPad} />
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function AdminProductsScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        adminApi.getAllProducts(),
        productApi.getCategories(),
      ]);
      setProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch {
      Alert.alert('Error', 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (data: ProductRequest) => {
    try {
      if (editProduct) {
        const res = await adminApi.updateProduct(editProduct.productId, data);
        setProducts(prev =>
          prev.map(p => (p.productId === editProduct.productId ? res.data.data : p)),
        );
      } else {
        const res = await adminApi.createProduct(data);
        setProducts(prev => [res.data.data, ...prev]);
      }
      setShowForm(false);
      setEditProduct(null);
    } catch {
      Alert.alert('Error', 'Failed to save product');
      throw new Error('save failed');
    }
  };

  const handleDelete = (product: Product) => {
    Alert.alert('Delete Product', `Delete "${product.name}"?`, [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminApi.deleteProduct(product.productId);
            setProducts(prev => prev.filter(p => p.productId !== product.productId));
          } catch {
            Alert.alert('Error', 'Failed to delete product');
          }
        },
      },
    ]);
  };

  const renderProduct = ({item}: {item: Product}) => (
    <View style={styles.productCard}>
      <View style={styles.productInfo}>
        <View style={styles.productImagePlaceholder}>
          <Text style={styles.productImageIcon}>🛍️</Text>
        </View>
        <View style={styles.productText}>
          <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.productMeta}>{item.brand || 'No brand'} · {item.unit || ''}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.productPrice}>₹{item.price}</Text>
            {item.mrp && item.mrp > item.price && (
              <Text style={styles.productMrp}>₹{item.mrp}</Text>
            )}
          </View>
        </View>
      </View>
      <View style={styles.productActions}>
        <View style={[styles.activeBadge, {backgroundColor: item.isActive ? '#E8F5E9' : '#FFEBEE'}]}>
          <Text style={[styles.activeBadgeText, {color: item.isActive ? COLORS.primary : COLORS.danger}]}>
            {item.isActive ? 'Active' : 'Inactive'}
          </Text>
        </View>
        <View style={styles.actionBtns}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => {
              setEditProduct(item);
              setShowForm(true);
            }}>
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item)}>
            <Text style={styles.deleteBtnText}>Del</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <View style={styles.topBar}>
        <Text style={styles.count}>{products.length} products</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => {
            setEditProduct(null);
            setShowForm(true);
          }}>
          <Text style={styles.addBtnText}>+ Add Product</Text>
        </TouchableOpacity>
      </View>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={item => String(item.productId)}
          renderItem={renderProduct}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={load} colors={[COLORS.primary]} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No products yet</Text>
            </View>
          }
        />
      )}
      <ProductForm
        visible={showForm}
        product={editProduct}
        categories={categories}
        onClose={() => {
          setShowForm(false);
          setEditProduct(null);
        }}
        onSave={handleSave}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  count: {fontSize: 13, color: COLORS.textSecondary, fontWeight: '500'},
  addBtn: {backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8},
  addBtnText: {color: COLORS.white, fontWeight: '700', fontSize: 13},
  list: {padding: 12, gap: 10},
  productCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  productInfo: {flexDirection: 'row', gap: 12, marginBottom: 10},
  productImagePlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productImageIcon: {fontSize: 26},
  productText: {flex: 1},
  productName: {fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 2},
  productMeta: {fontSize: 12, color: COLORS.textSecondary, marginBottom: 4},
  priceRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  productPrice: {fontSize: 15, fontWeight: '800', color: COLORS.primary},
  productMrp: {fontSize: 12, color: COLORS.textSecondary, textDecorationLine: 'line-through'},
  productActions: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  activeBadge: {paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20},
  activeBadgeText: {fontSize: 11, fontWeight: '700'},
  actionBtns: {flexDirection: 'row', gap: 8},
  editBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.primaryLight,
  },
  editBtnText: {fontSize: 12, fontWeight: '700', color: COLORS.primary},
  deleteBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FFEBEE',
  },
  deleteBtnText: {fontSize: 12, fontWeight: '700', color: COLORS.danger},
  empty: {alignItems: 'center', paddingTop: 60},
  emptyText: {fontSize: 15, color: COLORS.textSecondary},
  // Form styles
  formContainer: {flex: 1, backgroundColor: COLORS.background},
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 52,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  formTitle: {fontSize: 18, fontWeight: '800', color: COLORS.textPrimary},
  closeBtn: {width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center'},
  closeBtnText: {fontSize: 15, color: COLORS.textSecondary},
  formScroll: {flex: 1, padding: 16},
  fieldLabel: {fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, marginTop: 14},
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  textArea: {height: 80, textAlignVertical: 'top'},
  row: {flexDirection: 'row', gap: 12},
  halfField: {flex: 1},
  categoryRow: {marginBottom: 4},
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
    backgroundColor: COLORS.white,
  },
  catChipActive: {backgroundColor: COLORS.primary, borderColor: COLORS.primary},
  catChipText: {fontSize: 13, color: COLORS.textSecondary, fontWeight: '500'},
  catChipTextActive: {color: COLORS.white, fontWeight: '700'},
  switchRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14},
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  saveBtnDisabled: {opacity: 0.6},
  saveBtnText: {color: COLORS.white, fontWeight: '700', fontSize: 16},
  bottomPad: {height: 40},
});
