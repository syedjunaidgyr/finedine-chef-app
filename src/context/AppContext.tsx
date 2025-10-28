import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiService from '../services/api';
import { User, Permission, STORAGE_KEYS, LOADING_STATES } from '../types';

// State Interface
interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  permissionsLoading: boolean;
  error: string | null;
  branchId: string | null;
  storeId: string | null;
  theme: 'light' | 'dark';
  permissions: Permission[];
}

// Action Types
type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_PERMISSIONS_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
  | { type: 'SET_BRANCH_ID'; payload: string | null }
  | { type: 'SET_STORE_ID'; payload: string | null }
  | { type: 'SET_THEME'; payload: 'light' | 'dark' }
  | { type: 'SET_PERMISSIONS'; payload: Permission[] }
  | { type: 'LOGOUT' }
  | { type: 'CLEAR_ERROR' };

// Initial State
const initialState: AppState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  permissionsLoading: false,
  error: null,
  branchId: null,
  storeId: null,
  theme: 'light',
  permissions: [],
};

// Reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_PERMISSIONS_LOADING':
      return { ...state, permissionsLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_AUTHENTICATED':
      return { ...state, isAuthenticated: action.payload };
    case 'SET_BRANCH_ID':
      return { ...state, branchId: action.payload };
    case 'SET_STORE_ID':
      return { ...state, storeId: action.payload };
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'SET_PERMISSIONS':
      return { ...state, permissions: action.payload, permissionsLoading: false };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        error: null,
        branchId: null,
        storeId: null,
        permissions: [],
        permissionsLoading: false,
      };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
};

// Context Interface
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  register: (userData: any) => Promise<boolean>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<boolean>;
  clearError: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setBranchId: (branchId: string) => void;
  setStoreId: (storeId: string) => void;
  loadPermissions: () => Promise<void>;
  hasPermission: (screenName: string, action: 'view' | 'edit' | 'create' | 'delete') => boolean;
}

