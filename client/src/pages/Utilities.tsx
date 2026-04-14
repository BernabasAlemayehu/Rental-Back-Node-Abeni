import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
    Droplets, 
    Plus, 
    Zap, 
    Activity, 
    ExternalLink,
    AlertTriangle
} from 'lucide-react';

interface Utility {
  id: number;
  type: string;
  previousReading: number;
  currentReading: number;
  totalAmount: number;
  readingDate: string;
  Unit: { name: string };
}

const Utilities: React.FC = () => {
  const [utilities, setUtilities] = useState<Utility[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUtilities = async () => {
      try {
        const res = await api.get('/utilities'); // I need to make sure this endpoint exists or create it
        setUtilities(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUtilities();
  }, []);

  if (loading) return <div>Loading utility readings...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
            <h2 style={{ fontSize: '1.25rem' }}>Utility Meter Readings</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Track water and electricity consumption per unit.</p>
        </div>
        <button className="btn btn-primary">
            <Plus size={18} />
            <span>Record New Reading</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {utilities.map((u) => (
          <div key={u.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <div style={{ 
                        width: '40px', 
                        height: '40px', 
                        background: u.type === 'Electricity' ? '#fef9c3' : '#e0f2fe',
                        color: u.type === 'Electricity' ? '#854d0e' : '#0369a1',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        {u.type === 'Electricity' ? <Zap size={20} /> : <Droplets size={20} />}
                    </div>
                    <div>
                        <h4 style={{ fontWeight: 600 }}>{u.type} Bill</h4>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.Unit.name}</p>
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <p style={{ fontWeight: 700, fontSize: '1.1rem' }}>${u.totalAmount.toFixed(2)}</p>
                    <div className="badge badge-success">Calculated</div>
                </div>
            </div>

            <div style={{ display: 'flex', background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-sm)', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Prev Reading</p>
                    <p style={{ fontWeight: 600 }}>{u.previousReading}</p>
                </div>
                <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Curr Reading</p>
                    <p style={{ fontWeight: 600 }}>{u.currentReading}</p>
                </div>
                <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Used</p>
                    <p style={{ fontWeight: 600, color: 'var(--primary)' }}>{u.currentReading - u.previousReading}</p>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Activity size={12} />
                    Recorded {new Date(u.readingDate).toLocaleDateString()}
                </p>
                <button className="btn" style={{ padding: '0.4rem', border: '1px solid var(--border-dim)' }}>
                    <ExternalLink size={16} />
                </button>
            </div>
          </div>
        ))}

        {utilities.length === 0 && (
            <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem' }}>
                <AlertTriangle size={48} style={{ color: 'var(--warning)', marginBottom: '1rem' }} />
                <h3>No utility readings yet</h3>
                <p style={{ color: 'var(--text-muted)' }}>Meter readings will appear here once recorded for units.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Utilities;
