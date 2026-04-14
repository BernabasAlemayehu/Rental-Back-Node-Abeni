import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
    ShieldCheck, 
    Building, 
    LayoutGrid, 
    Users, 
    CreditCard,
    Zap,
    Crown
} from 'lucide-react';

interface UsageStats {
    current: { buildings: number, units: number, users: number };
    limits: { maxBuildings: number, maxUnits: number, maxUsers: number };
    plan: string;
}

const Subscription: React.FC = () => {
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/subscription/my');
        setStats(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const calculatePercent = (curr: number, max: number) => {
    return Math.min(100, (curr / max) * 100);
  };

  if (loading) return <div>Loading subscription details...</div>;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div className="card glass" style={{ padding: '2.5rem', textAlign: 'center', marginBottom: '2rem', border: '2px solid var(--primary-glow)' }}>
         <div style={{ 
            width: '60px', 
            height: '60px', 
            background: 'var(--primary)', 
            borderRadius: '50%', 
            display: 'inline-flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            marginBottom: '1rem'
         }}>
             <Crown color="white" size={32} />
         </div>
         <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{stats?.plan || 'Enterprise'} Plan</h2>
         <p style={{ color: 'var(--text-muted)' }}>You are currently on a premium SaaS tier with elevated limits.</p>
         
         <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '2rem' }}>
            <button className="btn btn-primary" style={{ padding: '0.8rem 2rem' }}>Manage Subscription</button>
            <button className="btn" style={{ border: '1px solid var(--border-dim)', padding: '0.8rem 2rem' }}>View Billing History</button>
         </div>
      </div>

      <h3 style={{ marginBottom: '1.5rem' }}>Plan Usage & Limits</h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <Building size={20} color="var(--primary)" />
                <span style={{ fontWeight: 600 }}>{stats?.current.buildings} / {stats?.limits.maxBuildings}</span>
            </div>
            <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>Buildings Integrated</p>
            <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '4px', marginTop: '1rem', overflow: 'hidden' }}>
                <div style={{ width: `${calculatePercent(stats?.current.buildings || 0, stats?.limits.maxBuildings || 1)}%`, height: '100%', background: 'var(--primary)' }} />
            </div>
        </div>

        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <LayoutGrid size={20} color="var(--secondary)" />
                <span style={{ fontWeight: 600 }}>{stats?.current.units} / {stats?.limits.maxUnits}</span>
            </div>
            <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>Units Managed</p>
            <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '4px', marginTop: '1rem', overflow: 'hidden' }}>
                <div style={{ width: `${calculatePercent(stats?.current.units || 0, stats?.limits.maxUnits || 1)}%`, height: '100%', background: 'var(--secondary)' }} />
            </div>
        </div>

        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <Users size={20} color="var(--warning)" />
                <span style={{ fontWeight: 600 }}>{stats?.current.users} / {stats?.limits.maxUsers}</span>
            </div>
            <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>Team Members</p>
            <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '4px', marginTop: '1rem', overflow: 'hidden' }}>
                <div style={{ width: `${calculatePercent(stats?.current.users || 0, stats?.limits.maxUsers || 1)}%`, height: '100%', background: 'var(--warning)' }} />
            </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '2rem', display: 'flex', gap: '1.5rem', alignItems: 'center', background: 'linear-gradient(to right, #f8fafc, #ffffff)' }}>
         <div style={{ padding: '1rem', background: '#ecfdf5', borderRadius: '12px' }}>
            <ShieldCheck color="#059669" size={32} />
         </div>
         <div>
            <h4 style={{ fontWeight: 700 }}>Auto-Scale Protocol Active</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Your plan will automatically increase limits if you reach 90% capacity to ensure uninterrupted operations.</p>
         </div>
      </div>
    </div>
  );
};

export default Subscription;
