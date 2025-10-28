import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import BranchListScreen from './BranchListScreen';
import StoreListScreen from './StoreListScreen';
import ItemListScreen from './ItemListScreen';

import { MasterDataStackParamList } from '../../types';

const MasterDataStack = createStackNavigator<MasterDataStackParamList>();

const MasterDataNavigator: React.FC = () => {
  return (
    <MasterDataStack.Navigator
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
      <MasterDataStack.Screen
        name="BranchList"
        component={BranchListScreen}
        options={{ title: 'Branches' }}
      />
      <MasterDataStack.Screen
        name="StoreList"
        component={StoreListScreen}
        options={{ title: 'Stores' }}
      />
      <MasterDataStack.Screen
        name="ItemList"
        component={ItemListScreen}
        options={{ title: 'Items' }}
      />
    </MasterDataStack.Navigator>
  );
};

export default MasterDataNavigator;
