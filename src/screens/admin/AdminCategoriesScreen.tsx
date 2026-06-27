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
  StatusBar,
} from 'react-native';
import {adminApi, CategoryRequest} from '../../api/adminApi';
import {Category} from '../../types';
import {COLORS} from '../../constants';

interface CategoryFormProps {
  visible: boolean;
  category: Category | null;
  onClose: () => void;
  onSave: (data: CategoryRequest) => Promise<void>;
}

function CategoryForm({visible, category, onClose, onSave}: CategoryFormProps) {
  const [form, setForm] = useState<CategoryRequest>({name: '', description: '', imageUrl: ''});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (category) {
      setForm({
        name: category.name,
        description: category.description || '',
        imageUrl: category.imageUrl || '',
      });
    } else {
      setForm({name: '', description: '', imageUrl: ''});
    }
  }, [category, visible]);

  const handleSave = async () => {
    if (!form.name.trim()) {
      Alert.alert('Validation', 'Category name is required');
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
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{category ? 'Edit Category' : 'Add Category'}</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.fieldLabel}>Category Name *</Text>
          <TextInput
            style={styles.input}
            value={form.name}
            onChangeText={v => setForm(f => ({...f, name: v}))}
            placeholder="e.g. Dairy & Eggs"
            placeholderTextColor={COLORS.textSecondary}
          />

          <Text style={styles.fieldLabel}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={form.description}
            onChangeText={v => setForm(f => ({...f, description: v}))}
            placeholder="Category description"
            placeholderTextColor={COLORS.textSecondary}
            multiline
            numberOfLines={3}
          />

          <Text style={styles.fieldLabel}>Image URL</Text>
          <TextInput
            style={styles.input}
            value={form.imageUrl}
            onChangeText={v => setForm(f => ({...f, imageUrl: v}))}
            placeholder="https://..."
            placeholderTextColor={COLORS.textSecondary}
            autoCapitalize="none"
          />

          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}>
            {saving ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.saveBtnText}>{category ? 'Save Changes' : 'Add Category'}</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function AdminCategoriesScreen() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getAllCategories();
      setCategories(res.data.data || []);
    } catch {
      Alert.alert('Error', 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (data: CategoryRequest) => {
    try {
      if (editCategory) {
        const res = await adminApi.updateCategory(editCategory.categoryId, data);
        setCategories(prev =>
          prev.map(c => (c.categoryId === editCategory.categoryId ? res.data.data : c)),
        );
      } else {
        const res = await adminApi.createCategory(data);
        setCategories(prev => [res.data.data, ...prev]);
      }
      setShowForm(false);
      setEditCategory(null);
    } catch {
      Alert.alert('Error', 'Failed to save category');
      throw new Error('save failed');
    }
  };

  const handleDelete = (category: Category) => {
    Alert.alert('Delete Category', `Delete "${category.name}"?\nAll products in this category will be affected.`, [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminApi.deleteCategory(category.categoryId);
            setCategories(prev => prev.filter(c => c.categoryId !== category.categoryId));
          } catch {
            Alert.alert('Error', 'Failed to delete category');
          }
        },
      },
    ]);
  };

  const CAT_ICONS = ['🥛', '🥦', '🍎', '🧴', '🫙', '🍳', '🥤', '🌾', '🍫', '🧁'];

  const renderCategory = ({item, index}: {item: Category; index: number}) => (
    <View style={styles.catCard}>
      <View style={styles.catLeft}>
        <View style={[styles.catIconBox, {backgroundColor: `hsl(${(index * 40) % 360}, 60%, 90%)`}]}>
          <Text style={styles.catIcon}>{CAT_ICONS[index % CAT_ICONS.length]}</Text>
        </View>
        <View style={styles.catInfo}>
          <Text style={styles.catName}>{item.name}</Text>
          {item.description ? (
            <Text style={styles.catDesc} numberOfLines={1}>{item.description}</Text>
          ) : null}
        </View>
      </View>
      <View style={styles.catActions}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => {
            setEditCategory(item);
            setShowForm(true);
          }}>
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item)}>
          <Text style={styles.deleteBtnText}>Del</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <View style={styles.topBar}>
        <Text style={styles.count}>{categories.length} categories</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => {
            setEditCategory(null);
            setShowForm(true);
          }}>
          <Text style={styles.addBtnText}>+ Add Category</Text>
        </TouchableOpacity>
      </View>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={categories}
          keyExtractor={item => String(item.categoryId)}
          renderItem={renderCategory}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={load} colors={[COLORS.primary]} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No categories yet</Text>
            </View>
          }
        />
      )}
      <CategoryForm
        visible={showForm}
        category={editCategory}
        onClose={() => {
          setShowForm(false);
          setEditCategory(null);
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
  catCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  catLeft: {flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1},
  catIconBox: {width: 46, height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center'},
  catIcon: {fontSize: 22},
  catInfo: {flex: 1},
  catName: {fontSize: 15, fontWeight: '700', color: COLORS.textPrimary},
  catDesc: {fontSize: 12, color: COLORS.textSecondary, marginTop: 2},
  catActions: {flexDirection: 'row', gap: 8},
  editBtn: {paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, backgroundColor: COLORS.primaryLight},
  editBtnText: {fontSize: 12, fontWeight: '700', color: COLORS.primary},
  deleteBtn: {paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, backgroundColor: '#FFEBEE'},
  deleteBtnText: {fontSize: 12, fontWeight: '700', color: COLORS.danger},
  empty: {alignItems: 'center', paddingTop: 60},
  emptyText: {fontSize: 15, color: COLORS.textSecondary},
  modalOverlay: {flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end'},
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16},
  modalTitle: {fontSize: 18, fontWeight: '800', color: COLORS.textPrimary},
  closeBtnText: {fontSize: 18, color: COLORS.textSecondary},
  fieldLabel: {fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, marginTop: 14},
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  textArea: {height: 80, textAlignVertical: 'top'},
  saveBtn: {backgroundColor: COLORS.primary, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 20},
  saveBtnDisabled: {opacity: 0.6},
  saveBtnText: {color: COLORS.white, fontWeight: '700', fontSize: 16},
});
