import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';

import { useApp } from '../context/AppContext';
import { usePermissions } from '../hooks/usePermissions';
import {
  RootStackParamList,
  MainTabParamList,
  PurchaseRequestStackParamList,
  PurchaseOrderStackParamList,
  TransferStackParamList,
  ReportStackParamList,
  MasterDataStackParamList,
} from '../types';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ChangePasswordScreen from '../screens/auth/ChangePasswordScreen';

// Main Tab Screens
import DashboardScreen from '../screens/dashboard/DashboardScreen';

// Purchase Request Screens
import PRListScreen from '../screens/purchaseRequests/PRListScreen';
import CreatePRScreen from '../screens/purchaseRequests/CreatePRScreen';
import ViewPRScreen from '../screens/purchaseRequests/ViewPRScreen';
import UpdatePRScreen from '../screens/purchaseRequests/UpdatePRScreen';
import AIGeneratePRScreen from '../screens/purchaseRequests/AIGeneratePRScreen';

// Purchase Order Screens
import POListScreen from '../screens/purchaseOrders/POListScreen';
import ViewPOScreen from '../screens/purchaseOrders/ViewPOScreen';
import UpdatePOScreen from '../screens/purchaseOrders/UpdatePOScreen';

// Transfer Screens
import TransferListScreen from '../screens/transfers/TransferListScreen';
import CreateTransferScreen from '../screens/transfers/CreateTransferScreen';
import ViewTransferScreen from '../screens/transfers/ViewTransferScreen';
import UpdateTransferScreen from '../screens/transfers/UpdateTransferScreen';

// Report Screens
import ReportListScreen from '../screens/reports/ReportListScreen';
import InventoryValuationScreen from '../screens/reports/InventoryValuationScreen';
import CostAnalysisScreen from '../screens/reports/CostAnalysisScreen';
import SupplierPerformanceScreen from '../screens/reports/SupplierPerformanceScreen';
import WasteAnalysisScreen from '../screens/reports/WasteAnalysisScreen';
import TransferReportScreen from '../screens/reports/TransferReportScreen';
import GRNTrackingScreen from '../screens/reports/GRNTrackingScreen';
import ShelfLifeTrackingScreen from '../screens/reports/ShelfLifeTrackingScreen';
import InventoryTurnoverScreen from '../screens/reports/InventoryTurnoverScreen';

// Stock Screens
import StockListScreen from '../screens/stock/StockListScreen';

// Master Data Screens
import MasterDataNavigator from '../screens/masterData/MasterDataNavigator';

// Loading Screen
import LoadingScreen from '../screens/common/LoadingScreen';

const RootStack = createStackNavigator<RootStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();
const PRStack = createStackNavigator<PurchaseRequestStackParamList>();
const POStack = createStackNavigator<PurchaseOrderStackParamList>();
const TransferStack = createStackNavigator<TransferStackParamList>();
const ReportStack = createStackNavigator<ReportStackParamList>();
const MasterDataStack = createStackNavigator<MasterDataStackParamList>();

// Purchase Request Stack Navigator
const PurchaseRequestNavigator = () => (
  <PRStack.Navigator
    screenOptions={{
      headerShown: true,
      headerStyle: {
        backgroundColor: '#6366f1',
      },
      headerTintColor: '#ffffff',
      headerTitleStyle: {
        fontWeight: 'bold',
      },
    }}
  >
    <PRStack.Screen
      name="PRList"
      component={PRListScreen}
      options={{ title: 'Purchase Requests' }}
    />
    <PRStack.Screen
      name="CreatePR"
      component={CreatePRScreen}
      options={{ title: 'Create Purchase Request' }}
    />
    <PRStack.Screen
      name="ViewPR"
      component={ViewPRScreen}
      options={{ title: 'View Purchase Request' }}
    />
    <PRStack.Screen
      name="UpdatePR"
      component={UpdatePRScreen}
      options={{ title: 'Update Purchase Request' }}
    />
    <PRStack.Screen
      name="AIGeneratePR"
      component={AIGeneratePRScreen}
      options={{ title: 'AI Generate PRs' }}
    />
  </PRStack.Navigator>
);

// Purchase Order Stack Navigator
const PurchaseOrderNavigator = () => (
  <POStack.Navigator
    screenOptions={{
      headerShown: true,
      headerStyle: {
        backgroundColor: '#6366f1',
      },
      headerTintColor: '#ffffff',
      headerTitleStyle: {
        fontWeight: 'bold',
      },
    }}
  >
    <POStack.Screen
      name="POList"
      component={POListScreen}
      options={{ title: 'Purchase Orders' }}
    />
    <POStack.Screen
      name="ViewPO"
      component={ViewPOScreen}
      options={{ title: 'View Purchase Order' }}
    />
    <POStack.Screen
      name="UpdatePO"
      component={UpdatePOScreen}
      options={{ title: 'Update Purchase Order' }}
    />
  </POStack.Navigator>
);

// Transfer Stack Navigator
const TransferNavigator = () => (
  <TransferStack.Navigator
    screenOptions={{
      headerShown: true,
      headerStyle: {
        backgroundColor: '#6366f1',
      },
      headerTintColor: '#ffffff',
      headerTitleStyle: {
        fontWeight: 'bold',
      },
    }}
  >
    <TransferStack.Screen
      name="TransferList"
      component={TransferListScreen}
      options={{ title: 'Transfers' }}
    />
    <TransferStack.Screen
      name="CreateTransfer"
      component={CreateTransferScreen}
      options={{ title: 'Create Transfer' }}
    />
    <TransferStack.Screen
      name="ViewTransfer"
      component={ViewTransferScreen}
      options={{ title: 'View Transfer' }}
    />
    <TransferStack.Screen
      name="UpdateTransfer"
      component={UpdateTransferScreen}
      options={{ title: 'Update Transfer' }}
    />
  </TransferStack.Navigator>
);

