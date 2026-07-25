import { useEffect, useState } from 'react';
import api from '../api/client';

function Section({ title, children }) {
  return (
    <div className="card">
      <h3 className="font-semibold mb-3">{title}</h3>
      {children}
    </div>
  );
}

export default function AiInsights() {
  const [shortages, setShortages] = useState([]);
  const [reorders, setReorders] = useState([]);
  const [pricing, setPricing] = useState([]);
  const [waste, setWaste] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/ai/shortage-predictions'),
      api.get('/ai/reorder-recommendations'),
      api.get('/ai/pricing-suggestions'),
      api.get('/ai/waste-analysis'),
    ])
      .then(([s, r, p, w]) => {
        setShortages(s.data);
        setReorders(r.data);
        setPricing(p.data);
        setWaste(w.data);
      })
      .catch((e) => setError(e.response?.data?.error || 'Failed to load AI insights'));
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">AI Insights</h2>
      {error && <p className="text-red-600 text-sm">{error}</p>}

      <Section title="Predicted Ingredient Shortages">
        <table className="data-table w-full">
          <thead><tr><th>Ingredient</th><th>Stock Left</th><th>Days Left</th><th>Risk</th></tr></thead>
          <tbody>
            {shortages.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td><td>{s.current_stock}</td><td>{s.days_of_stock_left ?? '—'}</td>
                <td className="capitalize font-medium text-red-600">{s.risk}</td>
              </tr>
            ))}
            {!shortages.length && <tr><td colSpan={4} className="text-gray-400 text-center py-4">No shortages predicted</td></tr>}
          </tbody>
        </table>
      </Section>

      <Section title="Stock Reorder Recommendations">
        <table className="data-table w-full">
          <thead><tr><th>Ingredient</th><th>Suggested Reorder Qty</th></tr></thead>
          <tbody>
            {reorders.map((r) => (
              <tr key={r.ingredient_id}><td>{r.name}</td><td>{r.suggested_reorder_qty}</td></tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="Menu Pricing Suggestions">
        <table className="data-table w-full">
          <thead><tr><th>Item</th><th>Current Price</th><th>Suggested Price</th><th>Current Margin</th></tr></thead>
          <tbody>
            {pricing.map((p) => (
              <tr key={p.menu_item_id}>
                <td>{p.name}</td><td>₹{p.current_price}</td>
                <td>{p.suggested_price != null ? `₹${p.suggested_price}` : '—'}</td>
                <td>{p.current_margin_pct != null ? `${p.current_margin_pct}%` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="Ingredient Waste Analysis">
        <table className="data-table w-full">
          <thead><tr><th>Ingredient</th><th>Total Wasted</th><th>Cost Impact</th><th>Recommendation</th></tr></thead>
          <tbody>
            {waste.map((w, i) => (
              <tr key={i}>
                <td>{w.name}</td><td>{w.total_wasted}</td><td>₹{Math.round(w.total_cost)}</td><td>{w.recommendation}</td>
              </tr>
            ))}
            {!waste.length && <tr><td colSpan={4} className="text-gray-400 text-center py-4">No waste records logged yet</td></tr>}
          </tbody>
        </table>
      </Section>
    </div>
  );
}
