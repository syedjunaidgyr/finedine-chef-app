import { useApp } from '../context/AppContext';

export const usePermissions = () => {
  const { state, hasPermission, loadPermissions } = useApp();

  const canView = (screenName: string) => hasPermission(screenName, 'view');
  const canEdit = (screenName: string) => hasPermission(screenName, 'edit');
  const canCreate = (screenName: string) => hasPermission(screenName, 'create');
  const canDelete = (screenName: string) => hasPermission(screenName, 'delete');

  const getPermission = (screenName: string) => {
    return state.permissions.find(p => p.screen.screen_name === screenName);
  };

  const hasAnyPermission = (screenName: string) => {
    const permission = getPermission(screenName);
    return permission && (permission.can_view || permission.can_edit || permission.can_create || permission.can_delete);
  };

  const getScreenPermissions = () => {
    return state.permissions.reduce((acc, permission) => {
      acc[permission.screen.screen_name] = {
        can_view: permission.can_view,
        can_edit: permission.can_edit,
        can_create: permission.can_create,
        can_delete: permission.can_delete,
      };
      return acc;
    }, {} as Record<string, {
      can_view: boolean;
      can_edit: boolean;
      can_create: boolean;
      can_delete: boolean;
    }>);
  };

  return {
    permissions: state.permissions,
    canView,
    canEdit,
    canCreate,
    canDelete,
    getPermission,
    hasAnyPermission,
    getScreenPermissions,
    loadPermissions,
    isLoading: state.loading,
  };
};
