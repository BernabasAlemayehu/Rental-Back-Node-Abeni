import React, { useEffect, useState } from 'react';
import api from '../services/api';
import {
  Plus,
  TrendingDown,
  Tool,
  ShieldCheck,
  Wrench,
  Tag,
  DollarSign,
  MoreHorizontal
} from 'lucide-react';

interface Expense {
  id: number;
  amount: number;
  description: string;
  category: string;
  date: string;
}

const Expenses: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const res = await api.get('/expenses');
        setExpenses(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchExpenses();
  }, []);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Maintenance': return <Wrench size={18} />;
      case 'Tax': return <ShieldCheck size={18} />;
      default: return <Tag size={18} />;
    }
  };

  if (loading) return <div>Loading expenses...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem' }}>Operational Expenses</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Monitor maintenance costs, taxes, and other outflows.</p>
        </div>
        <button className="btn btn-primary">
          <Plus size={18} />
          <span>Add Expense</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '12px', background: '#fee2e2', color: '#b91c1c' }}>
            <TrendingDown size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Outflow (MTD)</p>
            <h3 style={{ fontSize: '1.25rem' }}>${expenses.reduce((acc, curr) => acc + curr.amount, 0).toFixed(2)}</h3>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border-dim)' }}>
                <th style={{ padding: '1rem' }}>Description</th>
                <th style={{ padding: '1rem' }}>Category</th>
                <th style={{ padding: '1rem' }}>Amount</th>
                <th style={{ padding: '1rem' }}>Date</th>
                <th style={{ padding: '1rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td style={{ padding: '1rem' }}>
                    <p style={{ fontWeight: 500 }}>{e.description}</p>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                      {getCategoryIcon(e.category)}
                      {e.category}
                    </div>
                  </td>
                  <td style={{ padding: '1rem', fontWeight: 600, color: '#b91c1c' }}>-${e.amount.toFixed(2)}</td>
                  <td style={{ padding: '1rem' }}>{new Date(e.date).toLocaleDateString()}</td>
                  <td style={{ padding: '1rem' }}>
                    <button className="btn" style={{ padding: '0.4rem', border: '1px solid var(--border-dim)' }}>
                      <MoreHorizontal size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No expenses recorded this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Expenses;
