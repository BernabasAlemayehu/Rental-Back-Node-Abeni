import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { 
  Home, 
  Building2, 
  Users, 
  CreditCard, 
  Droplets, 
  BarChart3, 
  UserCircle2, 
  Settings, 
  LogOut,
  PlusCircle,
  Menu,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';

const Layout: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: Home },
    { name: 'Properties', path: '/properties', icon: Building2 },
    { name: 'Tenants', path: '/tenants', icon: Users },
    { name: 'Payments', path: '/payments', icon: CreditCard },
    { name: 'Utilities', path: '/utilities', icon: Droplets },
    { name: 'Expenses', path: '/expenses', icon: PlusCircle },
    { name: 'Staff & HR', path: '/staff', icon: UserCircle2 },
    { name: 'Reports', path: '/reports', icon: BarChart3 },
    { name: 'Subscription', path: '/subscription', icon: Settings },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div 
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 999,
            backdropFilter: 'blur(4px)'
          }}
        />
      )}

      <aside className={`sidebar glass ${isCollapsed ? 'collapsed' : ''} ${mobileOpen ? 'open' : ''}`}>
        <div style={{ 
          marginBottom: '2rem', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: isCollapsed ? 'center' : 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ 
                width: '32px', 
                height: '32px', 
                background: 'var(--primary)', 
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
            }}>
                <Building2 style={{ color: 'white' }} size={18} />
            </div>
            {!isCollapsed && <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)', whiteSpace: 'nowrap' }}>PropERP</h2>}
          </div>
          
          {/* Desktop Toggle */}
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="btn"
            style={{ 
                padding: '4px', 
                background: 'none', 
                color: 'var(--text-muted)',
                display: window.innerWidth > 768 ? 'flex' : 'none'
            }}
          >
            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>

          {/* Mobile Close */}
          <button 
            onClick={() => setMobileOpen(false)}
            className="btn"
            style={{ 
                padding: '4px', 
                background: 'none', 
                color: 'var(--text-muted)',
                display: window.innerWidth <= 768 ? 'flex' : 'none'
            }}
          >
            <X size={20} />
          </button>
        </div>

        <nav style={{ flex: 1 }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.path} 
                to={item.path} 
                className={`nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
                title={isCollapsed ? item.name : ''}
              >
                <Icon size={20} />
                {!isCollapsed && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', padding: '1rem 0' }}>
          <button className="nav-link" style={{ width: '100%', border: 'none', background: 'none', justifyContent: isCollapsed ? 'center' : 'flex-start' }}>
            <LogOut size={20} />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <main className="main-content" style={{ flex: 1 }}>
        <header style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button 
                onClick={() => setMobileOpen(true)}
                className="btn glass" 
                style={{ display: window.innerWidth <= 768 ? 'flex' : 'none', padding: '8px' }}
            >
                <Menu size={20} />
            </button>
            <div>
                <h1 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Admin Dashboard</h1>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
             <div className="badge badge-success" style={{ display: window.innerWidth > 640 ? 'block' : 'none' }}>Premium</div>
             <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'white', border: '1px solid var(--border-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <UserCircle2 size={24} color="var(--primary)" />
             </div>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
