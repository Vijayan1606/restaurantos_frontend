import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/', label: 'Dashboard', roles: null },
  { to: '/tables', label: 'Tables', roles: null },
  { to: '/orders', label: 'Orders', roles: null },
  { to: '/menu', label: 'Menu', roles: null },
  { to: '/inventory', label: 'Inventory', roles: ['manager', 'store_manager'] },
  { to: '/purchase-orders', label: 'Purchase Orders', roles: ['manager', 'store_manager'] },
  { to: '/suppliers', label: 'Suppliers', roles: ['manager', 'store_manager'] },
  { to: '/expenses', label: 'Expenses', roles: ['manager', 'cashier'] },
  { to: '/invoices', label: 'AI Invoices', roles: ['manager', 'cashier', 'store_manager'] },
  { to: '/ai-insights', label: 'AI Insights', roles: ['manager', 'store_manager', 'chef'] },
];

export default function Sidebar() {
  const { user, hasRole, logout } = useAuth();
  return (
    <aside className="w-60 bg-white border-r border-gray-100 flex flex-col h-screen sticky top-0">
      <div className="p-5 border-b">
        <h1 className="text-lg font-bold text-brand">RestaurantOS</h1>
        <p className="text-xs text-gray-400 mt-1">AI Restaurant Platform</p>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {links
          .filter((l) => !l.roles || hasRole(...l.roles))
          .map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-brand-light text-brand-dark' : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
      </nav>
      <div className="p-3 border-t">
        <p className="text-xs text-gray-500 mb-2">
          {user?.full_name} · <span className="capitalize">{user?.role}</span>
        </p>
        <button onClick={logout} className="btn-secondary w-full">
          Log out
        </button>
      </div>
    </aside>
  );
}
