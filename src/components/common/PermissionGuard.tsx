import React, { ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

interface PermissionGuardProps {
  screenName: string;
  action: 'view' | 'edit' | 'create' | 'delete';
  children: ReactNode;
  fallback?: ReactNode;
  showFallback?: boolean;
}

const PermissionGuard: React.FC<PermissionGuardProps> = ({
  screenName,
  action,
  children,
  fallback,
  showFallback = true,
}) => {
  const { hasPermission } = useApp();

  const hasAccess = hasPermission(screenName, action);

  if (hasAccess) {
    return <>{children}</>;
  }

  if (showFallback && fallback) {
    return <>{fallback}</>;
  }

  if (showFallback) {
    return (
      <View style={styles.noPermissionContainer}>
        <Text style={styles.noPermissionText}>
          You don't have permission to {action} this resource
        </Text>
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  noPermissionContainer: {
    padding: SPACING.md,
    backgroundColor: COLORS.errorLight,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.error,
    marginVertical: SPACING.sm,
  },
  noPermissionText: {
    ...TYPOGRAPHY.body,
    color: COLORS.error,
    textAlign: 'center',
  },
});

export default PermissionGuard;
