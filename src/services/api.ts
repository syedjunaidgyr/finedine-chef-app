import axios, { AxiosInstance, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getBaseURL } from '../config/network';
import {
  LoginRequest,
  RegisterRequest,
  ChangePasswordRequest,
  CreatePRRequest,
  UpdatePRRequest,
  AddItemsToPRRequest,
  UpdatePRItemRequest,
  DeletePRItemRequest,
  CreatePORequest,
  UpdatePORequest,
  UpdatePOStatusRequest,
  UpdatePOItemRequest,
  UpdatePOInvoiceRequest,
  CreateStockRequest,
  ManualStockUpdateRequest,
  ManualStockAdjustmentRequest,
  CreateBatchRequest,
  InitiateTransferRequest,
  ExecuteTransferRequest,
  PredictDemandRequest,
  UpdateActualQuantityRequest,
  ReportRequest,
  FilterOptions,
  ApiResponse,
  PaginatedResponse,
  User,
  PurchaseRequest,
  PurchaseOrder,
  StockItem,
  Transfer,
  DashboardData,
  Branch,
  Store,
  Item,
  Supplier,
  Manufacturer,
  WastageRecord,
  WastageReport,
} from '../types';

class ApiService {
  private api: AxiosInstance;
  private baseURL: string;

  constructor() {
    // Get base URL from network configuration
    this.baseURL = getBaseURL();
    
    console.log('API Base URL:', this.baseURL);
    
    this.api = axios.create({
      baseURL: this.baseURL,
      timeout: 15000, // Increased timeout
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle errors
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      async (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          await AsyncStorage.removeItem('authToken');
          await AsyncStorage.removeItem('user');
          // Navigate to login screen
        }
        return Promise.reject(error);
      }
    );
  }

