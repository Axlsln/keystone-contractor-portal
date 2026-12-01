import React from 'react';
import { Layout } from './components/Layout';
import { PrintDocumentModal } from './components/PrintDocumentModal';
import { AlertsScreen } from './components/screens/AlertsScreen';
import { CartSchedulerScreen } from './components/screens/CartSchedulerScreen';
import { CatalogScreen } from './components/screens/CatalogScreen';
import { ConfirmationScreen } from './components/screens/ConfirmationScreen';
import { DashboardScreen } from './components/screens/DashboardScreen';
import { EpodInvoicesScreen } from './components/screens/EpodInvoicesScreen';
import { IssueTicketScreen } from './components/screens/IssueTicketScreen';
import { JobSitesScreen } from './components/screens/JobSitesScreen';
import { LiveTrackingScreen } from './components/screens/LiveTrackingScreen';
import { MaterialDetailScreen } from './components/screens/MaterialDetailScreen';
import { OrderHistoryScreen } from './components/screens/OrderHistoryScreen';
import { OrdersTrackerScreen } from './components/screens/OrdersTrackerScreen';
import { PortalProvider, usePortal } from './context/PortalContext';

const PortalScreenRouter: React.FC = () => {
  const { screen } = usePortal();

  switch (screen) {
    case 'dashboard':
      return <DashboardScreen />;
    case 'catalog':
      return <CatalogScreen />;
    case 'catalog_detail':
      return <MaterialDetailScreen />;
    case 'cart':
      return <CartSchedulerScreen />;
    case 'confirmation':
      return <ConfirmationScreen />;
    case 'orders':
      return <OrdersTrackerScreen />;
    case 'history':
      return <OrderHistoryScreen />;
    case 'jobsites':
      return <JobSitesScreen />;
    case 'tracking':
      return <LiveTrackingScreen />;
    case 'alerts':
      return <AlertsScreen />;
    case 'epod':
      return <EpodInvoicesScreen />;
    case 'issues':
      return <IssueTicketScreen />;
    default:
      return <DashboardScreen />;
  }
};

export default function App() {
  return (
    <PortalProvider>
      <Layout>
        <PortalScreenRouter />
      </Layout>
      <PrintDocumentModal />
    </PortalProvider>
  );
}
