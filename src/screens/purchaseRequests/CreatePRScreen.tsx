import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';

import { useApp } from '../../context/AppContext';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Card from '../../components/common/Card';
import { CreatePRRequest, PRItem, Branch, Store, Item, Supplier } from '../../types';
import apiService from '../../services/api';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

const CreatePRScreen: React.FC = () => {
  const navigation = useNavigation();
  const { state } = useApp();
  
  // Request type: 'vendor' or 'transfer'
  const [requestType, setRequestType] = useState<'vendor' | 'transfer'>('vendor');
  
  // Master data
  const [branches, setBranches] = useState<Branch[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  
  // Form data
  const [formData, setFormData] = useState<CreatePRRequest>({
    branch_id: state.user?.branch_id?.toString() || '',
    branch_name: state.user?.branch_name || '',
    store_id: '',
    store_name: '',
    employee_id: state.user?.id || '',
    requestor: state.user?.name || '',
    pr_approval_status: 'Draft',
    is_ai_generated: false,
    items: [],
  });
  
  // New item form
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
  
  // Transfer-specific fields
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [availableBranches, setAvailableBranches] = useState<(Branch & { transferableQuantity: string; distance: string })[]>([]);
  const [selectedDestinationBranch, setSelectedDestinationBranch] = useState<(Branch & { transferableQuantity: string; distance: string }) | null>(null);
  const [transferableQuantity, setTransferableQuantity] = useState<string>('0');
  
  // Vendor-specific fields
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [quotationType, setQuotationType] = useState<string>('No quotation (use MRP)');
  const [brand, setBrand] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  
  // Dropdown visibility states
  const [showItemDropdown, setShowItemDropdown] = useState(false);
  const [showSupplierDropdown, setShowSupplierDropdown] = useState(false);
  const [showDestinationBranchDropdown, setShowDestinationBranchDropdown] = useState(false);
  const [showBrandDropdown, setShowBrandDropdown] = useState(false);
  const [showQuotationDropdown, setShowQuotationDropdown] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [loadingMasterData, setLoadingMasterData] = useState(true);

  // Static data for quotation types (these are typically not from master data)
  const quotationTypes = ['No quotation (use MRP)', 'Quote #001', 'Quote #002', 'Quote #003'];

  // Load master data on component mount
  useEffect(() => {
    loadMasterData();
  }, []);

  // Debug form data changes
  useEffect(() => {
    console.log('Form data updated:', formData);
  }, [formData]);

  // Ensure store data is set after loading master data
  useEffect(() => {
    if (!loadingMasterData && (!formData.store_id || !formData.store_name)) {
      console.log('=== Ensuring store data is set ===');
      console.log('Current form data:', formData);
      console.log('User branch info:', { branch_id: state.user?.branch_id, branch_name: state.user?.branch_name });
      
      // Try to load store for user's branch
      if (state.user?.branch_id) {
        loadStoreForBranch(state.user.branch_id.toString());
      } else {
        setFormData(prev => ({
          ...prev,
          branch_id: state.user?.branch_id?.toString() || '1',
          branch_name: state.user?.branch_name || 'Default Branch',
          store_id: prev.store_id || '1',
          store_name: prev.store_name || 'Default Store',
        }));
      }
    }
  }, [loadingMasterData, formData.store_id, formData.store_name, state.user?.branch_id, state.user?.branch_name]);

  // Load transferable branches when item is selected for transfer
  useEffect(() => {
    if (requestType === 'transfer' && selectedItem) {
      loadTransferableBranches();
    }
  }, [selectedItem, requestType]);

  const loadMasterData = async () => {
    try {
      setLoadingMasterData(true);
      
      // Set user's branch information immediately
      console.log('=== Loading Master Data ===');
      console.log('User branch info:', {
        branch_id: state.user?.branch_id,
        branch_name: state.user?.branch_name
      });
      
      // Load all master data from APIs - fetch stores for user's branch
      const [branchesRes, storesRes, itemsRes, suppliersRes, categoriesRes] = await Promise.all([
        apiService.getBranches(),
        apiService.getStores(state.user?.branch_id?.toString()), // Pass user's branch ID
        apiService.getItems(),
        apiService.getSuppliers(),
        apiService.getCategories(),
      ]);

      console.log('Raw branches response:', branchesRes);
      console.log('Raw stores response:', storesRes);

      if (branchesRes.success) {
        setBranches(branchesRes.data);
        console.log('Branches loaded successfully:', branchesRes.data.length);
        console.log('Branches data:', branchesRes.data);
      } else {
        console.error('Failed to load branches:', branchesRes.message);
        console.log('Branches response details:', branchesRes);
      }

      if (storesRes.success) {
        setStores(storesRes.data);
        console.log('Stores loaded successfully for branch', state.user?.branch_id, ':', storesRes.data.length);
        console.log('Stores data for user branch:', storesRes.data);
      } else {
        console.error('Failed to load stores for branch', state.user?.branch_id, ':', storesRes.message);
        console.log('Stores response details:', storesRes);
      }

      if (itemsRes.success) {
        setItems(itemsRes.data);
        console.log('Items loaded:', itemsRes.data.length);
        console.log('Items data:', itemsRes.data);
      } else {
        console.error('Failed to load items:', itemsRes.message);
        console.log('Items response:', itemsRes);
      }

      if (suppliersRes.success) {
        setSuppliers(suppliersRes.data);
        console.log('Suppliers loaded:', suppliersRes.data.length);
        console.log('Suppliers data:', suppliersRes.data);
      } else {
        console.error('Failed to load suppliers:', suppliersRes.message);
        console.log('Suppliers response:', suppliersRes);
      }

      if (categoriesRes.success) {
        setCategories(categoriesRes.data);
        console.log('Categories loaded:', categoriesRes.data.length);
        console.log('Categories data:', categoriesRes.data);
      } else {
        console.error('Failed to load categories:', categoriesRes.message);
        console.log('Categories response:', categoriesRes);
      }

      // Load store for user's branch specifically
      if (state.user?.branch_id) {
        await loadStoreForBranch(state.user.branch_id.toString());
      } else {
        console.log('No user branch ID available, using default store');
        setFormData(prev => ({
          ...prev,
          store_id: '1',
          store_name: 'Default Store',
        }));
      }

    } catch (error) {
      console.error('Error loading master data:', error);
      // Set fallback values even if there's an error - use user's branch info
      console.log('=== Error fallback - setting default values ===');
      setFormData(prev => {
        const updated = {
          ...prev,
          branch_id: state.user?.branch_id?.toString() || '1',
          branch_name: state.user?.branch_name || 'Default Branch',
          store_id: '1',
          store_name: 'Default Store',
        };
        console.log('Error fallback form data updated:', updated);
        return updated;
      });
      Alert.alert('Error', 'Failed to load master data. Using user branch info with default store.');
    } finally {
      setLoadingMasterData(false);
    }
  };

  const loadStoreForBranch = async (branchId: string) => {
    try {
      console.log('=== Loading Store for Branch ===');
      console.log('Branch ID:', branchId);
      
      const storesResponse = await apiService.getStores(branchId);
      console.log('Store API response:', storesResponse);
      
      if (storesResponse.success && storesResponse.data.length > 0) {
        const store = storesResponse.data[0]; // Get first store for the branch
        console.log('Selected store:', store);
        console.log('Store details:', {
          id: store.id,
          name: store.name,
          branch_id: store.branch_id,
          type: store.type
        });
        
        setFormData(prev => {
          const updated = {
            ...prev,
            store_id: store.id,
            store_name: store.name,
          };
          console.log('Store updated in form data:', updated);
          return updated;
        });
        
        return store;
      } else {
        console.log('No stores found for branch, using default');
        setFormData(prev => {
          const updated = {
            ...prev,
            store_id: '1',
            store_name: 'Default Store',
          };
          console.log('Default store set in form data:', updated);
          return updated;
        });
        return null;
      }
    } catch (error) {
      console.error('Error loading store for branch:', error);
      setFormData(prev => {
        const updated = {
          ...prev,
          store_id: '1',
          store_name: 'Default Store',
        };
        console.log('Error fallback store set in form data:', updated);
        return updated;
      });
      return null;
    }
  };

  const setDefaultBranchAndStore = (branchesData: Branch[], storesData: Store[]) => {
    console.log('=== setDefaultBranchAndStore called ===');
    console.log('Available branches:', branchesData);
    console.log('Available stores for user branch:', storesData);
    console.log('Current user branch info:', {
      branch_id: state.user?.branch_id,
      branch_name: state.user?.branch_name
    });
    console.log('Current form data before update:', formData);
    
    // Use user's branch information (already set in formData initialization)
    // Update store information for user's branch
    if (storesData.length > 0) {
      const defaultStore = storesData[0]; // First store for user's branch
      console.log('Selected store for user branch:', defaultStore);
      setFormData(prev => {
        const updated = {
          ...prev,
          store_id: defaultStore.id,
          store_name: defaultStore.name,
        };
        console.log('Updated form data:', updated);
        return updated;
      });
    } else {
      console.log('No stores found for user branch, using fallback');
      setFormData(prev => {
        const updated = {
          ...prev,
          store_id: '1',
          store_name: 'Default Store',
        };
        console.log('Updated form data with fallback:', updated);
        return updated;
      });
    }
  };

  const loadTransferableBranches = async () => {
    if (!selectedItem) return;
    
    try {
      console.log('Loading transferable branches for item:', selectedItem);
      console.log('Current branches:', branches);
      console.log('Current user branch_id:', state.user?.branch_id);
      
      // Filter branches that have stock of the selected item (exclude user's current branch)
      const availableBranches = branches.filter(branch => branch.id !== state.user?.branch_id?.toString());
      console.log('Filtered branches:', availableBranches);
      
      // Add mock data for transferable quantities and distances
      const branchesWithStock = availableBranches.map((branch, index) => ({
        ...branch,
        transferableQuantity: (23.1 + index * 5.2).toFixed(1), // Mock quantity - varies by branch
        distance: (3.40 + index * 1.5).toFixed(2), // Mock distance - varies by branch
      }));
      
      console.log('Branches with stock data:', branchesWithStock);
      setAvailableBranches(branchesWithStock);
      setTransferableQuantity('23.1');
    } catch (error) {
      console.error('Error loading transferable branches:', error);
    }
  };

  const handleInputChange = (field: keyof CreatePRRequest, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleItemInputChange = (field: keyof PRItem, value: string) => {
    setNewItem(prev => ({ ...prev, [field]: value }));
  };

  const addItem = () => {
    if (!selectedItem || !newItem.quantity) {
      Alert.alert('Error', 'Please select an item and enter quantity');
      return;
    }

    if (requestType === 'transfer' && !selectedDestinationBranch) {
      Alert.alert('Error', 'Please select destination branch for transfer');
      return;
    }

    if (requestType === 'vendor' && !selectedSupplier) {
      Alert.alert('Error', 'Please select a supplier for vendor request');
      return;
    }

    const itemToAdd: PRItem = {
      ...newItem,
      item_id: selectedItem.id,
      item_name: selectedItem.name,
      item_type: selectedItem.type,
      preferred_supplier: requestType === 'vendor' ? selectedSupplier?.name || '' : '',
      preferred_supplier_id: requestType === 'vendor' ? selectedSupplier?.id || '' : '',
      preferred_manufacturer: brand || '', // Use brand as manufacturer for now
    };

    setFormData(prev => ({
      ...prev,
      items: [...prev.items, itemToAdd]
    }));

    // Reset form
    resetItemForm();
  };

  const resetItemForm = () => {
    setSelectedItem(null);
    setSelectedDestinationBranch(null);
    setSelectedSupplier(null);
    setSelectedCategory(null);
    setBrand('');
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
      status: 'Requested',
    });
  };

  // Dropdown component
  const DropdownComponent = ({ 
    label, 
    value, 
    options, 
    onSelect, 
    isVisible, 
    onToggle,
    placeholder = 'Select option',
    renderItem = (item: any) => item.name || item,
    getKey = (item: any) => item.id || item
  }: {
    label: string;
    value: any;
    options: any[];
    onSelect: (item: any) => void;
    isVisible: boolean;
    onToggle: () => void;
    placeholder?: string;
    renderItem?: (item: any) => string;
    getKey?: (item: any) => string;
  }) => (
    <View style={styles.dropdownContainer}>
      <Text style={styles.dropdownLabel}>{label}</Text>
      <TouchableOpacity style={styles.dropdown} onPress={onToggle}>
        <Text style={styles.dropdownText}>
          {value ? renderItem(value) : placeholder}
        </Text>
        <FontAwesomeIcon 
          icon={isVisible ? "chevron-up" : "chevron-down"} 
          size={16} 
          color={COLORS.gray500} 
        />
      </TouchableOpacity>
      
      {isVisible && (
        <View style={styles.dropdownList}>
          <ScrollView style={styles.dropdownScrollView} nestedScrollEnabled>
            {options.map((option) => (
              <TouchableOpacity
                key={getKey(option)}
                style={styles.dropdownItem}
                onPress={() => {
                  onSelect(option);
                  onToggle();
                }}
              >
                <Text style={styles.dropdownItemText}>
                  {renderItem(option)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );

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

    // Validate required fields
    console.log('Validating form data:', formData);
    
    if (!formData.branch_id || !formData.branch_name) {
      console.error('Branch validation failed:', { branch_id: formData.branch_id, branch_name: formData.branch_name });
      Alert.alert('Error', 'Branch information is missing. Please try again.');
      return;
    }

    if (!formData.store_id || !formData.store_name) {
      console.error('Store validation failed:', { store_id: formData.store_id, store_name: formData.store_name });
      Alert.alert('Error', 'Store information is missing. Please try again.');
      return;
    }

    if (!formData.employee_id || !formData.requestor) {
      console.error('Employee validation failed:', { employee_id: formData.employee_id, requestor: formData.requestor });
      Alert.alert('Error', 'Employee information is missing. Please try again.');
      return;
    }

    setLoading(true);
    try {
      // Update form data with Requested status
      const submitData = {
        ...formData,
        pr_approval_status: 'Requested',
        items: formData.items.map(item => ({
          ...item,
          status: 'Requested'
        }))
      };

      console.log('Submitting PR data:', JSON.stringify(submitData, null, 2));
      
      const response = await apiService.createPurchaseRequest(submitData);
      
      console.log('API Response:', response);
      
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
        console.error('API Error:', response.message);
        Alert.alert('Error', `Failed to create purchase request: ${response.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error creating PR:', error);
      const errorMessage = error instanceof Error ? error.message : 'Network error';
      Alert.alert('Error', `Failed to create purchase request: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  if (loadingMasterData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <FontAwesomeIcon icon="spinner" size={24} color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading master data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Request Type Selection */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Request Type</Text>
          <View style={styles.requestTypeContainer}>
            <TouchableOpacity
              style={[
                styles.requestTypeButton,
                requestType === 'vendor' && styles.requestTypeButtonActive
              ]}
              onPress={() => setRequestType('vendor')}
            >
              <Text style={[
                styles.requestTypeText,
                requestType === 'vendor' && styles.requestTypeTextActive
              ]}>
                Vendor (Purchase Request)
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.requestTypeButton,
                requestType === 'transfer' && styles.requestTypeButtonActive
              ]}
              onPress={() => setRequestType('transfer')}
            >
              <Text style={[
                styles.requestTypeText,
                requestType === 'transfer' && styles.requestTypeTextActive
              ]}>
                Transfer (Intra-Branch)
              </Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Branch Information */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Branch Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Branch:</Text>
            <Text style={styles.infoValue}>{formData.branch_name || 'Loading...'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Branch ID:</Text>
            <Text style={styles.infoValue}>{formData.branch_id || 'Loading...'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Store:</Text>
            <Text style={styles.infoValue}>{formData.store_name || 'Loading...'}</Text>
          </View>
        </Card>

        {/* Available Transferable Branches (only for transfer) */}
        {requestType === 'transfer' && selectedItem && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Available Transferable Branches</Text>
            {availableBranches.length > 0 ? (
              <View style={styles.branchesTable}>
                <View style={styles.tableHeader}>
                  <Text style={styles.tableHeaderText}>Branch Name</Text>
                  <Text style={styles.tableHeaderText}>Distance (km)</Text>
                  <Text style={styles.tableHeaderText}>Transferable Qty</Text>
                </View>
                {availableBranches.map((branch) => (
                  <View key={branch.id} style={styles.tableRow}>
                    <Text style={styles.tableCellText}>{branch.name}</Text>
                    <Text style={styles.tableCellText}>{branch.distance} km</Text>
                    <Text style={styles.tableCellText}>{branch.transferableQuantity}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.loadingContainer}>
                <FontAwesomeIcon icon="spinner" size={16} color={COLORS.primary} />
                <Text style={styles.loadingText}>Loading available branches...</Text>
              </View>
            )}
          </Card>
        )}

        {/* Add New Item Form */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Add New Item</Text>
          
          {/* Item Selection */}
          <DropdownComponent
            label="Item"
            value={selectedItem}
            options={items}
            onSelect={setSelectedItem}
            isVisible={showItemDropdown}
            onToggle={() => {
              console.log('Items array:', items);
              console.log('Items length:', items.length);
              setShowItemDropdown(!showItemDropdown);
            }}
            placeholder="Select item"
            renderItem={(item) => {
              console.log('Rendering item:', item);
              const name = item.name || item.item_name || item.title || 'Unknown';
              const id = item.id || item.item_id || 'N/A';
              return `${name} - Stock (${id})`;
            }}
          />

          {/* Request Type Display */}
          <View style={styles.dropdownContainer}>
            <Text style={styles.dropdownLabel}>Request Type</Text>
            <View style={styles.dropdown}>
              <Text style={styles.dropdownText}>
                {requestType === 'vendor' ? 'Vendor (Purchase Request)' : 'Transfer (Intra-Branch)'}
              </Text>
            </View>
          </View>

          {/* Dynamic Fields Based on Request Type */}
          {requestType === 'transfer' ? (
            <>
              {/* Transferable Quantity */}
              <Input
                label="Qty Transferable"
                value={transferableQuantity}
                onChangeText={setTransferableQuantity}
                placeholder="Transferable quantity"
                editable={false}
              />
              
              {/* Destination Branch */}
              <DropdownComponent
                label="Destination Branch"
                value={selectedDestinationBranch}
                options={availableBranches}
                onSelect={setSelectedDestinationBranch}
                isVisible={showDestinationBranchDropdown}
                onToggle={() => {
                  console.log('Available branches:', availableBranches);
                  setShowDestinationBranchDropdown(!showDestinationBranchDropdown);
                }}
                placeholder={availableBranches.length > 0 ? "Select destination branch" : "Select item first"}
                renderItem={(branch) => {
                  console.log('Rendering branch:', branch);
                  const name = branch.name || branch.branch_name || 'Unknown Branch';
                  const distance = branch.distance || '0';
                  return `${name} (${distance} km)`;
                }}
                getKey={(branch) => branch.id || branch.branch_id || branch}
              />
            </>
          ) : (
            <>
              {/* Supplier */}
              <DropdownComponent
                label="Supplier"
                value={selectedSupplier}
                options={suppliers}
                onSelect={setSelectedSupplier}
                isVisible={showSupplierDropdown}
                onToggle={() => {
                  console.log('Suppliers array:', suppliers);
                  console.log('Suppliers length:', suppliers.length);
                  setShowSupplierDropdown(!showSupplierDropdown);
                }}
                placeholder="Select supplier"
                renderItem={(supplier) => {
                  console.log('Rendering supplier:', supplier);
                  return supplier.name || supplier.supplier_name || supplier.title || 'Unknown Supplier';
                }}
                getKey={(supplier) => supplier.id || supplier.supplier_id || supplier}
              />
              
              {/* Quotation */}
              <DropdownComponent
                label="Quotation"
                value={quotationType}
                options={quotationTypes}
                onSelect={setQuotationType}
                isVisible={showQuotationDropdown}
                onToggle={() => setShowQuotationDropdown(!showQuotationDropdown)}
                placeholder="Select quotation"
                renderItem={(item) => item}
                getKey={(item) => item}
              />
            </>
          )}

          {/* Common Fields */}
          <View style={styles.rowContainer}>
            <View style={styles.halfWidth}>
              <DropdownComponent
                label="Category"
                value={selectedCategory}
                options={categories}
                onSelect={setSelectedCategory}
                isVisible={showCategoryDropdown}
                onToggle={() => {
                  console.log('Categories array:', categories);
                  console.log('Categories length:', categories.length);
                  setShowCategoryDropdown(!showCategoryDropdown);
                }}
                placeholder="Select category"
                renderItem={(category) => {
                  console.log('Rendering category:', category);
                  return category.name || category.category_name || category.title || 'Unknown Category';
                }}
                getKey={(category) => category.id || category.category_id || category}
              />
            </View>
            
            <View style={styles.halfWidth}>
              <Input
                label="Quantity"
                value={newItem.quantity}
                onChangeText={(value) => handleItemInputChange('quantity', value)}
                placeholder="Enter quantity"
                keyboardType="numeric"
              />
            </View>
          </View>
          
          <View style={styles.rowContainer}>
            <View style={styles.halfWidth}>
              <Input
                label="Unit Price"
                value={newItem.item_price}
                onChangeText={(value) => handleItemInputChange('item_price', value)}
                placeholder="Enter unit price"
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.halfWidth}>
              <Input
                label="Brand"
                value={brand}
                onChangeText={setBrand}
                placeholder="Enter brand name"
              />
            </View>
          </View>
          
          <Button
            title="+ Add Item"
            onPress={addItem}
            style={styles.addButton}
            icon="plus"
          />
        </Card>

        {/* Items List */}
        {formData.items.length > 0 && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Items ({formData.items.length})</Text>
            
            {formData.items.map((item, index) => (
              <View key={index} style={styles.itemRow}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.item_name}</Text>
                  <Text style={styles.itemDetails}>
                    {item.quantity} {item.qty_units} - ${item.item_price}
                  </Text>
                  {item.preferred_supplier && (
                    <Text style={styles.itemSupplier}>Supplier: {item.preferred_supplier}</Text>
                  )}
                  {item.preferred_manufacturer && (
                    <Text style={styles.itemSupplier}>Brand: {item.preferred_manufacturer}</Text>
                  )}
                  <Text style={styles.itemSupplier}>Status: {item.status}</Text>
                </View>
                
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeItem(index)}
                >
                  <FontAwesomeIcon icon="trash" size={16} color={COLORS.error} />
                </TouchableOpacity>
              </View>
            ))}
          </Card>
        )}

        {/* Submit Button */}
        <View style={styles.submitContainer}>
          <Button
            title="Create Purchase Request"
            onPress={handleSubmit}
            loading={loading}
            style={styles.submitButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.gray500,
  },
  requestTypeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  requestTypeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  requestTypeButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  requestTypeText: {
    fontSize: 14,
    color: COLORS.gray500,
    textAlign: 'center',
    fontWeight: '500',
  },
  requestTypeTextActive: {
    color: COLORS.white,
  },
  branchesTable: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tableHeaderText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tableCellText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  dropdownContainer: {
    marginBottom: 16,
  },
  dropdownLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: COLORS.background,
  },
  dropdownText: {
    fontSize: 16,
    color: COLORS.textPrimary,
    flex: 1,
  },
  dropdownList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    maxHeight: 200,
    zIndex: 1000,
    elevation: 5,
  },
  dropdownScrollView: {
    maxHeight: 200,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dropdownItemText: {
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  rowContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    marginTop: 8,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    marginBottom: 8,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  itemDetails: {
    fontSize: 14,
    color: COLORS.gray500,
    marginBottom: 2,
  },
  itemSupplier: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  removeButton: {
    padding: 8,
  },
  submitContainer: {
    marginTop: 16,
    marginBottom: 32,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  infoValue: {
    fontSize: 14,
    color: COLORS.gray500,
  },
});

export default CreatePRScreen;