  // Authentication APIs
  async login(credentials: LoginRequest): Promise<ApiResponse<{ user: User; token: string }>> {
    try {
      console.log('Login API Call:', `${this.baseURL}/api/auth/login`, credentials);
      const response = await this.api.post('/api/auth/login', credentials);
      return response.data;
        } catch (error: any) {
          console.error('Login API Error:', error);
          console.error('Error details:', {
            message: error.message,
            code: error.code,
            response: error.response?.data,
            status: error.response?.status,
            url: `${this.baseURL}/api/auth/login`
          });
          
          if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
            throw new Error('Network error: Cannot connect to API server. Please check:\n1. API server is running on http://192.168.1.111:4001\n2. Device and server are on the same network\n3. Try using adb reverse tcp:4001 tcp:4001');
          } else if (error.response?.status === 404) {
            throw new Error('API endpoint not found. Please check if the server is running and the URL is correct.');
          } else if (error.code === 'ECONNREFUSED') {
            throw new Error('Cannot connect to API server. Please check if the server is running.');
          } else if (error.response?.status === 401) {
            throw new Error('Invalid email or password.');
          } else {
            throw new Error(error.response?.data?.message || 'Login failed. Please try again.');
          }
        }
  }

  async register(userData: RegisterRequest): Promise<ApiResponse<User>> {
    try {
      console.log('Register API Call:', `${this.baseURL}/api/auth/register`, userData);
      const response = await this.api.post('/api/auth/register', userData);
      return response.data;
    } catch (error: any) {
      console.error('Register API Error:', error);
      throw new Error(error.response?.data?.message || 'Registration failed. Please try again.');
    }
  }

  async changePassword(passwordData: ChangePasswordRequest): Promise<ApiResponse<{ message: string }>> {
    const response = await this.api.post('/change-password', passwordData);
    return response.data;
  }

  // Purchase Request APIs
  async createPurchaseRequest(prData: CreatePRRequest): Promise<ApiResponse<PurchaseRequest>> {
    const response = await this.api.post('/api/createPurchaseRequest', prData);
    return response.data;
  }

  async getPurchaseRequests(filters: FilterOptions): Promise<ApiResponse<PurchaseRequest[]>> {
    const response = await this.api.get('/api/getPurchaseRequests', { params: filters });
    return response.data;
  }

  async updatePurchaseRequest(updateData: UpdatePRRequest): Promise<ApiResponse<PurchaseRequest>> {
    const response = await this.api.put('/api/updatePurchaseRequest', updateData);
    return response.data;
  }

  async addItemsToPR(itemsData: AddItemsToPRRequest): Promise<ApiResponse<PurchaseRequest>> {
    const response = await this.api.post('/api/addItemsToPR', itemsData);
    return response.data;
  }

  async updatePRItem(itemData: UpdatePRItemRequest): Promise<ApiResponse<PurchaseRequest>> {
    const response = await this.api.put('/api/updatePRItem', [itemData]);
    return response.data;
  }

  async deletePRItem(deleteData: DeletePRItemRequest): Promise<ApiResponse<{ message: string }>> {
    const response = await this.api.delete('/api/deletePRItem', { data: deleteData });
    return response.data;
  }

  // Purchase Order APIs
  async createPurchaseOrder(poData: CreatePORequest): Promise<ApiResponse<PurchaseOrder>> {
    const response = await this.api.post('/api/createPurchaseOrder', poData);
    return response.data;
  }

  async getPurchaseOrders(filters: FilterOptions): Promise<ApiResponse<PurchaseOrder[]>> {
    const response = await this.api.get('/api/getPurchaseOrder', { params: filters });
    return response.data;
  }

  async getPurchaseOrderList(filters: FilterOptions): Promise<ApiResponse<PurchaseOrder[]>> {
    const response = await this.api.get('/api/getPurchaseOrderList', { params: filters });
    return response.data;
  }

  async getGRN(filters: FilterOptions): Promise<ApiResponse<any[]>> {
    const response = await this.api.get('/api/getGRN', { params: filters });
    return response.data;
  }

  async updatePurchaseOrder(updateData: UpdatePORequest): Promise<ApiResponse<PurchaseOrder>> {
    const response = await this.api.put('/api/updatePurchaseOrder', updateData);
    return response.data;
  }

  async updatePOStatus(statusData: UpdatePOStatusRequest): Promise<ApiResponse<PurchaseOrder>> {
    const response = await this.api.put('/api/updatePOStatus', statusData);
    return response.data;
  }

  async updatePurchaseOrderItem(itemData: UpdatePOItemRequest): Promise<ApiResponse<PurchaseOrder>> {
    const response = await this.api.put('/api/updatePurchaseOrderItem', itemData);
    return response.data;
  }

  async updatePOInvoiceDetails(invoiceData: UpdatePOInvoiceRequest): Promise<ApiResponse<PurchaseOrder>> {
    const response = await this.api.put('/api/updatePOInvoiceDetails', invoiceData);
    return response.data;
  }

  // Stock Management APIs
  async getStock(filters: FilterOptions): Promise<ApiResponse<StockItem[]>> {
    const response = await this.api.get('/api/stock/getStock', { params: filters });
    
    // Handle different response structures
    if (response.data && typeof response.data === 'object') {
      if (response.data.success !== undefined) {
        return response.data; // Standard ApiResponse format
      } else if (Array.isArray(response.data)) {
        return { success: true, data: response.data, message: 'Stock items loaded successfully' }; // Direct array response
      } else if (response.data.data && Array.isArray(response.data.data)) {
        return { success: true, data: response.data.data, message: 'Stock items loaded successfully' }; // Nested data structure
      }
    }
    return { success: false, data: [], message: 'Invalid response format' }; // Fallback
  }

  async getStockByItemAndStore(itemId: string, storeId: string, batch?: string): Promise<ApiResponse<StockItem[]>> {
    const params: any = { item_id: itemId, store_id: storeId };
    if (batch) params.batch = batch;
    
    const response = await this.api.get('/api/stock/getStockByItemAndStore', { params });
    return response.data;
  }

  async createStock(stockData: CreateStockRequest): Promise<ApiResponse<StockItem>> {
    const response = await this.api.post('/api/stock/createStock', stockData);
    return response.data;
  }

  async manualStockUpdate(updateData: ManualStockUpdateRequest): Promise<ApiResponse<StockItem>> {
    const response = await this.api.put('/api/stock/manual/update', updateData);
    return response.data;
  }

  async manualStockAdjustment(adjustmentData: ManualStockAdjustmentRequest): Promise<ApiResponse<StockItem>> {
    const response = await this.api.put('/api/stock/manual/adjust', adjustmentData);
    return response.data;
  }

  async createNewBatch(batchData: CreateBatchRequest): Promise<ApiResponse<StockItem>> {
    const response = await this.api.post('/api/stock/manual/createBatch', batchData);
    return response.data;
  }

  async getAllBatchesForItem(itemId: string, storeId: string): Promise<ApiResponse<StockItem[]>> {
    const response = await this.api.get('/api/stock/manual/batches', {
      params: { item_id: itemId, store_id: storeId }
    });
    return response.data;
  }

  async getLatestBatch(itemId: string, storeId: string): Promise<ApiResponse<StockItem>> {
    const response = await this.api.get('/api/stock/manual/latestBatch', {
      params: { item_id: itemId, store_id: storeId }
    });
    return response.data;
  }

  async getStocksLegacy(): Promise<ApiResponse<StockItem[]>> {
    const response = await this.api.get('/api/getStocks');
    
    // Handle different response structures
    if (response.data && typeof response.data === 'object') {
      if (response.data.success !== undefined) {
        return response.data; // Standard ApiResponse format
      } else if (Array.isArray(response.data)) {
        return { success: true, data: response.data, message: 'Stock items loaded successfully' }; // Direct array response
      } else if (response.data.data && Array.isArray(response.data.data)) {
        return { success: true, data: response.data.data, message: 'Stock items loaded successfully' }; // Nested data structure
      }
    }
    return { success: false, data: [], message: 'Invalid response format' }; // Fallback
  }

  async getNearExpiryStocks(): Promise<ApiResponse<StockItem[]>> {
    const response = await this.api.get('/api/getWastage');
    return response.data;
  }

  // Transfer APIs
  async initiateTransfer(transferData: InitiateTransferRequest): Promise<ApiResponse<Transfer>> {
    const response = await this.api.post('/api/transfers/initiate', transferData);
    return response.data;
  }

  async getAllTransfers(filters: FilterOptions): Promise<ApiResponse<Transfer[]>> {
    const response = await this.api.get('/api/transfers', { params: filters });
    return response.data;
  }

  async getTransferById(transferId: string): Promise<ApiResponse<Transfer>> {
    const response = await this.api.get(`/api/transfers/${transferId}`);
    return response.data;
  }

  async executeTransfer(transferId: string, executeData: ExecuteTransferRequest): Promise<ApiResponse<Transfer>> {
    const response = await this.api.put(`/api/transfers/execute/${transferId}`, executeData);
    return response.data;
  }

  // AI and Predictions APIs
  async generateAIPRs(): Promise<ApiResponse<PurchaseRequest[]>> {
    const response = await this.api.post('/api/pr/generate-prs');
    return response.data;
  }

  async predictDemand(predictionData: PredictDemandRequest): Promise<ApiResponse<any>> {
    const response = await this.api.post('/api/pr/predict-demand', predictionData);
    return response.data;
  }

  async generateStockTransfers(): Promise<ApiResponse<Transfer[]>> {
    const response = await this.api.post('/api/pr/generate-stock-transfers');
    return response.data;
  }

  async getPredictionAccuracy(itemId: number, branchId: number, days: number): Promise<ApiResponse<any>> {
    const response = await this.api.get('/api/pr/prediction-accuracy', {
      params: { item_id: itemId, branch_id: branchId, days }
    });
    return response.data;
  }

  async getPredictionPerformanceByItem(days: number): Promise<ApiResponse<any>> {
    const response = await this.api.get('/api/pr/prediction-performance-by-item', {
      params: { days }
    });
    return response.data;
  }

  async getPredictionPerformanceByBranch(days: number): Promise<ApiResponse<any>> {
    const response = await this.api.get('/api/pr/prediction-performance-by-branch', {
      params: { days }
    });
    return response.data;
  }

  async retrainAIModel(): Promise<ApiResponse<{ message: string }>> {
    const response = await this.api.post('/api/pr/retrain-model');
    return response.data;
  }

  async updateActualQuantity(quantityData: UpdateActualQuantityRequest): Promise<ApiResponse<{ message: string }>> {
    const response = await this.api.post('/api/pr/update-actual-quantity', quantityData);
    return response.data;
  }

  // Master Data APIs
  async getBranches(): Promise<ApiResponse<Branch[]>> {
    const response = await this.api.get('/api/getBranch');
    console.log('getBranches API response:', response.data);
    
    // Handle different response structures
    if (response.data && typeof response.data === 'object') {
      if (response.data.success !== undefined) {
        return response.data;
      } else if (Array.isArray(response.data)) {
        return {
          success: true,
          data: response.data,
          message: 'Branches loaded successfully'
        };
      } else if (response.data.data && Array.isArray(response.data.data)) {
        return {
          success: true,
          data: response.data.data,
          message: 'Branches loaded successfully'
        };
      }
    }
    
    return {
      success: false,
      data: [],
      message: 'Invalid response format'
    };
  }

  async getStores(branchId?: string): Promise<ApiResponse<Store[]>> {
    const params = branchId ? { branch_id: branchId } : {};
    const response = await this.api.get('/api/getStore', { params });
    
    // Handle different response structures
    if (response.data && typeof response.data === 'object') {
      if (response.data.success !== undefined) {
        // Transform the data to match Store interface
        const transformedData = response.data.data.map((store: any) => ({
          id: store.store_id.toString(),
          name: store.store_name,
          branch_id: store.branch_id.toString(),
          branch_name: store.branch_name,
          location: store.location,
          type: store.store_type,
          status: (store.is_active ? 'active' : 'inactive') as 'active' | 'inactive',
          created_at: store.createdAt,
          updated_at: store.updatedAt,
        }));
        return { 
          success: response.data.success, 
          data: transformedData, 
          message: response.data.message || 'Stores loaded successfully' 
        };
      } else if (Array.isArray(response.data)) {
        // Transform the data to match Store interface
        const transformedData = response.data.map((store: any) => ({
          id: store.store_id.toString(),
          name: store.store_name,
          branch_id: store.branch_id.toString(),
          branch_name: store.branch_name,
          location: store.location,
          type: store.store_type,
          status: (store.is_active ? 'active' : 'inactive') as 'active' | 'inactive',
          created_at: store.createdAt,
          updated_at: store.updatedAt,
        }));
        return { success: true, data: transformedData, message: 'Stores loaded successfully' };
      } else if (response.data.data && Array.isArray(response.data.data)) {
        // Transform the data to match Store interface
        const transformedData = response.data.data.map((store: any) => ({
          id: store.store_id.toString(),
          name: store.store_name,
          branch_id: store.branch_id.toString(),
          branch_name: store.branch_name,
          location: store.location,
          type: store.store_type,
          status: (store.is_active ? 'active' : 'inactive') as 'active' | 'inactive',
          created_at: store.createdAt,
          updated_at: store.updatedAt,
        }));
        return { success: true, data: transformedData, message: 'Stores loaded successfully' };
      }
    }
    return { success: false, data: [], message: 'Invalid response format' };
  }

  async getItems(itemType?: string): Promise<ApiResponse<Item[]>> {
    const params = itemType ? { item_type: itemType } : {};
    const response = await this.api.get('/api/getItem', { params });
    console.log('getItems API response:', response.data);
    
    // Handle different response structures
    if (response.data && typeof response.data === 'object') {
      if (response.data.success !== undefined) {
        // Standard ApiResponse format
        return response.data;
      } else if (Array.isArray(response.data)) {
        // Direct array response
        return {
          success: true,
          data: response.data,
          message: 'Items loaded successfully'
        };
      } else if (response.data.data && Array.isArray(response.data.data)) {
        // Nested data structure
        return {
          success: true,
          data: response.data.data,
          message: 'Items loaded successfully'
        };
      }
    }
    
    // Fallback
    return {
      success: false,
      data: [],
      message: 'Invalid response format'
    };
  }

  async getSuppliers(): Promise<ApiResponse<Supplier[]>> {
    const response = await this.api.get('/api/getSupplier');
    console.log('getSuppliers API response:', response.data);
    
    // Handle different response structures
    if (response.data && typeof response.data === 'object') {
      if (response.data.success !== undefined) {
        return response.data;
      } else if (Array.isArray(response.data)) {
        return {
          success: true,
          data: response.data,
          message: 'Suppliers loaded successfully'
        };
      } else if (response.data.data && Array.isArray(response.data.data)) {
        return {
          success: true,
          data: response.data.data,
          message: 'Suppliers loaded successfully'
        };
      }
    }
    
    return {
      success: false,
      data: [],
      message: 'Invalid response format'
    };
  }

  async getManufacturers(): Promise<ApiResponse<Manufacturer[]>> {
    const response = await this.api.get('/api/getManufacturer');
    return response.data;
  }

  async getCategories(): Promise<ApiResponse<any[]>> {
    const response = await this.api.get('/api/getCategory');
    console.log('getCategories API response:', response.data);
    
    // Handle different response structures
    if (response.data && typeof response.data === 'object') {
      if (response.data.success !== undefined) {
        return response.data;
      } else if (Array.isArray(response.data)) {
        return {
          success: true,
          data: response.data,
          message: 'Categories loaded successfully'
        };
      } else if (response.data.data && Array.isArray(response.data.data)) {
        return {
          success: true,
          data: response.data.data,
          message: 'Categories loaded successfully'
        };
      }
    }
    
    return {
      success: false,
      data: [],
      message: 'Invalid response format'
    };
  }

  // Wastage Management APIs
  async recordStockWastage(wastageData: WastageRecord): Promise<ApiResponse<WastageRecord>> {
    const response = await this.api.post('/api/stock/wastage/record', wastageData);
    return response.data;
  }

  async getWastageReport(filters: FilterOptions): Promise<ApiResponse<WastageRecord[]>> {
    const response = await this.api.get('/api/stock/wastage/report', { params: filters });
    return response.data;
  }

  async getWastageSummary(filters: FilterOptions): Promise<ApiResponse<WastageReport[]>> {
    const response = await this.api.get('/api/stock/wastage/summary', { params: filters });
    return response.data;
  }

  // Reports APIs
  async generateInventoryReport(reportData: ReportRequest): Promise<ApiResponse<any>> {
    const response = await this.api.get('/api/generateInventoryReport', {
      params: reportData
    });
    return response.data;
  }

  // Dashboard API - matches the actual endpoint
  async generateInventoryDashboard(params: {
    timePeriod?: string;
    branch?: string;
    dateRange?: string;
    itemCategory?: string;
    supplier?: string;
  }): Promise<ApiResponse<any>> {
    try {
      console.log('Dashboard API Call:', `${this.baseURL}/api/generateInventoryDashboard`, params);
      const response = await this.api.get('/api/generateInventoryDashboard', { params });
      return response.data;
    } catch (error: any) {
      console.error('Dashboard API Error:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch dashboard data');
    }
  }

  // Permissions API
  async getPermissions(roleName: string, branchId: number): Promise<ApiResponse<any>> {
    try {
      console.log('Permissions API Call:', `${this.baseURL}/api/permissions`, { role_name: roleName, branch_id: branchId });
      const response = await this.api.get('/api/permissions', {
        params: {
          role_name: roleName,
          branch_id: branchId
        }
      });
      return response.data;
    } catch (error: any) {
      console.error('Permissions API Error:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch permissions');
    }
  }

  // Utility methods
  async setAuthToken(token: string): Promise<void> {
    await AsyncStorage.setItem('authToken', token);
  }

  async getAuthToken(): Promise<string | null> {
    return await AsyncStorage.getItem('authToken');
  }

  async removeAuthToken(): Promise<void> {
    await AsyncStorage.removeItem('authToken');
    await AsyncStorage.removeItem('user');
  }

  async setUser(user: User): Promise<void> {
    await AsyncStorage.setItem('user', JSON.stringify(user));
  }

  async getUser(): Promise<User | null> {
    const userString = await AsyncStorage.getItem('user');
    return userString ? JSON.parse(userString) : null;
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getAuthToken();
    return !!token;
  }
}

export default new ApiService();
