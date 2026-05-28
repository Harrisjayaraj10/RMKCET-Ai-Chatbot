import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, KeyRound, ShieldCheck } from 'lucide-react';
import { API_URL } from '../api';


// LoginForm defined OUTSIDE Login so React doesn't re-create it on every keystroke
const LoginForm = ({ title, role, formState, setFormState, onSubmit, error }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    style={{
      flex: 1,
      minWidth: '260px',
      maxWidth: '300px',
      background: 'rgba(30, 30, 30, 0.65)',
      backdropFilter: 'blur(8px)',
      borderRadius: '16px',
      padding: '2rem 1.5rem',
      border: '1px solid rgba(255,255,255,0.1)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center'
    }}
  >
    <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1.5rem', color: 'white' }}>{title}</h2>
    
    <form onSubmit={onSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ position: 'relative' }}>
        <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#a0aec0', pointerEvents: 'none' }} />
        <input 
          type="text" 
          placeholder="Email ID" 
          style={{ 
            width: '100%', padding: '12px 12px 12px 36px', 
            background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '8px', color: 'white', outline: 'none',
            fontSize: '1rem', boxSizing: 'border-box', caretColor: 'white'
          }}
          value={formState.email}
          onChange={(e) => setFormState({ ...formState, email: e.target.value })}
          required 
        />
      </div>
      
      <div style={{ position: 'relative' }}>
        <KeyRound size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#a0aec0', pointerEvents: 'none' }} />
        <input 
          type="password" 
          placeholder="Password" 
          style={{ 
            width: '100%', padding: '12px 12px 12px 36px', 
            background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '8px', color: 'white', outline: 'none',
            fontSize: '1rem', boxSizing: 'border-box', caretColor: 'white'
          }}
          value={formState.password}
          onChange={(e) => setFormState({ ...formState, password: e.target.value })}
          required 
        />
      </div>

      {error.role === role && (
        <div style={{ color: '#ef4444', fontSize: '0.85rem', textAlign: 'center' }}>{error.message}</div>
      )}

      <button type="submit" style={{ 
        marginTop: '0.5rem', width: '100%', padding: '12px',
        background: '#4285F4', color: 'white', border: 'none', borderRadius: '8px',
        fontWeight: '600', cursor: 'pointer', transition: 'background 0.3s', fontSize: '1rem'
      }}
      onMouseOver={(e) => e.target.style.background = '#3367D6'}
      onMouseOut={(e) => e.target.style.background = '#4285F4'}
      >
        Login
      </button>
    </form>
  </motion.div>
);

const Login = () => {
  const navigate = useNavigate();
  
  const [studentForm, setStudentForm] = useState({ email: '', password: '' });
  const [teacherForm, setTeacherForm] = useState({ email: '', password: '' });
  const [adminForm, setAdminForm] = useState({ email: '', password: '' });
  
  const [error, setError] = useState({ role: '', message: '' });

  const handleLogin = async (e, role, formState) => {
    e.preventDefault();
    setError({ role: '', message: '' });
    
    try {
      const response = await fetch(`${API_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formState.email, password: formState.password, role })
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('user', JSON.stringify({ ...data.user, role }));
        if (role === 'student') navigate('/student-dashboard');
        else if (role === 'teacher') navigate('/teacher-dashboard');
        else if (role === 'admin') navigate('/admin-dashboard');
      } else {
        setError({ role, message: data.message || 'Invalid credentials' });
      }
    } catch (err) {
      setError({ role, message: 'Server not reachable. Make sure backend is running.' });
    }
  };

  return (
    <div style={{ 
      height: '100%', 
      width: '100%',
      overflowY: 'auto',
      display: 'flex', 
      flexDirection: 'column',
      backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6)), url('/campus-bg.jpg')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      boxSizing: 'border-box',
      margin: 0
    }}>
      
      {/* Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ textAlign: 'center', marginBottom: '10rem', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
      >
        <div style={{ 
          width: '100px', height: '100px', marginBottom: '1.5rem',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <img src="/logo.png" alt="RMKCET Logo" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} 
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          <div style={{ display: 'none', background: '#064e3b', borderRadius: '50%', padding: '20px' }}>
             <ShieldCheck size={50} color="white" />
          </div>
        </div>
        
        <h1 style={{ fontSize: '2.2rem', fontWeight: '700', letterSpacing: '1px', textShadow: '2px 2px 4px rgba(0,0,0,0.7)', margin: '0 0 0.5rem 0' }}>
          R.M.K. COLLEGE OF ENGINEERING AND TECHNOLOGY
        </h1>
        <h2 style={{ fontSize: '1.8rem', fontWeight: '500', color: '#f8fafc', textShadow: '1px 1px 3px rgba(0,0,0,0.7)', margin: 0 }}>
          College Chatbot
        </h2>
      </motion.div>

      {/* Cards Section */}
      <div style={{ 
        display: 'flex', 
        gap: '2rem', 
        flexWrap: 'wrap', 
        justifyContent: 'center',
        width: '100%',
        maxWidth: '1100px'
      }}>
        <LoginForm title="Student Login" role="student" formState={studentForm} setFormState={setStudentForm} onSubmit={(e) => handleLogin(e, 'student', studentForm)} error={error} />
        <LoginForm title="Teacher Login" role="teacher" formState={teacherForm} setFormState={setTeacherForm} onSubmit={(e) => handleLogin(e, 'teacher', teacherForm)} error={error} />
        <LoginForm title="Admin Login" role="admin" formState={adminForm} setFormState={setAdminForm} onSubmit={(e) => handleLogin(e, 'admin', adminForm)} error={error} />
      </div>

      {/* Footer */}
      <div style={{ marginTop: 'auto', paddingTop: '3rem', color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>
        © 2025 RMKCET. All rights reserved.
      </div>
    </div>
  );
};

export default Login;
