import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
    CreditCard, 
    Plus, 
    Download, 
    CheckCircle2, 
    Clock, 
    AlertCircle,
    Calendar,
    Send
} from 'lucide-react';

interface Payment {
  id: number;
  amount: number;
  dueDate: string;
  status: string;
  type: string;
  Contract: {
    Tenant: { fullName: string };
    Unit: { name: string };
  };
}

const Payments: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPayments = async () => {
    try {
      const res = await api.get('/payments');
      setPayments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleGenerateRent = async () => {
    if (!confirm("Generate monthly rent invoices for all active contracts?")) return;
    try {
        await api.post('/payments/generate-rent');
        alert("Rent invoices generated successfully!");
        fetchPayments();
    } catch (err) {
        alert("Failed to generate rent.");
    }
  };

  const handlePay = async (paymentId: number) => {
    try {
        const res = await api.post('/checkout/session', { paymentId });
        if (res.data.url) {
            window.location.href = res.data.url;
        }
    } catch (err) {
        alert("Failed to initiate payment.");
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
        case 'Paid': return <span className="badge badge-success"><CheckCircle2 size={12} /> Paid</span>;
        case 'Late': return <span className="badge badge-danger"><AlertCircle size={12} /> Late</span>;
        default: return <span className="badge badge-warning"><Clock size={12} /> Unpaid</span>;
    }
  };

  if (loading) return <div>Loading payments...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
            <h2 style={{ fontSize: '1.25rem' }}>Billing & Invoices</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Manage rent collection and online payments.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn" style={{ border: '1px solid var(--border-dim)' }} onClick={handleGenerateRent}>
                <Calendar size={18} />
                <span>Generate Monthly Rent</span>
            </button>
            <button className="btn btn-primary">
                <Plus size={18} />
                <span>Custom Invoice</span>
            </button>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
                <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border-dim)' }}>
                        <th style={{ padding: '1rem' }}>Invoice ID</th>
                        <th style={{ padding: '1rem' }}>Tenant / Unit</th>
                        <th style={{ padding: '1rem' }}>Amount</th>
                        <th style={{ padding: '1rem' }}>Due Date</th>
                        <th style={{ padding: '1rem' }}>Status</th>
                        <th style={{ padding: '1rem' }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {payments.map((p) => (
                        <tr key={p.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                            <td style={{ padding: '1rem', fontWeight: 600 }}>INV-{p.id}</td>
                            <td style={{ padding: '1rem' }}>
                                <p style={{ fontWeight: 500 }}>{p.Contract.Tenant.fullName}</p>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.Contract.Unit.name}</p>
                            </td>
                            <td style={{ padding: '1rem' }}>${p.amount.toFixed(2)}</td>
                            <td style={{ padding: '1rem' }}>{new Date(p.dueDate).toLocaleDateString()}</td>
                            <td style={{ padding: '1rem' }}>{getStatusBadge(p.status)}</td>
                            <td style={{ padding: '1rem' }}>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    {p.status !== 'Paid' && (
                                        <button 
                                            className="btn btn-primary" 
                                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                                            onClick={() => handlePay(p.id)}
                                        >
                                            <CreditCard size={14} /> Pay
                                        </button>
                                    )}
                                    <button className="btn" style={{ padding: '0.4rem', border: '1px solid var(--border-dim)' }}>
                                        <Download size={16} />
                                    </button>
                                    <button className="btn" style={{ padding: '0.4rem', border: '1px solid var(--border-dim)' }} title="Send Reminder">
                                        <Send size={16} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    {payments.length === 0 && (
                        <tr>
                            <td colSpan={6} style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                No invoices found. Start by generating monthly rent.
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

export default Payments;
