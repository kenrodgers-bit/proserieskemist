import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/auth/LoginPage';
import ProfilePage from './pages/auth/ProfilePage';
import DashboardPage from './pages/admin/DashboardPage';
import StaffPage from './pages/admin/StaffPage';
import ProductsPage from './pages/admin/ProductsPage';
import ReportsPage from './pages/admin/ReportsPage';
import WhatsappReportsPage from './pages/admin/WhatsappReportsPage';
import POSPage from './pages/cashier/POSPage';
import SalesHistoryPage from './pages/cashier/SalesHistoryPage';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute allowedRoles={['cashier', 'admin']} requireAuth>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/pos" replace />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/pos" element={<POSPage />} />
        <Route path="/sales-history" element={<SalesHistoryPage />} />
        <Route
          path="/admin/dashboard"
          element={<ProtectedRoute allowedRoles={['admin']}><DashboardPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/staff"
          element={<ProtectedRoute allowedRoles={['admin']}><StaffPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/products"
          element={<ProtectedRoute allowedRoles={['admin']}><ProductsPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/reports"
          element={<ProtectedRoute allowedRoles={['admin']}><ReportsPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/whatsapp"
          element={<ProtectedRoute allowedRoles={['admin']}><WhatsappReportsPage /></ProtectedRoute>}
        />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
