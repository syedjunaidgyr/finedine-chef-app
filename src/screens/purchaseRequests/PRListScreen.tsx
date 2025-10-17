import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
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
import { PurchaseRequestStackParamList } from '../../types';
import apiService from '../../services/api';
import { PurchaseRequest } from '../../types';
import { COLORS, TYPOGRAPHY, SPACING, STATUS_TYPES } from '../../constants';

type PRListScreenNavigationProp = StackNavigationProp<PurchaseRequestStackParamList, 'PRList'>;

const PRListScreen: React.FC = () => {
  const navigation = useNavigation<PRListScreenNavigationProp>();
  const { state } = useApp();
  const { canCreate, canEdit, canDelete } = usePermissions();
  
  const [purchaseRequests, setPurchaseRequests] = useState<PurchaseRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'draft' | 'requested' | 'approved'>('all');

  useEffect(() => {
    loadPurchaseRequests();
  }, [filter]);

  const loadPurchaseRequests = async () => {
    try {
      setLoading(true);
      const response = await apiService.getPurchaseRequests({
        branch_id: state.branchId || '1',
        role: 'admin',
        is_ai_generated: false,
      });
      
      if (response.success) {
        let filteredPRs = response.data;
        
        if (filter !== 'all') {
          filteredPRs = response.data.filter(pr => 
            pr.pr_approval_status.toLowerCase() === filter.toLowerCase()
          );
        }
        
        setPurchaseRequests(filteredPRs);
      }
    } catch (error) {
      console.error('Error loading purchase requests:', error);
      Alert.alert('Error', 'Failed to load purchase requests');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPurchaseRequests();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'draft':
        return COLORS.gray500;
      case 'requested':
        return COLORS.warning;
      case 'approved':
        return COLORS.success;
      case 'rejected':
        return COLORS.error;
      default:
        return COLORS.gray500;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'draft':
        return 'edit';
      case 'requested':
        return 'clock';
      case 'approved':
        return 'check-circle';
      case 'rejected':
        return 'times-circle';
      default:
        return 'question';
    }
  };

  const renderPRItem = ({ item }: { item: PurchaseRequest }) => (
    <Card
      style={styles.prCard}
      onPress={() => navigation.navigate('ViewPR', { prId: item?.pr_id || '' })}
    >
      <View style={styles.prHeader}>
        <View style={styles.prInfo}>
          <Text style={styles.prId}>{item?.pr_id || 'N/A'}</Text>
          <Text style={styles.requestor}>{item?.requestor || 'Unknown'}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item?.pr_approval_status) }]}>
          <FontAwesomeIcon 
            icon={getStatusIcon(item?.pr_approval_status)} 
            size={16} 
            color={COLORS.white} 
          />
          <Text style={styles.statusText}>{item?.pr_approval_status || 'Unknown'}</Text>
        </View>
      </View>
      
      <View style={styles.prDetails}>
        <Text style={styles.branchName}>{item?.branch_name || 'N/A'}</Text>
        <Text style={styles.storeName}>{item?.store_name || 'N/A'}</Text>
      </View>
      
      <View style={styles.prFooter}>
        <Text style={styles.itemCount}>{item.items?.length || 0} items</Text>
        {item?.is_ai_generated && (
          <View style={styles.aiBadge}>
            <FontAwesomeIcon icon="magic" size={12} color={COLORS.primary} />
            <Text style={styles.aiText}>AI</Text>
          </View>
        )}
      </View>
    </Card>
  );

  const FilterButton = ({ title, value, onPress }: {
    title: string;
    value: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        filter === value && styles.activeFilterButton
      ]}
      onPress={onPress}
    >
      <Text style={[
        styles.filterText,
        filter === value && styles.activeFilterText
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Purchase Requests</Text>
          <Text style={styles.headerSubtitle}>{purchaseRequests?.length || 0} requests</Text>
        </View>
        <PermissionGuard screenName="item_purchase_requests" action="create">
          <Button
            title="Create PR"
            onPress={() => navigation.navigate('CreatePR')}
            size="small"
            icon={<FontAwesomeIcon icon="plus" size={16} color={COLORS.white} />}
          />
        </PermissionGuard>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filtersContainer}>
        <FilterButton title="All" value="all" onPress={() => setFilter('all')} />
        <FilterButton title="Draft" value="draft" onPress={() => setFilter('draft')} />
        <FilterButton title="Requested" value="requested" onPress={() => setFilter('requested')} />
        <FilterButton title="Approved" value="approved" onPress={() => setFilter('approved')} />
      </View>

      {/* AI Generate Button */}
      <PermissionGuard screenName="ai" action="create">
        <View style={styles.aiSection}>
          <Button
            title="AI Generate PRs"
            onPress={() => navigation.navigate('AIGeneratePR')}
            variant="secondary"
            fullWidth
            icon={<FontAwesomeIcon icon="magic" size={16} color={COLORS.white} />}
          />
        </View>
      </PermissionGuard>

      {/* PR List */}
      <FlatList
        data={purchaseRequests}
        keyExtractor={(item) => item?.pr_id || Math.random().toString()}
        renderItem={renderPRItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <FontAwesomeIcon icon="shopping-cart" size={64} color={COLORS.gray300} />
            <Text style={styles.emptyTitle}>No Purchase Requests</Text>
            <Text style={styles.emptySubtitle}>
              Create your first purchase request or generate one with AI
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
    backgroundColor: COLORS.backgroundSecondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  filtersContainer: {
    flexDirection: 'row',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  filterButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeFilterButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  activeFilterText: {
    color: COLORS.white,
  },
  aiSection: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
  },
  listContainer: {
    padding: SPACING.md,
    paddingTop: 0,
  },
  prCard: {
    marginBottom: SPACING.md,
  },
  prHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  prInfo: {
    flex: 1,
  },
  prId: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  requestor: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    gap: SPACING.xs,
  },
  statusText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.white,
    fontWeight: '500',
  },
  prDetails: {
    marginBottom: SPACING.sm,
  },
  branchName: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  storeName: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  prFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemCount: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.primary + '20',
    borderRadius: 8,
    gap: SPACING.xs,
  },
  aiText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.primary,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: SPACING['3xl'],
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  emptySubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
});

export default PRListScreen;
