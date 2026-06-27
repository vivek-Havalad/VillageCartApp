import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  ScrollView,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {addressApi, AddressRequest} from '../../api/addressApi';
import {COLORS} from '../../constants';
import {Address} from '../../types';

type NavProp = NativeStackNavigationProp<any>;

const LABELS = ['Home', 'Work', 'Other'];

export default function AddressScreen() {
  const navigation = useNavigation<NavProp>();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<AddressRequest>({
    houseNumber: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    label: 'Home',
    isDefault: false,
  });

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      setLoading(true);
      const res = await addressApi.getAll();
      setAddresses(res.data.data);
    } catch {
      Alert.alert('Error', 'Failed to load addresses');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!form.houseNumber || !form.street || !form.city || !form.state || !form.pincode) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }
    setSaving(true);
    try {
      await addressApi.add(form);
      await loadAddresses();
      setModalVisible(false);
      setForm({houseNumber: '', street: '', city: '', state: '', pincode: '', label: 'Home', isDefault: false});
    } catch {
      Alert.alert('Error', 'Failed to save address');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (addressId: number) => {
    Alert.alert('Delete Address', 'Remove this address?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await addressApi.delete(addressId);
            setAddresses(prev => prev.filter(a => a.addressId !== addressId));
          } catch {
            Alert.alert('Error', 'Failed to delete address');
          }
        },
      },
    ]);
  };

  const handleSetDefault = async (addressId: number) => {
    try {
      await addressApi.setDefault(addressId);
      setAddresses(prev =>
        prev.map(a => ({...a, isDefault: a.addressId === addressId})),
      );
    } catch {
      Alert.alert('Error', 'Failed to set default');
    }
  };

  const renderAddress = ({item}: {item: Address}) => (
    <View style={[styles.card, item.isDefault && styles.defaultCard]}>
      <View style={styles.cardHeader}>
        {item.label && (
          <View style={styles.labelChip}>
            <Text style={styles.labelText}>{item.label}</Text>
          </View>
        )}
        {item.isDefault && (
          <View style={styles.defaultChip}>
            <Text style={styles.defaultChipText}>Default</Text>
          </View>
        )}
      </View>
      <Text style={styles.addressLine}>
        {item.houseNumber}, {item.street}
      </Text>
      <Text style={styles.addressLine2}>
        {item.city}, {item.state} - {item.pincode}
      </Text>
      <View style={styles.cardActions}>
        {!item.isDefault && (
          <TouchableOpacity onPress={() => handleSetDefault(item.addressId)}>
            <Text style={styles.setDefaultText}>Set as Default</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => handleDelete(item.addressId)}>
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Saved Addresses</Text>
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <Text style={styles.addIcon}>+</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : addresses.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyEmoji}>📍</Text>
          <Text style={styles.emptyTitle}>No saved addresses</Text>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setModalVisible(true)}>
            <Text style={styles.addBtnText}>Add Address</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={addresses}
          keyExtractor={a => a.addressId.toString()}
          renderItem={renderAddress}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Add Address Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add New Address</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody} keyboardShouldPersistTaps="handled">
            <Text style={styles.fieldLabel}>Label</Text>
            <View style={styles.labelRow}>
              {LABELS.map(l => (
                <TouchableOpacity
                  key={l}
                  style={[styles.labelOption, form.label === l && styles.labelOptionSelected]}
                  onPress={() => setForm({...form, label: l})}>
                  <Text
                    style={[styles.labelOptionText, form.label === l && styles.labelOptionTextSelected]}>
                    {l}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>House / Flat No. *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 101, Block A"
              placeholderTextColor={COLORS.gray}
              value={form.houseNumber}
              onChangeText={v => setForm({...form, houseNumber: v})}
            />

            <Text style={styles.fieldLabel}>Street / Area *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. MG Road"
              placeholderTextColor={COLORS.gray}
              value={form.street}
              onChangeText={v => setForm({...form, street: v})}
            />

            <Text style={styles.fieldLabel}>City *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Bengaluru"
              placeholderTextColor={COLORS.gray}
              value={form.city}
              onChangeText={v => setForm({...form, city: v})}
            />

            <Text style={styles.fieldLabel}>State *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Karnataka"
              placeholderTextColor={COLORS.gray}
              value={form.state}
              onChangeText={v => setForm({...form, state: v})}
            />

            <Text style={styles.fieldLabel}>Pincode *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 560001"
              placeholderTextColor={COLORS.gray}
              keyboardType="numeric"
              maxLength={6}
              value={form.pincode}
              onChangeText={v => setForm({...form, pincode: v})}
            />

            <TouchableOpacity
              style={styles.defaultToggle}
              onPress={() => setForm({...form, isDefault: !form.isDefault})}>
              <View style={[styles.checkbox, form.isDefault && styles.checkboxChecked]}>
                {form.isDefault && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.defaultToggleText}>Set as default address</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.saveBtn, saving && styles.disabledBtn]}
              onPress={handleSave}
              disabled={saving}>
              {saving ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.saveBtnText}>Save Address</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {padding: 4},
  backText: {fontSize: 22, color: COLORS.textPrimary},
  headerTitle: {fontSize: 18, fontWeight: '700', color: COLORS.textPrimary},
  addIcon: {fontSize: 26, color: COLORS.primary, fontWeight: '700'},
  emptyBox: {flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32},
  emptyEmoji: {fontSize: 56, marginBottom: 14},
  emptyTitle: {fontSize: 18, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 20},
  addBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  addBtnText: {color: COLORS.white, fontSize: 15, fontWeight: '700'},
  list: {padding: 14, gap: 12},
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  defaultCard: {borderColor: COLORS.primary},
  cardHeader: {flexDirection: 'row', gap: 8, marginBottom: 8},
  labelChip: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  labelText: {fontSize: 11, color: COLORS.primary, fontWeight: '700'},
  defaultChip: {
    backgroundColor: COLORS.primary,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  defaultChipText: {fontSize: 11, color: COLORS.white, fontWeight: '700'},
  addressLine: {fontSize: 14, fontWeight: '600', color: COLORS.textPrimary},
  addressLine2: {fontSize: 13, color: COLORS.textSecondary, marginTop: 2},
  cardActions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  setDefaultText: {fontSize: 13, color: COLORS.primary, fontWeight: '600'},
  deleteText: {fontSize: 13, color: COLORS.danger, fontWeight: '600'},
  modal: {flex: 1, backgroundColor: COLORS.white},
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {fontSize: 18, fontWeight: '700', color: COLORS.textPrimary},
  closeBtn: {fontSize: 20, color: COLORS.gray, padding: 4},
  modalBody: {padding: 16},
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
    marginTop: 12,
  },
  labelRow: {flexDirection: 'row', gap: 8},
  labelOption: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  labelOptionSelected: {borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight},
  labelOptionText: {fontSize: 13, color: COLORS.textSecondary, fontWeight: '500'},
  labelOptionTextSelected: {color: COLORS.primary, fontWeight: '700'},
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 15,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  defaultToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
    marginBottom: 6,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {backgroundColor: COLORS.primary, borderColor: COLORS.primary},
  checkmark: {color: COLORS.white, fontSize: 13, fontWeight: '700'},
  defaultToggleText: {fontSize: 14, color: COLORS.textPrimary},
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  disabledBtn: {opacity: 0.7},
  saveBtnText: {color: COLORS.white, fontSize: 16, fontWeight: '700'},
});
