'use client';
import type { SimScreen } from '@/lib/types';
import { PosScreen } from './screens/PosScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { LoginScreen } from './screens/LoginScreen';
import { SalesHistoryScreen } from './screens/SalesHistoryScreen';
import { InventoryScreen } from './screens/InventoryScreen';
import { QuotationsScreen } from './screens/QuotationsScreen';
import { CustomersScreen } from './screens/CustomersScreen';
import { SuppliersScreen } from './screens/SuppliersScreen';
import { ExpensesScreen } from './screens/ExpensesScreen';
import { CashupScreen } from './screens/CashupScreen';
import { ReportsScreen } from './screens/ReportsScreen';
import { StaffScreen } from './screens/StaffScreen';
import { ActivityLogScreen } from './screens/ActivityLogScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { DataLocationScreen } from './screens/DataLocationScreen';
import { ActivationScreen } from './screens/ActivationScreen';
import { SetupScreen } from './screens/SetupScreen';

export function ScreenRouter({ screen }: { screen: SimScreen }) {
  switch (screen) {
    case 'login': return <LoginScreen />;
    case 'dashboard': return <DashboardScreen />;
    case 'pos': return <PosScreen />;
    case 'sales-history': return <SalesHistoryScreen />;
    case 'inventory': return <InventoryScreen />;
    case 'quotations': return <QuotationsScreen />;
    case 'customers': return <CustomersScreen />;
    case 'suppliers': return <SuppliersScreen />;
    case 'expenses': return <ExpensesScreen />;
    case 'cashup': return <CashupScreen />;
    case 'reports': return <ReportsScreen />;
    case 'staff': return <StaffScreen />;
    case 'activity-log': return <ActivityLogScreen />;
    case 'settings': return <SettingsScreen />;
    case 'data-location': return <DataLocationScreen />;
    case 'activation': return <ActivationScreen />;
    case 'setup': return <SetupScreen />;
  }
}