// Report Stack Navigator
const ReportNavigator = () => (
  <ReportStack.Navigator
    screenOptions={{
      headerShown: true,
      headerStyle: {
        backgroundColor: '#6366f1',
      },
      headerTintColor: '#ffffff',
      headerTitleStyle: {
        fontWeight: 'bold',
      },
    }}
  >
    <ReportStack.Screen
      name="ReportList"
      component={ReportListScreen}
      options={{ title: 'Reports' }}
    />
    <ReportStack.Screen
      name="InventoryValuation"
      component={InventoryValuationScreen}
      options={{ title: 'Inventory Valuation' }}
    />
    <ReportStack.Screen
      name="CostAnalysis"
      component={CostAnalysisScreen}
      options={{ title: 'Cost Analysis' }}
    />
    <ReportStack.Screen
      name="SupplierPerformance"
      component={SupplierPerformanceScreen}
      options={{ title: 'Supplier Performance' }}
    />
    <ReportStack.Screen
      name="WasteAnalysis"
      component={WasteAnalysisScreen}
      options={{ title: 'Waste Analysis' }}
    />
    <ReportStack.Screen
      name="TransferReport"
      component={TransferReportScreen}
      options={{ title: 'Transfer Report' }}
    />
    <ReportStack.Screen
      name="GRNTracking"
      component={GRNTrackingScreen}
      options={{ title: 'GRN Tracking' }}
    />
    <ReportStack.Screen
      name="ShelfLifeTracking"
      component={ShelfLifeTrackingScreen}
      options={{ title: 'Shelf Life Tracking' }}
    />
    <ReportStack.Screen
      name="InventoryTurnover"
      component={InventoryTurnoverScreen}
      options={{ title: 'Inventory Turnover' }}
    />
  </ReportStack.Navigator>
);

// Main Tab Navigator
const MainTabNavigator = () => {
  const { canView, isLoading } = usePermissions();

  return (
    <MainTab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: any;

        switch (route.name) {
          case 'Dashboard':
            iconName = 'tachometer-alt';
            break;
          case 'PurchaseRequests':
            iconName = 'shopping-cart';
            break;
          case 'PurchaseOrders':
            iconName = 'receipt';
            break;
          case 'Transfers':
            iconName = 'exchange-alt';
            break;
          case 'Reports':
            iconName = 'chart-bar';
            break;
          case 'Stock':
            iconName = 'warehouse';
            break;
          case 'MasterData':
            iconName = 'database';
            break;
          default:
            iconName = 'question-circle';
        }

        return <FontAwesomeIcon icon={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#6366f1',
      tabBarInactiveTintColor: '#6b7280',
      tabBarStyle: {
        backgroundColor: '#ffffff',
        borderTopColor: '#e5e7eb',
        borderTopWidth: 1,
        paddingTop: 5,
        paddingBottom: 5,
        height: 60,
      },
      tabBarLabelStyle: {
        fontSize: 12,
        fontWeight: '500',
      },
      headerShown: false,
    })}
  >
    {/* Always show Dashboard as fallback, or if user has permission */}
    <MainTab.Screen
      name="Dashboard"
      component={DashboardScreen}
      options={{ title: 'Dashboard' }}
    />
    {/* Only show other screens if permissions are loaded and user has access */}
    {!isLoading && canView('item_purchase_requests') && (
      <MainTab.Screen
        name="PurchaseRequests"
        component={PurchaseRequestNavigator}
        options={{ title: 'PRs' }}
      />
    )}
    {!isLoading && canView('item_purchase_orders') && (
      <MainTab.Screen
        name="PurchaseOrders"
        component={PurchaseOrderNavigator}
        options={{ title: 'POs' }}
      />
    )}
    {!isLoading && canView('transfers') && (
      <MainTab.Screen
        name="Transfers"
        component={TransferNavigator}
        options={{ title: 'Transfers' }}
      />
    )}
    {!isLoading && canView('inventory_reports') && (
      <MainTab.Screen
        name="Reports"
        component={ReportNavigator}
        options={{ title: 'Reports' }}
      />
    )}
    {!isLoading && canView('stocks') && (
      <MainTab.Screen
        name="Stock"
        component={StockListScreen}
        options={{ title: 'Stock' }}
      />
    )}
    {!isLoading && canView('master_data') && (
      <MainTab.Screen
        name="MasterData"
        component={MasterDataNavigator}
        options={{ title: 'Master Data' }}
      />
    )}
  </MainTab.Navigator>
  );
};

// Root Navigator
const AppNavigator = () => {
  const { state } = useApp();

  if (state.loading || state.permissionsLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {!state.isAuthenticated ? (
          <>
            <RootStack.Screen name="Login" component={LoginScreen} />
            <RootStack.Screen name="Register" component={RegisterScreen} />
            <RootStack.Screen name="ChangePassword" component={ChangePasswordScreen} />
          </>
        ) : (
          <RootStack.Screen name="Main" component={MainTabNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
