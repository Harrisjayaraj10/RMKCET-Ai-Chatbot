import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, UserCircle } from 'lucide-react';

const Navbar = ({ title, userName }) => {
  const navigate = useNavigate();

  return (
    <nav className="glass-panel" style={{ 
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
      padding: '1rem 2rem', marginBottom: '2rem', borderRadius: '12px' 
    }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--primary)' }}>{title}</h2>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
          <UserCircle size={20} />
          <span>{userName}</span>
        </div>
        <button 
          onClick={() => navigate('/login')}
          className="btn-outline" 
          style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <LogOut size={16} /> Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
