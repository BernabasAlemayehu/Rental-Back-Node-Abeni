import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { User, Mail, Phone, ExternalLink, Filter, Search, Plus, Loader2 } from 'lucide-react';
import Modal from '../components/Modal';

interface Tenant {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  nationalId: string;
}

const Tenants: React.FC = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [nationalId, setNationalId] = useState('');

  const fetchTenants = async () => {
    try {
      const res = await api.get('/tenants');
      setTenants(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
        await api.post('/tenants', { fullName, email, phone, nationalId });
        setModalOpen(false);
        setFullName('');
        setEmail('');
        setPhone('');
        setNationalId('');
        fetchTenants();
    } catch (err) {
        alert("Failed to register tenant");
    } finally {
        setSaving(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 className="animate-spin" color="var(--primary)" size={32} />
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem' }}>Active Tenants</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                    type="text" 
                    placeholder="Search tenants..." 
                    style={{ 
                        padding: '0.6rem 1rem 0.6rem 2.5rem', 
                        borderRadius: 'var(--radius-sm)', 
                        border: '1px solid var(--border-dim)',
                        width: '240px'
                    }} 
                />
            </div>
            <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
                <Plus size={18} />
                <span>Add Tenant</span>
            </button>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border-dim)' }}>
                        <th style={{ padding: '1rem' }}>Tenant Name</th>
                        <th style={{ padding: '1rem' }}>Contact Info</th>
                        <th style={{ padding: '1rem' }}>National ID</th>
                        <th style={{ padding: '1rem' }}>Status</th>
                        <th style={{ padding: '1rem' }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {tenants.map((tenant) => (
                        <tr key={tenant.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                            <td style={{ padding: '1rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary-glow)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>
                                        {tenant.fullName.charAt(0)}
                                    </div>
                                    <span style={{ fontWeight: 500 }}>{tenant.fullName}</span>
                                </div>
                            </td>
                            <td style={{ padding: '1rem' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                    <p style={{ fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '5px' }}><Mail size={14} /> {tenant.email}</p>
                                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}><Phone size={14} /> {tenant.phone}</p>
                                </div>
                            </td>
                            <td style={{ padding: '1rem' }}>{tenant.nationalId}</td>
                            <td style={{ padding: '1rem' }}>
                                <div className="badge badge-success">Good Standing</div>
                            </td>
                            <td style={{ padding: '1rem' }}>
                                <button className="btn" style={{ padding: '0.4rem', border: '1px solid var(--border-dim)' }}>
                                    <ExternalLink size={16} />
                                </button>
                            </td>
                        </tr>
                    ))}
                    {tenants.length === 0 && (
                        <tr>
                            <td colSpan={5} style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                No tenants registered yet.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Register New Tenant">
          <form onSubmit={handleCreate}>
              <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Full Name</label>
                  <input 
                    className="btn" 
                    style={{ width: '100%', background: 'white', border: '1px solid var(--border-dim)', textAlign: 'left' }}
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    required
                  />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Email</label>
                      <input 
                        type="email"
                        className="btn" 
                        style={{ width: '100%', background: 'white', border: '1px solid var(--border-dim)', textAlign: 'left' }}
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                      />
                  </div>
                  <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Phone</label>
                      <input 
                        className="btn" 
                        style={{ width: '100%', background: 'white', border: '1px solid var(--border-dim)', textAlign: 'left' }}
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        required
                      />
                  </div>
              </div>
              <div style={{ marginBottom: '2rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>National ID / Passport</label>
                  <input 
                    className="btn" 
                    style={{ width: '100%', background: 'white', border: '1px solid var(--border-dim)', textAlign: 'left' }}
                    value={nationalId}
                    onChange={e => setNationalId(e.target.value)}
                    required
                  />
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setModalOpen(false)} className="btn" style={{ background: '#f1f5f9' }}>Cancel</button>
                  <button type="submit" disabled={saving} className="btn btn-primary">
                      {saving ? 'Registering...' : 'Add Tenant'}
                  </button>
              </div>
          </form>
      </Modal>
    </div>
  );
};

export default Tenants;
