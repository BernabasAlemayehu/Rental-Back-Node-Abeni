import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Building2, Plus, MapPin, MoreVertical, LayoutGrid, Loader2 } from 'lucide-react';
import Modal from '../components/Modal';

interface Building {
  id: number;
  name: string;
  location: string;
  Units?: any[];
}

const Properties: React.FC = () => {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');

  const fetchBuildings = async () => {
    try {
      const res = await api.get('/buildings');
      setBuildings(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBuildings();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
        await api.post('/buildings', { name, location });
        setModalOpen(false);
        setName('');
        setLocation('');
        fetchBuildings();
    } catch (err) {
        alert("Failed to create building");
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
        <h2 style={{ fontSize: '1.25rem' }}>Property Portfolio</h2>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={18} />
          <span>Add Building</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {buildings.map((building) => (
          <div key={building.id} className="card">
            <div style={{ position: 'relative', marginBottom: '1rem' }}>
                <div style={{ 
                    height: '140px', 
                    background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', 
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <Building2 color="white" size={48} opacity={0.5} />
                </div>
            </div>
            
            <h3 style={{ marginBottom: '0.25rem' }}>{building.name}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <MapPin size={14} />
              {building.location}
            </p>

            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
               <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Units</p>
                    <p style={{ fontWeight: 600 }}>{building.Units?.length || 0}</p>
               </div>
               <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Status</p>
                    <div className="badge badge-success">Active</div>
               </div>
               <button className="btn" style={{ padding: '0.4rem', border: '1px solid var(--border-dim)' }}>
                    <LayoutGrid size={16} />
               </button>
            </div>
          </div>
        ))}

        {buildings.length === 0 && (
            <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem' }}>
                <Building2 size={48} style={{ color: 'var(--border-dim)', marginBottom: '1rem' }} />
                <h3>No buildings found</h3>
                <p style={{ color: 'var(--text-muted)' }}>Start by adding your first commercial property.</p>
            </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Register New Building">
          <form onSubmit={handleCreate}>
              <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Building Name</label>
                  <input 
                    className="btn" 
                    style={{ width: '100%', background: 'white', border: '1px solid var(--border-dim)', textAlign: 'left' }}
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    placeholder="e.g. Skyline Mall"
                  />
              </div>
              <div style={{ marginBottom: '2rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Location Area</label>
                  <input 
                    className="btn" 
                    style={{ width: '100%', background: 'white', border: '1px solid var(--border-dim)', textAlign: 'left' }}
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    required
                    placeholder="e.g. Bole, Addis Ababa"
                  />
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setModalOpen(false)} className="btn" style={{ background: '#f1f5f9' }}>Cancel</button>
                  <button type="submit" disabled={saving} className="btn btn-primary">
                      {saving ? 'Creating...' : 'Create Building'}
                  </button>
              </div>
          </form>
      </Modal>
    </div>
  );
};

export default Properties;
