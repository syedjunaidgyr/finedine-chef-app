import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { COLORS } from '../../constants';
import { Branch } from '../../types';
import apiService from '../../services/api';

type RootStackParamList = {
  Main: undefined;
};

type BranchListScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Main'>;

const BranchListScreen: React.FC = () => {
  const navigation = useNavigation<BranchListScreenNavigationProp>();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadBranches();
  }, []);

  const loadBranches = async () => {
    try {
      setLoading(true);
      const response = await apiService.getBranches();
      if (response.success) {
        setBranches(response.data);
      } else {
        Alert.alert('Error', response.message || 'Failed to load branches');
      }
    } catch (error: any) {
      console.error('Error loading branches:', error);
      Alert.alert('Error', error.message || 'Failed to load branches');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBranches();
    setRefreshing(false);
  };

  const renderBranchItem = ({ item }: { item: Branch }) => (
    <TouchableOpacity style={styles.branchCard}>
      <View style={styles.branchHeader}>
        <View style={styles.branchInfo}>
          <Text style={styles.branchName}>{item.name}</Text>
          {item.location && (
            <Text style={styles.branchLocation}>
              <FontAwesomeIcon icon="map-marker-alt" size={12} color={COLORS.gray} />
              {' '}{item.location}
            </Text>
          )}
        </View>
        <View style={[
          styles.statusBadge,
          { backgroundColor: item.status === 'active' ? COLORS.success : COLORS.danger }
        ]}>
          <Text style={styles.statusText}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>
      </View>
      
      {item.address && (
        <Text style={styles.branchAddress}>
          <FontAwesomeIcon icon="home" size={12} color={COLORS.gray} />
          {' '}{item.address}
        </Text>
      )}
      
      <View style={styles.branchFooter}>
        {item.phone && (
          <Text style={styles.branchContact}>
            <FontAwesomeIcon icon="phone" size={12} color={COLORS.gray} />
            {' '}{item.phone}
          </Text>
        )}
        {item.email && (
          <Text style={styles.branchContact}>
            <FontAwesomeIcon icon="envelope" size={12} color={COLORS.gray} />
            {' '}{item.email}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <FontAwesomeIcon icon="spinner" size={24} color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading branches...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Branches</Text>
        <Text style={styles.headerSubtitle}>
          {branches.length} branch{branches.length !== 1 ? 'es' : ''} found
        </Text>
      </View>

      <FlatList
        data={branches}
        keyExtractor={(item) => item.id}
        renderItem={renderBranchItem}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <FontAwesomeIcon icon="building" size={48} color={COLORS.gray} />
            <Text style={styles.emptyText}>No branches found</Text>
            <Text style={styles.emptySubtext}>
              Branches will appear here once they are added to the system.
            </Text>
          </View>
        }
      />
    </View>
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
    color: COLORS.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.gray,
  },
  listContainer: {
    padding: 16,
  },
  branchCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  branchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  branchInfo: {
    flex: 1,
  },
  branchName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  branchLocation: {
    fontSize: 14,
    color: COLORS.gray,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.white,
  },
  branchAddress: {
    fontSize: 14,
    color: COLORS.gray,
    marginBottom: 8,
  },
  branchFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  branchContact: {
    fontSize: 12,
    color: COLORS.gray,
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.gray,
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
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.gray,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});

export default BranchListScreen;
