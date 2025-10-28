import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';

import { useApp } from '../../context/AppContext';
import { usePermissions } from '../../hooks/usePermissions';
import PermissionGuard from '../../components/common/PermissionGuard';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { TransferStackParamList, Transfer } from '../../types';
import apiService from '../../services/api';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

type TransferListScreenNavigationProp = StackNavigationProp<TransferStackParamList, 'TransferList'>;

const TransferListScreen: React.FC = () => {
  const navigation = useNavigation<TransferListScreenNavigationProp>();
  const { state } = useApp();
  const { canCreate, canEdit, canDelete } = usePermissions();
  
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [filteredTransfers, setFilteredTransfers] = useState<Transfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'completed' | 'rejected'>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('');

  useEffect(() => {
    loadTransfers();
  }, []);

  useEffect(() => {
    filterTransfers();
  }, [transfers, searchQuery, statusFilter, sourceFilter]);

  const loadTransfers = async () => {
    try {
      setLoading(true);
      const response = await apiService.getAllTransfers({
        branch_id: state.branchId || '1',
      });
      
      if (response.success) {
        setTransfers(response.data);
      }
    } catch (error) {
      console.error('Error loading transfers:', error);
      Alert.alert('Error', 'Failed to load transfers');
    } finally {
      setLoading(false);
    }
  };

  const filterTransfers = () => {
    let filtered = transfers;

    if (searchQuery) {
      filtered = filtered.filter(transfer =>
        transfer.transfer_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        transfer.source_restaurant_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        transfer.destination_restaurant_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        transfer.initiated_by?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(transfer => 
        transfer.status?.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    if (sourceFilter) {
      filtered = filtered.filter(transfer => 
        transfer.source_restaurant_id === sourceFilter
      );
    }

    setFilteredTransfers(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTransfers();
    setRefreshing(false);
  };

  const getStatusColor = (status?: string) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return COLORS.warning;
      case 'approved':
        return COLORS.primary;
      case 'completed':
        return COLORS.success;
      case 'rejected':
        return COLORS.error;
      default:
        return COLORS.gray500;
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'clock';
      case 'approved':
        return 'check';
      case 'completed':
        return 'check-circle';
      case 'rejected':
        return 'times-circle';
      default:
        return 'question';
    }
  };

  const renderTransferItem = ({ item }: { item: Transfer }) => (
    <Card
      style={styles.transferCard}
      onPress={() => navigation.navigate('ViewTransfer', { transferId: item?.transfer_id || '' })}
    >
      <View style={styles.transferHeader}>
        <View style={styles.transferInfo}>
          <Text style={styles.transferId}>{item?.transfer_id || 'N/A'}</Text>
          <Text style={styles.initiatedBy}>Initiated by: {item?.initiated_by || 'Unknown'}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item?.status) }]}>
          <FontAwesomeIcon 
            icon={getStatusIcon(item?.status)} 
            size={16} 
            color={COLORS.white} 
          />
          <Text style={styles.statusText}>{item?.status || 'Unknown'}</Text>
        </View>
      </View>
      
      <View style={styles.transferDetails}>
        <View style={styles.locationRow}>
          <View style={styles.locationItem}>
            <FontAwesomeIcon icon="arrow-right" size={12} color={COLORS.gray500} />
            <Text style={styles.locationText}>
              {item?.source_restaurant_name || 'N/A'} → {item?.destination_restaurant_name || 'N/A'}
            </Text>
          </View>
        </View>
        
        <View style={styles.storeRow}>
          <Text style={styles.storeText}>
            {item?.source_store_name || 'N/A'} → {item?.destination_store_name || 'N/A'}
          </Text>
        </View>
      </View>
      
      <View style={styles.transferFooter}>
        <Text style={styles.itemCount}>{item.items?.length || 0} items</Text>
        {item?.created_at && (
          <Text style={styles.dateText}>
            {new Date(item.created_at).toLocaleDateString()}
          </Text>
        )}
      </View>
    </Card>
  );

  const StatusFilterButton = ({ title, value, onPress }: {
    title: string;
    value: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        statusFilter === value && styles.filterButtonActive
      ]}
      onPress={onPress}
    >
      <Text style={[
        styles.filterButtonText,
        statusFilter === value && styles.filterButtonTextActive
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <FontAwesomeIcon icon="spinner" size={24} color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading transfers...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Transfers</Text>
          <Text style={styles.headerSubtitle}>
            {filteredTransfers.length} transfer{filteredTransfers.length !== 1 ? 's' : ''} found
          </Text>
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <FontAwesomeIcon icon="search" size={16} color={COLORS.gray500} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search transfers..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={COLORS.gray500}
            />
          </View>
        </View>

        <View style={styles.filterContainer}>
          <Text style={styles.filterLabel}>Filter by Status:</Text>
          <View style={styles.filterRow}>
            <StatusFilterButton
              title="All"
              value="all"
              onPress={() => setStatusFilter('all')}
            />
            <StatusFilterButton
              title="Pending"
              value="pending"
              onPress={() => setStatusFilter('pending')}
            />
            <StatusFilterButton
              title="Approved"
              value="approved"
              onPress={() => setStatusFilter('approved')}
            />
            <StatusFilterButton
              title="Completed"
              value="completed"
              onPress={() => setStatusFilter('completed')}
            />
            <StatusFilterButton
              title="Rejected"
              value="rejected"
              onPress={() => setStatusFilter('rejected')}
            />
          </View>
        </View>

        <View style={styles.actionContainer}>
          {canCreate('transfers') && (
            <Button
              title="Create Transfer"
              onPress={() => navigation.navigate('CreateTransfer')}
              icon="plus"
              style={styles.createButton}
            />
          )}
        </View>

        <FlatList
          data={filteredTransfers}
          keyExtractor={(item) => item?.transfer_id || Math.random().toString()}
          renderItem={renderTransferItem}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <FontAwesomeIcon icon="exchange-alt" size={48} color={COLORS.gray500} />
              <Text style={styles.emptyText}>No transfers found</Text>
              <Text style={styles.emptySubtext}>
                {searchQuery || statusFilter !== 'all' 
                  ? 'Try adjusting your search or filter criteria.'
                  : 'Transfers will appear here once they are created.'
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
  filterContainer: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterButtonText: {
    fontSize: 12,
    color: COLORS.gray500,
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: COLORS.white,
  },
  actionContainer: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  createButton: {
    backgroundColor: COLORS.primary,
  },
  listContainer: {
    padding: 16,
  },
  transferCard: {
    marginBottom: 12,
    padding: 16,
  },
  transferHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  transferInfo: {
    flex: 1,
  },
  transferId: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  initiatedBy: {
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
  transferDetails: {
    marginBottom: 12,
  },
  locationRow: {
    marginBottom: 4,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 14,
    color: COLORS.textPrimary,
    marginLeft: 8,
  },
  storeRow: {
    marginLeft: 20,
  },
  storeText: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  transferFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemCount: {
    fontSize: 14,
    color: COLORS.gray500,
  },
  dateText: {
    fontSize: 12,
    color: COLORS.gray500,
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

export default TransferListScreen;
