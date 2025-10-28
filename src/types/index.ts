// User and Authentication Types
export interface User {
  id: string;
  name: string;
  email: string;
  role_id: number;
  branch_id: number;
  branch_name?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role_id: number;
  branch_id: number;
}

export interface ChangePasswordRequest {
  email: string;
  oldPassword: string;
  newPassword: string;
}

// Purchase Request Types
export interface PRItem {
  item_id: string;
  item_name: string;
  item_type: string;
  item_price: string;
  quantity: string;
  qty_units: string;
  preferred_supplier?: string;
  preferred_supplier_id?: string;
  preferred_manufacturer?: string;
  status?: string;
  record_id?: number;
}

export interface PurchaseRequest {
  pr_id?: string;
  branch_id: string;
  branch_name: string;
  store_id: string;
  store_name: string;
  employee_id: string;
  requestor: string;
  pr_approval_status: string;
  is_ai_generated: boolean;
  items: PRItem[];
  created_at?: string;
  updated_at?: string;
}

export interface CreatePRRequest {
  branch_id: string;
  branch_name: string;
  store_id: string;
  store_name: string;
  employee_id: string;
  requestor: string;
  pr_approval_status: string;
  is_ai_generated: boolean;
  items: PRItem[];
}

export interface UpdatePRRequest {
  pr_id: string;
  pr_approval_status: string;
  employee_id: string;
  requestor: string;
}

export interface AddItemsToPRRequest {
  pr_id: string;
  items: PRItem[];
  finalize: boolean;
  pr_approval_status: string;
  requestor: string;
  employee_id: string;
}

export interface UpdatePRItemRequest {
  item_id: string;
  record_id: number;
  pr_id: string;
  quantity: string;
  item_price: string;
}

export interface DeletePRItemRequest {
  item_id: number;
  pr_id: string;
}

// Purchase Order Types
export interface POItem {
  item_id: number;
  qty_approved: string;
  preferred_supplier: string;
  preferred_supplier_id: string;
  qty_unit_cost?: string;
  grn?: string;
  qty_received?: number;
  qty_rejected?: number;
  delivery_date?: string;
  batch?: string;
  item_status?: string;
  expiry_date?: string;
  total_cost?: string;
  invoice?: string;
  invoice_amount?: string;
  bill?: string;
  bill_amount?: string;
  other_expense?: string;
}

