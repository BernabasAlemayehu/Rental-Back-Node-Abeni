import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
    Users, 
    UserPlus, 
    Briefcase, 
    Banknote, 
    CheckCircle,
    RotateCcw,
    ChevronRight,
    Search
} from 'lucide-react';

interface Staff {
  id: number;
  firstName: string;
  lastName: string;
  jobTitle: string;
  baseSalary: number;
}

interface Salary {
  id: number;
  amount: number;
  month: string;
  status: string;
  Staff: { firstName: string, lastName: string, jobTitle: string };
}

const StaffPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'staff' | 'payroll'>('staff');
  const [staff, setStaff] = useState<Staff[]>([]);
  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
        const [staffRes, salaryRes] = await Promise.all([
            api.get('/staff'),
            api.get('/salaries')
        ]);
        setStaff(staffRes.data);
        setSalaries(salaryRes.data);
    } catch (err) {
        console.error(err);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleGeneratePayroll = async () => {
    if (!confirm("Generate payroll for the current month?")) return;
    try {
        await api.post('/salaries/generate-payroll');
        alert("Payroll generated!");
        fetchData();
    } catch (err) {
        alert("Error generating payroll.");
    }
  };

  const handlePaySalary = async (id: number) => {
    try {
        await api.put(`/salaries/${id}/pay`);
        alert("Salary marked as PAID");
        fetchData();
    } catch (err) {
        alert("Action failed.");
    }
  };

  if (loading) return <div>Loading HR data...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
            <h2 style={{ fontSize: '1.25rem' }}>HR & Payroll Management</h2>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
            <button className={`btn ${activeTab === 'staff' ? 'btn-primary' : ''}`} onClick={() => setActiveTab('staff')} style={{ border: activeTab !== 'staff' ? '1px solid var(--border-dim)' : 'none' }}>
                <Users size={18} />
                <span>Staff List</span>
            </button>
            <button className={`btn ${activeTab === 'payroll' ? 'btn-primary' : ''}`} onClick={() => setActiveTab('payroll')} style={{ border: activeTab !== 'payroll' ? '1px solid var(--border-dim)' : 'none' }}>
                <Banknote size={18} />
                <span>Payroll history</span>
            </button>
        </div>
      </div>

      {activeTab === 'staff' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {staff.map((s) => (
                <div key={s.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--primary-glow)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Users size={24} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <h4 style={{ fontWeight: 600 }}>{s.firstName} {s.lastName}</h4>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{s.jobTitle || 'No Title'}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ fontWeight: 700 }}>${s.baseSalary}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Monthly</p>
                    </div>
                </div>
            ))}
            <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed', cursor: 'pointer', background: 'transparent' }}>
                <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    <UserPlus size={24} style={{ marginBottom: '0.5rem' }} />
                    <p style={{ fontWeight: 500 }}>Add New Member</p>
                </div>
            </div>
        </div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-dim)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>Recent Payrolls</h3>
                <button className="btn btn-primary" onClick={handleGeneratePayroll}>Generate This Month's Payroll</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border-dim)' }}>
                            <th style={{ padding: '1rem' }}>Staff Member</th>
                            <th style={{ padding: '1rem' }}>Period</th>
                            <th style={{ padding: '1rem' }}>Amount</th>
                            <th style={{ padding: '1rem' }}>Status</th>
                            <th style={{ padding: '1rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {salaries.map((sal) => (
                            <tr key={sal.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                <td style={{ padding: '1rem' }}>
                                    <p style={{ fontWeight: 500 }}>{sal.Staff.firstName} {sal.Staff.lastName}</p>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sal.Staff.jobTitle}</p>
                                </td>
                                <td style={{ padding: '1rem' }}>{sal.month}</td>
                                <td style={{ padding: '1rem', fontWeight: 600 }}>${sal.amount.toFixed(2)}</td>
                                <td style={{ padding: '1rem' }}>
                                    {sal.status === 'Paid' ? <span className="badge badge-success">Paid</span> : <span className="badge badge-warning">Pending</span>}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    {sal.status !== 'Paid' && (
                                        <button className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', background: 'var(--secondary)', color: 'white' }} onClick={() => handlePaySalary(sal.id)}>
                                            Mark Paid
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      )}
    </div>
  );
};

export default StaffPage;
