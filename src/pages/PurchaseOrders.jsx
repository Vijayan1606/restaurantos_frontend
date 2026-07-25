import { useEffect, useState } from 'react';
import api from '../api/client';

export default function PurchaseOrders() {
  const [pos, setPos] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [supplierId, setSupplierId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [items, setItems] = useState([{ ingredient_id: '', quantity: 1, unit_price: 0 }]);
  const [error, setError] = useState('');

  async function loadAll() {
    const [p, s, w, i] = await Promise.all([
      api.get('/purchase-orders'),
      api.get('/suppliers'),
      api.get('/warehouses'),
      api.get('/ingredients'),
    ]);
    setPos(p.data);
    setSuppliers(s.data);
    setWarehouses(w.data);
    setIngredients(i.data);
  }

  useEffect(() => { loadAll(); }, []);

  function updateItem(idx, field, value) {
    setItems((its) => its.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  }

  async function submit() {
    try {
      await api.post('/purchase-orders', {
        supplier_id: supplierId || null,
        warehouse_id: warehouseId || null,
        items: items.filter((i) => i.ingredient_id).map((i) => ({ ...i, quantity: Number(i.quantity), unit_price: Number(i.unit_price) })),
      });
      setItems([{ ingredient_id: '', quantity: 1, unit_price: 0 }]);
      loadAll();
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to create purchase order');
    }
  }

  async function receive(id) {
    await api.patch(`/purchase-orders/${id}/receive`);
    loadAll();
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Purchase Orders</h2>
      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="card">
        <h3 className="font-semibold mb-3">New Purchase Order</h3>
        <div className="grid md:grid-cols-2 gap-3 mb-3">
          <select className="input" value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
            <option value="">Select Supplier</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select className="input" value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)}>
            <option value="">Select Warehouse</option>
            {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </div>
        {items.map((it, idx) => (
          <div key={idx} className="grid grid-cols-3 gap-2 mb-2">
            <select className="input" value={it.ingredient_id} onChange={(e) => updateItem(idx, 'ingredient_id', e.target.value)}>
              <option value="">Ingredient</option>
              {ingredients.map((ing) => <option key={ing.id} value={ing.id}>{ing.name}</option>)}
            </select>
            <input className="input" type="number" placeholder="Qty" value={it.quantity} onChange={(e) => updateItem(idx, 'quantity', e.target.value)} />
            <input className="input" type="number" placeholder="Unit Price" value={it.unit_price} onChange={(e) => updateItem(idx, 'unit_price', e.target.value)} />
          </div>
        ))}
        <button className="btn-secondary mr-2" onClick={() => setItems([...items, { ingredient_id: '', quantity: 1, unit_price: 0 }])}>+ Add Line</button>
        <button className="btn-primary" onClick={submit}>Create PO</button>
      </div>

      <table className="data-table w-full card">
        <thead><tr><th>PO #</th><th>Supplier</th><th>Status</th><th>Total</th><th></th></tr></thead>
        <tbody>
          {pos.map((po) => (
            <tr key={po.id}>
              <td>{po.po_number}</td>
              <td>{po.supplier_name}</td>
              <td className="capitalize">{po.status}</td>
              <td>₹{po.total_amount}</td>
              <td>
                {po.status !== 'received' && (
                  <button onClick={() => receive(po.id)} className="text-xs btn-secondary py-1 px-2">Mark Received</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
