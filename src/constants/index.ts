// API Configuration
export const API_CONFIG = {
  BASE_URL: 'http://localhost:3000', // Update with your actual API URL
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
};

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  USER: 'user',
  BRANCH_ID: 'branchId',
  STORE_ID: 'storeId',
  THEME: 'theme',
};

// Colors
export const COLORS = {
  // Primary Colors
  primary: '#6366f1',
  primaryDark: '#4f46e5',
  primaryLight: '#818cf8',
  
  // Secondary Colors
  secondary: '#f59e0b',
  secondaryDark: '#d97706',
  secondaryLight: '#fbbf24',
  
  // Status Colors
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
  
  // Neutral Colors
  white: '#ffffff',
  black: '#000000',
  gray50: '#f9fafb',
  gray100: '#f3f4f6',
  gray200: '#e5e7eb',
  gray300: '#d1d5db',
  gray400: '#9ca3af',
  gray500: '#6b7280',
  gray600: '#4b5563',
  gray700: '#374151',
  gray800: '#1f2937',
  gray900: '#111827',
  
  // Background Colors
  background: '#ffffff',
  backgroundSecondary: '#f9fafb',
  surface: '#ffffff',
  surfaceSecondary: '#f3f4f6',
  
  // Text Colors
  textPrimary: '#111827',
  textSecondary: '#6b7280',
  textTertiary: '#9ca3af',
  textInverse: '#ffffff',
  
  // Border Colors
  border: '#e5e7eb',
  borderLight: '#f3f4f6',
  borderDark: '#d1d5db',
};

// Typography
export const TYPOGRAPHY = {
  fontFamily: {
    regular: 'System',
    medium: 'System',
    semiBold: 'System',
    bold: 'System',
  },
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
  },
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
};

// Spacing
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
};

// Border Radius
export const BORDER_RADIUS = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
};

// Shadows
export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
};

// Status Types
export const STATUS_TYPES = {
  PR_STATUS: {
    DRAFT: 'Draft',
    REQUESTED: 'Requested',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
    CANCELLED: 'Cancelled',
  },
  PO_STATUS: {
    CREATED: 'Created',
    SENT_TO_SUPPLIER: 'Sent To Supplier',
    RECEIVED: 'Received',
    CANCELLED: 'Cancelled',
  },
  TRANSFER_STATUS: {
    PENDING: 'Pending',
    APPROVED: 'Approved',
    EXECUTED: 'Executed',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
  },
  ITEM_STATUS: {
    ACTIVE: 'Active',
    INACTIVE: 'Inactive',
    OUT_OF_STOCK: 'Out of Stock',
    DISCONTINUED: 'Discontinued',
  },
};

// Item Types
export const ITEM_TYPES = {
  INGREDIENT: 'Ingredient',
  EQUIPMENT: 'Equipment',
  SUPPLIES: 'Supplies',
  BEVERAGE: 'Beverage',
  OTHER: 'Other',
};

// Units
export const UNITS = {
  WEIGHT: ['kg', 'g', 'lbs', 'oz'],
  VOLUME: ['L', 'ml', 'gal', 'qt'],
  COUNT: ['pcs', 'units', 'boxes', 'packages'],
  LENGTH: ['m', 'cm', 'ft', 'in'],
};

// Roles
export const ROLES = {
  ADMIN: 'admin',
  CHEF: 'chef',
  MANAGER: 'manager',
  EMPLOYEE: 'employee',
};

// Time Periods
export const TIME_PERIODS = {
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  QUARTERLY: 'quarterly',
  YEARLY: 'yearly',
};

// Report Types
export const REPORT_TYPES = {
  INVENTORY_VALUATION: 'inventory_valuation_report',
  COST_ANALYSIS: 'cost_analysis_report',
  SUPPLIER_PERFORMANCE: 'supplier_performance_report',
  WASTE_ANALYSIS: 'waste_analysis_report',
  INTER_BRANCH_TRANSFER: 'inter_branch_transfer_report',
  GRN_TRACKING: 'grn_tracking_report',
  SHELF_LIFE_TRACKING: 'shelf_life_tracking_report',
  INVENTORY_TURNOVER: 'inventory_turnover_report',
};

// Animation Durations
export const ANIMATION_DURATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
};

// Screen Dimensions (will be set dynamically)
export const SCREEN_DIMENSIONS = {
  width: 0,
  height: 0,
};

// Validation Rules
export const VALIDATION_RULES = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 8,
  PHONE: /^\+?[\d\s\-\(\)]+$/,
  QUANTITY: /^\d+(\.\d+)?$/,
  PRICE: /^\d+(\.\d{2})?$/,
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  AUTH_ERROR: 'Authentication failed. Please login again.',
  PERMISSION_ERROR: 'You do not have permission to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  REQUIRED_FIELD: 'This field is required.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_PASSWORD: 'Password must be at least 8 characters long.',
  INVALID_PHONE: 'Please enter a valid phone number.',
  INVALID_QUANTITY: 'Please enter a valid quantity.',
  INVALID_PRICE: 'Please enter a valid price.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  REGISTER_SUCCESS: 'Registration successful',
  PASSWORD_CHANGED: 'Password changed successfully',
  PR_CREATED: 'Purchase request created successfully',
  PR_UPDATED: 'Purchase request updated successfully',
  PR_APPROVED: 'Purchase request approved successfully',
  PO_CREATED: 'Purchase order created successfully',
  PO_UPDATED: 'Purchase order updated successfully',
  STOCK_UPDATED: 'Stock updated successfully',
  TRANSFER_CREATED: 'Transfer created successfully',
  TRANSFER_UPDATED: 'Transfer updated successfully',
  DATA_SAVED: 'Data saved successfully',
  DATA_DELETED: 'Data deleted successfully',
};

// Loading States
export const LOADING_STATES = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
};

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  INPUT: 'yyyy-MM-dd',
  DATETIME: 'MMM dd, yyyy HH:mm',
  TIME: 'HH:mm',
};

// Default Values
export const DEFAULT_VALUES = {
  BRANCH_ID: '1',
  STORE_ID: '1',
  EMPLOYEE_ID: 'EMP001',
  QUANTITY: '1',
  UNIT: 'kg',
  STATUS: 'Draft',
};

// Feature Flags
export const FEATURE_FLAGS = {
  AI_PREDICTIONS: true,
  AI_GENERATED_PRS: true,
  INTER_BRANCH_TRANSFERS: true,
  ADVANCED_REPORTS: true,
  PUSH_NOTIFICATIONS: false,
  DARK_MODE: true,
};

export default {
  API_CONFIG,
  STORAGE_KEYS,
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
  STATUS_TYPES,
  ITEM_TYPES,
  UNITS,
  ROLES,
  TIME_PERIODS,
  REPORT_TYPES,
  ANIMATION_DURATION,
  SCREEN_DIMENSIONS,
  VALIDATION_RULES,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  LOADING_STATES,
  PAGINATION,
  DATE_FORMATS,
  DEFAULT_VALUES,
  FEATURE_FLAGS,
};
