import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
  Chart as ChartJS, 
  ArcElement, 
  Tooltip, 
  Legend, 
  CategoryScale, 
  LinearScale, 
  BarElement,
  Title
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { Building2, Download, Filter, TrendingUp } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const Reports: React.FC = () => {
  const [reportData, setReportData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await api.get('/reports/buildings');
        setReportData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) return <div>Generating reports...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
            <h2 style={{ fontSize: '1.25rem' }}>Portfolio Performance Reports</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Detailed analytics for every property under management.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn" style={{ border: '1px solid var(--border-dim)' }}>
                <Filter size={18} />
                <span>Select Period</span>
            </button>
            <button className="btn btn-primary">
                <Download size={18} />
                <span>Export PDF</span>
            </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '2rem' }}>
        {reportData.map((report: any) => (
          <div key={report.building} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '40px', height: '40px', background: 'var(--primary-glow)', color: 'var(--primary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Building2 size={24} />
                    </div>
                    <h3 style={{ fontSize: '1.1rem' }}>{report.building}</h3>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Occupancy</p>
                    <p style={{ fontWeight: 700, color: 'var(--secondary)' }}>{report.occupancyRate}%</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem', height: '250px' }}>
                <div>
                   <p style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '1rem' }}>Income vs Expenses</p>
                   <Bar 
                    data={{
                        labels: ['Financials'],
                        datasets: [
                            { label: 'Income', data: [report.totalIncome], backgroundColor: '#6366f1' },
                            { label: 'Expenses', data: [report.totalExpenses], backgroundColor: '#ef4444' }
                        ]
                    }}
                    options={{ responsive: true, maintainAspectRatio: false }}
                   />
                </div>
                <div>
                    <p style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '1rem', textAlign: 'center' }}>Unit Distribution</p>
                    <Pie 
                        data={{
                            labels: ['Occupied', 'Available'],
                            datasets: [{
                                data: [report.occupiedUnits, report.availableUnits],
                                backgroundColor: ['#10b981', '#f1f5f9'],
                                borderWidth: 0
                            }]
                        }}
                        options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }}
                    />
                </div>
            </div>

            <div style={{ marginTop: '2rem', padding: '1rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between' }}>
                <div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Net Operational Income</p>
                    <p style={{ fontWeight: 700 }}>${(report.totalIncome - report.totalExpenses).toFixed(2)}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--secondary)', fontWeight: 600 }}>
                    <TrendingUp size={16} />
                    <span>+4.2% Growth</span>
                </div>
            </div>
          </div>
        ))}

        {reportData.length === 0 && (
            <div className="card" style={{ gridColumn: '1 / -1', padding: '5rem', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)' }}>No reporting data available for this period.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
