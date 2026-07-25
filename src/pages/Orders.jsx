import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext.jsx';

export default function Orders() {
  const { hasRole } = useAuth();
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [tableId, setTableId] = useState('');
  const [cart, setCart] = useState([]);
  const [error, setError] = useState('');

  async function loadAll() {
    const [o, t, m] = await Promise.all([
      api.get('/orders'),
      api.get('/tables'),
      api.get('/menu-items'),
    ]);
    setOrders(o.data);
    setTables(t.data);
    setMenuItems(m.data);
  }

  useEffect(() => {
    loadAll();
    const interval = setInterval(() => api.get('/orders').then((r) => setOrders(r.data)), 8000);
    return () => clearInterval(interval);
  }, []);

  function addToCart(menuItemId) {
    setCart((c) => {
      const existing = c.find((i) => i.menu_item_id === menuItemId);
      if (existing) return c.map((i) => (i.menu_item_id === menuItemId ? { ...i, quantity: i.quantity + 1 } : i));
      return [...c, { menu_item_id: menuItemId, quantity: 1 }];
    });
  }

  async function placeOrder() {
    if (!cart.length) return;
    try {
      await api.post('/orders', { table_id: tableId || null, items: cart });
      setCart([]);
      setTableId('');
      loadAll();
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to place order');
    }
  }

  async function updateOrderStatus(id, status) {
    await api.patch(`/orders/${id}/status`, { status });
    loadAll();
  }

  async function updateItemStatus(itemId, status) {
    await api.patch(`/orders/items/${itemId}/status`, { status });
  }

  const canCreate = hasRole('waiter', 'cashier');

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Order Management</h2>
      {error && <p className="text-red-600 text-sm">{error}</p>}

      {canCreate && (
        <div className="card">
          <h3 className="font-semibold mb-3">New Order</h3>
          <select className="input mb-3 max-w-xs" value={tableId} onChange={(e) => setTableId(e.target.value)}>
            <option value="">Takeaway / no table</option>
            {tables.map((t) => (
              <option key={t.id} value={t.id}>{t.table_number} ({t.status})</option>
            ))}
          </select>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
            {menuItems.map((m) => (
              <button key={m.id} onClick={() => addToCart(m.id)} className="btn-secondary justify-between">
                <span>{m.name}</span><span className="ml-2 text-gray-400">₹{m.price}</span>
              </button>
            ))}
          </div>
          {cart.length > 0 && (
            <div className="text-sm mb-3">
              Cart: {cart.map((c) => `${menuItems.find((m) => m.id === c.menu_item_id)?.name} x${c.quantity}`).join(', ')}
            </div>
          )}
          <button onClick={placeOrder} className="btn-primary">Place Order</button>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {orders.map((o) => (
          <div key={o.id} className="card">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-semibold">{o.order_number}</p>
                <p className="text-xs text-gray-400">{o.table_number || 'Takeaway'} · {o.order_type}</p>
              </div>
              <span className="text-xs font-medium px-2 py-1 rounded bg-brand-light text-brand-dark capitalize">
                {o.status}
              </span>
            </div>
            <p className="text-sm text-gray-500">Total: ₹{o.total}</p>
            <div className="flex gap-2 mt-3 flex-wrap">
              {['preparing', 'ready', 'served', 'paid', 'cancelled'].map((s) => (
                <button key={s} onClick={() => updateOrderStatus(o.id, s)} className="text-xs btn-secondary py-1 px-2">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ))}
        {!orders.length && <p className="text-gray-400">No orders yet.</p>}
      </div>
    </div>
  );
}
