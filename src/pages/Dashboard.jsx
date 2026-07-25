import { useEffect, useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import api from '../api/client';

const COLORS = ['#c2410c', '#f97316', '#fb923c', '#fdba74', '#fed7aa'];

function KpiCard({ label, value, sub }) {
  return (
    <div className="card">
      <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/overview')
      .then((res) => setData(res.data))
      .catch((e) => setError(e.response?.data?.error || 'Failed to load dashboard'));
  }, []);

  if (error) return <p className="text-red-600 p-6">{error}</p>;
  if (!data) return <p className="p-6 text-gray-400">Loading dashboard...</p>;

  const occupancy = data.table_occupancy.map((t) => ({ name: t.status, value: Number(t.count) }));
  const expenses = data.monthly_expenses.map((e) => ({ month: e.month, total: Number(e.total) }));
  const purchases = data.purchase_summary.map((p) => ({ status: p.status, value: Number(p.total_value) }));

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Business Overview</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Sales Today" value={`₹${Number(data.sales_overview.total_sales).toLocaleString()}`} sub={`${data.sales_overview.order_count} orders`} />
        <KpiCard label="Active Orders" value={data.active_orders} />
        <KpiCard label="Revenue (MTD)" value={`₹${data.profit_overview.revenue_mtd.toLocaleString()}`} />
        <KpiCard
          label="Profit (MTD)"
          value={`₹${data.profit_overview.profit_mtd.toLocaleString()}`}
          sub={data.profit_overview.margin_pct != null ? `${data.profit_overview.margin_pct}% margin` : ''}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-3">Monthly Expenses</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={expenses}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="total" stroke="#c2410c" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-3">Table Occupancy</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={occupancy} dataKey="value" nameKey="name" outerRadius={90} label>
                {occupancy.map((entry, i) => (
                  <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-3">Purchase Order Summary</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={purchases}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#f97316" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-3">Low Stock Items</h3>
          <table className="data-table w-full">
            <thead>
              <tr><th>Ingredient</th><th>Stock</th><th>Reorder Level</th></tr>
            </thead>
            <tbody>
              {data.low_stock_items.map((i) => (
                <tr key={i.id}>
                  <td>{i.name}</td>
                  <td className="text-red-600 font-medium">{i.current_stock} {i.unit}</td>
                  <td>{i.reorder_level} {i.unit}</td>
                </tr>
              ))}
              {!data.low_stock_items.length && (
                <tr><td colSpan={3} className="text-gray-400 text-center py-4">All stock levels healthy</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-3">Supplier Summary</h3>
        <table className="data-table w-full">
          <thead>
            <tr><th>Supplier</th><th>Purchase Orders</th><th>Total Spent</th></tr>
          </thead>
          <tbody>
            {data.supplier_summary.map((s) => (
              <tr key={s.name}>
                <td>{s.name}</td>
                <td>{s.orders_count}</td>
                <td>₹{Number(s.total_spent).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
