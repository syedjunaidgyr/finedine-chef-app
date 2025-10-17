import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { useApp } from '../../context/AppContext';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Card from '../../components/common/Card';
import { CreatePRRequest, PRItem } from '../../types';
import apiService from '../../services/api';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

const CreatePRScreen: React.FC = () => {
  const navigation = useNavigation();
  const { state } = useApp();
  
  const [formData, setFormData] = useState<CreatePRRequest>({
    branch_id: state.branchId || '1',
    branch_name: 'Downtown Branch',
    store_id: '1',
    store_name: 'Main Store',
    employee_id: state.user?.id || 'EMP001',
    requestor: state.user?.name || '',
    pr_approval_status: 'Draft',
    is_ai_generated: false,
    items: [],
  });
  
  const [newItem, setNewItem] = useState<PRItem>({
    item_id: '',
    item_name: '',
    item_type: 'Ingredient',
    item_price: '',
    quantity: '',
    qty_units: 'kg',
    preferred_supplier: '',
    preferred_supplier_id: '',
    preferred_manufacturer: '',
    status: 'Draft',
  });
  
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: keyof CreatePRRequest, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleItemInputChange = (field: keyof PRItem, value: string) => {
    setNewItem(prev => ({ ...prev, [field]: value }));
  };

  const addItem = () => {
    if (!newItem.item_name || !newItem.quantity || !newItem.item_price) {
      Alert.alert('Error', 'Please fill in all required item fields');
      return;
    }

    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { ...newItem }]
    }));

    // Reset new item form
    setNewItem({
      item_id: '',
      item_name: '',
      item_type: 'Ingredient',
      item_price: '',
      quantity: '',
      qty_units: 'kg',
      preferred_supplier: '',
      preferred_supplier_id: '',
      preferred_manufacturer: '',
      status: 'Draft',
    });
  };

  const removeItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async () => {
    if (formData.items.length === 0) {
      Alert.alert('Error', 'Please add at least one item');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.createPurchaseRequest(formData);
      
      if (response.success) {
        Alert.alert(
          'Success',
          'Purchase request created successfully',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        Alert.alert('Error', 'Failed to create purchase request');
      }
    } catch (error) {
      console.error('Error creating PR:', error);
      Alert.alert('Error', 'Failed to create purchase request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Basic Information */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <Input
            label="Branch Name"
            value={formData.branch_name}
            onChangeText={(value) => handleInputChange('branch_name', value)}
            placeholder="Enter branch name"
          />
          
          <Input
            label="Store Name"
            value={formData.store_name}
            onChangeText={(value) => handleInputChange('store_name', value)}
            placeholder="Enter store name"
          />
          
          <Input
            label="Requestor"
            value={formData.requestor}
            onChangeText={(value) => handleInputChange('requestor', value)}
            placeholder="Enter requestor name"
          />
        </Card>

        {/* Add New Item */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Add New Item</Text>
          
          <Input
            label="Item Name"
            value={newItem.item_name}
            onChangeText={(value) => handleItemInputChange('item_name', value)}
            placeholder="Enter item name"
          />
          
          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Input
                label="Quantity"
                value={newItem.quantity}
                onChangeText={(value) => handleItemInputChange('quantity', value)}
                placeholder="Enter quantity"
                keyboardType="numeric"
              />
            </View>
            <View style={styles.halfWidth}>
              <Input
                label="Units"
                value={newItem.qty_units}
                onChangeText={(value) => handleItemInputChange('qty_units', value)}
                placeholder="kg, g, L, etc."
              />
            </View>
          </View>
          
          <Input
            label="Price"
            value={newItem.item_price}
            onChangeText={(value) => handleItemInputChange('item_price', value)}
            placeholder="Enter price"
            keyboardType="numeric"
          />
          
          <Input
            label="Preferred Supplier"
            value={newItem.preferred_supplier || ''}
            onChangeText={(value) => handleItemInputChange('preferred_supplier', value)}
            placeholder="Enter supplier name"
          />
          
          <Button
            title="Add Item"
            onPress={addItem}
            variant="outline"
            fullWidth
          />
        </Card>

        {/* Items List */}
        {formData.items.length > 0 && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Items ({formData.items.length})</Text>
            
            {formData.items.map((item, index) => (
              <View key={index} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemName}>{item.item_name}</Text>
                  <Button
                    title="Remove"
                    onPress={() => removeItem(index)}
                    variant="ghost"
                    size="small"
                  />
                </View>
                <View style={styles.itemDetails}>
                  <Text style={styles.itemDetail}>
                    Qty: {item.quantity} {item.qty_units}
                  </Text>
                  <Text style={styles.itemDetail}>
                    Price: ${item.item_price}
                  </Text>
                  {item.preferred_supplier && (
                    <Text style={styles.itemDetail}>
                      Supplier: {item.preferred_supplier}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </Card>
        )}

        {/* Submit Button */}
        <View style={styles.submitSection}>
          <Button
            title="Create Purchase Request"
            onPress={handleSubmit}
            loading={loading}
            fullWidth
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
  },
  scrollView: {
    flex: 1,
    padding: SPACING.md,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  halfWidth: {
    flex: 1,
  },
  itemCard: {
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  itemName: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: '600',
    color: COLORS.textPrimary,
    flex: 1,
  },
  itemDetails: {
    gap: SPACING.xs,
  },
  itemDetail: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  submitSection: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.xl,
  },
});

export default CreatePRScreen;