// Create Context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider Component
interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Initialize app state from storage
  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const [user, token, branchId, storeId, theme] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN),
        AsyncStorage.getItem(STORAGE_KEYS.BRANCH_ID),
        AsyncStorage.getItem(STORAGE_KEYS.STORE_ID),
        AsyncStorage.getItem(STORAGE_KEYS.THEME),
      ]);

      if (user && token) {
        const parsedUser = JSON.parse(user);
        
        // Fetch branch name if not already included in user data
        let userWithBranchName = parsedUser;
        if (!parsedUser.branch_name && branchId) {
          try {
            const branchesResponse = await apiService.getBranches();
            if (branchesResponse.success) {
              const userBranch = branchesResponse.data.find(branch => branch.id === branchId);
              if (userBranch) {
                userWithBranchName = { ...parsedUser, branch_name: userBranch.name };
                // Update stored user data with branch name
                await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userWithBranchName));
              }
            }
          } catch (branchError) {
            console.error('Error fetching branch name on init:', branchError);
            // Continue with existing user data even if branch name fetch fails
          }
        }
        
        // Set user data first
        dispatch({ type: 'SET_USER', payload: userWithBranchName });
        dispatch({ type: 'SET_AUTHENTICATED', payload: true });
        
        if (branchId) dispatch({ type: 'SET_BRANCH_ID', payload: branchId });
        if (storeId) dispatch({ type: 'SET_STORE_ID', payload: storeId });
        if (theme) dispatch({ type: 'SET_THEME', payload: theme as 'light' | 'dark' });
        
        // Load permissions after user data is set
        if (parsedUser.role_id && branchId) {
          dispatch({ type: 'SET_PERMISSIONS_LOADING', payload: true });
          try {
            const roleName = parsedUser.role_id === 2 ? 'head_chef' : `role_${parsedUser.role_id}`;
            const response = await apiService.getPermissions(roleName, parseInt(branchId));
            if (response.success) {
              dispatch({ type: 'SET_PERMISSIONS', payload: response.data });
            }
          } catch (error) {
            console.error('Error loading permissions on init:', error);
            dispatch({ type: 'SET_PERMISSIONS_LOADING', payload: false });
          }
        }
      }
    } catch (error) {
      console.error('Error initializing app:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to initialize app' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const response = await apiService.login({ email, password });
      
      if (response.success) {
        const { user, token } = response.data;
        
        // Fetch branch name if not already included in user data
        let userWithBranchName = user;
        if (!user.branch_name) {
          try {
            const branchesResponse = await apiService.getBranches();
            if (branchesResponse.success) {
              const userBranch = branchesResponse.data.find(branch => branch.id === user.branch_id.toString());
              if (userBranch) {
                userWithBranchName = { ...user, branch_name: userBranch.name };
              }
            }
          } catch (branchError) {
            console.error('Error fetching branch name:', branchError);
            // Continue with login even if branch name fetch fails
          }
        }
        
        await Promise.all([
          apiService.setUser(userWithBranchName),
          apiService.setAuthToken(token),
          AsyncStorage.setItem(STORAGE_KEYS.BRANCH_ID, user.branch_id.toString()),
        ]);

        // Set user data first
        dispatch({ type: 'SET_USER', payload: userWithBranchName });
        dispatch({ type: 'SET_AUTHENTICATED', payload: true });
        dispatch({ type: 'SET_BRANCH_ID', payload: user.branch_id.toString() });
        
        // Load permissions after user data is set
        dispatch({ type: 'SET_PERMISSIONS_LOADING', payload: true });
        try {
          const roleName = user.role_id === 2 ? 'head_chef' : `role_${user.role_id}`;
          const permissionsResponse = await apiService.getPermissions(roleName, user.branch_id);
          
          if (permissionsResponse.success) {
            dispatch({ type: 'SET_PERMISSIONS', payload: permissionsResponse.data });
          }
        } catch (permissionError) {
          console.error('Error loading permissions after login:', permissionError);
          dispatch({ type: 'SET_PERMISSIONS_LOADING', payload: false });
          // Don't fail login if permissions fail to load
        }
        
        return true;
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message || 'Login failed' });
        return false;
      }
    } catch (error: any) {
      console.error('Login error:', error);
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Login failed' });
      return false;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = async (): Promise<void> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      await apiService.removeAuthToken();
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.USER,
        STORAGE_KEYS.AUTH_TOKEN,
        STORAGE_KEYS.BRANCH_ID,
        STORAGE_KEYS.STORE_ID,
      ]);

      dispatch({ type: 'LOGOUT' });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const register = async (userData: any): Promise<boolean> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const response = await apiService.register(userData);
      
      if (response.success) {
        return true;
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message || 'Registration failed' });
        return false;
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Registration failed' });
      return false;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const changePassword = async (oldPassword: string, newPassword: string): Promise<boolean> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      if (!state.user) {
        dispatch({ type: 'SET_ERROR', payload: 'User not found' });
        return false;
      }

      const response = await apiService.changePassword({
        email: state.user.email,
        oldPassword,
        newPassword,
      });
      
      if (response.success) {
        return true;
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message || 'Password change failed' });
        return false;
      }
    } catch (error: any) {
      console.error('Password change error:', error);
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Password change failed' });
      return false;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const setTheme = (theme: 'light' | 'dark') => {
    AsyncStorage.setItem(STORAGE_KEYS.THEME, theme);
    dispatch({ type: 'SET_THEME', payload: theme });
  };

  const setBranchId = (branchId: string) => {
    AsyncStorage.setItem(STORAGE_KEYS.BRANCH_ID, branchId);
    dispatch({ type: 'SET_BRANCH_ID', payload: branchId });
  };

  const setStoreId = (storeId: string) => {
    AsyncStorage.setItem(STORAGE_KEYS.STORE_ID, storeId);
    dispatch({ type: 'SET_STORE_ID', payload: storeId });
  };

  const loadPermissions = async () => {
    try {
      if (!state.user?.role_id || !state.branchId) return;
      
      // Convert role_id to role_name - assuming role_id 2 is head_chef
      const roleName = state.user.role_id === 2 ? 'head_chef' : `role_${state.user.role_id}`;
      
      const response = await apiService.getPermissions(roleName, parseInt(state.branchId));
      
      if (response.success) {
        dispatch({ type: 'SET_PERMISSIONS', payload: response.data });
      }
    } catch (error) {
      console.error('Error loading permissions:', error);
    }
  };

  const hasPermission = (screenName: string, action: 'view' | 'edit' | 'create' | 'delete'): boolean => {
    const permission = state.permissions.find(p => p.screen.screen_name === screenName);
    if (!permission) return false;

    switch (action) {
      case 'view': return permission.can_view;
      case 'edit': return permission.can_edit;
      case 'create': return permission.can_create;
      case 'delete': return permission.can_delete;
      default: return false;
    }
  };

  const contextValue: AppContextType = {
    state,
    dispatch,
    login,
    logout,
    register,
    changePassword,
    clearError,
    setTheme,
    setBranchId,
    setStoreId,
    loadPermissions,
    hasPermission,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// Custom Hook
export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;
