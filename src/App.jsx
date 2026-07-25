import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Sidebar from './components/Sidebar.jsx';

import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Tables from './pages/Tables.jsx';
import Orders from './pages/Orders.jsx';
import Menu from './pages/Menu.jsx';
import Inventory from './pages/Inventory.jsx';
import PurchaseOrders from './pages/PurchaseOrders.jsx';
import Suppliers from './pages/Suppliers.jsx';
import Expenses from './pages/Expenses.jsx';
import Invoices from './pages/Invoices.jsx';
import AiInsights from './pages/AiInsights.jsx';

function Layout({ children }) {
  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}

function Private({ children, roles }) {
  return (
    <ProtectedRoute roles={roles}>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Private><Dashboard /></Private>} />
      <Route path="/tables" element={<Private><Tables /></Private>} />
      <Route path="/orders" element={<Private><Orders /></Private>} />
      <Route path="/menu" element={<Private><Menu /></Private>} />
      <Route path="/inventory" element={<Private roles={['manager', 'store_manager']}><Inventory /></Private>} />
      <Route path="/purchase-orders" element={<Private roles={['manager', 'store_manager']}><PurchaseOrders /></Private>} />
      <Route path="/suppliers" element={<Private roles={['manager', 'store_manager']}><Suppliers /></Private>} />
      <Route path="/expenses" element={<Private roles={['manager', 'cashier']}><Expenses /></Private>} />
      <Route path="/invoices" element={<Private roles={['manager', 'cashier', 'store_manager']}><Invoices /></Private>} />
      <Route path="/ai-insights" element={<Private roles={['manager', 'store_manager', 'chef']}><AiInsights /></Private>} />
    </Routes>
  );
}
