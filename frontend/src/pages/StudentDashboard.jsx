import { API_URL } from '../api';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, CreditCard, FileEdit, BookOpen, XCircle, 
  Award, MessageSquare, Calendar, LogOut, Search, Bell, UserCheck, ClipboardList, User,
  CheckCircle, FileText
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Dashboard');

  const [student] = React.useState(() => {
    const saved = localStorage.getItem('user');
    if (saved) {
      return JSON.parse(saved);
    }
    // Fallback if no data
    return {
      name: "Student",
      year: "3rd Year",
      photo: "https://ui-avatars.com/api/?name=Student&background=8b5cf6&color=fff",
      cgpa: [{ sem: 1, cgpa: '-' }, { sem: 2, cgpa: '-' }, { sem: 3, cgpa: '-' }, { sem: 4, cgpa: '-' }, { sem: 5, cgpa: '-' }, { sem: 6, cgpa: '-' }, { sem: 7, cgpa: '-' }, { sem: 8, cgpa: '-' }],
      courses: [],
      attendance: { total_days: 0, present: 0, absent: 0, percentage: 0 },
      payment: { total_fee: 0, paid: 0, pending: 0 }
    };
  });

  const [notices, setNotices] = React.useState([]);
  const [allTeachers, setAllTeachers] = React.useState([]);
  const [composeToFaculty, setComposeToFaculty] = React.useState('');
  const [facultyMessageSubject, setFacultyMessageSubject] = React.useState('');
  const [facultyMessageBody, setFacultyMessageBody] = React.useState('');
  const [messageBoxTab, setMessageBoxTab] = React.useState('inbox');

  const [readNoticeIds, setReadNoticeIds] = React.useState(() => {
    try {
      const saved = localStorage.getItem(`read_notices_${student?.id || 'student'}`);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  React.useEffect(() => {
    fetch(`${API_URL}/api/messages`)
      .then(res => res.json())
      .then(data => setNotices(data))
      .catch(err => console.error('Error fetching notices:', err));

    fetch(`${API_URL}/api/teachers`)
      .then(res => res.json())
      .then(data => setAllTeachers(data))
      .catch(err => console.error('Error fetching teachers:', err));
  }, []);

  React.useEffect(() => {
    if (activeTab === 'Notice Board' && notices.length > 0) {
      const studentNotices = notices.filter(n => n.to === 'All' || n.to === 'Students' || n.to === student.section);
      const newIds = studentNotices.map(n => n.id).filter(id => !readNoticeIds.includes(id));
      if (newIds.length > 0) {
        const updated = [...readNoticeIds, ...newIds];
        setReadNoticeIds(updated);
        localStorage.setItem(`read_notices_${student?.id || 'student'}`, JSON.stringify(updated));
      }
    } else if (activeTab === 'Message Faculty' && notices.length > 0) {
      const personalMsgs = notices.filter(n => n.category === 'Personal Message' && n.to === student.name);
      const newIds = personalMsgs.map(n => n.id).filter(id => !readNoticeIds.includes(id));
      if (newIds.length > 0) {
        const updated = [...readNoticeIds, ...newIds];
        setReadNoticeIds(updated);
        localStorage.setItem(`read_notices_${student?.id || 'student'}`, JSON.stringify(updated));
      }
    }
  }, [activeTab, notices, readNoticeIds, student]);

  const handleSendFacultyMessage = async () => {
    if (!composeToFaculty) return alert('Please select a faculty member first.');
    if (!facultyMessageSubject.trim() || !facultyMessageBody.trim()) {
      alert('Please fill out both the subject and the message body!');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: student.name,
          to: composeToFaculty,
          subject: facultyMessageSubject,
          body: facultyMessageBody,
          category: 'Personal Message'
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(`Message successfully sent to ${composeToFaculty}! 🚀`);
        setFacultyMessageSubject('');
        setFacultyMessageBody('');
        // fetch notices again
        fetch(`${API_URL}/api/messages`)
          .then(res => res.json())
          .then(data => setNotices(data));
      } else {
        alert('Error sending message: ' + data.message);
      }
    } catch (e) {
      alert('Failed to connect to the database server.');
    }
  };

  const sidebarLinks = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Payment Info', icon: CreditCard },
    { name: 'Attendance', icon: UserCheck },
    { name: 'Message Faculty', icon: MessageSquare },
    { name: 'Notice Board', icon: ClipboardList },
    { name: 'Result', icon: Award },
    { name: 'Time Table', icon: Calendar },
    { name: 'Profile', icon: User },
  ];

  return (
    <div style={{ backgroundColor: '#f0eaff', height: '100vh', width: '100%', margin: 0, padding: '1.5rem', boxSizing: 'border-box', display: 'flex', justifyContent: 'center', fontFamily: "'Inter', sans-serif", overflow: 'hidden' }}>
      
      {/* Main White Container */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '30px', width: '100%', maxWidth: '1400px', display: 'flex', boxShadow: '0 20px 50px rgba(139, 92, 246, 0.1)', height: '100%' }}>
        
        {/* Sidebar */}
        <div style={{ width: '260px', minWidth: '260px', backgroundColor: '#8b5cf6', margin: '20px', borderRadius: '24px', color: 'white', display: 'flex', flexDirection: 'column', padding: '2rem 1rem', overflowY: 'auto' }}>
          
          {/* Student Photo */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
             <img src={student.photo} alt={student.name} style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid rgba(255,255,255,0.4)' }} />
             <p style={{ marginTop: '10px', fontWeight: '600', fontSize: '0.95rem', textAlign: 'center' }}>{student.name}</p>
             <p style={{ margin: 0, fontSize: '0.8rem', opacity: 0.7 }}>{student.year || '3rd Year'}</p>
          </div>

          {/* Navigation Links */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
            {sidebarLinks.map((link) => {
              const Icon = link.icon;
              const isActive = activeTab === link.name;

              // Calculate student unread notices count dynamically
              let badgeCount = 0;
              if (link.name === 'Notice Board') {
                const studentNotices = notices.filter(n => n.to === 'All' || n.to === 'Students' || n.to === student.section);
                badgeCount = studentNotices.filter(n => !readNoticeIds.includes(n.id)).length;
              } else if (link.name === 'Message Faculty') {
                const personalMsgs = notices.filter(n => n.category === 'Personal Message' && n.to === student.name);
                badgeCount = personalMsgs.filter(n => !readNoticeIds.includes(n.id)).length;
              }

              return (
                <div 
                  key={link.name}
                  onClick={() => setActiveTab(link.name)}
                  style={{ 
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', 
                    borderRadius: '12px', cursor: 'pointer', transition: 'all 0.3s',
                    backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : 'transparent',
                    fontWeight: isActive ? '600' : '400'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <Icon size={20} color={isActive ? "white" : "rgba(255,255,255,0.7)"} />
                    <span style={{ color: isActive ? "white" : "rgba(255,255,255,0.7)" }}>{link.name}</span>
                  </div>
                  {badgeCount > 0 && (
                    <span style={{ 
                      backgroundColor: '#f43f5e', 
                      color: 'white', 
                      fontSize: '0.7rem', 
                      fontWeight: '700', 
                      padding: '2px 8px', 
                      borderRadius: '20px', 
                      boxShadow: '0 2px 8px rgba(244, 63, 94, 0.4)',
                      lineHeight: '1'
                    }}>
                      {badgeCount}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Logout */}
          <div 
            onClick={() => { localStorage.removeItem('user'); navigate('/login'); }}
            style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '12px 20px', cursor: 'pointer', marginTop: 'auto' }}
          >
            <LogOut size={20} color="rgba(255,255,255,0.7)" />
            <span style={{ color: 'rgba(255,255,255,0.7)' }}>Logout</span>
          </div>
        </div>

        {/* Right Content Area */}
        <div style={{ flex: 1, padding: '30px 40px 40px 20px', display: 'flex', flexDirection: 'column', overflowY: 'auto', minWidth: 0 }}>



          {activeTab === 'Dashboard' && (
            <>
              {/* Welcome Banner */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ backgroundColor: '#8b5cf6', borderRadius: '24px', padding: '30px 40px', color: 'white', marginBottom: '2rem', position: 'relative', overflow: 'hidden', backgroundImage: 'linear-gradient(135deg, #8b5cf6, #a855f7, #7c3aed)' }}>
                <p style={{ margin: '0 0 8px 0', fontSize: '0.9rem', opacity: 0.8 }}>{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <h1 style={{ margin: '0 0 8px 0', fontSize: '2rem', fontWeight: '700' }}>Welcome back, {student.name}!</h1>
                <p style={{ margin: 0, fontSize: '0.95rem', opacity: 0.85 }}>Always stay updated in your student portal</p>
                
                {/* Decorative circles */}
                <div style={{ position: 'absolute', right: '5%', top: '10%', width: '120px', height: '120px', borderRadius: '50%', border: '20px solid rgba(255,255,255,0.08)' }}></div>
                <div style={{ position: 'absolute', right: '20%', bottom: '-30%', width: '160px', height: '160px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.05)' }}></div>
                <div style={{ position: 'absolute', right: '-2%', bottom: '-40%', width: '100px', height: '100px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.04)' }}></div>
              </motion.div>

          {/* Main Grid */}
          <div style={{ display: 'flex', gap: '40px' }}>
            
            {/* Left Column */}
            <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: '30px' }}>
              
              {/* CGPA Section (Replaced Finance) */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#1e293b', fontWeight: '700' }}>Semester CGPA</h3>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px' }}>
                  {(student.cgpa || []).map(s => (
                    <motion.div key={s.sem} whileHover={{ y: -3 }} style={{ backgroundColor: 'white', borderRadius: '15px', padding: '15px', boxShadow: '0 5px 15px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#94a3b8' }}>Semester {s.sem}</p>
                      <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700', color: s.cgpa === '-' ? '#cbd5e1' : '#1e293b' }}>{s.cgpa}</h2>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Academic Test Marks Section */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#1e293b', fontWeight: '700' }}>Academic Test Marks</h3>
                  <span onClick={() => setActiveTab('Result')} style={{ color: '#8b5cf6', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem' }}>See Detailed Report</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '15px' }}>
                  {[
                    { title: 'Unit Test 1', field: 'unit_test_1', color: '#3b82f6', bg: '#eff6ff', border: '#bfdbfe' },
                    { title: 'Unit Test 2', field: 'unit_test_2', color: '#10b981', bg: '#ecfdf5', border: '#a7f3d0' },
                    { title: 'Internal Test 1', field: 'internal_test_1', color: '#f59e0b', bg: '#fffbeb', border: '#fde68a' },
                    { title: 'Internal Test 2', field: 'internal_test_2', color: '#8b5cf6', bg: '#f5f3ff', border: '#ddd6fe' },
                    { title: 'Model Exam', field: 'model_exam', color: '#ef4444', bg: '#fdf2f2', border: '#fca5a5' }
                  ].map((test, i) => {
                    const score = student.test_marks?.[test.field] !== undefined ? student.test_marks[test.field] : '—';
                    return (
                      <motion.div key={i} whileHover={{ y: -3 }} style={{ backgroundColor: 'white', borderRadius: '16px', padding: '18px 12px', boxShadow: '0 5px 15px rgba(0,0,0,0.02)', border: '1px solid #f1f5f9', borderTop: `4px solid ${test.color}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>{test.title}</span>
                        <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: test.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: test.color, fontWeight: '800', fontSize: '1.25rem', border: `1px solid ${test.border}` }}>
                          {score}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Right Column */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '30px' }}>

              {/* College Notice */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1e293b', fontWeight: '700' }}>College Notice</h3>
                  <span onClick={() => setActiveTab('Notice Board')} style={{ color: '#8b5cf6', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem' }}>See all</span>
                </div>
                
                <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9' }}>
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ margin: '0 0 5px 0', color: '#1e293b', fontSize: '1rem' }}>End Semester Practical Exams</h4>
                    <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#64748b', lineHeight: '1.4' }}>Practical exams are scheduled from 15th Nov to 25th Nov. Check portal for detailed timetable.</p>
                    <span onClick={() => setActiveTab('Notice Board')} style={{ color: '#8b5cf6', fontSize: '0.85rem', fontWeight: '500', cursor: 'pointer' }}>See more</span>
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ margin: '0 0 5px 0', color: '#1e293b', fontSize: '1rem' }}>Tech Fest Registration</h4>
                    <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#64748b', lineHeight: '1.4' }}>Last date to register for technical symposium is this Friday. Don't miss out!</p>
                    <span onClick={() => setActiveTab('Notice Board')} style={{ color: '#8b5cf6', fontSize: '0.85rem', fontWeight: '500', cursor: 'pointer' }}>See more</span>
                  </div>
                  
                  <div>
                    <h4 style={{ margin: '0 0 5px 0', color: '#1e293b', fontSize: '1rem' }}>Library Dues</h4>
                    <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#64748b', lineHeight: '1.4' }}>Please clear all pending library dues before the commencement of theory examinations.</p>
                    <span onClick={() => setActiveTab('Notice Board')} style={{ color: '#8b5cf6', fontSize: '0.85rem', fontWeight: '500', cursor: 'pointer' }}>See more</span>
                  </div>
                </div>
              </div>

            </div>

          </div>
            </>
          )}

          {activeTab === 'Payment Info' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ margin: '0 0 5px 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>Payment Information</h2>
                <p style={{ margin: 0, color: '#64748b' }}>Manage your tuition and hostel fee payments</p>
              </div>

              {/* Finance Cards */}
              <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                <div style={{ flex: 1, backgroundColor: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9' }}>
                  <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: '#94a3b8' }}>Total Course Fee</p>
                  <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: '#1e293b' }}>₹ {(student.payment?.total_fee || 0).toLocaleString()}</h2>
                </div>
                <div style={{ flex: 1, backgroundColor: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9' }}>
                  <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: '#94a3b8' }}>Amount Paid</p>
                  <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: '#10b981' }}>₹ {(student.payment?.paid || 0).toLocaleString()}</h2>
                </div>
                <div style={{ flex: 1, backgroundColor: '#fff1f2', borderRadius: '20px', padding: '20px', border: '1px solid #ffe4e6' }}>
                  <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: '#f43f5e' }}>Pending Amount</p>
                  <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: '#e11d48' }}>₹ {(student.payment?.pending || 0).toLocaleString()}</h2>
                </div>
              </div>

              {/* Pay Now Section */}
              <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '30px', boxShadow: '0 10px 30px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9', display: 'flex', gap: '40px' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 15px 0', fontSize: '1.2rem', color: '#1e293b', fontWeight: '700' }}>Make a Payment</h3>
                  <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '20px' }}>Clear your pending dues before the next semester begins to avoid late fees.</p>
                  
                  <label style={{ display: 'block', marginBottom: '10px', fontSize: '0.9rem', fontWeight: '600', color: '#1e293b' }}>Payment Type</label>
                  <select style={{ width: '100%', padding: '12px 15px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '20px', outline: 'none' }}>
                    <option>Full Pending Amount ($5,000)</option>
                    <option>Custom Amount</option>
                  </select>
                  
                  <button style={{ width: '100%', backgroundColor: '#8b5cf6', color: 'white', border: 'none', padding: '15px', borderRadius: '10px', fontWeight: '600', fontSize: '1rem', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
                    <CreditCard size={20} />
                    Proceed to Pay Securely
                  </button>
                </div>
                
                <div style={{ flex: 1, backgroundColor: '#f8fafc', borderRadius: '15px', padding: '20px', border: '1px dashed #cbd5e1' }}>
                  <h4 style={{ margin: '0 0 15px 0', color: '#1e293b' }}>Payment History</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginBottom: '10px' }}>
                    <div>
                      <p style={{ margin: 0, fontWeight: '600', fontSize: '0.9rem', color: '#1e293b' }}>Tuition Fee - Sem 5</p>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>12 Aug 2023</p>
                    </div>
                    <span style={{ color: '#10b981', fontWeight: '600' }}>$5,000</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                      <p style={{ margin: 0, fontWeight: '600', fontSize: '0.9rem', color: '#1e293b' }}>Tuition Fee - Sem 4</p>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>10 Jan 2023</p>
                    </div>
                    <span style={{ color: '#10b981', fontWeight: '600' }}>$10,000</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'Attendance' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ margin: '0 0 5px 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>Attendance Record</h2>
                <p style={{ margin: 0, color: '#64748b' }}>Track your daily class attendance</p>
              </div>

              {/* Attendance Summary */}
              <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                <div style={{ flex: 1, backgroundColor: 'white', borderRadius: '20px', padding: '20px', border: '1px solid #f1f5f9' }}>
                  <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', color: '#94a3b8' }}>Overall Attendance</p>
                  <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: '#8b5cf6' }}>{student.attendance?.percentage || 0}%</h2>
                </div>
                <div style={{ flex: 1, backgroundColor: 'white', borderRadius: '20px', padding: '20px', border: '1px solid #f1f5f9' }}>
                  <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', color: '#94a3b8' }}>Total Present</p>
                  <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: '#10b981' }}>{student.attendance?.present || 0} Days</h2>
                </div>
                <div style={{ flex: 1, backgroundColor: 'white', borderRadius: '20px', padding: '20px', border: '1px solid #f1f5f9' }}>
                  <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', color: '#94a3b8' }}>Total Absent</p>
                  <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: '#ef4444' }}>{student.attendance?.absent || 0} Days</h2>
                </div>
              </div>

              {/* Calendar Grid */}
              <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '30px', border: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#1e293b' }}>November 2023</h3>
                  <div style={{ display: 'flex', gap: '15px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#10b981' }}></div><span style={{ fontSize: '0.85rem' }}>Present</span></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#ef4444' }}></div><span style={{ fontSize: '0.85rem' }}>Absent</span></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#f1f5f9' }}></div><span style={{ fontSize: '0.85rem' }}>Holiday</span></div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px', textAlign: 'center' }}>
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d} style={{ fontWeight: '600', color: '#64748b', paddingBottom: '10px' }}>{d}</div>)}
                  
                  {/* Fill empty days for 1st of month */}
                  <div></div><div></div><div></div>
                  
                  {/* Days 1 to 30 */}
                  {Array.from({ length: 30 }, (_, i) => i + 1).map(day => {
                     let status = '#10b981'; // default present
                     let color = 'white';
                     if ((day + 3) % 7 === 0 || (day + 3) % 7 === 1) { // mock weekends (Sun/Sat) based on start offset
                        status = '#f8fafc';
                        color = '#64748b';
                     } else if (day === 8 || day === 14 || day === 22) { // mock absent
                        status = '#ef4444';
                     }
                     return (
                        <div key={day} style={{ height: '60px', backgroundColor: status, color: color, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '600', fontSize: '1.1rem', boxShadow: status !== '#f8fafc' ? '0 2px 5px rgba(0,0,0,0.1)' : 'none' }}>
                          {day}
                        </div>
                      )
                   })}
                 </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'Message Faculty' && (() => {
            const facultyList = [
              { name: 'Dr. R. Srinivasan', role: 'Principal', dept: 'RMKCET', color: '#ef4444', bg: '#fee2e2', initials: 'RS' },
              ...allTeachers.map((t, idx) => {
                const colors = ['#8b5cf6', '#3b82f6', '#0ea5e9', '#10b981', '#f59e0b', '#6366f1', '#a855f7'];
                const bgs = ['#f5f3ff', '#dbeafe', '#e0f2fe', '#d1fae5', '#fef3c7', '#eef2ff', '#fae8ff'];
                return {
                  name: t.name,
                  role: t.designation || 'Professor',
                  dept: 'ECE Department',
                  color: colors[idx % colors.length],
                  bg: bgs[idx % bgs.length],
                  initials: t.name ? t.name.split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2) : 'T'
                };
              })
            ];

            return (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div style={{ marginBottom: '2rem' }}>
                  <h2 style={{ margin: '0 0 5px 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>Message Faculty</h2>
                  <p style={{ margin: 0, color: '#64748b' }}>Connect directly with HOD, principal, counselor, and class advisors</p>
                </div>

                <div style={{ display: 'flex', gap: '25px', marginBottom: '30px' }}>
                  
                  {/* Faculty Directory */}
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <h3 style={{ margin: '0 0 5px 0', fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>Faculty Directory</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '420px', overflowY: 'auto', paddingRight: '5px' }}>
                      {facultyList.map((f, i) => (
                        <div key={i} style={{ backgroundColor: 'white', borderRadius: '16px', padding: '18px', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'all 0.2s' }}
                          onMouseOver={(e) => e.currentTarget.style.boxShadow = '0 5px 15px rgba(0,0,0,0.05)'}
                          onMouseOut={(e) => e.currentTarget.style.boxShadow = 'none'}
                          onClick={() => setComposeToFaculty(f.name)}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: f.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: f.color, fontWeight: '700', fontSize: '1rem' }}>{f.initials}</div>
                            <div>
                              <p style={{ margin: '0 0 3px 0', fontWeight: '600', color: '#1e293b', fontSize: '0.95rem' }}>{f.name}</p>
                              <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>{f.role} • {f.dept}</p>
                            </div>
                          </div>
                          <button onClick={(e) => { e.stopPropagation(); setComposeToFaculty(f.name); }} style={{ backgroundColor: f.bg, color: f.color, border: 'none', padding: '8px 16px', borderRadius: '10px', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' }}>Message</button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Compose Box */}
                  <div style={{ flex: 1, backgroundColor: 'white', borderRadius: '20px', padding: '30px', border: '1px solid #f1f5f9', boxShadow: '0 5px 15px rgba(0,0,0,0.02)' }}>
                    <h3 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', fontWeight: '700', color: '#1e293b' }}>Compose Direct Message</h3>
                    
                    <div style={{ marginBottom: '18px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#475569' }}>Recipient Faculty</label>
                      <select 
                        value={composeToFaculty}
                        onChange={(e) => setComposeToFaculty(e.target.value)}
                        style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', boxSizing: 'border-box' }}
                      >
                        <option value="">Select Recipient</option>
                        {facultyList.map((f, idx) => (
                          <option key={idx} value={f.name}>{f.name} ({f.role})</option>
                        ))}
                      </select>
                    </div>

                    <div style={{ marginBottom: '18px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#475569' }}>Subject</label>
                      <input type="text" value={facultyMessageSubject} onChange={e => setFacultyMessageSubject(e.target.value)} placeholder="Subject..." style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', boxSizing: 'border-box' }} />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#475569' }}>Message</label>
                      <textarea value={facultyMessageBody} onChange={e => setFacultyMessageBody(e.target.value)} placeholder="Type your advisory concern..." style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', minHeight: '130px', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }}></textarea>
                    </div>

                    <button onClick={handleSendFacultyMessage} style={{ backgroundColor: '#8b5cf6', color: 'white', border: 'none', padding: '12px 30px', borderRadius: '12px', fontWeight: '600', fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <MessageSquare size={18} />
                      Send Concern
                    </button>
                  </div>

                </div>

                {/* Private Messages Inbox */}
                <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '30px', border: '1px solid #f1f5f9', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#1e293b' }}>Direct Conversations</h3>
                      <p style={{ margin: '3px 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>Private direct correspondence between you and the faculty members</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', backgroundColor: '#f8fafc', padding: '5px', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                      <button 
                        onClick={() => setMessageBoxTab('inbox')}
                        style={{ 
                          backgroundColor: messageBoxTab === 'inbox' ? '#8b5cf6' : 'transparent',
                          color: messageBoxTab === 'inbox' ? 'white' : '#64748b',
                          border: 'none',
                          padding: '8px 18px',
                          borderRadius: '8px',
                          fontSize: '0.85rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                      >
                        Advisor Inbox
                      </button>
                      <button 
                        onClick={() => setMessageBoxTab('sent')}
                        style={{ 
                          backgroundColor: messageBoxTab === 'sent' ? '#8b5cf6' : 'transparent',
                          color: messageBoxTab === 'sent' ? 'white' : '#64748b',
                          border: 'none',
                          padding: '8px 18px',
                          borderRadius: '8px',
                          fontSize: '0.85rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                      >
                        Sent to Faculty
                      </button>
                    </div>
                  </div>

                  {/* Direct Message List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '400px', overflowY: 'auto' }}>
                    {(() => {
                      const personalMsgs = notices.filter(n => {
                        if (n.category !== 'Personal Message') return false;
                        return messageBoxTab === 'inbox' ? n.to === student.name : n.from === student.name;
                      });

                      if (personalMsgs.length === 0) {
                        return (
                          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                            <MessageSquare size={36} style={{ marginBottom: '10px', opacity: 0.3, display: 'inline-block' }} />
                            <p style={{ margin: 0, fontWeight: '600' }}>No {messageBoxTab === 'inbox' ? 'received' : 'sent'} advisory messages found.</p>
                          </div>
                        );
                      }

                      return [...personalMsgs].reverse().map(msg => (
                        <div key={msg.id} style={{ backgroundColor: '#f8fafc', borderRadius: '16px', padding: '20px', border: '1px solid #f1f5f9', position: 'relative' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                            <div>
                              <span style={{ fontSize: '0.75rem', color: '#8b5cf6', fontWeight: '700', textTransform: 'uppercase', backgroundColor: '#f5f3ff', padding: '3px 8px', borderRadius: '6px' }}>
                                {messageBoxTab === 'inbox' ? `From: ${msg.from}` : `To: ${msg.to}`}
                              </span>
                              <h4 style={{ margin: '5px 0 0 0', fontSize: '1rem', fontWeight: '700', color: '#1e293b' }}>{msg.subject}</h4>
                            </div>
                            <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '500' }}>
                              {new Date(msg.date).toLocaleString()}
                            </span>
                          </div>
                          <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{msg.body}</p>
                          {messageBoxTab === 'inbox' && (
                            <button 
                              onClick={() => {
                                setComposeToFaculty(msg.from);
                                setFacultyMessageSubject(`Re: ${msg.subject}`);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              style={{ position: 'absolute', right: '20px', bottom: '15px', backgroundColor: '#f5f3ff', color: '#8b5cf6', border: 'none', padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}
                            >
                              Reply
                            </button>
                          )}
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </motion.div>
            );
          })()}

          {activeTab === 'Result' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              {/* Header block */}
              <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 style={{ margin: '0 0 5px 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>Academic Examination Results</h2>
                  <p style={{ margin: 0, color: '#64748b' }}>Semester {student.semester || 5} Performance Record</p>
                </div>
                <button style={{ backgroundColor: '#8b5cf6', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 5px 15px rgba(139, 92, 246, 0.2)' }}
                  onClick={() => alert('Official Grade Sheet PDF generated successfully!')}
                >
                  <FileText size={18} />
                  Download Report Card
                </button>
              </div>

              {/* Subject-wise Marks Table Container */}
              <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '30px', border: '1px solid #f1f5f9', boxShadow: '0 10px 30px rgba(0,0,0,0.02)', marginBottom: '30px' }}>
                <h3 style={{ margin: '0 0 20px 0', fontSize: '1.25rem', color: '#1e293b', fontWeight: '700' }}>Subject-wise Internal & Semester Marks</h3>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569', fontSize: '0.85rem' }}>
                        <th style={{ padding: '15px 20px', fontWeight: '700' }}>Subject</th>
                        <th style={{ padding: '15px 15px', fontWeight: '700', textTransform: 'uppercase' }}>UT-1 (100)</th>
                        <th style={{ padding: '15px 15px', fontWeight: '700', textTransform: 'uppercase' }}>UT-2 (100)</th>
                        <th style={{ padding: '15px 15px', fontWeight: '700', textTransform: 'uppercase' }}>IT-1 (50)</th>
                        <th style={{ padding: '15px 15px', fontWeight: '700', textTransform: 'uppercase' }}>IT-2 (50)</th>
                        <th style={{ padding: '15px 15px', fontWeight: '700', textTransform: 'uppercase' }}>Model (100)</th>
                        <th style={{ padding: '15px 20px', fontWeight: '700', textTransform: 'uppercase', textAlign: 'center' }}>Semester Exam</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(student.courses || []).map((t, i) => {
                        const getScore = (exam) => {
                          const str = (student.name || 'Student') + (t.sub || '') + exam;
                          let hash = 0;
                          for (let j = 0; j < str.length; j++) {
                            hash = str.charCodeAt(j) + ((hash << 5) - hash);
                          }
                          const maxVal = exam.includes('it') ? 50 : 100;
                          const minVal = exam.includes('it') ? 35 : exam.includes('model') ? 65 : 75;
                          return Math.abs(hash % (maxVal - minVal + 1)) + minVal;
                        };

                        const ut1 = student.test_marks?.[`${t.code}_ut1`] || student.test_marks?.unit_test_1 || getScore('ut1');
                        const ut2 = student.test_marks?.[`${t.code}_ut2`] || student.test_marks?.unit_test_2 || getScore('ut2');
                        const it1 = student.test_marks?.[`${t.code}_it1`] || student.test_marks?.internal_test_1 || Math.round(getScore('it1') / 2);
                        const it2 = student.test_marks?.[`${t.code}_it2`] || student.test_marks?.internal_test_2 || Math.round(getScore('it2') / 2);
                        const model = student.test_marks?.[`${t.code}_model`] || student.test_marks?.model_exam || getScore('model');

                        return (
                          <tr key={i} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '0.9rem', color: '#1e293b' }}>
                            <td style={{ padding: '20px 20px', fontWeight: '600' }}>
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: '0.95rem', color: '#1e293b', fontWeight: '700' }}>{t.sub}</span>
                                <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '700' }}>{t.code}</span>
                              </div>
                            </td>
                            <td style={{ padding: '20px 15px', color: '#3b82f6', fontWeight: '700' }}>{ut1}</td>
                            <td style={{ padding: '20px 15px', color: '#10b981', fontWeight: '700' }}>{ut2}</td>
                            <td style={{ padding: '20px 15px', color: '#f59e0b', fontWeight: '700' }}>{it1}</td>
                            <td style={{ padding: '20px 15px', color: '#8b5cf6', fontWeight: '700' }}>{it2}</td>
                            <td style={{ padding: '20px 15px', color: '#ef4444', fontWeight: '700' }}>{model}</td>
                            <td style={{ padding: '20px 20px', textAlign: 'center' }}>
                              <span style={{ backgroundColor: '#fff7ed', color: '#ea580c', border: '1px solid #ffedd5', padding: '6px 14px', borderRadius: '10px', fontSize: '0.8rem', fontWeight: '800', whiteSpace: 'nowrap', display: 'inline-block' }}>
                                Not Yet Published
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Bottom Cards row */}
              <div style={{ display: 'flex', gap: '30px' }}>
                {/* Summary Panel */}
                <div style={{ flex: 1.2, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '25px', border: '1px solid #f1f5f9', boxShadow: '0 5px 15px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#15803d' }}>
                      <CheckCircle size={24} />
                    </div>
                    <div>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8', fontWeight: '600' }}>Exam Status</p>
                      <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#10b981', fontWeight: '700' }}>Cleared (All Subjects Passed)</h4>
                    </div>
                  </div>
                  
                  <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '25px', border: '1px solid #f1f5f9', boxShadow: '0 5px 15px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0369a1' }}>
                      <Award size={24} />
                    </div>
                    <div>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8', fontWeight: '600' }}>Average Performance</p>
                      <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#0ea5e9', fontWeight: '700' }}>Excellent Grade Point</h4>
                    </div>
                  </div>
                </div>

                {/* Mentor Remarks Card */}
                <div style={{ flex: 1.8, backgroundColor: 'white', borderRadius: '20px', padding: '30px', border: '1px solid #f1f5f9', boxShadow: '0 10px 30px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#1e293b', fontWeight: '700' }}>Academic Mentor Remarks</h3>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px', backgroundColor: '#f8fafc', padding: '15px', borderRadius: '15px', border: '1px solid #e2e8f0' }}>
                    <div style={{ width: '45px', height: '45px', borderRadius: '50%', backgroundColor: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6', fontWeight: '700', fontSize: '1.1rem' }}>
                      {student.counselor ? student.counselor.split(' ').map(w => w[0]).join('').slice(0, 2) : 'C'}
                    </div>
                    <div>
                      <h4 style={{ margin: '0 0 2px 0', fontSize: '0.95rem', color: '#1e293b', fontWeight: '600' }}>{student.counselor || 'Academic Mentor'}</h4>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>ECE Counselor Panel</p>
                    </div>
                  </div>
                  
                  <div style={{ backgroundColor: '#fdf8f6', borderLeft: '4px solid #fb7d5b', padding: '20px', borderRadius: '0 12px 12px 0' }}>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#64544d', lineHeight: '1.6', fontStyle: 'italic' }}>
                      "Performance has been consistent this semester. Focus on further speed accuracy during the upcoming model examinations. Maintain high attendance scores to secure optimum internal marks."
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'Notice Board' && (() => {
            const studentNotices = notices.filter(n => n.to === 'All' || n.to === 'Students' || n.to === student.section || n.to === student.name || n.to === student.reg_no);
            return (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div style={{ marginBottom: '2rem' }}>
                  <h2 style={{ margin: '0 0 5px 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>College & Dept. Notice Board</h2>
                  <p style={{ margin: 0, color: '#64748b' }}>Important announcements and live updates synchronized in real-time</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {studentNotices.length === 0 ? (
                    <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '40px', textAlign: 'center', color: '#94a3b8', border: '1px solid #f1f5f9' }}>
                      <p style={{ fontWeight: '600', margin: 0 }}>No active notices found for your section.</p>
                    </div>
                  ) : (
                    [...studentNotices].reverse().map((notice, idx) => {
                      const isCircular = notice.category === 'College Circular';
                      return (
                        <div key={notice.id || idx} style={{ 
                          backgroundColor: isCircular ? '#f9f5ff' : '#fffaf8', 
                          borderRadius: '20px', 
                          padding: '25px', 
                          border: isCircular ? '1px solid #e9d5ff' : '1px solid #fed7aa', 
                          borderLeft: isCircular ? '5px solid #8b5cf6' : '5px solid #fb7d5b', 
                          boxShadow: '0 5px 15px rgba(0,0,0,0.02)' 
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <h3 style={{ margin: 0, fontSize: '1.25rem', color: isCircular ? '#7e22ce' : '#c2410c', fontWeight: '800' }}>{notice.subject}</h3>
                              <span style={{ 
                                backgroundColor: isCircular ? '#8b5cf6' : '#fb7d5b', 
                                color: 'white', 
                                padding: '3px 10px', 
                                borderRadius: '20px', 
                                fontSize: '0.7rem', 
                                fontWeight: '700' 
                              }}>
                                {notice.category}
                              </span>
                            </div>
                            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '600' }}>
                              {new Date(notice.date).toLocaleDateString()} at {new Date(notice.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p style={{ margin: '0 0 15px 0', fontSize: '0.92rem', color: '#475569', lineHeight: '1.6' }}>{notice.body}</p>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <p style={{ margin: 0, fontSize: '0.8rem', color: isCircular ? '#8b5cf6' : '#fb7d5b', fontWeight: '700' }}>
                              — Posted By: {notice.from}
                            </p>
                            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '700' }}>
                              Target Audience: {notice.to}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </motion.div>
            );
          })()}

          {activeTab === 'Time Table' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 style={{ margin: '0 0 5px 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>Weekly Time Table</h2>
                  <p style={{ margin: 0, color: '#64748b' }}>Current Semester (Computer Science)</p>
                </div>
                <button style={{ backgroundColor: '#8b5cf6', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '10px', fontWeight: '600', cursor: 'pointer' }}>Download PDF</button>
              </div>

              <div style={{ backgroundColor: 'white', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.02)', border: '1px solid #f1f5f9' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
                      <th style={{ padding: '20px', fontWeight: '600' }}>Day</th>
                      <th style={{ padding: '20px', fontWeight: '600' }}>09:00 - 10:00</th>
                      <th style={{ padding: '20px', fontWeight: '600' }}>10:00 - 11:00</th>
                      <th style={{ padding: '20px', fontWeight: '600' }}>11:15 - 12:15</th>
                      <th style={{ padding: '20px', fontWeight: '600' }}>13:00 - 14:00</th>
                      <th style={{ padding: '20px', fontWeight: '600' }}>14:00 - 16:00</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { day: 'Monday', s1: 'CS301', s2: 'CS302', s3: 'CS303', s4: 'CS304', s5: 'Lab' },
                      { day: 'Tuesday', s1: 'CS304', s2: 'CS301', s3: 'CS305', s4: 'Library', s5: 'Lab' },
                      { day: 'Wednesday', s1: 'CS302', s2: 'CS303', s3: 'CS304', s4: 'CS301', s5: 'Project' },
                      { day: 'Thursday', s1: 'CS305', s2: 'CS302', s3: 'Seminar', s4: 'CS303', s5: 'Lab' },
                      { day: 'Friday', s1: 'CS303', s2: 'CS305', s3: 'CS301', s4: 'Sports', s5: 'Free' }
                    ].map((row, i) => (
                      <tr key={i} style={{ borderBottom: i === 4 ? 'none' : '1px solid #f1f5f9' }}>
                        <td style={{ padding: '20px', fontWeight: '700', color: '#1e293b', backgroundColor: '#f8fafc' }}>{row.day}</td>
                        <td style={{ padding: '20px', color: '#64748b' }}><span style={{ backgroundColor: '#f3e8ff', color: '#7e22ce', padding: '5px 10px', borderRadius: '8px', fontWeight: '600' }}>{row.s1}</span></td>
                        <td style={{ padding: '20px', color: '#64748b' }}><span style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '5px 10px', borderRadius: '8px', fontWeight: '600' }}>{row.s2}</span></td>
                        <td style={{ padding: '20px', color: '#64748b' }}><span style={{ backgroundColor: '#fef3c7', color: '#b45309', padding: '5px 10px', borderRadius: '8px', fontWeight: '600' }}>{row.s3}</span></td>
                        <td style={{ padding: '20px', color: '#64748b' }}><span style={{ backgroundColor: '#fce7f3', color: '#be185d', padding: '5px 10px', borderRadius: '8px', fontWeight: '600' }}>{row.s4}</span></td>
                        <td style={{ padding: '20px', color: '#64748b' }}><span style={{ backgroundColor: '#dcfce7', color: '#15803d', padding: '5px 10px', borderRadius: '8px', fontWeight: '600' }}>{row.s5}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'Profile' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ margin: '0 0 5px 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>Student Profile</h2>
                <p style={{ margin: 0, color: '#64748b' }}>Your personal and academic information</p>
              </div>

              {/* Profile Header Card */}
              <div style={{ background: 'linear-gradient(135deg, #8b5cf6, #a855f7)', borderRadius: '20px', padding: '30px', color: 'white', display: 'flex', alignItems: 'center', gap: '25px', marginBottom: '30px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', right: '-30px', top: '-30px', width: '150px', height: '150px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.08)' }}></div>
                <img src={student.photo} alt="Student" style={{ width: '100px', height: '100px', borderRadius: '20px', objectFit: 'cover', border: '4px solid rgba(255,255,255,0.3)' }} />
                <div>
                  <h2 style={{ margin: '0 0 5px 0', fontSize: '1.8rem', fontWeight: '700' }}>{student.name}</h2>
                  <p style={{ margin: '0 0 3px 0', opacity: 0.9 }}>Reg No: {student.reg_no || '-'}</p>
                  <p style={{ margin: 0, opacity: 0.8 }}>{student.department || 'ECE'} • {student.section || ''} • {student.year || ''}</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '25px', marginBottom: '25px' }}>

                {/* Personal Info */}
                <div style={{ flex: 1, backgroundColor: 'white', borderRadius: '20px', padding: '30px', border: '1px solid #f1f5f9', boxShadow: '0 5px 15px rgba(0,0,0,0.02)' }}>
                  <h3 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', color: '#1e293b', fontWeight: '700' }}>Personal Details</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                    <div><p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#94a3b8' }}>Gender</p><p style={{ margin: 0, fontWeight: '600', color: '#1e293b' }}>{student.gender === 'M' ? 'Male' : student.gender === 'F' ? 'Female' : student.gender || '-'}</p></div>
                    <div><p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#94a3b8' }}>Section</p><p style={{ margin: 0, fontWeight: '600', color: '#1e293b' }}>{student.section || '-'}</p></div>
                    <div><p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#94a3b8' }}>Counselor</p><p style={{ margin: 0, fontWeight: '600', color: '#8b5cf6' }}>{student.counselor || '-'}</p></div>
                    <div><p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#94a3b8' }}>WhatsApp</p><p style={{ margin: 0, fontWeight: '600', color: '#1e293b' }}>{student.whatsapp ? `+91 ${student.whatsapp}` : '-'}</p></div>
                    <div><p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#94a3b8' }}>Personal Mail</p><p style={{ margin: 0, fontWeight: '600', color: '#1e293b', wordBreak: 'break-all' }}>{student.personal_email || '-'}</p></div>
                    <div><p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#94a3b8' }}>College Mail</p><p style={{ margin: 0, fontWeight: '600', color: '#10b981', wordBreak: 'break-all' }}>{student.college_email || '-'}</p></div>
                  </div>
                </div>

                {/* Academic Info */}
                <div style={{ flex: 1, backgroundColor: 'white', borderRadius: '20px', padding: '30px', border: '1px solid #f1f5f9', boxShadow: '0 5px 15px rgba(0,0,0,0.02)' }}>
                  <h3 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', color: '#1e293b', fontWeight: '700' }}>Academic Details</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                    <div><p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#94a3b8' }}>10th Marks</p><p style={{ margin: 0, fontWeight: '700', fontSize: '1.3rem', color: '#10b981' }}>{student.marks_10th || '-'}%</p></div>
                    <div><p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#94a3b8' }}>12th Marks</p><p style={{ margin: 0, fontWeight: '700', fontSize: '1.3rem', color: '#3b82f6' }}>{student.marks_12th || '-'}%</p></div>
                    <div><p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#94a3b8' }}>CGPA (upto 6th)</p><p style={{ margin: 0, fontWeight: '700', fontSize: '1.3rem', color: '#8b5cf6' }}>{student.cgpa_upto_6th || '-'}</p></div>
                    <div><p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#94a3b8' }}>Current Arrears</p><p style={{ margin: 0, fontWeight: '700', fontSize: '1.3rem', color: student.current_arrears > 0 ? '#ef4444' : '#10b981' }}>{student.current_arrears || 0}</p></div>
                    <div><p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#94a3b8' }}>Arrears Status</p><p style={{ margin: 0, fontWeight: '600', color: student.current_arrears_status === 'Yes' ? '#ef4444' : '#10b981' }}>{student.current_arrears_status || 'No'}</p></div>
                    <div><p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#94a3b8' }}>History of Arrears</p><p style={{ margin: 0, fontWeight: '700', fontSize: '1.3rem', color: student.history_of_arrears > 0 ? '#f59e0b' : '#10b981' }}>{student.history_of_arrears || 0}</p></div>
                  </div>
                </div>

              </div>

              {/* Parents Info */}
              <div style={{ backgroundColor: '#f9f5ff', borderRadius: '20px', padding: '30px', border: '1px solid #e9d5ff', boxShadow: '0 5px 15px rgba(0,0,0,0.02)' }}>
                <h3 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', color: '#7e22ce', fontWeight: '700' }}>Parents / Guardian Contact</h3>
                <div style={{ display: 'flex', gap: '20px' }}>
                  <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', padding: '20px', borderRadius: '15px' }}>
                    <span style={{ color: '#64748b', fontWeight: '500' }}>Father's Phone</span>
                    <span style={{ fontWeight: '700', color: '#1e293b', fontSize: '1.1rem' }}>{student.father_ph || '-'}</span>
                  </div>
                  <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', padding: '20px', borderRadius: '15px' }}>
                    <span style={{ color: '#64748b', fontWeight: '500' }}>Mother's Phone</span>
                    <span style={{ fontWeight: '700', color: '#1e293b', fontSize: '1.1rem' }}>{student.mother_ph || '-'}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