export interface PurchaseOrder {
  po_id?: string;
  pr_id: string;
  branch_id: string;
  branch_name: string;
  store_id: string;
  store_name: string;
  employee_id: string;
  employee_name: string;
  items: POItem[];
  po_status?: string;
  goods_received_by?: string;
  received_date?: string;
  payment_mode?: string;
  amount_against_bill?: string;
  invoice?: string;
  invoice_amount?: string;
  bill?: string;
  bill_amount?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreatePORequest {
  pr_id: string;
  branch_id: string;
  branch_name: string;
  store_id: string;
  store_name: string;
  employee_id: string;
  employee_name: string;
  items: POItem[];
}

export interface UpdatePORequest {
  po_id: string;
  po_status: string;
  goods_received_by?: string;
  received_date?: string;
  items: POItem[];
}

export interface UpdatePOStatusRequest {
  po_id: string;
  po_status: string;
}

export interface UpdatePOItemRequest {
  item_id: number;
  po_id: string;
  pr_id: string;
  qty_approved: string;
  branch_id: string;
}

export interface UpdatePOInvoiceRequest {
  po_id: string;
  payment_mode: string;
  amount_against_bill: string;
  po_status: string;
  invoice: string;
  invoice_amount: string;
  bill: string;
  bill_amount: string;
  po_items: {
    item_id: number;
    invoice: string;
    invoice_amount: string;
    bill: string;
    bill_amount: string;
    other_expense: string;
  }[];
}

// Stock Management Types
export interface StockItem {
  id?: number;
  branch_id: string;
  branch_name: string;
  store_id: string;
  store_name: string;
  item_id: string;
  item_name: string;
  item_type: string;
  batch: string;
  quantity: string;
  qty_units: string;
  preferred_suppliers?: string;
  preferred_manufacturer?: string;
  expiry_date?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateStockRequest {
  branch_id: string;
  branch_name: string;
  store_id: string;
  store_name: string;
  item_id: string;
  item_name: string;
  item_type: string;
  batch: string;
  quantity: string;
  qty_units: string;
  preferred_suppliers?: string;
  preferred_manufacturer?: string;
}

export interface ManualStockUpdateRequest {
  item_id: string;
  store_id: string;
  new_quantity: string;
  batch: string;
  update_reason: string;
}

export interface ManualStockAdjustmentRequest {
  item_id: string;
  store_id: string;
  quantity_adjustment: string;
  batch: string;
  adjustment_reason: string;
}

export interface CreateBatchRequest {
  item_id: string;
  item_name: string;
  item_type: string;
  store_id: string;
  store_name: string;
  branch_id: string;
  branch_name: string;
  batch: string;
  quantity: string;
  qty_units: string;
  preferred_manufacturer: string;
  preferred_suppliers: string;
}

// Transfer Types
export interface TransferItem {
  item_id: string;
  item_name: string;
  item_type: string;
  quantity: string;
  qty_units: string;
  batch: string;
  item_price: string;
}

export interface Transfer {
  transfer_id?: string;
  source_restaurant_id: string;
  source_restaurant_name: string;
  source_store_id: string;
  source_store_name: string;
  destination_restaurant_id: string;
  destination_restaurant_name: string;
  destination_store_id: string;
  destination_store_name: string;
  initiated_by: string;
  notes?: string;
  items: TransferItem[];
  status?: string;
  approved_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface InitiateTransferRequest {
  source_restaurant_id: string;
  source_restaurant_name: string;
  source_store_id: string;
  source_store_name: string;
  destination_restaurant_id: string;
  destination_restaurant_name: string;
  destination_store_id: string;
  destination_store_name: string;
  initiated_by: string;
  notes?: string;
  items: TransferItem[];
}

export interface ExecuteTransferRequest {
  approved_by: string;
  notes?: string;
}

// AI and Predictions Types
export interface PredictDemandRequest {
  item_id: number;
  branch_id: number;
  start_date: string;
  days: number;
}

export interface UpdateActualQuantityRequest {
  item_id: number;
  branch_id: number;
  consumption_date: string;
  actual_quantity: number;
  notes?: string;
}

// Dashboard and Reports Types
export interface DashboardData {
  dashboardData: {
    summary: {
      totalInventoryItems: number;
      totalInventoryValue: number;
      lowStockItems: number;
      outOfStockItems: number;
      averageItemValue: number;
      totalPurchaseRequests: number;
      totalPurchaseRequestValue: number;
      totalPurchaseOrders: number;
      totalPurchaseOrderValue: number;
      conversionRate: number;
      aiGeneratedPRs: number;
      aiGeneratedPRValue: number;
      aiGeneratedPercentage: number;
      manualPRs: number;
      manualPRValue: number;
      manualPercentage: number;
      totalWasteItems: number;
      totalWasteQuantity: number;
      wastePercentage: number;
      totalSpending: number;
      netInventoryValue: number;
      costOfGoodsSold: number;
    };
    trends: {
      purchaseRequests: Array<{
        period: string;
        count: number;
        value: number;
      }>;
      purchaseOrders: Array<{
        period: string;
        count: number;
        value: number;
      }>;
      aiGeneratedPRs: Array<{
        period: string;
        count: number;
        value: number;
      }>;
      manualPRs: Array<{
        period: string;
        count: number;
        value: number;
      }>;
      aiVsManualComparison: Array<{
        period: string;
        aiCount: number;
        aiValue: number;
        manualCount: number;
        manualValue: number;
        totalCount: number;
        totalValue: number;
      }>;
      aiVsManualTrends: {
        labels: string[];
        datasets: {
          [key: string]: {
            label: string;
            data: number[];
            backgroundColor: string[];
            borderColor: string[];
            borderWidth: number;
          };
        };
      };
    };
    analytics: {
      topItemsByValue: Array<{
        name: string;
        category: string;
        value: number;
        quantity: number;
      }>;
      topSuppliers: Array<{
        name: string;
        totalOrders: number;
        totalValue: number;
        onTimeRate: number;
        averageOrderValue: number;
      }>;
      categoryBreakdown: Array<{
        category: string;
        count: number;
        value: number;
        percentage: number;
      }>;
      wasteByCategory: Array<{
        category: string;
        count: number;
        quantity: number;
        percentage: number;
      }>;
      wasteByType: Array<{
        type: string;
        count: number;
        quantity: number;
        percentage: number;
      }>;
      branchPerformance: Array<{
        branchId: string;
        branchName: string | null;
        location: string;
        totalTables: number;
        stockValue: number;
        prValue: number;
        poValue: number;
        wasteValue: number;
        efficiency: number;
      }>;
      aiVsManualInsights: {
        chartData: {
          simple: Array<{
            category: string;
            prCount: number;
            prValue: number;
            avgPRValue: number;
            approvalRate: number;
            avgItemsPerPR: number;
            color: string;
          }>;
          multiMetric: {
            categories: string[];
            metrics: Array<{
              name: string;
              data: number[];
              unit: string;
              color: string[];
            }>;
          };
        };
        comparison: {
          ai: {
            totalPRs: number;
            totalValue: number;
            percentage: number;
            avgPRValue: number;
            avgItemsPerPR: number;
            approvedCount: number;
            approvalRate: number;
          };
          manual: {
            totalPRs: number;
            totalValue: number;
            percentage: number;
            avgPRValue: number;
            avgItemsPerPR: number;
            approvedCount: number;
            approvalRate: number;
          };
        };
        insights: Array<{
          metric: string;
          ai: number;
          manual: number;
          difference: number;
          icon: string;
        }>;
        performanceSummary: {
          aiEfficiency: string;
          manualEfficiency: string;
          recommendation: string;
        };
      };
    };
    alerts: {
      lowStockAlerts: Array<{
        itemName: string;
        currentStock: number;
        category: string;
        branch: string;
      }>;
      highWasteAlerts: any[];
    };
  };
  filters: Array<{
    label: string;
    value: string;
    type: string;
    data: Array<{
      label: string | null;
      value: string;
    }>;
  }>;
  timePeriod: string;
  heading: string;
  lastUpdated: string;
}

// Permission Data
export interface Permission {
  id: number;
  screen_id: number;
  role_id: number;
  unit_id: number;
  branch_id: number;
  can_view: boolean;
  can_edit: boolean;
  can_create: boolean;
  can_delete: boolean;
  createdAt: string;
  updatedAt: string;
  screen: {
    screen_name: string;
  };
}

export interface Activity {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  user: string;
}

export interface ChartData {
  type: string;
  data: any[];
  labels: string[];
}

export interface ReportRequest {
  department: string;
  branch?: string;
  startDate?: string;
  endDate?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Navigation Types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Login: undefined;
  Register: undefined;
  ChangePassword: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  PurchaseRequests: undefined;
  PurchaseOrders: undefined;
  Transfers: undefined;
  Reports: undefined;
  Stock: undefined;
  MasterData: undefined;
};

export type PurchaseRequestStackParamList = {
  PRList: undefined;
  CreatePR: undefined;
  ViewPR: { prId: string };
  UpdatePR: { prId: string };
  AIGeneratePR: undefined;
};

export type PurchaseOrderStackParamList = {
  POList: undefined;
  ViewPO: { poId: string };
  UpdatePO: { poId: string };
};

export type TransferStackParamList = {
  TransferList: undefined;
  CreateTransfer: undefined;
  ViewTransfer: { transferId: string };
  UpdateTransfer: { transferId: string };
};

export type ReportStackParamList = {
  ReportList: undefined;
  InventoryValuation: undefined;
  CostAnalysis: undefined;
  SupplierPerformance: undefined;
  WasteAnalysis: undefined;
  TransferReport: undefined;
  GRNTracking: undefined;
  ShelfLifeTracking: undefined;
  InventoryTurnover: undefined;
};

export type MasterDataStackParamList = {
  BranchList: undefined;
  StoreList: undefined;
  ItemList: undefined;
};

// Common Types
export interface SelectOption {
  label: string;
  value: string | number;
}

export interface FilterOptions {
  branch_id?: string;
  role?: string;
  is_ai_generated?: boolean;
  pr_id?: string;
  store_id?: string;
  item_id?: string;
  item_type?: string;
  batch?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

export interface SortOptions {
  field: string;
  direction: 'asc' | 'desc';
}

// Form Types
export interface FormState {
  loading: boolean;
  error: string | null;
  success: boolean;
}

// Storage Keys
export const STORAGE_KEYS = {
  USER: 'user',
  AUTH_TOKEN: 'auth_token',
  BRANCH_ID: 'branch_id',
  STORE_ID: 'store_id',
  THEME: 'theme',
} as const;

// Master Data Types
export interface Branch {
  id: string;
  name: string;
  location?: string;
  address?: string;
  phone?: string;
  email?: string;
  status: 'active' | 'inactive';
  created_at?: string;
  updated_at?: string;
}

export interface Store {
  id: string;
  name: string;
  branch_id: string;
  branch_name?: string;
  location?: string;
  type?: string;
  status: 'active' | 'inactive';
  created_at?: string;
  updated_at?: string;
}

export interface Item {
  id: string;
  name: string;
  type: string;
  category?: string;
  unit?: string;
  price?: number;
  description?: string;
  preferred_suppliers?: string[];
  preferred_manufacturer?: string;
  status: 'active' | 'inactive';
  created_at?: string;
  updated_at?: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  address?: string;
  status: 'active' | 'inactive';
  created_at?: string;
  updated_at?: string;
}

export interface Manufacturer {
  id: string;
  name: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  address?: string;
  status: 'active' | 'inactive';
  created_at?: string;
  updated_at?: string;
}

// Wastage Management Types
export interface WastageRecord {
  id?: string;
  item_id: string;
  item_name?: string;
  store_id: string;
  store_name?: string;
  branch_id?: string;
  branch_name?: string;
  quantity_wasted: string;
  batch: string;
  wastage_reason: string;
  wastage_type: 'expiry' | 'damage' | 'spoilage' | 'other';
  reported_by: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface WastageReport {
  item_id: string;
  item_name: string;
  total_wasted: number;
  wastage_count: number;
  wastage_types: {
    type: string;
    count: number;
    quantity: number;
  }[];
  last_wastage_date: string;
}

// Loading States
export const LOADING_STATES = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
} as const;
