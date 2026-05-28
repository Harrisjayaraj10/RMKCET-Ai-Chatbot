import { API_URL } from '../api';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, BookOpen, Calendar, FileText, Users, 
  MessageSquare, Settings, LogOut, Search, Bell, Clock,
  Award, TrendingUp, CheckCircle, User
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [allStudents, setAllStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentsLoaded, setStudentsLoaded] = useState(false);
  const [allTeachers, setAllTeachers] = useState([]);
  const [teachersLoaded, setTeachersLoaded] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [postSection, setPostSection] = useState('All Sections (A, B, C)');
  const [postSubject, setPostSubject] = useState('General Announcement');
  const [postBody, setPostBody] = useState('');
  const [staffSubject, setStaffSubject] = useState('');
  const [staffBody, setStaffBody] = useState('');
  const [messageBoxTab, setMessageBoxTab] = useState('inbox');
  const [isMessagingStudent, setIsMessagingStudent] = useState(false);
  const [studentMessageSubject, setStudentMessageSubject] = useState('Academic Advisory Message');
  const [studentMessageBody, setStudentMessageBody] = useState('');

  const [isEditingMarks, setIsEditingMarks] = useState(false);
  const [ut1, setUt1] = useState('');
  const [ut2, setUt2] = useState('');
  const [ia1, setIa1] = useState('');
  const [ia2, setIa2] = useState('');
  const [modelExam, setModelExam] = useState('');

  React.useEffect(() => {
    if (selectedStudent) {
      const marks = selectedStudent.test_marks || {};
      setUt1(marks.unit_test_1 || '-');
      setUt2(marks.unit_test_2 || '-');
      setIa1(marks.internal_test_1 || '-');
      setIa2(marks.internal_test_2 || '-');
      setModelExam(marks.model_exam || '-');
      setIsEditingMarks(false);
    }
  }, [selectedStudent]);

  const [notices, setNotices] = React.useState([]);

  React.useEffect(() => {
    fetch(`${API_URL}/api/teachers`)
      .then(res => res.json())
      .then(data => {
        setAllTeachers(data);
        setTeachersLoaded(true);
      })
      .catch(err => console.error('Error fetching teachers:', err));
    fetchNotices();
  }, []);

  const fetchNotices = () => {
    fetch(`${API_URL}/api/messages`)
      .then(res => res.json())
      .then(data => setNotices(data))
      .catch(err => console.error('Error fetching notices:', err));
  };

  const handleSendStudentMessage = async () => {
    if (!selectedStudent) return;
    if (!studentMessageSubject.trim() || !studentMessageBody.trim()) {
      alert('Please fill out both the subject and the message body!');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: teacher.name,
          to: selectedStudent.name,
          subject: studentMessageSubject,
          body: studentMessageBody,
          category: 'Personal Message'
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(`Message successfully sent to ${selectedStudent.name}! 🚀`);
        setStudentMessageSubject('Academic Advisory Message');
        setStudentMessageBody('');
        setIsMessagingStudent(false);
        fetchNotices();
      } else {
        alert('Error sending message: ' + data.message);
      }
    } catch (e) {
      alert('Failed to connect to the database server.');
    }
  };

  const [teacher, setTeacher] = React.useState(() => {
    const saved = localStorage.getItem('user');
    if (saved) return JSON.parse(saved);
    return {
      name: "Dr. Sarah Smith",
      department: "Electronics & Communication Engineering",
    };
  });

  const [readNoticeIds, setReadNoticeIds] = React.useState(() => {
    try {
      const saved = localStorage.getItem(`read_notices_${teacher?.id || 'teacher'}`);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  React.useEffect(() => {
    let categoryToMark = null;
    if (activeTab === 'College Notice') categoryToMark = 'College Circular';
    else if (activeTab === 'Dept. Notice') categoryToMark = 'Department Notice';
    else if (activeTab === 'Message Staff') categoryToMark = 'Personal Message';

    if (categoryToMark && notices.length > 0) {
      const noticesToMark = notices.filter(n => {
        if (categoryToMark === 'Personal Message') {
          return n.category === 'Personal Message' && n.to === teacher.name;
        }
        return n.category === categoryToMark;
      });
      
      const newIds = noticesToMark.map(n => n.id).filter(id => !readNoticeIds.includes(id));
      if (newIds.length > 0) {
        const updated = [...readNoticeIds, ...newIds];
        setReadNoticeIds(updated);
        localStorage.setItem(`read_notices_${teacher?.id || 'teacher'}`, JSON.stringify(updated));
      }
    }
  }, [activeTab, notices, readNoticeIds, teacher?.name, teacher?.id]);

  const sidebarLinks = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'My Classes', icon: BookOpen },
    { name: 'Post Message', icon: MessageSquare },
    { name: 'Students', icon: Users },
    { name: 'College Notice', icon: FileText },
    { name: 'Dept. Notice', icon: FileText },
    { name: 'Message Staff', icon: MessageSquare },
    { name: 'Profile', icon: User },
  ];

  // Mock data
  const todayClasses = [
    { time: '9:45 - 10:30', subject: 'Digital Signal Processing', section: 'ECE - A', room: 'Room 301', color: '#4f46e5' },
    { time: '11:00 - 11:40', subject: 'VLSI Design', section: 'ECE - B', room: 'Room 205', color: '#0ea5e9' },
    { time: '12:00 - 12:45', subject: 'Embedded Systems', section: 'ECE - A', room: 'Lab 102', color: '#8b5cf6' },
    { time: '13:45 - 14:30', subject: 'Digital Signal Processing', section: 'ECE - B', room: 'Room 301', color: '#4f46e5' },
  ];

  const performanceData = [
    { subject: 'DSP', score: 85 },
    { subject: 'VLSI', score: 78 },
    { subject: 'Embedded', score: 92 },
    { subject: 'Microwave', score: 74 },
    { subject: 'Optical', score: 88 },
  ];

  const recentStudents = [
    { name: 'AGALYA S', reg: '111622104001', cgpa: 7.74, status: 'good' },
    { name: 'AGNES MARY F', reg: '111622104002', cgpa: 8.11, status: 'good' },
    { name: 'AKASH VUMMITTI', reg: '111622104003', cgpa: 6.97, status: 'warning' },
    { name: 'DHARSHAN B', reg: '111622104017', cgpa: 5.84, status: 'danger' },
  ];

  return (
    <div style={{ backgroundColor: '#eef2ff', height: '100vh', width: '100%', margin: 0, padding: '1.5rem', boxSizing: 'border-box', display: 'flex', justifyContent: 'center', fontFamily: "'Inter', sans-serif", overflow: 'hidden' }}>
      
      {/* Main White Container */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '30px', width: '100%', maxWidth: '1400px', display: 'flex', boxShadow: '0 20px 50px rgba(79, 70, 229, 0.1)', height: '100%' }}>
        
        {/* Sidebar — Blue Theme */}
        <div style={{ width: '260px', minWidth: '260px', backgroundColor: '#4f46e5', margin: '20px', borderRadius: '24px', color: 'white', display: 'flex', flexDirection: 'column', padding: '2rem 1rem', overflowY: 'auto' }}>
          
          {/* Teacher Photo */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
             <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid rgba(255,255,255,0.4)' }}>
               <Award size={36} color="white" />
             </div>
             <p style={{ marginTop: '10px', fontWeight: '600', fontSize: '0.95rem', textAlign: 'center' }}>{teacher.name}</p>
             <p style={{ margin: 0, fontSize: '0.8rem', opacity: 0.7 }}>{teacher.designation || 'Faculty'}</p>
          </div>

          {/* Navigation Links */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
            {sidebarLinks.map((link) => {
              const Icon = link.icon;
              const isActive = activeTab === link.name;

              // Calculate notification count dynamically
              let badgeCount = 0;
              if (link.name === 'College Notice') {
                badgeCount = notices.filter(n => n.category === 'College Circular' && !readNoticeIds.includes(n.id)).length;
              } else if (link.name === 'Dept. Notice') {
                badgeCount = notices.filter(n => n.category === 'Department Notice' && !readNoticeIds.includes(n.id)).length;
              } else if (link.name === 'Message Staff') {
                badgeCount = notices.filter(n => n.category === 'Personal Message' && n.to === teacher.name && !readNoticeIds.includes(n.id)).length;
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
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1, #818cf8)', borderRadius: '24px', padding: '30px 40px', color: 'white', marginBottom: '2rem', position: 'relative', overflow: 'hidden', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ margin: '0 0 8px 0', fontSize: '0.9rem', opacity: 0.8 }}>{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  <h1 style={{ margin: '0 0 8px 0', fontSize: '2rem', fontWeight: '700' }}>Welcome back, {teacher.name || 'Teacher'}!</h1>
                  <p style={{ margin: 0, fontSize: '0.95rem', opacity: 0.85 }}>You have {todayClasses.length} classes scheduled today. Let's get started!</p>
                </div>
                <div style={{ position: 'absolute', right: '5%', top: '10%', width: '120px', height: '120px', borderRadius: '50%', border: '20px solid rgba(255,255,255,0.08)' }}></div>
                <div style={{ position: 'absolute', right: '18%', bottom: '-30%', width: '160px', height: '160px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.05)' }}></div>
              </motion.div>

              {/* Stats Row */}
              <div style={{ display: 'flex', gap: '20px', marginBottom: '2rem' }}>
                {[
                  { label: 'Total Students', value: '121', icon: Users, color: '#4f46e5', bg: '#eef2ff' },
                  { label: 'Classes Today', value: String(todayClasses.length), icon: BookOpen, color: '#0ea5e9', bg: '#e0f2fe' },
                  { label: 'Avg. Attendance', value: '87%', icon: CheckCircle, color: '#10b981', bg: '#d1fae5' },
                  { label: 'Pending Tasks', value: '6', icon: Clock, color: '#f59e0b', bg: '#fef3c7' },
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <motion.div key={i} whileHover={{ y: -3 }} style={{ flex: 1, backgroundColor: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 5px 15px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <div style={{ width: '50px', height: '50px', borderRadius: '15px', backgroundColor: stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon size={24} color={stat.color} />
                      </div>
                      <div>
                        <p style={{ margin: '0 0 3px 0', fontSize: '0.85rem', color: '#94a3b8' }}>{stat.label}</p>
                        <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700', color: '#1e293b' }}>{stat.value}</h3>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Main Content Grid */}
              <div style={{ display: 'flex', gap: '25px' }}>
                
                {/* Left Column */}
                <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: '25px' }}>

                  {/* Performance Section */}
                  <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '25px', border: '1px solid #f1f5f9', boxShadow: '0 5px 15px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>Class Performance</h3>
                      <span style={{ color: '#4f46e5', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem' }}>This Semester</span>
                    </div>
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-end' }}>
                      {performanceData.map((p, i) => (
                        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#1e293b' }}>{p.score}%</span>
                          <div style={{ width: '100%', backgroundColor: '#eef2ff', borderRadius: '8px', height: '120px', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', bottom: 0, width: '100%', height: `${p.score}%`, backgroundColor: i === 2 ? '#4f46e5' : '#a5b4fc', borderRadius: '8px', transition: 'height 1s ease' }}></div>
                          </div>
                          <span style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center' }}>{p.subject}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recent Students */}
                  <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '25px', border: '1px solid #f1f5f9', boxShadow: '0 5px 15px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                      <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>Students Overview</h3>
                      <span onClick={() => setActiveTab('Students')} style={{ color: '#4f46e5', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem' }}>See all</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {recentStudents.map((s, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '15px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: s.status === 'danger' ? '#fee2e2' : s.status === 'warning' ? '#fef3c7' : '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.8rem', color: s.status === 'danger' ? '#ef4444' : s.status === 'warning' ? '#f59e0b' : '#10b981' }}>
                              {s.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                            </div>
                            <div>
                              <p style={{ margin: 0, fontWeight: '600', color: '#1e293b', fontSize: '0.95rem' }}>{s.name}</p>
                              <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>{s.reg}</p>
                            </div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <p style={{ margin: 0, fontWeight: '700', color: s.cgpa >= 7.5 ? '#10b981' : s.cgpa >= 6.5 ? '#f59e0b' : '#ef4444' }}>{s.cgpa}</p>
                            <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8' }}>CGPA</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Right Column — Calendar / Today's Schedule */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '25px' }}>
                  
                  <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '25px', border: '1px solid #f1f5f9', boxShadow: '0 5px 15px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>Today's Schedule</h3>
                      <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Today</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {todayClasses.map((cls, i) => (
                        <div key={i} style={{ padding: '15px', borderRadius: '15px', backgroundColor: '#f8fafc', borderLeft: `4px solid ${cls.color}` }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                            <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#1e293b', fontWeight: '600' }}>{cls.subject}</h4>
                          </div>
                          <p style={{ margin: '0 0 3px 0', fontSize: '0.8rem', color: '#64748b' }}>{cls.section} • {cls.room}</p>
                          <p style={{ margin: 0, fontSize: '0.8rem', color: '#4f46e5', fontWeight: '600' }}>🕐 {cls.time}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '25px', border: '1px solid #f1f5f9', boxShadow: '0 5px 15px rgba(0,0,0,0.02)' }}>
                    <h3 style={{ margin: '0 0 15px 0', fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>Quick Actions</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {[
                        { label: 'Mark Attendance', icon: CheckCircle, color: '#10b981' },
                        { label: 'Upload Marks', icon: TrendingUp, color: '#4f46e5' },
                        { label: 'Post Notice', icon: FileText, color: '#f59e0b' },
                      ].map((action, i) => {
                        const Icon = action.icon;
                        const handleClick = () => {
                          if (action.label === 'Post Notice') {
                            setActiveTab('Post Message');
                          } else if (action.label === 'Mark Attendance' || action.label === 'Upload Marks') {
                            setActiveTab('Students');
                          }
                        };
                        return (
                          <button onClick={handleClick} key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px', border: '1px solid #e2e8f0', borderRadius: '12px', backgroundColor: 'white', cursor: 'pointer', transition: 'all 0.2s', fontWeight: '600', color: '#1e293b', fontSize: '0.9rem' }}
                            onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#f8fafc'; e.currentTarget.style.borderColor = action.color; }}
                            onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'white'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                          >
                            <Icon size={20} color={action.color} />
                            {action.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                </div>

              </div>
            </>
          )}

          {activeTab === 'My Classes' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 style={{ margin: '0 0 5px 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>My Classes — Weekly Timetable</h2>
                  <p style={{ margin: 0, color: '#64748b' }}>ECE Department • Sections A, B & C</p>
                </div>
                <button style={{ backgroundColor: '#4f46e5', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '10px', fontWeight: '600', cursor: 'pointer' }}>Download PDF</button>
              </div>

              {/* Timetable Grid */}
              <div style={{ backgroundColor: 'white', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.02)', border: '1px solid #f1f5f9', marginBottom: '30px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
                      <th style={{ padding: '18px', fontWeight: '600' }}>Day</th>
                      <th style={{ padding: '18px', fontWeight: '600' }}>09:00 - 09:45</th>
                      <th style={{ padding: '18px', fontWeight: '600' }}>09:45 - 10:30</th>
                      <th style={{ padding: '18px', fontWeight: '600' }}>11:00 - 11:45</th>
                      <th style={{ padding: '18px', fontWeight: '600' }}>11:45 - 12:30</th>
                      <th style={{ padding: '18px', fontWeight: '600' }}>13:30 - 14:15</th>
                      <th style={{ padding: '18px', fontWeight: '600' }}>14:15 - 15:00</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { day: 'Monday',    p1: 'DSP\nECE-A',   p2: 'VLSI\nECE-B',  p3: '—',            p4: 'DSP\nECE-C',   p5: 'Lab\nECE-A',   p6: 'Lab\nECE-A' },
                      { day: 'Tuesday',   p1: 'VLSI\nECE-A',  p2: '—',            p3: 'DSP\nECE-B',   p4: 'Embedded\nECE-C', p5: '—',          p6: 'VLSI\nECE-C' },
                      { day: 'Wednesday', p1: 'Embedded\nECE-A', p2: 'DSP\nECE-C', p3: 'VLSI\nECE-B',  p4: '—',            p5: 'Lab\nECE-B',   p6: 'Lab\nECE-B' },
                      { day: 'Thursday',  p1: '—',            p2: 'DSP\nECE-A',   p3: 'Embedded\nECE-B', p4: 'VLSI\nECE-C', p5: 'DSP\nECE-B',   p6: '—' },
                      { day: 'Friday',    p1: 'VLSI\nECE-A',  p2: 'Embedded\nECE-C', p3: '—',          p4: 'DSP\nECE-A',   p5: 'Lab\nECE-C',   p6: 'Lab\nECE-C' }
                    ].map((row, i) => {
                      const getCellStyle = (val) => {
                        if (val === '—') return { bg: '#f8fafc', color: '#cbd5e1' };
                        if (val.includes('DSP')) return { bg: '#eef2ff', color: '#4338ca' };
                        if (val.includes('VLSI')) return { bg: '#e0f2fe', color: '#0369a1' };
                        if (val.includes('Embedded')) return { bg: '#fef3c7', color: '#b45309' };
                        if (val.includes('Lab')) return { bg: '#dcfce7', color: '#15803d' };
                        return { bg: '#f8fafc', color: '#64748b' };
                      };
                      const periods = [row.p1, row.p2, row.p3, row.p4, row.p5, row.p6];
                      return (
                        <tr key={i} style={{ borderBottom: i === 4 ? 'none' : '1px solid #f1f5f9' }}>
                          <td style={{ padding: '16px', fontWeight: '700', color: '#1e293b', backgroundColor: '#f8fafc' }}>{row.day}</td>
                          {periods.map((p, j) => {
                            const style = getCellStyle(p);
                            const lines = p.split('\n');
                            return (
                              <td key={j} style={{ padding: '10px' }}>
                                <div style={{ backgroundColor: style.bg, color: style.color, padding: '8px 6px', borderRadius: '10px', fontWeight: '600', fontSize: '0.82rem', lineHeight: '1.4' }}>
                                  {lines[0]}
                                  {lines[1] && <div style={{ fontSize: '0.7rem', fontWeight: '500', opacity: 0.8, marginTop: '2px' }}>{lines[1]}</div>}
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Section Summary Cards */}
              <h3 style={{ margin: '0 0 15px 0', fontSize: '1.2rem', fontWeight: '700', color: '#1e293b' }}>Section-wise Summary</h3>
              <div style={{ display: 'flex', gap: '20px' }}>
                {[
                  { section: 'ECE - A', classes: 8, subjects: ['DSP', 'VLSI', 'Embedded'], students: 40, color: '#4f46e5', bg: '#eef2ff' },
                  { section: 'ECE - B', classes: 7, subjects: ['DSP', 'VLSI', 'Embedded'], students: 41, color: '#0ea5e9', bg: '#e0f2fe' },
                  { section: 'ECE - C', classes: 7, subjects: ['DSP', 'VLSI', 'Embedded'], students: 40, color: '#8b5cf6', bg: '#f5f3ff' },
                ].map((sec, i) => (
                  <div key={i} style={{ flex: 1, backgroundColor: 'white', borderRadius: '20px', padding: '25px', border: '1px solid #f1f5f9', boxShadow: '0 5px 15px rgba(0,0,0,0.02)', borderTop: `4px solid ${sec.color}` }}>
                    <h4 style={{ margin: '0 0 15px 0', fontSize: '1.2rem', color: sec.color, fontWeight: '700' }}>{sec.section}</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Classes / Week</span>
                        <span style={{ fontWeight: '700', color: '#1e293b' }}>{sec.classes}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Students</span>
                        <span style={{ fontWeight: '700', color: '#1e293b' }}>{sec.students}</span>
                      </div>
                      <div>
                        <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Subjects</span>
                        <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                          {sec.subjects.map((sub, j) => (
                            <span key={j} style={{ backgroundColor: sec.bg, color: sec.color, padding: '4px 10px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '600' }}>{sub}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'Post Message' && (() => {
            const handlePost = async () => {
              if (!postBody.trim()) return alert('Please enter a message body!');
              try {
                const res = await fetch(`${API_URL}/api/messages`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    from: teacher.name,
                    to: postSection === 'All Sections (A, B, C)' ? 'Students' : postSection,
                    subject: postSubject,
                    body: postBody,
                    category: 'Department Notice'
                  })
                });
                const data = await res.json();
                if (data.success) {
                  alert('Announcement dispatched to selected section!');
                  setPostBody('');
                  fetchNotices();
                } else {
                  alert('Error: ' + data.message);
                }
              } catch (e) {
                alert('Could not reach database server.');
              }
            };

            const myRecentMessages = notices.filter(n => n.from === teacher.name);

            return (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div style={{ marginBottom: '2rem' }}>
                  <h2 style={{ margin: '0 0 5px 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>Post Message to Students</h2>
                  <p style={{ margin: 0, color: '#64748b' }}>Send announcements, reminders, or notes to your class sections</p>
                </div>

                <div style={{ display: 'flex', gap: '25px' }}>
                  {/* Compose Message */}
                  <div style={{ flex: 2, backgroundColor: 'white', borderRadius: '20px', padding: '30px', border: '1px solid #f1f5f9', boxShadow: '0 5px 15px rgba(0,0,0,0.02)' }}>
                    <h3 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', fontWeight: '700', color: '#1e293b' }}>Compose Message</h3>
                    
                    <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#475569' }}>Select Section</label>
                        <select value={postSection} onChange={e => setPostSection(e.target.value)} style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc' }}>
                          <option>All Sections (A, B, C)</option>
                          <option>ECE - A</option>
                          <option>ECE - B</option>
                          <option>ECE - C</option>
                        </select>
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#475569' }}>Subject</label>
                        <select value={postSubject} onChange={e => setPostSubject(e.target.value)} style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc' }}>
                          <option>General Announcement</option>
                          <option>Digital Signal Processing</option>
                          <option>VLSI Design</option>
                          <option>Embedded Systems</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#475569' }}>Message</label>
                      <textarea value={postBody} onChange={e => setPostBody(e.target.value)} placeholder="Type your message here..." style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', minHeight: '150px', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }}></textarea>
                    </div>

                    <button onClick={handlePost} style={{ backgroundColor: '#4f46e5', color: 'white', border: 'none', padding: '14px 30px', borderRadius: '12px', fontWeight: '600', fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <MessageSquare size={18} />
                      Send Message
                    </button>
                  </div>

                  {/* Sent Messages History */}
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '420px', overflowY: 'auto' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>Recent Messages</h3>
                    {myRecentMessages.length === 0 ? (
                      <p style={{ color: '#64748b', fontSize: '0.85rem', fontStyle: 'italic' }}>No messages sent yet.</p>
                    ) : (
                      [...myRecentMessages].reverse().map((m) => (
                        <div key={m.id} style={{ backgroundColor: 'white', borderRadius: '16px', padding: '15px', border: '1px solid #e2e8f0', borderLeft: '4px solid #4f46e5' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#4f46e5' }}>To: {m.to}</span>
                            <span style={{ fontSize: '0.7rem', color: '#64748b' }}>{new Date(m.date).toLocaleDateString()}</span>
                          </div>
                          <h4 style={{ margin: '0 0 4px 0', fontSize: '0.9rem', fontWeight: '700', color: '#1e293b' }}>{m.subject}</h4>
                          <p style={{ margin: 0, fontSize: '0.8rem', color: '#475569', lineHeight: '1.4' }}>{m.body}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })()}

          {activeTab === 'Students' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ margin: '0 0 5px 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>Student Database</h2>
                <p style={{ margin: 0, color: '#64748b' }}>Search and view student details by register number or name</p>
              </div>

              {/* Search Bar */}
              <div style={{ display: 'flex', gap: '15px', marginBottom: '25px' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input 
                    type="text" 
                    placeholder="Search by Register Number, Name, or Email..." 
                    value={searchQuery}
                    onChange={(e) => {
                      const q = e.target.value;
                      setSearchQuery(q);
                      if (!studentsLoaded) {
                        fetch(`${API_URL}/api/students`)
                          .then(r => r.json())
                          .then(data => { setAllStudents(data); setStudentsLoaded(true); setFilteredStudents(data.filter(s => s.name.toLowerCase().includes(q.toLowerCase()) || String(s.reg_no).includes(q) || s.email.toLowerCase().includes(q.toLowerCase()))); })
                          .catch(() => {});
                      } else {
                        if (q.trim() === '') { setFilteredStudents(allStudents); }
                        else { setFilteredStudents(allStudents.filter(s => s.name.toLowerCase().includes(q.toLowerCase()) || String(s.reg_no).includes(q) || s.email.toLowerCase().includes(q.toLowerCase()))); }
                      }
                    }}
                    onFocus={() => {
                      if (!studentsLoaded) {
                        fetch(`${API_URL}/api/students`)
                          .then(r => r.json())
                          .then(data => { setAllStudents(data); setFilteredStudents(data); setStudentsLoaded(true); })
                          .catch(() => {});
                      }
                    }}
                        style={{ width: '100%', padding: '14px 14px 14px 46px', borderRadius: '14px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '1rem', color: '#1e293b', backgroundColor: 'white', boxSizing: 'border-box' }}
                  />
                </div>
                <div style={{ backgroundColor: '#eef2ff', padding: '14px 20px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '8px', color: '#4f46e5', fontWeight: '700', fontSize: '0.95rem' }}>
                  <Users size={18} /> {filteredStudents.length} Students
                </div>
              </div>

              <div style={{ display: 'flex', gap: '25px' }}>
                {/* Student Table */}
                <div style={{ flex: 2, backgroundColor: 'white', borderRadius: '20px', overflowX: 'auto', border: '1px solid #f1f5f9', boxShadow: '0 5px 15px rgba(0,0,0,0.02)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                        <th style={{ padding: '16px', textAlign: 'left', color: '#475569', fontWeight: '600', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>S.No</th>
                        <th style={{ padding: '16px', textAlign: 'left', color: '#475569', fontWeight: '600', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>Name</th>
                        <th style={{ padding: '16px', textAlign: 'left', color: '#475569', fontWeight: '600', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>Register No</th>
                        <th style={{ padding: '16px', textAlign: 'left', color: '#475569', fontWeight: '600', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>Section</th>
                        <th style={{ padding: '16px', textAlign: 'left', color: '#475569', fontWeight: '600', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>CGPA</th>
                        <th style={{ padding: '16px', textAlign: 'left', color: '#475569', fontWeight: '600', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>Arrears</th>
                        <th style={{ padding: '16px', textAlign: 'center', color: '#475569', fontWeight: '600', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(filteredStudents.length > 0 ? filteredStudents : allStudents).slice(0, 20).map((s, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer', transition: 'background 0.2s' }}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
                          onClick={() => setSelectedStudent(s)}
                        >
                          <td style={{ padding: '14px 16px', fontSize: '0.9rem', color: '#94a3b8' }}>{i + 1}</td>
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ width: '35px', height: '35px', borderRadius: '50%', backgroundColor: s.gender === 'F' ? '#f5f3ff' : '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.75rem', color: s.gender === 'F' ? '#7c3aed' : '#2563eb', flexShrink: 0 }}>
                                {s.name?.split(' ').map(w => w[0]).join('').slice(0, 2)}
                              </div>
                              <span style={{ fontWeight: '600', color: '#1e293b', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>{s.name}</span>
                            </div>
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: '0.9rem', color: '#475569', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{s.reg_no}</td>
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{ backgroundColor: '#eef2ff', color: '#4f46e5', padding: '3px 10px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '600', whiteSpace: 'nowrap' }}>{s.section}</span>
                          </td>
                          <td style={{ padding: '14px 16px', fontWeight: '700', color: s.cgpa_upto_6th >= 7.5 ? '#10b981' : s.cgpa_upto_6th >= 6.0 ? '#f59e0b' : '#ef4444' }}>{s.cgpa_upto_6th}</td>
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{ backgroundColor: s.current_arrears > 0 ? '#fee2e2' : '#d1fae5', color: s.current_arrears > 0 ? '#ef4444' : '#10b981', padding: '3px 10px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '600' }}>{s.current_arrears > 0 ? `${s.current_arrears} Active` : 'Clear'}</span>
                          </td>
                          <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                            <button onClick={(e) => { e.stopPropagation(); setSelectedStudent(s); }} style={{ backgroundColor: '#4f46e5', color: 'white', border: 'none', padding: '6px 14px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer' }}>View</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredStudents.length === 0 && studentsLoaded && searchQuery && (
                    <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                      <Search size={40} style={{ marginBottom: '10px', opacity: 0.3 }} />
                      <p style={{ fontWeight: '600' }}>No students found for "{searchQuery}"</p>
                    </div>
                  )}
                  {!studentsLoaded && (
                    <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                      <p>Click the search box to load student data...</p>
                    </div>
                  )}
                </div>

                {/* Selected Student Details Panel */}
                <div style={{ flex: 1 }}>
                  {selectedStudent ? (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} style={{ backgroundColor: 'white', borderRadius: '20px', padding: '25px', border: '1px solid #f1f5f9', boxShadow: '0 5px 15px rgba(0,0,0,0.02)', position: 'sticky', top: '0' }}>
                      <div style={{ textAlign: 'center', marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #f1f5f9' }}>
                        <img src={selectedStudent.photo} alt="" style={{ width: '70px', height: '70px', borderRadius: '50%', marginBottom: '10px' }} />
                        <h3 style={{ margin: '0 0 3px 0', fontSize: '1.1rem', color: '#1e293b' }}>{selectedStudent.name}</h3>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#4f46e5', fontWeight: '600' }}>{selectedStudent.reg_no}</p>
                        <p style={{ margin: '3px 0 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>{selectedStudent.section} • {selectedStudent.gender === 'M' ? 'Male' : 'Female'}</p>
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {[
                          { label: '10th Marks', value: `${selectedStudent.marks_10th}%`, color: '#10b981' },
                          { label: '12th Marks', value: `${selectedStudent.marks_12th}%`, color: '#3b82f6' },
                          { label: 'CGPA (upto 6th)', value: selectedStudent.cgpa_upto_6th, color: '#8b5cf6' },
                          { label: 'Current Arrears', value: selectedStudent.current_arrears, color: selectedStudent.current_arrears > 0 ? '#ef4444' : '#10b981' },
                          { label: 'History of Arrears', value: selectedStudent.history_of_arrears, color: selectedStudent.history_of_arrears > 0 ? '#f59e0b' : '#10b981' },
                          { label: 'Counselor', value: selectedStudent.counselor, color: '#475569' },
                          { label: 'WhatsApp', value: selectedStudent.whatsapp ? `+91 ${selectedStudent.whatsapp}` : '-', color: '#475569' },
                          { label: 'Personal Email', value: selectedStudent.personal_email, color: '#475569' },
                        ].map((item, i) => (
                          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: '#f8fafc', borderRadius: '10px' }}>
                            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>{item.label}</span>
                            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: item.color, maxWidth: '55%', textAlign: 'right', wordBreak: 'break-all' }}>{item.value}</span>
                          </div>
                        ))}
                      </div>

                      {/* Dynamic Academic Test Marks Section */}
                      <div style={{ marginTop: '20px', borderTop: '1px solid #f1f5f9', paddingTop: '15px', marginBottom: '15px' }}>
                        {!isEditingMarks ? (
                          <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                              <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '700', color: '#1e293b' }}>Academic Test Marks</h4>
                              <button 
                                onClick={() => setIsEditingMarks(true)}
                                style={{ backgroundColor: '#eef2ff', color: '#4f46e5', border: 'none', padding: '6px 12px', borderRadius: '8px', fontWeight: '600', fontSize: '0.75rem', cursor: 'pointer' }}
                              >
                                Edit Marks
                              </button>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                              {[
                                { label: 'Unit Test 1', value: selectedStudent.test_marks?.unit_test_1 || '-' },
                                { label: 'Unit Test 2', value: selectedStudent.test_marks?.unit_test_2 || '-' },
                                { label: 'Internal 1', value: selectedStudent.test_marks?.internal_test_1 || '-' },
                                { label: 'Internal 2', value: selectedStudent.test_marks?.internal_test_2 || '-' },
                                { label: 'Model Exam', value: selectedStudent.test_marks?.model_exam || '-', span: 2 },
                              ].map((item, i) => (
                                <div key={i} style={{ gridColumn: item.span ? `span ${item.span}` : 'auto', padding: '10px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                  <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>{item.label}</span>
                                  <span style={{ fontSize: '0.95rem', fontWeight: '700', color: '#4f46e5', marginTop: '3px' }}>{item.value}</span>
                                </div>
                              ))}
                            </div>
                          </>
                        ) : (
                          <>
                            <h4 style={{ margin: '0 0 12px 0', fontSize: '0.95rem', fontWeight: '700', color: '#1e293b' }}>Edit Test Marks</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px' }}>
                              <div>
                                <label style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Unit Test 1</label>
                                <input type="text" value={ut1} onChange={(e) => setUt1(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem', color: '#1e293b', outline: 'none', boxSizing: 'border-box' }} />
                              </div>
                              <div>
                                <label style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Unit Test 2</label>
                                <input type="text" value={ut2} onChange={(e) => setUt2(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem', color: '#1e293b', outline: 'none', boxSizing: 'border-box' }} />
                              </div>
                              <div>
                                <label style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Internal 1</label>
                                <input type="text" value={ia1} onChange={(e) => setIa1(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem', color: '#1e293b', outline: 'none', boxSizing: 'border-box' }} />
                              </div>
                              <div>
                                <label style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Internal 2</label>
                                <input type="text" value={ia2} onChange={(e) => setIa2(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem', color: '#1e293b', outline: 'none', boxSizing: 'border-box' }} />
                              </div>
                              <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Model Exam</label>
                                <input type="text" value={modelExam} onChange={(e) => setModelExam(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem', color: '#1e293b', outline: 'none', boxSizing: 'border-box' }} />
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button 
                                onClick={() => {
                                  const marks = {
                                    unit_test_1: ut1,
                                    unit_test_2: ut2,
                                    internal_test_1: ia1,
                                    internal_test_2: ia2,
                                    model_exam: modelExam
                                  };
                                  fetch(`${API_URL}/api/student/${selectedStudent.id}/marks`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ test_marks: marks })
                                  })
                                  .then(r => r.json())
                                  .then(data => {
                                    if (data.success) {
                                      const updated = data.student;

                                      // Record to shared Admin Activity Logs
                                      try {
                                        const savedLogs = localStorage.getItem('admin_activity_logs');
                                        const currentLogs = savedLogs ? JSON.parse(savedLogs) : [];
                                        const newLog = {
                                          id: Date.now(),
                                          action: 'Marks Updated',
                                          operator: `Teacher: ${teacher.name || 'Faculty Member'}`,
                                          target: updated.name,
                                          details: `Updated Academic Test Marks via Teacher Portal`,
                                          timestamp: new Date().toISOString(),
                                          type: 'marks',
                                          color: '#fcc43e'
                                        };
                                        const updatedLogs = [newLog, ...currentLogs].slice(0, 100);
                                        localStorage.setItem('admin_activity_logs', JSON.stringify(updatedLogs));
                                      } catch (err) {
                                        console.error('Failed to log teacher update:', err);
                                      }

                                      setSelectedStudent(updated);
                                      setAllStudents(prev => prev.map(s => s.id === updated.id ? updated : s));
                                      setFilteredStudents(prev => prev.map(s => s.id === updated.id ? updated : s));
                                      setIsEditingMarks(false);
                                      alert('Test marks saved successfully! 🎉');
                                    }
                                  })
                                  .catch(() => alert('Error saving marks.'));
                                }}
                                style={{ flex: 1, backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', fontSize: '0.85rem' }}
                              >
                                Save
                              </button>
                              <button 
                                onClick={() => setIsEditingMarks(false)}
                                style={{ flex: 1, backgroundColor: '#f1f5f9', color: '#64748b', border: 'none', padding: '10px', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', fontSize: '0.85rem' }}
                              >
                                Cancel
                              </button>
                            </div>
                          </>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                        <button onClick={() => { setIsMessagingStudent(true); setStudentMessageSubject('Academic Advisory Message'); setStudentMessageBody(''); }} style={{ flex: 1, backgroundColor: '#4f46e5', color: 'white', border: 'none', padding: '10px', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', fontSize: '0.85rem' }}>Message</button>
                        <button onClick={() => setSelectedStudent(null)} style={{ flex: 1, backgroundColor: '#f1f5f9', color: '#64748b', border: 'none', padding: '10px', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', fontSize: '0.85rem' }}>Close</button>
                      </div>

                      {/* Student Message Overlay Modal */}
                      {isMessagingStudent && selectedStudent && (
                        <div style={{
                          position: 'fixed',
                          top: 0,
                          left: 0,
                          width: '100vw',
                          height: '100vh',
                          backgroundColor: 'rgba(15, 23, 42, 0.6)',
                          backdropFilter: 'blur(8px)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          zIndex: 9999
                        }}>
                          <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            style={{
                              backgroundColor: 'white',
                              width: '90%',
                              maxWidth: '500px',
                              borderRadius: '24px',
                              padding: '35px',
                              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                              boxSizing: 'border-box',
                              textAlign: 'left'
                            }}
                          >
                            <h3 style={{ margin: '0 0 10px 0', fontSize: '1.4rem', fontWeight: '800', color: '#1e293b' }}>
                              Send Message to {selectedStudent.name}
                            </h3>
                            <p style={{ margin: '0 0 25px 0', fontSize: '0.85rem', color: '#64748b', lineHeight: '1.4' }}>
                              This private advisory message will be sent by you ({teacher.name}) directly to the student's Notice Board.
                            </p>

                            <div style={{ marginBottom: '18px' }}>
                              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#475569' }}>Subject</label>
                              <input 
                                type="text" 
                                value={studentMessageSubject} 
                                onChange={e => setStudentMessageSubject(e.target.value)} 
                                style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', boxSizing: 'border-box' }} 
                              />
                            </div>

                            <div style={{ marginBottom: '25px' }}>
                              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#475569' }}>Message Body</label>
                              <textarea 
                                value={studentMessageBody} 
                                onChange={e => setStudentMessageBody(e.target.value)} 
                                placeholder="Type your message to the student..."
                                style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', minHeight: '160px', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }}
                              />
                            </div>

                            <div style={{ display: 'flex', gap: '12px' }}>
                              <button 
                                onClick={handleSendStudentMessage}
                                style={{ flex: 1, backgroundColor: '#4f46e5', color: 'white', border: 'none', padding: '12px', borderRadius: '12px', fontWeight: '700', fontSize: '0.95rem', cursor: 'pointer', transition: 'all 0.2s' }}
                              >
                                Send Message
                              </button>
                              <button 
                                onClick={() => setIsMessagingStudent(false)}
                                style={{ flex: 1, backgroundColor: '#f1f5f9', color: '#64748b', border: 'none', padding: '12px', borderRadius: '12px', fontWeight: '700', fontSize: '0.95rem', cursor: 'pointer', transition: 'all 0.2s' }}
                              >
                                Cancel
                              </button>
                            </div>
                          </motion.div>
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '40px 25px', border: '1px solid #f1f5f9', textAlign: 'center', color: '#94a3b8' }}>
                      <Users size={40} style={{ marginBottom: '10px', opacity: 0.3 }} />
                      <p style={{ fontWeight: '600', margin: '0 0 5px 0' }}>Select a Student</p>
                      <p style={{ fontSize: '0.85rem', margin: 0 }}>Click on any student row to view their details</p>
                    </div>
                  )}
                </div>

              </div>
            </motion.div>
          )}

          {activeTab === 'College Notice' && (() => {
            const collegeCirculars = notices.filter(n => n.category === 'College Circular');
            return (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div style={{ marginBottom: '2rem' }}>
                  <h2 style={{ margin: '0 0 5px 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>College Notice Board</h2>
                  <p style={{ margin: 0, color: '#64748b' }}>Global circulars and announcements from the Principal and Administration</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {collegeCirculars.length === 0 ? (
                    <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '40px', textAlign: 'center', color: '#94a3b8', border: '1px solid #f1f5f9' }}>
                      <p style={{ fontWeight: '600', margin: 0 }}>No College Circulars Posted</p>
                    </div>
                  ) : (
                    [...collegeCirculars].reverse().map((notice) => (
                      <div key={notice.id} style={{ backgroundColor: 'white', borderRadius: '20px', padding: '25px', border: '1px solid #f1f5f9', borderLeft: `5px solid #4f46e5`, boxShadow: '0 5px 15px rgba(0,0,0,0.02)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#1e293b', fontWeight: '700' }}>{notice.subject}</h3>
                            <span style={{ backgroundColor: '#eef2ff', color: '#4f46e5', padding: '3px 10px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '700' }}>Circular</span>
                          </div>
                          <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '500' }}>{new Date(notice.date).toLocaleDateString()}</span>
                        </div>
                        <p style={{ margin: '0 0 12px 0', fontSize: '0.92rem', color: '#475569', lineHeight: '1.7' }}>{notice.body}</p>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#4f46e5', fontWeight: '600' }}>— Posted By: {notice.from}</p>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            );
          })()}

          {activeTab === 'Dept. Notice' && (() => {
            const deptNotices = notices.filter(n => n.category === 'Department Notice');
            return (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div style={{ marginBottom: '2rem' }}>
                  <h2 style={{ margin: '0 0 5px 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>Department Notice Board</h2>
                  <p style={{ margin: 0, color: '#64748b' }}>Internal notices for ECE Department faculty & staff</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {deptNotices.length === 0 ? (
                    <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '40px', textAlign: 'center', color: '#94a3b8', border: '1px solid #f1f5f9' }}>
                      <p style={{ fontWeight: '600', margin: 0 }}>No Department Notices Posted</p>
                    </div>
                  ) : (
                    [...deptNotices].reverse().map((notice) => (
                      <div key={notice.id} style={{ backgroundColor: 'white', borderRadius: '20px', padding: '25px', border: '1px solid #f1f5f9', borderLeft: `5px solid #fb7d5b`, boxShadow: '0 5px 15px rgba(0,0,0,0.02)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#1e293b', fontWeight: '700' }}>{notice.subject}</h3>
                            <span style={{ backgroundColor: '#fff5f2', color: '#fb7d5b', padding: '3px 10px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '700' }}>ECE Notice</span>
                          </div>
                          <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '500' }}>{new Date(notice.date).toLocaleDateString()}</span>
                        </div>
                        <p style={{ margin: '0 0 12px 0', fontSize: '0.92rem', color: '#475569', lineHeight: '1.7' }}>{notice.body}</p>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#fb7d5b', fontWeight: '600' }}>— Posted By: {notice.from}</p>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            );
          })()}

          {activeTab === 'Message Staff' && (() => {
            const staffList = [
              { name: 'Dr. R. Srinivasan', role: 'Principal', dept: 'RMKCET', color: '#ef4444', bg: '#fee2e2', initials: 'RS' },
              ...allTeachers.map((t, idx) => {
                const colors = ['#4f46e5', '#8b5cf6', '#0ea5e9', '#10b981', '#f59e0b', '#6366f1', '#a855f7'];
                const bgs = ['#eef2ff', '#f5f3ff', '#e0f2fe', '#d1fae5', '#fef3c7', '#eef2ff', '#fae8ff'];
                return {
                  name: t.name,
                  role: t.designation || 'Faculty',
                  dept: 'ECE Department',
                  color: colors[idx % colors.length],
                  bg: bgs[idx % bgs.length],
                  initials: t.name ? t.name.split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2) : 'T'
                };
              })
            ];

            const handleSendStaffMessage = async () => {
              if (!composeTo) return alert('Please select a recipient first.');
              if (!staffSubject.trim() || !staffBody.trim()) return alert('Please enter both subject and message body!');
              
              try {
                const res = await fetch(`${API_URL}/api/messages`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    from: teacher.name,
                    to: composeTo,
                    subject: staffSubject,
                    body: staffBody,
                    category: 'Personal Message'
                  })
                });
                const data = await res.json();
                if (data.success) {
                  alert(`Message successfully sent to ${composeTo}! 🎉`);
                  setStaffSubject('');
                  setStaffBody('');
                  fetchNotices();
                } else {
                  alert('Error: ' + data.message);
                }
              } catch (e) {
                alert('Could not connect to database server.');
              }
            };

            return (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div style={{ marginBottom: '2rem' }}>
                  <h2 style={{ margin: '0 0 5px 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>Message Staff</h2>
                  <p style={{ margin: 0, color: '#64748b' }}>Send and receive personal direct messages with other faculty & administrators</p>
                </div>

                <div style={{ display: 'flex', gap: '25px', marginBottom: '30px' }}>

                  {/* Staff List */}
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <h3 style={{ margin: '0 0 5px 0', fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>Staff Directory</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '500px', overflowY: 'auto', paddingRight: '5px' }}>
                      {staffList.map((staff, i) => (
                        <div key={i} style={{ backgroundColor: 'white', borderRadius: '16px', padding: '18px', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'all 0.2s' }}
                          onMouseOver={(e) => e.currentTarget.style.boxShadow = '0 5px 15px rgba(0,0,0,0.05)'}
                          onMouseOut={(e) => e.currentTarget.style.boxShadow = 'none'}
                          onClick={() => setComposeTo(staff.name)}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: staff.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: staff.color, fontWeight: '700', fontSize: '1rem' }}>{staff.initials}</div>
                            <div>
                              <p style={{ margin: '0 0 3px 0', fontWeight: '600', color: '#1e293b', fontSize: '0.95rem' }}>{staff.name}</p>
                              <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>{staff.role} • {staff.dept}</p>
                            </div>
                          </div>
                          <button onClick={(e) => { e.stopPropagation(); setComposeTo(staff.name); }} style={{ backgroundColor: staff.bg, color: staff.color, border: 'none', padding: '8px 16px', borderRadius: '10px', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' }}>Message</button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Compose Message */}
                  <div style={{ flex: 1, backgroundColor: 'white', borderRadius: '20px', padding: '30px', border: '1px solid #f1f5f9', boxShadow: '0 5px 15px rgba(0,0,0,0.02)' }}>
                    <h3 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', fontWeight: '700', color: '#1e293b' }}>Compose Message</h3>
                    
                    <div style={{ marginBottom: '18px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#475569' }}>To</label>
                      <select 
                        value={composeTo}
                        onChange={(e) => setComposeTo(e.target.value)}
                        style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', boxSizing: 'border-box' }}
                      >
                        <option value="">Select Recipient</option>
                        {staffList.map((s, idx) => (
                          <option key={idx} value={s.name}>{s.name} ({s.role})</option>
                        ))}
                      </select>
                    </div>

                    <div style={{ marginBottom: '18px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#475569' }}>Subject</label>
                      <input type="text" value={staffSubject} onChange={e => setStaffSubject(e.target.value)} placeholder="Enter subject..." style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', boxSizing: 'border-box' }} />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#475569' }}>Message</label>
                      <textarea value={staffBody} onChange={e => setStaffBody(e.target.value)} placeholder="Type your message..." style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', minHeight: '180px', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }}></textarea>
                    </div>

                    <button onClick={handleSendStaffMessage} style={{ backgroundColor: '#4f46e5', color: 'white', border: 'none', padding: '14px 30px', borderRadius: '12px', fontWeight: '600', fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <MessageSquare size={18} />
                      Send Message
                    </button>
                  </div>

                </div>

                {/* Personal Mailbox & Inbox */}
                <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '30px', border: '1px solid #f1f5f9', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#1e293b' }}>My Personal Mailbox</h3>
                      <p style={{ margin: '3px 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>Private direct correspondence between faculty and administration staff</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', backgroundColor: '#f8fafc', padding: '5px', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                      <button 
                        onClick={() => setMessageBoxTab('inbox')}
                        style={{ 
                          backgroundColor: messageBoxTab === 'inbox' ? '#4f46e5' : 'transparent',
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
                        Received Inbox
                      </button>
                      <button 
                        onClick={() => setMessageBoxTab('sent')}
                        style={{ 
                          backgroundColor: messageBoxTab === 'sent' ? '#4f46e5' : 'transparent',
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
                        Sent Mail
                      </button>
                    </div>
                  </div>

                  {/* Message List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '450px', overflowY: 'auto' }}>
                    {(() => {
                      const personalMsgs = notices.filter(n => {
                        if (n.category !== 'Personal Message') return false;
                        return messageBoxTab === 'inbox' ? n.to === teacher.name : n.from === teacher.name;
                      });

                      if (personalMsgs.length === 0) {
                        return (
                          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                            <MessageSquare size={36} style={{ marginBottom: '10px', opacity: 0.3, display: 'inline-block' }} />
                            <p style={{ margin: 0, fontWeight: '600' }}>No {messageBoxTab === 'inbox' ? 'received' : 'sent'} personal messages found.</p>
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
                                setComposeTo(msg.from);
                                setStaffSubject(`Re: ${msg.subject}`);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              style={{ position: 'absolute', right: '20px', bottom: '15px', backgroundColor: '#eef2ff', color: '#4f46e5', border: 'none', padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}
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

          {activeTab === 'Profile' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ margin: '0 0 5px 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>My Profile</h2>
                <p style={{ margin: 0, color: '#64748b' }}>View and update your personal and academic profile details</p>
              </div>

              <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '35px', border: '1px solid #f1f5f9', boxShadow: '0 10px 30px rgba(0,0,0,0.02)', display: 'flex', gap: '40px' }}>
                
                {/* Profile Card Left */}
                <div style={{ flex: '0 0 300px', display: 'flex', flexDirection: 'column', alignItems: 'center', borderRight: '1px solid #f1f5f9', paddingRight: '40px' }}>
                  <div style={{ width: '130px', height: '130px', borderRadius: '50%', backgroundColor: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '3rem', marginBottom: '20px', boxShadow: '0 10px 25px rgba(79, 70, 229, 0.2)' }}>
                    {teacher.name ? teacher.name.split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2) : 'T'}
                  </div>
                  <h3 style={{ margin: '0 0 5px 0', fontSize: '1.4rem', fontWeight: '700', color: '#1e293b', textAlign: 'center' }}>{teacher.name}</h3>
                  <p style={{ margin: '0 0 20px 0', fontSize: '0.9rem', color: '#4f46e5', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{teacher.designation || 'Faculty'}</p>
                  
                  <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '15px', backgroundColor: '#f8fafc', padding: '20px', borderRadius: '16px' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Department</span>
                      <p style={{ margin: '3px 0 0 0', fontSize: '0.9rem', color: '#1e293b', fontWeight: '600' }}>{teacher.department}</p>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Official Email</span>
                      <p style={{ margin: '3px 0 0 0', fontSize: '0.9rem', color: '#1e293b', fontWeight: '600', wordBreak: 'break-all' }}>{teacher.email}</p>
                    </div>
                  </div>
                </div>

                {/* Profile Edit Form Right */}
                <div style={{ flex: 1 }}>
                  <h4 style={{ margin: '0 0 25px 0', fontSize: '1.2rem', fontWeight: '700', color: '#1e293b' }}>Personal & Academic Details</h4>
                  
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.target);
                    const updatedTeacher = {
                      ...teacher,
                      name: formData.get('name'),
                      designation: formData.get('designation'),
                      phone: formData.get('phone'),
                      personal_email: formData.get('personal_email'),
                      cabin: formData.get('cabin'),
                      qualifications: formData.get('qualifications'),
                      specialization: formData.get('specialization'),
                      office_hours: formData.get('office_hours'),
                    };
                    setTeacher(updatedTeacher);
                    localStorage.setItem('user', JSON.stringify(updatedTeacher));
                    alert('Profile details updated successfully! 🎉');
                  }} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Full Name</label>
                      <input type="text" name="name" defaultValue={teacher.name} style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', boxSizing: 'border-box' }} />
                    </div>

                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Designation</label>
                      <input type="text" name="designation" defaultValue={teacher.designation || ''} style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', boxSizing: 'border-box' }} />
                    </div>

                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Phone Number</label>
                      <input type="text" name="phone" defaultValue={teacher.phone || ''} style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', boxSizing: 'border-box' }} />
                    </div>

                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Personal Email</label>
                      <input type="email" name="personal_email" defaultValue={teacher.personal_email || ''} placeholder="e.g. personal@gmail.com" style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', boxSizing: 'border-box' }} />
                    </div>

                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Cabin / Room Number</label>
                      <input type="text" name="cabin" defaultValue={teacher.cabin || ''} placeholder="e.g. Room 304, ECE Block" style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', boxSizing: 'border-box' }} />
                    </div>

                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Qualifications</label>
                      <input type="text" name="qualifications" defaultValue={teacher.qualifications || ''} placeholder="e.g. M.E., Ph.D." style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', boxSizing: 'border-box' }} />
                    </div>

                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Area of Specialization</label>
                      <input type="text" name="specialization" defaultValue={teacher.specialization || ''} placeholder="e.g. VLSI Systems, Wireless Networks, DSP" style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', boxSizing: 'border-box' }} />
                    </div>

                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Office Hours</label>
                      <input type="text" name="office_hours" defaultValue={teacher.office_hours || ''} placeholder="e.g. Monday & Wednesday, 2:00 PM - 4:00 PM" style={{ width: '100%', padding: '12px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', color: '#1e293b', backgroundColor: '#f8fafc', boxSizing: 'border-box' }} />
                    </div>

                    <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                      <button type="submit" style={{ backgroundColor: '#4f46e5', color: 'white', border: 'none', padding: '14px 35px', borderRadius: '12px', fontWeight: '600', fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 5px 15px rgba(79, 70, 229, 0.2)' }}>
                        Save Changes
                      </button>
                    </div>

                  </form>
                </div>

              </div>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
