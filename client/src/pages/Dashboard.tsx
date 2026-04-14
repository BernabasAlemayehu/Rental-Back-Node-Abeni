import React, { useEffect, useState } from 'react';
import api from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Filler,
  Legend,
  Tooltip,
} from 'chart.js';
import { Line as ChartLine } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        setStats(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  const chartData = {
    labels: stats?.monthlyIncome?.map((m: any) => new Date(m.month).toLocaleDateString('default', { month: 'short' })).reverse() || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        fill: true,
        label: 'Monthly Income',
        data: stats?.monthlyIncome?.map((m: any) => m.total).reverse() || [12000, 19000, 15000, 22000, 30000, 25000],
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        tension: 0.4,
      },
    ],
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Income Volume</p>
          <h3 style={{ fontSize: '1.5rem', marginTop: '0.5rem' }}>${stats?.totalIncome || '0.00'}</h3>
        </div>
        <div className="card">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Current Expenses</p>
          <h3 style={{ fontSize: '1.5rem', marginTop: '0.5rem' }}>${stats?.totalExpenses || '0.00'}</h3>
        </div>
        <div className="card">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Net Profit</p>
          <h3 style={{ fontSize: '1.5rem', marginTop: '0.5rem', color: 'var(--secondary)' }}>${stats?.netProfit || '0.00'}</h3>
        </div>
        <div className="card">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Occupancy Rate</p>
          <h3 style={{ fontSize: '1.5rem', marginTop: '0.5rem' }}>{stats?.occupancyRate || '0%'}</h3>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <div className="card" style={{ height: '400px' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Revenue Analytics</h3>
          <div style={{ height: '300px' }}>
            <ChartLine
              data={chartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
              }}
            />
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Recent Alerts</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: '#fff7ed', borderLeft: '4px solid var(--warning)' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: 600 }}>2 Units Expiring</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--854d0e)' }}>Contract for Unit 402 expires in 3 days.</p>
            </div>
            <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: '#f0fdf4', borderLeft: '4px solid var(--secondary)' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: 600 }}>Payment Received</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--166534)' }}>Building A - Unit 102 paid $1,200.</p>
            </div>
          </div>

          <button className="btn" style={{ width: '100%', marginTop: '2rem', border: '1px solid var(--border-dim)' }}>
            View All Notifications
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
