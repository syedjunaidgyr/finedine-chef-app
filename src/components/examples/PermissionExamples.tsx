import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { usePermissions } from '../../hooks/usePermissions';
import PermissionGuard from '../common/PermissionGuard';
import Button from '../common/Button';
import Card from '../common/Card';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

/**
 * This component demonstrates various ways to use the permission system
 * in your React Native app. Use this as a reference for implementing
 * role-based access control throughout your application.
 */
const PermissionExamples: React.FC = () => {
  const { 
    canView, 
    canEdit, 
    canCreate, 
    canDelete, 
    getPermission,
    hasAnyPermission,
    getScreenPermissions 
  } = usePermissions();

  // Example 1: Using permission hooks directly
  const handleDirectPermissionCheck = () => {
    if (canCreate('item_purchase_requests')) {
      console.log('User can create purchase requests');
    } else {
      console.log('User cannot create purchase requests');
    }
  };

  // Example 2: Getting full permission object
  const dashboardPermission = getPermission('dashboard');
  
  // Example 3: Checking if user has any permission for a screen
  const hasAnyDashboardAccess = hasAnyPermission('dashboard');

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Text style={styles.title}>Permission System Examples</Text>
        
        {/* Example 1: Direct Permission Checks */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Direct Permission Checks</Text>
          <Text style={styles.description}>
            Use permission hooks to conditionally render or execute logic
          </Text>
          
          <View style={styles.buttonRow}>
            {canView('dashboard') && (
              <Button
                title="View Dashboard"
                onPress={() => console.log('Viewing dashboard')}
                size="small"
              />
            )}
            
            {canCreate('item_purchase_requests') && (
              <Button
                title="Create PR"
                onPress={handleDirectPermissionCheck}
                size="small"
                variant="secondary"
              />
            )}
          </View>
        </View>

        {/* Example 2: Permission Guard Component */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Permission Guard Component</Text>
          <Text style={styles.description}>
            Wrap components with PermissionGuard to conditionally render them
          </Text>
          
          <PermissionGuard 
            screenName="item_purchase_requests" 
            action="create"
            fallback={<Text style={styles.noPermission}>No create permission</Text>}
          >
            <Button
              title="Create Purchase Request"
              onPress={() => console.log('Creating PR')}
              fullWidth
            />
          </PermissionGuard>

          <PermissionGuard 
            screenName="item_purchase_orders" 
            action="edit"
            showFallback={false}
          >
            <Button
              title="Edit Purchase Order"
              onPress={() => console.log('Editing PO')}
              fullWidth
              variant="secondary"
            />
          </PermissionGuard>
        </View>

        {/* Example 3: Complex Permission Logic */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Complex Permission Logic</Text>
          <Text style={styles.description}>
            Use multiple permission checks for complex business logic
          </Text>
          
          {dashboardPermission && (
            <View style={styles.permissionDetails}>
              <Text style={styles.permissionTitle}>Dashboard Permissions:</Text>
              <Text style={styles.permissionItem}>
                View: {dashboardPermission.can_view ? '✅' : '❌'}
              </Text>
              <Text style={styles.permissionItem}>
                Edit: {dashboardPermission.can_edit ? '✅' : '❌'}
              </Text>
              <Text style={styles.permissionItem}>
                Create: {dashboardPermission.can_create ? '✅' : '❌'}
              </Text>
              <Text style={styles.permissionItem}>
                Delete: {dashboardPermission.can_delete ? '✅' : '❌'}
              </Text>
            </View>
          )}
        </View>

        {/* Example 4: Conditional UI Based on Permissions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Conditional UI</Text>
          <Text style={styles.description}>
            Show different UI based on user permissions
          </Text>
          
          {hasAnyDashboardAccess ? (
            <View style={styles.accessGranted}>
              <Text style={styles.accessText}>
                🎉 You have access to the dashboard!
              </Text>
            </View>
          ) : (
            <View style={styles.accessDenied}>
              <Text style={styles.accessText}>
                ❌ You don't have access to the dashboard
              </Text>
            </View>
          )}
        </View>

        {/* Example 5: Navigation Permissions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Navigation Permissions</Text>
          <Text style={styles.description}>
            Control navigation based on permissions (typically done in navigator)
          </Text>
          
          <View style={styles.navigationExample}>
            <Text style={styles.navItem}>
              Dashboard: {canView('dashboard') ? 'Visible' : 'Hidden'}
            </Text>
            <Text style={styles.navItem}>
              Purchase Requests: {canView('item_purchase_requests') ? 'Visible' : 'Hidden'}
            </Text>
            <Text style={styles.navItem}>
              Purchase Orders: {canView('item_purchase_orders') ? 'Visible' : 'Hidden'}
            </Text>
            <Text style={styles.navItem}>
              Transfers: {canView('transfers') ? 'Visible' : 'Hidden'}
            </Text>
            <Text style={styles.navItem}>
              Reports: {canView('inventory_reports') ? 'Visible' : 'Hidden'}
            </Text>
          </View>
        </View>

        {/* Example 6: Screen Permissions Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. All Screen Permissions</Text>
          <Text style={styles.description}>
            Get all permissions at once for debugging or admin purposes
          </Text>
          
          <View style={styles.permissionsSummary}>
            {Object.entries(getScreenPermissions()).map(([screen, permissions]) => (
              <View key={screen} style={styles.screenPermission}>
                <Text style={styles.screenName}>{screen}</Text>
                <View style={styles.permissionFlags}>
                  {permissions.can_view && <Text style={styles.flag}>V</Text>}
                  {permissions.can_edit && <Text style={styles.flag}>E</Text>}
                  {permissions.can_create && <Text style={styles.flag}>C</Text>}
                  {permissions.can_delete && <Text style={styles.flag}>D</Text>}
                </View>
              </View>
            ))}
          </View>
        </View>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
  },
  card: {
    margin: SPACING.md,
    padding: SPACING.lg,
  },
  title: {
    ...TYPOGRAPHY.h2,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    color: COLORS.text,
  },
  section: {
    marginBottom: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    marginBottom: SPACING.sm,
    color: COLORS.text,
  },
  description: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    flexWrap: 'wrap',
  },
  noPermission: {
    ...TYPOGRAPHY.body,
    color: COLORS.error,
    fontStyle: 'italic',
    textAlign: 'center',
    padding: SPACING.md,
  },
  permissionDetails: {
    backgroundColor: COLORS.backgroundTertiary,
    padding: SPACING.md,
    borderRadius: 8,
    marginTop: SPACING.sm,
  },
  permissionTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    marginBottom: SPACING.sm,
    color: COLORS.text,
  },
  permissionItem: {
    ...TYPOGRAPHY.body,
    marginBottom: SPACING.xs,
    color: COLORS.text,
  },
  accessGranted: {
    backgroundColor: COLORS.successLight,
    padding: SPACING.md,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.success,
  },
  accessDenied: {
    backgroundColor: COLORS.errorLight,
    padding: SPACING.md,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.error,
  },
  accessText: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
    color: COLORS.text,
  },
  navigationExample: {
    backgroundColor: COLORS.backgroundTertiary,
    padding: SPACING.md,
    borderRadius: 8,
  },
  navItem: {
    ...TYPOGRAPHY.body,
    marginBottom: SPACING.xs,
    color: COLORS.text,
  },
  permissionsSummary: {
    backgroundColor: COLORS.backgroundTertiary,
    padding: SPACING.md,
    borderRadius: 8,
  },
  screenPermission: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  screenName: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    flex: 1,
  },
  permissionFlags: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  flag: {
    ...TYPOGRAPHY.caption,
    backgroundColor: COLORS.primary,
    color: COLORS.white,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    minWidth: 20,
    textAlign: 'center',
  },
});

export default PermissionExamples;
