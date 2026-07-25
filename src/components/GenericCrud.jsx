import { useEffect, useState } from 'react';
import api from '../api/client';

/**
 * Generic list + inline-create table for simple master-data entities.
 * fields: [{ key, label, type }]
 */
export default function GenericCrud({ title, endpoint, fields }) {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get(`/${endpoint}`);
      setRows(data);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [endpoint]);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await api.post(`/${endpoint}`, form);
      setForm({});
      load();
    } catch (e2) {
      setError(e2.response?.data?.error || 'Failed to create');
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this record?')) return;
    await api.delete(`/${endpoint}/${id}`);
    load();
  }

  return (
    <div className="card">
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

      <form onSubmit={handleCreate} className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {fields.map((f) => (
          <input
            key={f.key}
            className="input"
            placeholder={f.label}
            type={f.type || 'text'}
            value={form[f.key] ?? ''}
            onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
          />
        ))}
        <button className="btn-primary col-span-2 md:col-span-1">Add</button>
      </form>

      {loading ? (
        <p className="text-gray-400 text-sm">Loading...</p>
      ) : (
        <table className="data-table w-full">
          <thead>
            <tr>
              {fields.map((f) => (
                <th key={f.key}>{f.label}</th>
              ))}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                {fields.map((f) => (
                  <td key={f.key}>{String(r[f.key] ?? '')}</td>
                ))}
                <td>
                  <button onClick={() => handleDelete(r.id)} className="text-red-500 text-xs hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={fields.length + 1} className="text-gray-400 text-center py-6">
                  No records yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
