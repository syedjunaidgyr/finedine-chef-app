import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  FlatList,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';

import { useApp } from '../../context/AppContext';
import { usePermissions } from '../../hooks/usePermissions';
import PermissionGuard from '../../components/common/PermissionGuard';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { StockItem } from '../../types';
import apiService from '../../services/api';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../constants';

const StockListScreen: React.FC = () => {
  const { state } = useApp();
  const { canView, canEdit, canCreate } = usePermissions();
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [filteredStock, setFilteredStock] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [lowStockFilter, setLowStockFilter] = useState(false);

  const itemTypes = ['Ingredient', 'Equipment', 'Utensil', 'Cleaning', 'Other'];

  useEffect(() => {
    loadStockData();
  }, []);

  useEffect(() => {
    filterStock();
  }, [stockItems, searchQuery, typeFilter, lowStockFilter]);

  const loadStockData = async () => {
    try {
      setLoading(true);
      
      // Try the legacy API first
      const legacyResponse = await apiService.getStocksLegacy();
      
      if (legacyResponse.success && legacyResponse.data && legacyResponse.data.length > 0) {
        // Transform the data to ensure proper field mapping
        const transformedData = legacyResponse.data.map((item: any) => ({
          id: item.id || item.stock_id,
          branch_id: item.branch_id?.toString() || '',
          branch_name: item.branch_name || '',
          store_id: item.store_id?.toString() || '',
          store_name: item.store_name || '',
          item_id: item.item_id?.toString() || '',
          item_name: item.item_name || item.name || '',
          item_type: item.item_type || item.type || '',
          batch: item.batch || item.batch_number || '',
          quantity: item.quantity?.toString() || item.qty?.toString() || '0',
          qty_units: item.qty_units || item.unit || item.units || '',
          preferred_suppliers: item.preferred_suppliers || '',
          preferred_manufacturer: item.preferred_manufacturer || '',
          expiry_date: item.expiry_date || item.expiry || '',
          created_at: item.created_at || item.createdAt || '',
          updated_at: item.updated_at || item.updatedAt || '',
        }));
        setStockItems(transformedData);
        return;
      }
      
      // Fallback to regular getStock API
      const response = await apiService.getStock({
        branch_id: state.branchId || '1',
        role: 'admin',
        item_type: 'Ingredient',
      });
      
      if (response.success) {
        // Transform the data to ensure proper field mapping
        const transformedData = (response.data || []).map((item: any) => ({
          id: item.id || item.stock_id,
          branch_id: item.branch_id?.toString() || '',
          branch_name: item.branch_name || '',
          store_id: item.store_id?.toString() || '',
          store_name: item.store_name || '',
          item_id: item.item_id?.toString() || '',
          item_name: item.item_name || item.name || '',
          item_type: item.item_type || item.type || '',
          batch: item.batch || item.batch_number || '',
          quantity: item.quantity?.toString() || item.qty?.toString() || '0',
          qty_units: item.qty_units || item.unit || item.units || '',
          preferred_suppliers: item.preferred_suppliers || '',
          preferred_manufacturer: item.preferred_manufacturer || '',
          expiry_date: item.expiry_date || item.expiry || '',
          created_at: item.created_at || item.createdAt || '',
          updated_at: item.updated_at || item.updatedAt || '',
        }));
        setStockItems(transformedData);
      } else {
        Alert.alert('Error', response.message || 'Failed to load stock data');
      }
    } catch (error) {
      console.error('Error loading stock data:', error);
      Alert.alert('Error', 'Failed to load stock data');
    } finally {
      setLoading(false);
    }
  };

  const filterStock = () => {
    let filtered = stockItems;

    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.batch.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (typeFilter) {
      filtered = filtered.filter(item => item.item_type === typeFilter);
    }

    if (lowStockFilter) {
      filtered = filtered.filter(item => {
        const quantity = parseFloat(item.quantity);
        return quantity < 10; // Consider less than 10 as low stock
      });
    }

    setFilteredStock(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStockData();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading stock data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const getStockStatus = (quantity: string) => {
    const qty = parseFloat(quantity);
    if (qty === 0) return { status: 'out', color: COLORS.error, icon: 'times-circle' };
    if (qty < 10) return { status: 'low', color: COLORS.warning, icon: 'exclamation-triangle' };
    return { status: 'good', color: COLORS.success, icon: 'check-circle' };
  };

  const renderStockItem = ({ item }: { item: StockItem }) => {
    const stockStatus = getStockStatus(item.quantity);
    
    return (
      <Card style={styles.stockCard}>
        <View style={styles.stockHeader}>
          <View style={styles.stockInfo}>
            <Text style={styles.stockName}>{item.item_name || 'Unknown Item'}</Text>
            <Text style={styles.stockType}>
              <FontAwesomeIcon icon="tag" size={12} color={COLORS.gray500} />
              {' '}{item.item_type || 'Unknown Type'}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: stockStatus.color }]}>
            <FontAwesomeIcon icon={stockStatus.icon as any} size={12} color={COLORS.white} />
            <Text style={styles.statusText}>
              {stockStatus.status.toUpperCase()}
            </Text>
          </View>
        </View>
        
        <View style={styles.stockDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Batch:</Text>
            <Text style={styles.detailValue}>{item.batch || 'N/A'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Quantity:</Text>
            <Text style={styles.detailValue}>
              {item.quantity || '0'} {item.qty_units || ''}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Store:</Text>
            <Text style={styles.detailValue}>{item.store_name || 'N/A'}</Text>
          </View>
          {item.expiry_date && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Expiry:</Text>
              <Text style={styles.detailValue}>
                {new Date(item.expiry_date).toLocaleDateString()}
              </Text>
            </View>
          )}
        </View>
      </Card>
    );
  };

  const lowStockCount = stockItems.filter(item => parseFloat(item.quantity) < 10).length;
  const outOfStockCount = stockItems.filter(item => parseFloat(item.quantity) === 0).length;

  return (
    <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Stock Overview</Text>
          <Text style={styles.headerSubtitle}>
            {filteredStock.length} item{filteredStock.length !== 1 ? 's' : ''} found
          </Text>
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <FontAwesomeIcon icon="search" size={16} color={COLORS.gray500} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search stock items..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={COLORS.gray500}
            />
          </View>
        </View>

        <ScrollView
          style={styles.summaryScrollView}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          <View style={styles.summaryContainer}>
            <Card style={styles.summaryCard}>
              <View style={styles.summaryItem}>
                <FontAwesomeIcon icon="box" size={24} color={COLORS.primary} />
                <View style={styles.summaryText}>
                  <Text style={styles.summaryNumber}>{stockItems.length}</Text>
                  <Text style={styles.summaryLabel}>Total Items</Text>
                </View>
              </View>
            </Card>

            <Card style={styles.summaryCard}>
              <View style={styles.summaryItem}>
                <FontAwesomeIcon icon="exclamation-triangle" size={24} color={COLORS.warning} />
                <View style={styles.summaryText}>
                  <Text style={styles.summaryNumber}>{lowStockCount}</Text>
                  <Text style={styles.summaryLabel}>Low Stock</Text>
                </View>
              </View>
            </Card>

            <Card style={styles.summaryCard}>
              <View style={styles.summaryItem}>
                <FontAwesomeIcon icon="times-circle" size={24} color={COLORS.error} />
                <View style={styles.summaryText}>
                  <Text style={styles.summaryNumber}>{outOfStockCount}</Text>
                  <Text style={styles.summaryLabel}>Out of Stock</Text>
                </View>
              </View>
            </Card>
          </View>
        </ScrollView>

        <FlatList
          data={filteredStock}
          keyExtractor={(item) => `${item.item_id}-${item.batch}`}
          renderItem={renderStockItem}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <FontAwesomeIcon icon="box" size={48} color={COLORS.gray500} />
              <Text style={styles.emptyText}>No stock items found</Text>
              <Text style={styles.emptySubtext}>
                {searchQuery || typeFilter || lowStockFilter
                  ? 'Try adjusting your search or filter criteria.'
                  : 'Stock items will appear here once they are added to the system.'
                }
              </Text>
            </View>
          }
        />
      </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.gray500,
  },
  searchContainer: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  summaryScrollView: {
    maxHeight: 120,
  },
  summaryContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  summaryCard: {
    minWidth: 140,
    padding: 16,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryText: {
    marginLeft: 12,
  },
  summaryNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  summaryLabel: {
    fontSize: 12,
    color: COLORS.gray500,
    marginTop: 2,
  },
  listContainer: {
    padding: 16,
  },
  stockCard: {
    marginBottom: 12,
    padding: 16,
  },
  stockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stockInfo: {
    flex: 1,
  },
  stockName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  stockType: {
    fontSize: 14,
    color: COLORS.gray500,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.white,
    marginLeft: 4,
  },
  stockDetails: {
    gap: 4,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 14,
    color: COLORS.gray500,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.textPrimary,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.gray500,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});

export default StockListScreen;
