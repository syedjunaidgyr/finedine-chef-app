import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Modal,
  Alert,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';

import { useApp } from '../../context/AppContext';
import { usePermissions } from '../../hooks/usePermissions';
import PermissionGuard from '../../components/common/PermissionGuard';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import apiService from '../../services/api';
import { DashboardData } from '../../types';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../constants';

const DashboardScreen: React.FC = () => {
  const { state, logout } = useApp();
  const { canCreate, canView } = usePermissions();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedTimePeriod, setSelectedTimePeriod] = useState('monthly');
  const [showTimePeriodDropdown, setShowTimePeriodDropdown] = useState(false);


  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    if (selectedTimePeriod) {
      loadDashboardData();
    }
  }, [selectedTimePeriod]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await apiService.generateInventoryDashboard({
        timePeriod: selectedTimePeriod,
        branch: '1'
      });
      
      if (response.success) {
        setDashboardData(response.data);
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleProfilePress = () => {
    setShowProfileModal(true);
  };

  const handleCloseProfile = () => {
    setShowProfileModal(false);
  };

  const timePeriodOptions = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'yearly', label: 'Yearly' },
  ];

  const handleTimePeriodSelect = (period: string) => {
    setSelectedTimePeriod(period);
    setShowTimePeriodDropdown(false);
  };

  const getTimePeriodLabel = (value: string) => {
    const option = timePeriodOptions.find(opt => opt.value === value);
    return option ? option.label : 'Monthly';
  };

  const StatCard = ({ title, value, icon, color, onPress }: {
    title: string;
    value: string | number;
    icon: any;
    color: string;
    onPress?: () => void;
  }) => (
    <Card
      style={[styles.statCard, { borderLeftColor: color, borderLeftWidth: 4 }] as any}
      onPress={onPress}
    >
      <View style={styles.statContent}>
        <View style={[styles.statIcon, { backgroundColor: `${color}15` }]}>
          <FontAwesomeIcon icon={icon} size={24} color={color} />
        </View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
    </Card>
  );

  const QuickActionButton = ({ title, icon, onPress }: {
    title: string;
    icon: any;
    onPress: () => void;
  }) => (
    <TouchableOpacity style={styles.quickAction} onPress={onPress}>
      <View style={styles.quickActionIcon}>
        <FontAwesomeIcon icon={icon} size={24} color={COLORS.primary} />
      </View>
      <Text style={styles.quickActionText}>{title}</Text>
    </TouchableOpacity>
  );

  if (loading && !dashboardData) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.userInfo}>
              <Text style={styles.greeting}>Welcome back!</Text>
              <Text style={styles.userName}>{state.user?.name}</Text>
              <Text style={styles.userRole}>Head Chef • Branch {state.branchId}</Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.headerButton} onPress={handleProfilePress}>
                <FontAwesomeIcon icon="user" size={18} color={COLORS.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerButton}>
                <FontAwesomeIcon icon="bell" size={18} color={COLORS.textSecondary} />
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>3</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <FontAwesomeIcon icon="sign-out-alt" size={18} color={COLORS.error} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Time Period Filter */}
        <View style={styles.filterContainer}>
          <Text style={styles.filterLabel}>Time Period:</Text>
          <View style={styles.dropdownContainer}>
            <TouchableOpacity 
              style={styles.dropdownButton} 
              onPress={() => setShowTimePeriodDropdown(!showTimePeriodDropdown)}
            >
              <Text style={styles.dropdownButtonText}>{getTimePeriodLabel(selectedTimePeriod)}</Text>
              <FontAwesomeIcon 
                icon={showTimePeriodDropdown ? "chevron-up" : "chevron-down"} 
                size={16} 
                color={COLORS.textSecondary} 
              />
            </TouchableOpacity>
            
            {showTimePeriodDropdown && (
              <View style={styles.dropdownMenu}>
                {timePeriodOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.dropdownItem,
                      selectedTimePeriod === option.value && styles.dropdownItemSelected
                    ]}
                    onPress={() => handleTimePeriodSelect(option.value)}
                  >
                    <Text style={[
                      styles.dropdownItemText,
                      selectedTimePeriod === option.value && styles.dropdownItemTextSelected
                    ]}>
                      {option.label}
                    </Text>
                    {selectedTimePeriod === option.value && (
                      <FontAwesomeIcon icon="check" size={14} color={COLORS.primary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard
            title="Total Items"
            value={dashboardData?.dashboardData?.summary?.totalInventoryItems || 0}
            icon="tag"
            color={COLORS.primary}
          />
          <StatCard
            title="Inventory Value"
            value={`$${(dashboardData?.dashboardData?.summary?.totalInventoryValue || 0).toLocaleString()}`}
            icon="warehouse"
            color={COLORS.success}
          />
          <StatCard
            title="Low Stock"
            value={dashboardData?.dashboardData?.summary?.lowStockItems || 0}
            icon="warning"
            color={COLORS.warning}
          />
          <StatCard
            title="Out of Stock"
            value={dashboardData?.dashboardData?.summary?.outOfStockItems || 0}
            icon="times-circle"
            color={COLORS.error}
          />
          <StatCard
            title="Purchase Requests"
            value={dashboardData?.dashboardData?.summary?.totalPurchaseRequests || 0}
            icon="shopping-cart"
            color={COLORS.primary}
          />
          <StatCard
            title="PR Value"
            value={`$${(dashboardData?.dashboardData?.summary?.totalPurchaseRequestValue || 0).toLocaleString()}`}
            icon="dollar-sign"
            color={COLORS.success}
          />
          <StatCard
            title="Purchase Orders"
            value={dashboardData?.dashboardData?.summary?.totalPurchaseOrders || 0}
            icon="receipt"
            color={COLORS.info}
          />
          <StatCard
            title="PO Value"
            value={`$${(dashboardData?.dashboardData?.summary?.totalPurchaseOrderValue || 0).toLocaleString()}`}
            icon="dollar-sign"
            color={COLORS.success}
          />
          <StatCard
            title="Conversion Rate"
            value={`${(dashboardData?.dashboardData?.summary?.conversionRate || 0).toFixed(1)}%`}
            icon="chart-line"
            color={COLORS.primary}
          />
          <StatCard
            title="AI Generated PRs"
            value={dashboardData?.dashboardData?.summary?.aiGeneratedPRs || 0}
            icon="magic"
            color={COLORS.info}
          />
          <StatCard
            title="Manual PRs"
            value={dashboardData?.dashboardData?.summary?.manualPRs || 0}
            icon="edit"
            color={COLORS.warning}
          />
          <StatCard
            title="Total Spending"
            value={`$${(dashboardData?.dashboardData?.summary?.totalSpending || 0).toLocaleString()}`}
            icon="dollar-sign"
            color={COLORS.error}
          />
        </View>

        {/* Purchase Requests Stats */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Purchase Requests</Text>
          <View style={styles.prStats}>
            <View style={styles.prStatItem}>
              <Text style={styles.prStatValue}>{dashboardData?.dashboardData?.summary?.aiGeneratedPRs || 0}</Text>
              <Text style={styles.prStatLabel}>AI Generated</Text>
            </View>
            <View style={styles.prStatItem}>
              <Text style={styles.prStatValue}>{dashboardData?.dashboardData?.summary?.manualPRs || 0}</Text>
              <Text style={styles.prStatLabel}>Manual</Text>
            </View>
            <View style={styles.prStatItem}>
              <Text style={styles.prStatValue}>${(dashboardData?.dashboardData?.summary?.totalPurchaseRequestValue || 0).toLocaleString()}</Text>
              <Text style={styles.prStatLabel}>Total Value</Text>
            </View>
          </View>
        </Card>


        {/* Quick Actions */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <PermissionGuard screenName="item_purchase_requests" action="create" showFallback={false}>
              <QuickActionButton
                title="Create PR"
                icon="cart-plus"
                onPress={() => {}}
              />
            </PermissionGuard>
            <PermissionGuard screenName="ai" action="create" showFallback={false}>
              <QuickActionButton
                title="AI Generate"
                icon="magic"
                onPress={() => {}}
              />
            </PermissionGuard>
            <PermissionGuard screenName="item_purchase_orders" action="view" showFallback={false}>
              <QuickActionButton
                title="View PO"
                icon="receipt"
                onPress={() => {}}
              />
            </PermissionGuard>
            <PermissionGuard screenName="transfers" action="view" showFallback={false}>
              <QuickActionButton
                title="Transfer"
                icon="exchange"
                onPress={() => {}}
              />
            </PermissionGuard>
            <PermissionGuard screenName="stocks" action="view" showFallback={false}>
              <QuickActionButton
                title="Stock Management"
                icon="warehouse"
                onPress={() => {}}
              />
            </PermissionGuard>
          </View>
        </Card>

        {/* Low Stock Alerts */}
        {dashboardData?.dashboardData?.alerts?.lowStockAlerts && dashboardData.dashboardData.alerts.lowStockAlerts.length > 0 && (
          <Card style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Low Stock Alerts</Text>
            <View style={styles.alertList}>
              {dashboardData.dashboardData.alerts.lowStockAlerts.slice(0, 5).map((alert, index) => (
                <View key={index} style={styles.alertItem}>
                  <FontAwesomeIcon icon="exclamation-triangle" size={16} color={COLORS.warning} />
                  <View style={styles.alertContent}>
                    <Text style={styles.alertItemName}>{alert.itemName}</Text>
                    <Text style={styles.alertDetails}>
                      Stock: {alert.currentStock} • {alert.category} • {alert.branch}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </Card>
        )}

        {/* Recent Activities */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Recent Activities</Text>
          {(dashboardData as any)?.recent_activities?.length ? (
            (dashboardData as any).recent_activities.slice(0, 5).map((activity: any, index: number) => (
              <View key={index} style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <FontAwesomeIcon icon="history" size={16} color={COLORS.primary} />
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityDescription}>{activity.description}</Text>
                  <Text style={styles.activityTime}>{activity.timestamp}</Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.noActivities}>No recent activities</Text>
          )}
        </Card>
      </ScrollView>

      {/* Profile Modal */}
      <Modal
        visible={showProfileModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleCloseProfile}
      >
        <SafeAreaView style={styles.modalContainer} edges={['top', 'left', 'right']}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Profile Details</Text>
            <TouchableOpacity style={styles.closeButton} onPress={handleCloseProfile}>
              <FontAwesomeIcon icon="times" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {/* Profile Header */}
            <View style={styles.profileModalHeader}>
              <View style={styles.profileModalIcon}>
                <FontAwesomeIcon icon="user" size={48} color={COLORS.primary} />
              </View>
              <Text style={styles.profileModalName}>{state.user?.name}</Text>
              <Text style={styles.profileModalRole}>Head Chef</Text>
            </View>

            {/* Profile Information */}
            <Card style={styles.profileInfoCard}>
              <Text style={styles.profileInfoTitle}>Personal Information</Text>
              
              <View style={styles.profileInfoRow}>
                <View style={styles.profileInfoIcon}>
                  <FontAwesomeIcon icon="user" size={16} color={COLORS.primary} />
                </View>
                <View style={styles.profileInfoContent}>
                  <Text style={styles.profileInfoLabel}>Full Name</Text>
                  <Text style={styles.profileInfoValue}>{state.user?.name}</Text>
                </View>
              </View>

              <View style={styles.profileInfoRow}>
                <View style={styles.profileInfoIcon}>
                  <FontAwesomeIcon icon="envelope" size={16} color={COLORS.primary} />
                </View>
                <View style={styles.profileInfoContent}>
                  <Text style={styles.profileInfoLabel}>Email Address</Text>
                  <Text style={styles.profileInfoValue}>{state.user?.email}</Text>
                </View>
              </View>

              <View style={styles.profileInfoRow}>
                <View style={styles.profileInfoIcon}>
                  <FontAwesomeIcon icon="id-badge" size={16} color={COLORS.primary} />
                </View>
                <View style={styles.profileInfoContent}>
                  <Text style={styles.profileInfoLabel}>User ID</Text>
                  <Text style={styles.profileInfoValue}>{state.user?.id}</Text>
                </View>
              </View>

              <View style={styles.profileInfoRow}>
                <View style={styles.profileInfoIcon}>
                  <FontAwesomeIcon icon="building" size={16} color={COLORS.primary} />
                </View>
                <View style={styles.profileInfoContent}>
                  <Text style={styles.profileInfoLabel}>Branch</Text>
                  <Text style={styles.profileInfoValue}>
                    {state.user?.branch_name || 'Loading...'} (ID: {state.user?.branch_id})
                  </Text>
                </View>
              </View>
            </Card>

            {/* Role & Permissions */}
            <Card style={styles.profileInfoCard}>
              <Text style={styles.profileInfoTitle}>Role & Permissions</Text>
              
              <View style={styles.profileInfoRow}>
                <View style={styles.profileInfoIcon}>
                  <FontAwesomeIcon icon="user-tie" size={16} color={COLORS.primary} />
                </View>
                <View style={styles.profileInfoContent}>
                  <Text style={styles.profileInfoLabel}>Role</Text>
                  <Text style={styles.profileInfoValue}>Head Chef</Text>
                </View>
              </View>

              <View style={styles.profileInfoRow}>
                <View style={styles.profileInfoIcon}>
                  <FontAwesomeIcon icon="building" size={16} color={COLORS.primary} />
                </View>
                <View style={styles.profileInfoContent}>
                  <Text style={styles.profileInfoLabel}>Branch</Text>
                  <Text style={styles.profileInfoValue}>Branch {state.branchId}</Text>
                </View>
              </View>

              <View style={styles.profileInfoRow}>
                <View style={styles.profileInfoIcon}>
                  <FontAwesomeIcon icon="shield-alt" size={16} color={COLORS.primary} />
                </View>
                <View style={styles.profileInfoContent}>
                  <Text style={styles.profileInfoLabel}>Permissions</Text>
                  <Text style={styles.profileInfoValue}>{state.permissions.length} permissions loaded</Text>
                </View>
              </View>
            </Card>

            {/* Quick Actions */}
            <Card style={styles.profileInfoCard}>
              <Text style={styles.profileInfoTitle}>Quick Actions</Text>
              
              <TouchableOpacity style={styles.profileActionButton}>
                <FontAwesomeIcon icon="edit" size={20} color={COLORS.primary} />
                <Text style={styles.profileActionText}>Edit Profile</Text>
                <FontAwesomeIcon icon="chevron-right" size={16} color={COLORS.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.profileActionButton}>
                <FontAwesomeIcon icon="key" size={20} color={COLORS.primary} />
                <Text style={styles.profileActionText}>Change Password</Text>
                <FontAwesomeIcon icon="chevron-right" size={16} color={COLORS.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.profileActionButton}>
                <FontAwesomeIcon icon="cog" size={20} color={COLORS.primary} />
                <Text style={styles.profileActionText}>Settings</Text>
                <FontAwesomeIcon icon="chevron-right" size={16} color={COLORS.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity style={[styles.profileActionButton, styles.logoutActionButton]} onPress={handleLogout}>
                <FontAwesomeIcon icon="sign-out-alt" size={20} color={COLORS.error} />
                <Text style={[styles.profileActionText, styles.logoutActionText]}>Logout</Text>
                <FontAwesomeIcon icon="chevron-right" size={16} color={COLORS.error} />
              </TouchableOpacity>
            </Card>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
    paddingTop: 0,
  },
  scrollView: {
    flex: 1,
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    color: COLORS.textSecondary,
  },
  header: {
    backgroundColor: COLORS.white,
    marginBottom: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  userInfo: {
    flex: 1,
  },
  greeting: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  userName: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  userRole: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.primary,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: COLORS.error,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadgeText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.errorLight || '#fee2e2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.sm,
  },
  filterLabel: {
    fontSize: TYPOGRAPHY.fontSize.md,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  dropdownContainer: {
    position: 'relative',
    minWidth: 120,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    minWidth: 120,
  },
  dropdownButtonText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  dropdownMenu: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginTop: SPACING.xs,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  dropdownItemSelected: {
    backgroundColor: COLORS.backgroundSecondary,
  },
  dropdownItemText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textPrimary,
  },
  dropdownItemTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  statCard: {
    flex: 1,
    minWidth: '30%',
    marginBottom: SPACING.sm,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  statValue: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  statTitle: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  sectionCard: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  prStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  prStatItem: {
    alignItems: 'center',
  },
  prStatValue: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  prStatLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  quickAction: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: BORDER_RADIUS.lg,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  quickActionText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  activityContent: {
    flex: 1,
  },
  activityDescription: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textPrimary,
  },
  activityTime: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  noActivities: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  alertList: {
    gap: SPACING.sm,
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: BORDER_RADIUS.sm,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.warning,
  },
  alertContent: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  alertItemName: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  alertDetails: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  // Profile Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    backgroundColor: COLORS.white,
  },
  modalTitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    flex: 1,
    padding: SPACING.md,
  },
  profileModalHeader: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  profileModalIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  profileModalName: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  profileModalRole: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    color: COLORS.primary,
    fontWeight: '600',
  },
  profileInfoCard: {
    marginBottom: SPACING.lg,
  },
  profileInfoTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  profileInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  profileInfoIcon: {
    width: 32,
    height: 32,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  profileInfoContent: {
    flex: 1,
  },
  profileInfoLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  profileInfoValue: {
    fontSize: TYPOGRAPHY.fontSize.md,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  profileActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  profileActionText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.md,
    color: COLORS.textPrimary,
    marginLeft: SPACING.md,
  },
  logoutActionButton: {
    borderBottomColor: COLORS.errorLight || '#fee2e2',
  },
  logoutActionText: {
    color: COLORS.error,
  },
});

export default DashboardScreen;
