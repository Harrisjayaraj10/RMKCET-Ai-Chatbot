import { API_URL } from '../api';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, GraduationCap, Briefcase, Calendar,
  Settings, Search, Bell, Mail, Phone, MapPin, User, Plus,
  Trash2, Edit, X, Check, LogOut, FileText, Activity, Bot, Send, ClipboardList
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Students');

  // Dynamic Data Lists
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [logFilterType, setLogFilterType] = useState('all');
  const [logSearchQuery, setLogSearchQuery] = useState('');

  // Modals / Forms States
  const [isCreatingStudent, setIsCreatingStudent] = useState(false);
  const [isCreatingTeacher, setIsCreatingTeacher] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [editingTeacher, setEditingTeacher] = useState(null);

  const [logs, setLogs] = useState(() => {
    const savedLogs = localStorage.getItem('admin_activity_logs');
    if (savedLogs) {
      return JSON.parse(savedLogs);
    }
    // Rich default historical logs
    return [
      { id: 1, action: 'Student Registered', operator: 'Admin Console', target: 'ARUNKUMAR V', details: 'Added new ECE student (Reg: 111622104005)', timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), type: 'student', color: '#4d44b5' },
      { id: 2, action: 'Marks Updated', operator: 'AI Assistant', target: 'AGALYA S', details: 'Updated Unit Test 1 marks to 95', timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), type: 'marks', color: '#fcc43e' },
      { id: 3, action: 'Teacher Qualifications Updated', operator: 'Admin Panel', target: 'ARTHI DEVARANI P', details: 'Qualifications edited: M.E., Ph.D.', timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(), type: 'teacher', color: '#fb7d5b' },
      { id: 4, action: 'Teacher Registered', operator: 'Admin Panel', target: 'Dr. ANANDAN P', details: 'Registered new Assistant Professor (Cabin: LH-12)', timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(), type: 'teacher', color: '#fb7d5b' },
      { id: 5, action: 'Counselor Assigned', operator: 'AI Assistant', target: 'GOPINATH S', details: 'Assigned counselor to Dr. ECE Expert', timestamp: new Date(Date.now() - 1000 * 60 * 480).toISOString(), type: 'student', color: '#4cbc9a' },
      { id: 6, action: 'Student Deleted', operator: 'Admin Panel', target: 'BALAJI K', details: 'Removed student record from the primary database', timestamp: new Date(Date.now() - 1000 * 60 * 1440).toISOString(), type: 'delete', color: '#ef4444' }
    ];
  });

  const addActivityLog = (action, target, details, type, color = '#4d44b5') => {
    setLogs(prev => {
      const newLog = {
        id: Date.now(),
        action,
        operator: 'Admin Portal',
        target,
        details,
        timestamp: new Date().toISOString(),
        type,
        color
      };
      const updated = [newLog, ...prev].slice(0, 100);
      localStorage.setItem('admin_activity_logs', JSON.stringify(updated));
      return updated;
    });
  };

  // AI Chat Console states
  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState([
    { text: "Hello Admin! I am the RMKCET Database AI Assistant. 🦾\n\nYou can issue natural language commands to add, update, delete, or manage records directly in the server database. Try commands like:\n\n- *\"update AGALYA S counselor to Dr. ECE Expert\"*\n- *\"update AGALYA S marks for Unit Test 1 to 95\"*\n- *\"add student named Rajesh Kumar with reg 111622104099 and email rajesh@rmkcet.ac.in\"*", isBot: true }
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState(localStorage.getItem('gemini_api_key') || '');
  const [notices, setNotices] = useState([]);

  const [readNoticeIds, setReadNoticeIds] = useState(() => {
    try {
      const saved = localStorage.getItem('admin_read_notices');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [readLogIds, setReadLogIds] = useState(() => {
    try {
      const saved = localStorage.getItem('admin_read_logs');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    if (activeTab === 'Notice Board' && notices.length > 0) {
      const newIds = notices.map(n => n.id).filter(id => !readNoticeIds.includes(id));
      if (newIds.length > 0) {
        const updated = [...readNoticeIds, ...newIds];
        setReadNoticeIds(updated);
        localStorage.setItem('admin_read_notices', JSON.stringify(updated));
      }
    } else if (activeTab === 'Activity Logs' && logs.length > 0) {
      const newIds = logs.map(l => l.id).filter(id => !readLogIds.includes(id));
      if (newIds.length > 0) {
        const updated = [...readLogIds, ...newIds];
        setReadLogIds(updated);
        localStorage.setItem('admin_read_logs', JSON.stringify(updated));
      }
    }
  }, [activeTab, notices, logs, readNoticeIds, readLogIds]);

  // Load database on mount
  useEffect(() => {
    fetchData();
    fetchNotices();
  }, []);

  const fetchNotices = () => {
    fetch(`${API_URL}/api/messages`)
      .then(res => res.json())
      .then(data => setNotices(data))
      .catch(err => console.error('Error fetching notices:', err));
  };

  const fetchData = () => {
    fetch(`${API_URL}/api/students`)
      .then(res => res.json())
      .then(data => {
        setStudents(data);
        if (data.length > 0 && !selectedStudent) {
          setSelectedStudent(data[0]); // default select first
        }
      })
      .catch(err => console.error('Error fetching students:', err));

    fetch(`${API_URL}/api/teachers`)
      .then(res => res.json())
      .then(data => {
        setTeachers(data);
        if (data.length > 0 && !selectedTeacher) {
          setSelectedTeacher(data[0]); // default select first
        }
      })
      .catch(err => console.error('Error fetching teachers:', err));
  };

  // AI COMMAND PROCESSING CENTER
  const parseAndExecuteAICommand = async (query) => {
    const q = query.toLowerCase().trim();

    // 1. UPDATE STUDENT TEST MARKS
    // Example: "update Agalya S marks for Unit Test 1 to 95", "AGALYA S UT-1 to 95", "set AGALYA S model exam mark to 88"
    if (q.includes('mark') || q.includes('ut') || q.includes('unit test') || q.includes('internal') || q.includes('model exam')) {
      const student = students.find(s => q.includes(s.name.toLowerCase()) || q.includes(String(s.reg_no)));
      if (student) {
        let testField = null;
        let score = null;

        if (q.includes('unit test 1') || q.includes('ut1') || q.includes('ut-1')) testField = 'unit_test_1';
        else if (q.includes('unit test 2') || q.includes('ut2') || q.includes('ut-2')) testField = 'unit_test_2';
        else if (q.includes('internal 1') || q.includes('ia1') || q.includes('ia-1') || q.includes('internal test 1')) testField = 'internal_test_1';
        else if (q.includes('internal 2') || q.includes('ia2') || q.includes('ia-2') || q.includes('internal test 2')) testField = 'internal_test_2';
        else if (q.includes('model exam') || q.includes('model')) testField = 'model_exam';

        const matchNum = q.match(/\b\d{1,3}\b/);
        if (matchNum) {
          score = matchNum[0];
        }

        if (testField && score) {
          // Fetch existing student marks first
          let currentMarks = {};
          try {
            const getRes = await fetch(`${API_URL}/api/student/${student.id}`);
            const sData = await getRes.json();
            currentMarks = sData.test_marks || {};
          } catch (e) {
            currentMarks = student.test_marks || {};
          }

          const marks = {
            ...currentMarks,
            [testField]: score
          };

          try {
            const res = await fetch(`${API_URL}/api/student/${student.id}/marks`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ test_marks: marks })
            });
            const data = await res.json();
            if (data.success) {
              fetchData();
              addActivityLog('Marks Updated', student.name, `AI Command: Updated ${testField.replace(/_/g, ' ').toUpperCase()} marks to ${score}`, 'marks', '#fcc43e');
              return {
                success: true,
                reply: `🦾 **AI Action Executed Successfully!**\n\nI have updated **${student.name}**'s **${testField.replace(/_/g, ' ').toUpperCase()}** marks to **${score}** in the database.`
              };
            }
          } catch (e) {
            return { success: false, reply: `❌ Error connecting to database while updating marks.` };
          }
        }
      }
    }

    // 2. DELETE STUDENT / TEACHER
    // Example: "delete student with Reg No 111622104008", "remove teacher with email hod@rmkcet.ac.in"
    if (q.includes('delete') || q.includes('remove') || q.includes('discard')) {
      // Check if student
      if (q.includes('student') || q.includes('reg')) {
        const student = students.find(s => q.includes(s.name.toLowerCase()) || q.includes(String(s.reg_no)));
        if (student) {
          try {
            const res = await fetch(`${API_URL}/api/admin/student/delete`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: student.id })
            });
            const data = await res.json();
            if (data.success) {
              fetchData();
              return {
                success: true,
                reply: `🦾 **AI Action Executed Successfully!**\n\nStudent **${student.name}** (Reg No: ${student.reg_no}) was deleted from the college portal database.`
              };
            }
          } catch (e) {
            return { success: false, reply: `❌ Error connecting to backend while deleting student.` };
          }
        }
      }

      // Check if teacher
      if (q.includes('teacher') || q.includes('faculty') || q.includes('prof')) {
        const teacher = teachers.find(t => q.includes(t.name.toLowerCase()) || q.includes(t.email.toLowerCase()));
        if (teacher) {
          try {
            const res = await fetch(`${API_URL}/api/admin/teacher/delete`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: teacher.id })
            });
            const data = await res.json();
            if (data.success) {
              fetchData();
              return {
                success: true,
                reply: `🦾 **AI Action Executed Successfully!**\n\nFaculty **${teacher.name}** (${teacher.email}) has been deleted from the college portal database.`
              };
            }
          } catch (e) {
            return { success: false, reply: `❌ Error connecting to backend while deleting teacher.` };
          }
        }
      }
    }

    // 3. CREATE STUDENT
    // Example: "add student named Rajesh Kumar with reg 111622104099 and email rajesh@rmkcet.ac.in"
    if (q.includes('add student') || q.includes('register student') || q.includes('create student')) {
      const regMatch = q.match(/\b\d{12}\b/);
      const emailMatch = query.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      let name = "New Student";
      const nameMatch = query.match(/(?:named|student)\s+([A-Za-z\s]+?)(?:\s+with|\s+reg|\s+email|$)/i);
      if (nameMatch && nameMatch[1]) {
        name = nameMatch[1].trim();
      }

      if (regMatch && emailMatch) {
        const newStudent = {
          name,
          reg_no: regMatch[0],
          email: emailMatch[0],
          section: 'ECE - A',
          cgpa_upto_6th: 0,
          current_arrears: 0,
          history_of_arrears: 0,
          marks_10th: 0,
          marks_12th: 0,
          counselor: 'Unassigned',
          whatsapp: '',
          personal_email: '',
          gender: 'M',
          address: 'Chennai, India'
        };

        try {
          const res = await fetch(`${API_URL}/api/admin/student/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newStudent)
          });
          const data = await res.json();
          if (data.success) {
            fetchData();
            return {
              success: true,
              reply: `🦾 **AI Action Executed Successfully!**\n\nRegistered new student **${name}** (Reg No: ${regMatch[0]}) with official login email **${emailMatch[0]}**.`
            };
          }
        } catch (e) {
          return { success: false, reply: `❌ Backend creation error.` };
        }
      }
    }

    // 4. CREATE TEACHER
    // Example: "add teacher named Dr. Kumar with phone 9876543210 and email kumar@rmkcet.ac.in"
    if (q.includes('add teacher') || q.includes('register teacher') || q.includes('create teacher') || q.includes('add faculty')) {
      const phoneMatch = q.match(/\b\d{10}\b/);
      const emailMatch = query.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      let name = "New Teacher";
      const nameMatch = query.match(/(?:named|teacher|faculty)\s+([A-Za-z\s]+?)(?:\s+with|\s+phone|\s+email|$)/i);
      if (nameMatch && nameMatch[1]) {
        name = nameMatch[1].trim();
      }

      if (phoneMatch && emailMatch) {
        const newTeacher = {
          name,
          email: emailMatch[0],
          phone: phoneMatch[0],
          designation: 'Assistant Professor',
          department: 'Electronics & Communication Engineering',
          cabin: 'ECE Block',
          qualifications: 'M.E.',
          specialization: 'General',
          office_hours: '9:00 AM - 4:00 PM'
        };

        try {
          const res = await fetch(`${API_URL}/api/admin/teacher/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTeacher)
          });
          const data = await res.json();
          if (data.success) {
            fetchData();
            return {
              success: true,
              reply: `🦾 **AI Action Executed Successfully!**\n\nRegistered new faculty member **${name}** with email **${emailMatch[0]}** and phone number **${phoneMatch[0]}**.`
            };
          }
        } catch (e) {
          return { success: false, reply: `❌ Backend creation error.` };
        }
      }
    }

    // 5. UPDATE STUDENT DETAILS (GENERAL FIELDS)
    // Example: "update Agalya S counselor to Dr. ECE Expert", "set Agalya S address to Chennai City"
    if (q.includes('update') || q.includes('modify') || q.includes('change') || q.includes('set')) {
      const student = students.find(s => q.includes(s.name.toLowerCase()) || q.includes(String(s.reg_no)));
      if (student) {
        let field = null;
        let val = null;

        if (q.includes('counselor')) field = 'counselor';
        else if (q.includes('address')) field = 'address';
        else if (q.includes('email') || q.includes('personal email')) field = 'personal_email';
        else if (q.includes('whatsapp') || q.includes('phone')) field = 'whatsapp';
        else if (q.includes('cgpa')) field = 'cgpa_upto_6th';
        else if (q.includes('section')) field = 'section';

        if (field) {
          const valMatch = query.match(/(?:to|as|=)\s+(.+)$/i);
          if (valMatch && valMatch[1]) {
            val = valMatch[1].trim();
          }

          if (val) {
            if (field === 'cgpa_upto_6th') val = parseFloat(val);

            const updated = {
              ...student,
              [field]: val
            };

            try {
              const res = await fetch(`${API_URL}/api/admin/student/update`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updated)
              });
              const data = await res.json();
              if (data.success) {
                fetchData();
                return {
                  success: true,
                  reply: `🦾 **AI Action Executed Successfully!**\n\nI have modified **${student.name}**'s **${field.toUpperCase()}** to **"${val}"** in the student database.`
                };
              }
            } catch (e) {
              return { success: false, reply: `❌ Error connecting to database.` };
            }
          }
        }
      }

      // Check Teacher
      const teacher = teachers.find(t => q.includes(t.name.toLowerCase()));
      if (teacher) {
        let field = null;
        let val = null;

        if (q.includes('cabin') || q.includes('office')) field = 'cabin';
        else if (q.includes('qualification')) field = 'qualifications';
        else if (q.includes('specialization')) field = 'specialization';
        else if (q.includes('office hours')) field = 'office_hours';
        else if (q.includes('phone')) field = 'phone';
        else if (q.includes('email')) field = 'email';

        if (field) {
          const valMatch = query.match(/(?:to|as|=)\s+(.+)$/i);
          if (valMatch && valMatch[1]) {
            val = valMatch[1].trim();
          }

          if (val) {
            const updated = {
              ...teacher,
              [field]: val
            };

            try {
              const res = await fetch(`${API_URL}/api/admin/teacher/update`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updated)
              });
              const data = await res.json();
              if (data.success) {
                fetchData();
                return {
                  success: true,
                  reply: `🦾 **AI Action Executed Successfully!**\n\nI have modified Faculty **${teacher.name}**'s **${field.toUpperCase()}** to **"${val}"** in the ECE teacher database.`
                };
              }
            } catch (e) {
              return { success: false, reply: `❌ Error connecting to database.` };
            }
          }
        }
      }
    }

    // 6. DEFAULT FALLBACK QUERY ANSWERING
    return {
      success: false,
      reply: `🤖 **RMKCET AI Chatbot:** "I couldn't match that instruction to a specific DB action. Please use one of the standard ECE Admin commands:\n\n- 📌 **Add Student:** \`add student named Rajesh Kumar with reg 111622104099 and email rajesh@rmkcet.ac.in\`\n- 📌 **Update Marks:** \`update AGALYA S marks for Unit Test 1 to 95\`\n- 📌 **Update Details:** \`update AGALYA S counselor to Dr. ECE Expert\`\n- 📌 **Delete Record:** \`delete student AGALYA S\` or \`delete student 111622104001\`\n- 📌 **Add Faculty:** \`add teacher named Dr. Kumar with phone 9876543210 and email kumar@rmkcet.ac.in\`" `
    };
  };

  const handleAISubmit = async (e) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    const userText = aiInput;
    setAiMessages(prev => [...prev, { text: userText, isBot: false }]);
    setAiInput('');
    setIsAiLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-gemini-key': geminiApiKey
        },
        body: JSON.stringify({
          message: userText,
          history: aiMessages.map(m => ({ text: m.text, isBot: m.isBot }))
        })
      });
      const data = await res.json();
      if (data.success) {
        setAiMessages(prev => [...prev, { text: data.reply, isBot: true }]);
        fetchData(); // Reload reactive view states!
      } else {
        setAiMessages(prev => [...prev, { text: `❌ Error: ${data.message || 'Could not process instruction.'}`, isBot: true }]);
      }
    } catch (err) {
      setAiMessages(prev => [...prev, { text: `❌ Could not establish connection to the RMKCET AI server. Make sure localhost backend is running.`, isBot: true }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  // CRUD Operations
  const handleCreateStudent = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newStudent = {
      name: formData.get('name'),
      reg_no: formData.get('reg_no'),
      email: formData.get('email'),
      section: formData.get('section') || 'ECE - A',
      cgpa_upto_6th: parseFloat(formData.get('cgpa') || '0.0'),
      current_arrears: parseInt(formData.get('current_arrears') || '0'),
      history_of_arrears: parseInt(formData.get('history_of_arrears') || '0'),
      marks_10th: parseFloat(formData.get('marks_10th') || '0.0'),
      marks_12th: parseFloat(formData.get('marks_12th') || '0.0'),
      counselor: formData.get('counselor') || 'Unassigned',
      whatsapp: formData.get('whatsapp') || '',
      personal_email: formData.get('personal_email') || '',
      gender: formData.get('gender') || 'M',
      address: formData.get('address') || 'Chennai, India'
    };

    fetch(`${API_URL}/api/admin/student/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newStudent)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert('Student registered successfully! 🎉');
          addActivityLog('Student Registered', newStudent.name, `Added student to department ${newStudent.department}`, 'student', '#4cbc9a');
          setIsCreatingStudent(false);
          fetchData();
        }
      })
      .catch(() => alert('Failed to create student'));
  };

  const handleUpdateStudent = (e) => {
    e.preventDefault();
    fetch(`${API_URL}/api/admin/student/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingStudent)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert('Student details updated successfully! 🎉');
          addActivityLog('Student Updated', editingStudent.name, `Modified profile details (Reg: ${editingStudent.reg_no})`, 'student', '#4d44b5');
          setEditingStudent(null);
          setSelectedStudent(data.student);
          fetchData();
        }
      })
      .catch(() => alert('Failed to update student'));
  };

  const handleDeleteStudent = (id) => {
    if (!window.confirm('Are you absolutely sure you want to delete this student?')) return;
    const sName = students.find(s => s.id === id)?.name || ('ID: ' + id);
    fetch(`${API_URL}/api/admin/student/delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert('Student deleted successfully.');
          addActivityLog('Student Deleted', sName, 'Removed student record from the primary database', 'delete', '#ef4444');
          setSelectedStudent(null);
          fetchData();
        }
      })
      .catch(() => alert('Failed to delete student'));
  };

  const handleCreateTeacher = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newTeacher = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      designation: formData.get('designation') || 'Assistant Professor',
      department: formData.get('department') || 'Electronics & Communication Engineering',
      cabin: formData.get('cabin') || '',
      qualifications: formData.get('qualifications') || '',
      specialization: formData.get('specialization') || '',
      office_hours: formData.get('office_hours') || ''
    };

    fetch(`${API_URL}/api/admin/teacher/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTeacher)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert('Teacher registered successfully! 🎉');
          addActivityLog('Teacher Registered', newTeacher.name, `Registered ECE faculty member (${newTeacher.designation})`, 'teacher', '#fb7d5b');
          setIsCreatingTeacher(false);
          fetchData();
        }
      })
      .catch(() => alert('Failed to create teacher'));
  };

  const handleUpdateTeacher = (e) => {
    e.preventDefault();
    fetch(`${API_URL}/api/admin/teacher/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingTeacher)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert('Teacher details updated successfully! 🎉');
          addActivityLog('Teacher Updated', editingTeacher.name, `Modified faculty profile details`, 'teacher', '#fb7d5b');
          setEditingTeacher(null);
          setSelectedTeacher(data.teacher);
          fetchData();
        }
      })
      .catch(() => alert('Failed to update teacher'));
  };

  const handleDeleteTeacher = (id) => {
    if (!window.confirm('Are you absolutely sure you want to delete this teacher?')) return;
    const tName = teachers.find(t => t.id === id)?.name || ('ID: ' + id);
    fetch(`${API_URL}/api/admin/teacher/delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert('Teacher deleted successfully.');
          addActivityLog('Teacher Deleted', tName, 'Removed faculty record from primary database', 'delete', '#ef4444');
          setSelectedTeacher(null);
          fetchData();
        }
      })
      .catch(() => alert('Failed to delete teacher'));
  };

  // Filtering
  const filteredStudents = students.filter(s =>
    s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    String(s.reg_no).includes(searchQuery) ||
    s.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredTeachers = teachers.filter(t =>
    t.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.designation?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: '#f3f4ff', fontFamily: "'Outfit', sans-serif" }}>

      {/* Sidebar - Akademi Royal Purple Theme */}
      <div style={{ width: '270px', minWidth: '270px', backgroundColor: '#4d44b5', color: 'white', display: 'flex', flexDirection: 'column', padding: '30px 20px', boxSizing: 'border-box', height: '100vh' }}>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '45px', paddingLeft: '10px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '16px', backgroundColor: '#fb7d5b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '1.6rem', color: 'white', boxShadow: '0 4px 10px rgba(251, 125, 91, 0.3)' }}>
            R
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: '800', letterSpacing: '0.5px' }}>RMKCET Admin</span>
        </div>

        {/* Navigation Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
          {[
            { name: 'Dashboard', icon: LayoutDashboard },
            { name: 'Students', icon: GraduationCap },
            { name: 'Teachers', icon: Briefcase },
            { name: 'AI Chat Console', icon: Bot },
            { name: 'Notice Board', icon: FileText },
            { name: 'Activity Logs', icon: ClipboardList },
            { name: 'System Status', icon: Activity },
            { name: 'Settings', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.name;

            // Calculate admin unread count dynamically
            let badgeCount = 0;
            if (item.name === 'Notice Board') {
              badgeCount = notices.filter(n => !readNoticeIds.includes(n.id)).length;
            } else if (item.name === 'Activity Logs') {
              badgeCount = logs.filter(l => !readLogIds.includes(l.id)).length;
            }

            return (
              <button
                key={item.name}
                onClick={() => {
                  setActiveTab(item.name);
                  setSearchQuery('');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  padding: '15px 20px',
                  borderRadius: '30px',
                  border: 'none',
                  backgroundColor: isActive ? '#f3f4ff' : 'transparent',
                  color: isActive ? '#4d44b5' : '#c1bbeb',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.3s ease',
                  boxShadow: isActive ? '0 10px 20px rgba(0, 0, 0, 0.05)' : 'none',
                  boxSizing: 'border-box'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <Icon size={20} color={isActive ? '#4d44b5' : '#c1bbeb'} />
                  <span>{item.name}</span>
                </div>
                {badgeCount > 0 && (
                  <span style={{ 
                    backgroundColor: '#fb7d5b', 
                    color: 'white', 
                    fontSize: '0.7rem', 
                    fontWeight: '700', 
                    padding: '2px 8px', 
                    borderRadius: '20px', 
                    boxShadow: '0 2px 8px rgba(251, 125, 91, 0.4)',
                    lineHeight: '1'
                  }}>
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Sidebar Footer info */}
        <div style={{ backgroundColor: '#5c53c4', padding: '20px', borderRadius: '20px', textAlign: 'center', marginTop: '20px' }}>
          <p style={{ margin: '0 0 5px 0', fontSize: '0.8rem', color: '#c1bbeb', fontWeight: '500' }}>RMKCET Portal</p>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'white', fontWeight: '700' }}>Control Center v1.2</p>
          <button
            onClick={() => navigate('/')}
            style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px', width: '100%', justifyContent: 'center', border: 'none', backgroundColor: '#ff5b5b', color: 'white', padding: '8px', borderRadius: '10px', fontWeight: '600', cursor: 'pointer' }}
          >
            <LogOut size={14} /> Log Out
          </button>
        </div>
      </div>

      {/* Main Content Pane */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100vh', overflowY: 'auto' }}>

        {/* Upper Header Nav */}
        <div style={{ padding: '30px 40px', backgroundColor: 'transparent', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

          {/* Header Title */}
          <div>
            <h1 style={{ margin: 0, fontSize: '2.1rem', fontWeight: '800', color: '#303972' }}>
              {activeTab === 'Dashboard' ? 'Administrative Dashboard' : `${activeTab} Details`}
            </h1>
          </div>

          {/* Search bar & Action panel */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>

            {/* Search Input */}
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#a0a3bd' }} />
              <input
                type="text"
                placeholder="Search database here..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px 12px 48px',
                  borderRadius: '30px',
                  border: 'none',
                  outline: 'none',
                  fontSize: '0.95rem',
                  backgroundColor: 'white',
                  color: '#303972',
                  boxShadow: '0 4px 10px rgba(0, 0, 0, 0.02)',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Badges & Admin Profile */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>

              {/* Notif */}
              <div style={{ width: '46px', height: '46px', borderRadius: '50%', backgroundColor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#303972', position: 'relative', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0, 0, 0, 0.02)' }}>
                <Bell size={20} />
                <span style={{ position: 'absolute', top: '10px', right: '12px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ff5b5b' }}></span>
              </div>

              {/* Settings */}
              <div style={{ width: '46px', height: '46px', borderRadius: '50%', backgroundColor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#303972', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0, 0, 0, 0.02)' }}>
                <Settings size={20} />
              </div>

              {/* Admin profile card */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingLeft: '10px' }}>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: '700', color: '#303972' }}>Nabila A.</p>
                  <p style={{ margin: 0, fontSize: '0.75rem', color: '#a0a3bd', fontWeight: '600' }}>Admin</p>
                </div>
                <img
                  src="https://api.dicebear.com/7.x/adventurer/svg?seed=Nabila"
                  alt="Admin"
                  style={{ width: '46px', height: '46px', borderRadius: '50%', border: '2px solid white', backgroundColor: '#e2e8f0', boxShadow: '0 4px 10px rgba(0, 0, 0, 0.05)' }}
                />
              </div>

            </div>

          </div>
        </div>

        {/* Content Body Grid */}
        <div style={{ padding: '0 40px 40px 40px', flex: 1, display: 'flex', flexDirection: 'column' }}>

          {/* Active Tab: Dashboard */}
          {activeTab === 'Dashboard' && (
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>

              {/* Summary Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '25px' }}>
                {[
                  { label: 'Total Students', value: students.length, color: '#4d44b5', icon: GraduationCap },
                  { label: 'Total Teachers', value: teachers.length, color: '#fb7d5b', icon: Briefcase },
                  { label: 'Active Notices', value: '14', color: '#fcc43e', icon: FileText },
                  { label: 'System Uptime', value: '99.9%', color: '#4cbc9a', icon: Activity }
                ].map((stat, idx) => {
                  const Icon = stat.icon;
                  return (
                    <div key={idx} style={{ backgroundColor: 'white', borderRadius: '24px', padding: '25px', display: 'flex', alignItems: 'center', gap: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
                      <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: `${stat.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: stat.color }}>
                        <Icon size={28} />
                      </div>
                      <div>
                        <span style={{ fontSize: '0.85rem', color: '#a0a3bd', fontWeight: '600', textTransform: 'uppercase' }}>{stat.label}</span>
                        <h2 style={{ margin: '3px 0 0 0', fontSize: '1.8rem', fontWeight: '800', color: '#303972' }}>{stat.value}</h2>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Main Content Area in Dashboard */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>

                {/* Left Card: Recent logs */}
                <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '30px', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
                  <h3 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', fontWeight: '800', color: '#303972' }}>Latest Updates & Activity Logs</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {[
                      { action: 'Student mark update', detail: 'UT-1 marks uploaded for ARUNKUMAR V (ECE-A)', time: '10 mins ago', color: '#4d44b5' },
                      { action: 'Teacher database change', detail: 'Qualifications edited for ARTHI DEVARANI P', time: '1 hour ago', color: '#fb7d5b' },
                      { action: 'New Student registered', detail: 'Student record added with Reg 111622104005', time: 'Yesterday', color: '#4cbc9a' },
                      { action: 'College Notice Posted', detail: 'Holiday circular dispatched to staff and student dashboard', time: '2 days ago', color: '#fcc43e' }
                    ].map((act, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '16px', borderLeft: `5px solid ${act.color}` }}>
                        <div>
                          <span style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: act.color }}>{act.action}</span>
                          <p style={{ margin: '3px 0 0 0', fontSize: '0.9rem', color: '#303972', fontWeight: '600' }}>{act.detail}</p>
                        </div>
                        <span style={{ fontSize: '0.8rem', color: '#a0a3bd', fontWeight: '600' }}>{act.time}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Card: Quick Actions */}
                <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '30px', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
                  <h3 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', fontWeight: '800', color: '#303972' }}>Quick Admin Actions</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <button
                      onClick={() => { setActiveTab('Students'); setIsCreatingStudent(true); }}
                      style={{ border: 'none', backgroundColor: '#eef2ff', color: '#4d44b5', padding: '14px', borderRadius: '15px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px' }}
                    >
                      <Plus size={18} /> Register New Student
                    </button>
                    <button
                      onClick={() => { setActiveTab('Teachers'); setIsCreatingTeacher(true); }}
                      style={{ border: 'none', backgroundColor: '#fff3ef', color: '#fb7d5b', padding: '14px', borderRadius: '15px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px' }}
                    >
                      <Plus size={18} /> Register New Faculty
                    </button>
                    <button
                      onClick={() => alert('Dispatched department notice cleanly! 🎉')}
                      style={{ border: 'none', backgroundColor: '#fffbe6', color: '#fcc43e', padding: '14px', borderRadius: '15px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px' }}
                    >
                      <FileText size={18} /> Dispatch Notice
                    </button>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* Active Tab: AI Chat Console */}
          {activeTab === 'AI Chat Console' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ display: 'grid', gridTemplateColumns: '2.5fr 1.25fr', gap: '30px', flex: 1, minHeight: 0 }}
            >
              {/* Left Column: Interactive Chat Terminal */}
              <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '30px', boxShadow: '0 10px 30px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 200px)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid #f3f4ff', paddingBottom: '20px', marginBottom: '20px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '16px', backgroundColor: 'rgba(77, 68, 181, 0.1)', color: '#4d44b5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Bot size={26} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#303972' }}>RMKCET AI Database Command Center</h3>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#a0a3bd', fontWeight: '600' }}>Process secure real-time student/teacher CRUD operations using natural language</p>
                  </div>
                </div>

                {/* Messages Area */}
                <div style={{ flex: 1, overflowY: 'auto', paddingRight: '10px', display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '20px' }}>
                  {aiMessages.map((msg, i) => (
                    <div
                      key={i}
                      style={{
                        alignSelf: msg.isBot ? 'flex-start' : 'flex-end',
                        maxWidth: '85%',
                        display: 'flex',
                        gap: '12px',
                        alignItems: 'flex-start',
                        flexDirection: msg.isBot ? 'row' : 'row-reverse'
                      }}
                    >
                      {msg.isBot && (
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#4d44b5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}>
                          <Bot size={16} />
                        </div>
                      )}
                      <div
                        style={{
                          backgroundColor: msg.isBot ? '#f4f5f9' : '#4d44b5',
                          color: msg.isBot ? '#303972' : 'white',
                          padding: '16px 20px',
                          borderRadius: '20px',
                          borderTopLeftRadius: msg.isBot ? '4px' : '20px',
                          borderTopRightRadius: msg.isBot ? '20px' : '4px',
                          fontSize: '0.95rem',
                          fontWeight: '600',
                          lineHeight: '1.5',
                          boxShadow: msg.isBot ? 'none' : '0 6px 15px rgba(77, 68, 181, 0.15)',
                          whiteSpace: 'pre-line'
                        }}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}

                  {isAiLoading && (
                    <div style={{ alignSelf: 'flex-start', display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#4d44b5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                        <Bot size={16} />
                      </div>
                      <div style={{ display: 'flex', gap: '6px', padding: '16px 20px', backgroundColor: '#f4f5f9', borderRadius: '20px', borderTopLeftRadius: '4px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#a0a3bd', animation: 'bounce 0.6s infinite alternate' }}></div>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#a0a3bd', animation: 'bounce 0.6s infinite alternate 0.2s' }}></div>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#a0a3bd', animation: 'bounce 0.6s infinite alternate 0.4s' }}></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input Form */}
                <form onSubmit={handleAISubmit} style={{ display: 'flex', gap: '12px' }}>
                  <input
                    type="text"
                    placeholder="Enter database instruction (e.g. 'update AGALYA S counselor to Dr. ECE Expert'...)"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '16px 24px',
                      borderRadius: '30px',
                      border: '2px solid #e2e8f0',
                      outline: 'none',
                      fontSize: '1rem',
                      fontWeight: '600',
                      color: '#303972',
                      boxSizing: 'border-box',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#4d44b5'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                  <button
                    type="submit"
                    style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '50%',
                      backgroundColor: '#4d44b5',
                      border: 'none',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 6px 15px rgba(77, 68, 181, 0.25)',
                      transition: 'transform 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    <Send size={20} />
                  </button>
                </form>
              </div>

              {/* Right Column: Supported Operations Cheat Sheet */}
              <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '30px', boxShadow: '0 10px 30px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', gap: '20px', height: 'calc(100vh - 200px)', overflowY: 'auto' }}>
                
                {/* 🔑 API KEY CONFIGURATION */}
                <div style={{ backgroundColor: '#f8fafc', borderRadius: '16px', padding: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '800', color: '#303972', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    🔑 Google Gemini API Key
                  </label>
                  <p style={{ margin: 0, fontSize: '0.7rem', color: '#a0a3bd', fontWeight: '600', lineHeight: '1.3' }}>
                    Paste your key below to unlock the real ChatGPT/Grok conversational model:
                  </p>
                  <input 
                    type="password"
                    placeholder="AIzaSy..."
                    value={geminiApiKey}
                    onChange={(e) => {
                      const val = e.target.value;
                      setGeminiApiKey(val);
                      localStorage.setItem('gemini_api_key', val);
                    }}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      boxSizing: 'border-box',
                      fontSize: '0.85rem',
                      fontWeight: '600',
                      outline: 'none',
                      color: '#303972'
                    }}
                  />
                  {geminiApiKey ? (
                    <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#4cbc9a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      🟢 Real Gemini LLM Oracle Active!
                    </span>
                  ) : (
                    <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#ff5b5b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      🔴 Offline Semantic Fallback Active
                    </span>
                  )}
                </div>

                <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#303972' }}>Quick-Command Recipes</h4>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#a0a3bd', fontWeight: '600', lineHeight: '1.4' }}>Click any template below to automatically fill the terminal input bar:</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {[
                    { title: 'Update CGPA Detail', desc: 'Modify student cgpa', cmd: 'update AGALYA S cgpa to 9.20', color: '#4d44b5' },
                    { title: 'Update Test Marks', desc: 'Add or modify UT / Model exam mark', cmd: 'update AGALYA S marks for Unit Test 1 to 95', color: '#fb7d5b' },
                    { title: 'Update Counselor Name', desc: 'Change counselor assigned to student', cmd: 'update AGALYA S counselor to Dr. ECE Expert', color: '#fcc43e' },
                    { title: 'Add New Student', desc: 'Quick-register new student', cmd: 'add student named Rajesh Kumar with reg 111622104099 and email rajesh@rmkcet.ac.in', color: '#4cbc9a' },
                    { title: 'Add New Faculty Member', desc: 'Quick-register new teacher profile', cmd: 'add teacher named Dr. Kumar with phone 9876543210 and email kumar@rmkcet.ac.in', color: '#2ec4b6' },
                    { title: 'Delete Student Record', desc: 'Remove a student profile completely', cmd: 'delete student AGALYA S', color: '#ff5b5b' },
                  ].map((recipe, idx) => (
                    <div
                      key={idx}
                      onClick={() => setAiInput(recipe.cmd)}
                      style={{
                        padding: '14px',
                        borderRadius: '16px',
                        border: '1px solid #f3f4ff',
                        backgroundColor: '#f8fafc',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.borderColor = recipe.color;
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.borderColor = '#f3f4ff';
                        e.currentTarget.style.transform = 'none';
                      }}
                    >
                      <span style={{ fontSize: '0.85rem', fontWeight: '800', color: recipe.color, display: 'block' }}>{recipe.title}</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#a0a3bd', display: 'block', margin: '2px 0 6px 0' }}>{recipe.desc}</span>
                      <code style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#303972', backgroundColor: 'white', padding: '4px 8px', borderRadius: '6px', border: '1px solid #e2e8f0', display: 'block', wordBreak: 'break-all' }}>{recipe.cmd}</code>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Active Tab: Students */}
          {activeTab === 'Students' && (
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', alignItems: 'start' }}>

              {/* Left Column: Student List Table */}
              <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '30px', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#303972' }}>All Enrolled Students</h3>
                  <button
                    onClick={() => setIsCreatingStudent(true)}
                    style={{ border: 'none', backgroundColor: '#4d44b5', color: 'white', padding: '10px 20px', borderRadius: '20px', fontWeight: '700', fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 6px 15px rgba(77, 68, 181, 0.25)' }}
                  >
                    <Plus size={16} /> Register Student
                  </button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #f3f4ff', textAlign: 'left' }}>
                        <th style={{ padding: '14px 10px', color: '#303972', fontWeight: '700', fontSize: '0.85rem' }}>Name</th>
                        <th style={{ padding: '14px 10px', color: '#303972', fontWeight: '700', fontSize: '0.85rem' }}>Register No</th>
                        <th style={{ padding: '14px 10px', color: '#303972', fontWeight: '700', fontSize: '0.85rem' }}>Section</th>
                        <th style={{ padding: '14px 10px', color: '#303972', fontWeight: '700', fontSize: '0.85rem' }}>CGPA</th>
                        <th style={{ padding: '14px 10px', color: '#303972', fontWeight: '700', fontSize: '0.85rem', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((s, idx) => (
                        <tr
                          key={s.id}
                          onClick={() => setSelectedStudent(s)}
                          style={{
                            borderBottom: '1px solid #f3f4ff',
                            cursor: 'pointer',
                            backgroundColor: selectedStudent?.id === s.id ? '#f7f6ff' : 'transparent',
                            transition: 'background 0.2s'
                          }}
                        >
                          <td style={{ padding: '14px 10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: s.gender === 'F' ? '#fde6f5' : '#e6f0ff', color: s.gender === 'F' ? '#e244b1' : '#2272e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '0.75rem' }}>
                              {s.name?.split(' ').map(w => w[0]).join('').slice(0, 2)}
                            </div>
                            <span style={{ fontWeight: '700', color: '#303972', fontSize: '0.9rem' }}>{s.name}</span>
                          </td>
                          <td style={{ padding: '14px 10px', fontSize: '0.85rem', color: '#4d44b5', fontWeight: '600', fontFamily: 'monospace' }}>{s.reg_no}</td>
                          <td style={{ padding: '14px 10px', fontSize: '0.85rem', color: '#303972', fontWeight: '600' }}>{s.section}</td>
                          <td style={{ padding: '14px 10px', fontSize: '0.9rem', color: '#4cbc9a', fontWeight: '800' }}>{s.cgpa_upto_6th?.toFixed(2) || '0.00'}</td>
                          <td style={{ padding: '14px 10px', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }} onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => setEditingStudent(s)}
                                style={{ border: 'none', backgroundColor: '#e6f0ff', color: '#2272e2', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}
                              >
                                <Edit size={14} />
                              </button>
                              <button
                                onClick={() => handleDeleteStudent(s.id)}
                                style={{ border: 'none', backgroundColor: '#fdebeb', color: '#ff5b5b', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredStudents.length === 0 && (
                    <div style={{ padding: '40px', textAlign: 'center', color: '#a0a3bd' }}>
                      <p style={{ fontWeight: '600', margin: 0 }}>No students found matching search queries</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Selected Student Details card */}
              <div>
                {selectedStudent ? (
                  <div style={{ backgroundColor: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.02)', position: 'sticky', top: '30px' }}>

                    {/* Top cover image banner from screenshot (Royal Purple cover with Orange & Yellow Accents) */}
                    <div style={{ height: '100px', backgroundColor: '#4d44b5', position: 'relative', overflow: 'hidden' }}>
                      <div style={{ position: 'absolute', right: '-20px', top: '-10px', width: '130px', height: '130px', transform: 'rotate(25deg)', backgroundColor: '#fb7d5b', opacity: 0.85, borderRadius: '24px' }}></div>
                      <div style={{ position: 'absolute', right: '35px', top: '-25px', width: '120px', height: '120px', transform: 'rotate(15deg)', backgroundColor: '#fcc43e', borderRadius: '24px' }}></div>
                    </div>

                    {/* Profile details */}
                    <div style={{ padding: '30px', position: 'relative', marginTop: '-50px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ width: '90px', height: '90px', borderRadius: '50%', border: '4px solid white', backgroundColor: '#e2e8f0', overflow: 'hidden', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', marginBottom: '12px' }}>
                        <img
                          src={selectedStudent.photo || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(selectedStudent.name)}`}
                          alt=""
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>

                      <h3 style={{ margin: '0 0 3px 0', fontSize: '1.25rem', fontWeight: '800', color: '#303972' }}>{selectedStudent.name}</h3>
                      <p style={{ margin: '0 0 25px 0', fontSize: '0.85rem', color: '#a0a3bd', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Student</p>

                      {/* Info grid */}
                      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {[
                          { label: 'Register Number', value: selectedStudent.reg_no, icon: GraduationCap },
                          { label: 'Official Email', value: selectedStudent.email, icon: Mail },
                          { label: 'Personal Email', value: selectedStudent.personal_email || '-', icon: Mail },
                          { label: 'Counselor', value: selectedStudent.counselor || 'Unassigned', icon: User },
                          { label: 'WhatsApp', value: selectedStudent.whatsapp ? `+91 ${selectedStudent.whatsapp}` : '-', icon: Phone },
                          { label: 'Address', value: selectedStudent.address || 'Chennai, India', icon: MapPin },
                        ].map((item, i) => {
                          const Icon = item.icon;
                          return (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid #f3f4ff' }}>
                              <div style={{ color: '#4d44b5' }}>
                                <Icon size={18} />
                              </div>
                              <div style={{ flex: 1 }}>
                                <span style={{ fontSize: '0.75rem', color: '#a0a3bd', fontWeight: '600', display: 'block' }}>{item.label}</span>
                                <span style={{ fontSize: '0.85rem', color: '#303972', fontWeight: '700', wordBreak: 'break-all' }}>{item.value}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                    </div>
                  </div>
                ) : (
                  <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '40px', textAlign: 'center', color: '#a0a3bd', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
                    <p style={{ fontWeight: '700' }}>Select a Student to View Details</p>
                  </div>
                )}
              </div>

            </motion.div>
          )}

          {/* Active Tab: Teachers */}
          {activeTab === 'Teachers' && (
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', alignItems: 'start' }}>

              {/* Left Column: Teacher List Table */}
              <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '30px', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#303972' }}>ECE Faculty Directory</h3>
                  <button
                    onClick={() => setIsCreatingTeacher(true)}
                    style={{ border: 'none', backgroundColor: '#fb7d5b', color: 'white', padding: '10px 20px', borderRadius: '20px', fontWeight: '700', fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 6px 15px rgba(251, 125, 91, 0.25)' }}
                  >
                    <Plus size={16} /> Register Teacher
                  </button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #f3f4ff', textAlign: 'left' }}>
                        <th style={{ padding: '14px 10px', color: '#303972', fontWeight: '700', fontSize: '0.85rem' }}>Faculty</th>
                        <th style={{ padding: '14px 10px', color: '#303972', fontWeight: '700', fontSize: '0.85rem' }}>Designation</th>
                        <th style={{ padding: '14px 10px', color: '#303972', fontWeight: '700', fontSize: '0.85rem' }}>Official Email</th>
                        <th style={{ padding: '14px 10px', color: '#303972', fontWeight: '700', fontSize: '0.85rem' }}>Phone</th>
                        <th style={{ padding: '14px 10px', color: '#303972', fontWeight: '700', fontSize: '0.85rem', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTeachers.map((t, idx) => (
                        <tr
                          key={t.id}
                          onClick={() => setSelectedTeacher(t)}
                          style={{
                            borderBottom: '1px solid #f3f4ff',
                            cursor: 'pointer',
                            backgroundColor: selectedTeacher?.id === t.id ? '#fff9f6' : 'transparent',
                            transition: 'background 0.2s'
                          }}
                        >
                          <td style={{ padding: '14px 10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#fff3ef', color: '#fb7d5b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '0.75rem' }}>
                              {t.name?.split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2)}
                            </div>
                            <span style={{ fontWeight: '700', color: '#303972', fontSize: '0.9rem' }}>{t.name}</span>
                          </td>
                          <td style={{ padding: '14px 10px', fontSize: '0.85rem', color: '#fb7d5b', fontWeight: '600' }}>{t.designation || 'Faculty'}</td>
                          <td style={{ padding: '14px 10px', fontSize: '0.85rem', color: '#303972', fontWeight: '600' }}>{t.email}</td>
                          <td style={{ padding: '14px 10px', fontSize: '0.85rem', color: '#303972', fontWeight: '600', fontFamily: 'monospace' }}>{t.phone}</td>
                          <td style={{ padding: '14px 10px', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }} onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => setEditingTeacher(t)}
                                style={{ border: 'none', backgroundColor: '#fff3ef', color: '#fb7d5b', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}
                              >
                                <Edit size={14} />
                              </button>
                              <button
                                onClick={() => handleDeleteTeacher(t.id)}
                                style={{ border: 'none', backgroundColor: '#fdebeb', color: '#ff5b5b', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredTeachers.length === 0 && (
                    <div style={{ padding: '40px', textAlign: 'center', color: '#a0a3bd' }}>
                      <p style={{ fontWeight: '600', margin: 0 }}>No teachers found matching search queries</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Selected Teacher Details card */}
              <div>
                {selectedTeacher ? (
                  <div style={{ backgroundColor: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.02)', position: 'sticky', top: '30px' }}>

                    {/* Top cover image banner from screenshot (Royal Purple cover with Orange & Yellow Accents) */}
                    <div style={{ height: '100px', backgroundColor: '#4d44b5', position: 'relative', overflow: 'hidden' }}>
                      <div style={{ position: 'absolute', right: '-20px', top: '-10px', width: '130px', height: '130px', transform: 'rotate(25deg)', backgroundColor: '#fb7d5b', opacity: 0.85, borderRadius: '24px' }}></div>
                      <div style={{ position: 'absolute', right: '35px', top: '-25px', width: '120px', height: '120px', transform: 'rotate(15deg)', backgroundColor: '#fcc43e', borderRadius: '24px' }}></div>
                    </div>

                    {/* Profile details */}
                    <div style={{ padding: '30px', position: 'relative', marginTop: '-50px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ width: '90px', height: '90px', borderRadius: '50%', border: '4px solid white', backgroundColor: '#fb7d5b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '800', fontSize: '2rem', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', marginBottom: '12px' }}>
                        {selectedTeacher.name ? selectedTeacher.name.split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2) : 'T'}
                      </div>

                      <h3 style={{ margin: '0 0 3px 0', fontSize: '1.25rem', fontWeight: '800', color: '#303972', textAlign: 'center' }}>{selectedTeacher.name}</h3>
                      <p style={{ margin: '0 0 25px 0', fontSize: '0.85rem', color: '#fb7d5b', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{selectedTeacher.designation || 'Faculty'}</p>

                      {/* Info grid */}
                      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {[
                          { label: 'Department', value: selectedTeacher.department || 'ECE', icon: Briefcase },
                          { label: 'Official Email', value: selectedTeacher.email, icon: Mail },
                          { label: 'Personal Email', value: selectedTeacher.personal_email || '-', icon: Mail },
                          { label: 'Phone Number', value: selectedTeacher.phone || '-', icon: Phone },
                          { label: 'Cabin / Office', value: selectedTeacher.cabin || 'ECE Block', icon: MapPin },
                          { label: 'Qualifications', value: selectedTeacher.qualifications || '-', icon: GraduationCap },
                          { label: 'Specialization', value: selectedTeacher.specialization || '-', icon: Settings },
                          { label: 'Office Hours', value: selectedTeacher.office_hours || '-', icon: Calendar },
                        ].map((item, i) => {
                          const Icon = item.icon;
                          return (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid #f3f4ff' }}>
                              <div style={{ color: '#fb7d5b' }}>
                                <Icon size={18} />
                              </div>
                              <div style={{ flex: 1 }}>
                                <span style={{ fontSize: '0.75rem', color: '#a0a3bd', fontWeight: '600', display: 'block' }}>{item.label}</span>
                                <span style={{ fontSize: '0.85rem', color: '#303972', fontWeight: '700', wordBreak: 'break-all' }}>{item.value}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                    </div>
                  </div>
                ) : (
                  <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '40px', textAlign: 'center', color: '#a0a3bd', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
                    <p style={{ fontWeight: '700' }}>Select a Faculty Member to View Details</p>
                  </div>
                )}
              </div>

            </motion.div>
          )}

          {/* Notice Board Tab */}
          {activeTab === 'Notice Board' && (() => {
            const handlePostNotice = async (title, body, category, toField) => {
              if (!title.trim() || !body.trim()) return alert('Please enter both title and body!');
              try {
                const res = await fetch(`${API_URL}/api/messages`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    from: 'RMKCET Admin',
                    to: toField,
                    subject: title,
                    body: body,
                    category: category
                  })
                });
                const data = await res.json();
                if (data.success) {
                  alert(`${category} posted successfully!`);
                  fetchNotices();
                } else {
                  alert('Error: ' + data.message);
                }
              } catch (err) {
                alert('Could not reach backend to post notice.');
              }
            };

            return (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} style={{ backgroundColor: 'white', borderRadius: '24px', padding: '35px', boxShadow: '0 10px 30px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', gap: '40px' }}>
                <div>
                  <h3 style={{ margin: '0 0 5px 0', fontSize: '1.25rem', fontWeight: '800', color: '#303972' }}>Notice Board Admin Console</h3>
                  <p style={{ color: '#a0a3bd', margin: '0 0 30px 0', fontSize: '0.85rem' }}>Notice Board is synchronised globally in real-time across the college portal</p>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
                    {/* College Circular Form */}
                    <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
                      <h4 style={{ margin: '0 0 15px 0', color: '#303972', fontWeight: '800', fontSize: '1rem' }}>Post College Circular</h4>
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.target);
                        handlePostNotice(formData.get('title'), formData.get('body'), 'College Circular', 'All');
                        e.target.reset();
                      }} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <input name="title" required type="text" placeholder="Circular Title..." style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                        <textarea name="body" required placeholder="Notice Body..." style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', minHeight: '120px', boxSizing: 'border-box', fontFamily: 'inherit' }}></textarea>
                        <button type="submit" style={{ backgroundColor: '#4d44b5', color: 'white', border: 'none', padding: '12px', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}>Post Notice</button>
                      </form>
                    </div>

                    {/* Department Notice Form */}
                    <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
                      <h4 style={{ margin: '0 0 15px 0', color: '#fb7d5b', fontWeight: '800', fontSize: '1rem' }}>Inside Department Notices</h4>
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.target);
                        handlePostNotice(formData.get('title'), formData.get('body'), 'Department Notice', 'Students');
                        e.target.reset();
                      }} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <input name="title" required type="text" placeholder="ECE Notice Title..." style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                        <textarea name="body" required placeholder="Notice Body..." style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', minHeight: '120px', boxSizing: 'border-box', fontFamily: 'inherit' }}></textarea>
                        <button type="submit" style={{ backgroundColor: '#fb7d5b', color: 'white', border: 'none', padding: '12px', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}>Post ECE Notice</button>
                      </form>
                    </div>
                  </div>
                </div>

                {/* Real-time Global feed */}
                <div>
                  <h4 style={{ margin: '0 0 20px 0', color: '#303972', fontWeight: '800', fontSize: '1.1rem' }}>Live Announcements Feed</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '400px', overflowY: 'auto' }}>
                    {notices.length === 0 ? (
                      <p style={{ color: '#a0a3bd', fontStyle: 'italic' }}>No circulars posted yet.</p>
                    ) : (
                      [...notices].reverse().map((n) => (
                        <div key={n.id} style={{ padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0', backgroundColor: n.category === 'College Circular' ? '#f5f3ff' : '#fffaf8' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: '800', padding: '4px 10px', borderRadius: '30px', color: 'white', backgroundColor: n.category === 'College Circular' ? '#4d44b5' : '#fb7d5b' }}>
                              {n.category}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: '#a0a3bd', fontWeight: '600' }}>
                              {new Date(n.date).toLocaleDateString()} at {new Date(n.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <h5 style={{ margin: '0 0 5px 0', fontSize: '1rem', fontWeight: '800', color: '#303972' }}>{n.subject}</h5>
                          <p style={{ margin: '0 0 10px 0', fontSize: '0.85rem', color: '#475569', lineHeight: '1.5' }}>{n.body}</p>
                          <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#a0a3bd' }}>
                            Posted By: <strong style={{ color: '#4d44b5' }}>{n.from}</strong> ➔ Target: <strong style={{ color: '#fb7d5b' }}>{n.to}</strong>
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })()}

          {/* System Status Tab */}
          {activeTab === 'System Status' && (
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} style={{ backgroundColor: 'white', borderRadius: '24px', padding: '35px', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
              <h3 style={{ margin: '0 0 20px 0', fontSize: '1.25rem', fontWeight: '800', color: '#303972' }}>System Architecture & Status</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '25px', marginBottom: '40px' }}>
                <div style={{ padding: '20px', border: '1px solid #f3f4ff', borderRadius: '16px', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: '#a0a3bd', fontWeight: '700' }}>MONGODB STATUS</span>
                  <p style={{ margin: '5px 0 0 0', fontSize: '1.4rem', fontWeight: '800', color: '#4cbc9a' }}>CONNECTED</p>
                </div>
                <div style={{ padding: '20px', border: '1px solid #f3f4ff', borderRadius: '16px', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: '#a0a3bd', fontWeight: '700' }}>BACKEND SERVER</span>
                  <p style={{ margin: '5px 0 0 0', fontSize: '1.4rem', fontWeight: '800', color: '#4cbc9a' }}>PORT 5000 ACTIVE</p>
                </div>
                <div style={{ padding: '20px', border: '1px solid #f3f4ff', borderRadius: '16px', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: '#a0a3bd', fontWeight: '700' }}>VITE DEV SERVER</span>
                  <p style={{ margin: '5px 0 0 0', fontSize: '1.4rem', fontWeight: '800', color: '#4cbc9a' }}>PORT 5173 ACTIVE</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Activity Logs Tab */}
          {activeTab === 'Activity Logs' && (() => {
            const filteredLogs = logs.filter(log => {
              const matchesSearch = 
                (log.action || '').toLowerCase().includes(logSearchQuery.toLowerCase()) ||
                (log.target || '').toLowerCase().includes(logSearchQuery.toLowerCase()) ||
                (log.details || '').toLowerCase().includes(logSearchQuery.toLowerCase());
              
              if (logFilterType === 'all') return matchesSearch;
              if (logFilterType === 'student') return matchesSearch && (log.type === 'student' || log.type === 'marks');
              if (logFilterType === 'teacher') return matchesSearch && log.type === 'teacher';
              if (logFilterType === 'ai') return matchesSearch && log.operator.toLowerCase().includes('ai');
              return matchesSearch;
            });

            return (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '30px', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#303972' }}>Primary Database Audit & Activity Logs</h3>
                      <p style={{ margin: '3px 0 0 0', fontSize: '0.85rem', color: '#a0a3bd' }}>Real-time database operations and AI agent actions track logs</p>
                    </div>
                    
                    <button 
                      onClick={() => {
                        if (window.confirm('Clear all log history?')) {
                          setLogs([]);
                          localStorage.removeItem('admin_activity_logs');
                        }
                      }}
                      style={{ backgroundColor: '#fff3ef', color: '#fb7d5b', border: 'none', padding: '10px 20px', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '0.85rem' }}
                    >
                      Clear Log History
                    </button>
                  </div>

                  {/* Filters and Search */}
                  <div style={{ display: 'flex', gap: '20px', marginBottom: '25px', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      {[
                        { label: 'All Operations', value: 'all' },
                        { label: 'Student Records', value: 'student' },
                        { label: 'Teacher Records', value: 'teacher' },
                        { label: 'AI Operations', value: 'ai' }
                      ].map(f => (
                        <button
                          key={f.value}
                          onClick={() => setLogFilterType(f.value)}
                          style={{
                            backgroundColor: logFilterType === f.value ? '#4d44b5' : '#f3f4ff',
                            color: logFilterType === f.value ? 'white' : '#4d44b5',
                            border: 'none',
                            padding: '10px 18px',
                            borderRadius: '12px',
                            fontWeight: '700',
                            fontSize: '0.85rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#f8fafc', padding: '10px 18px', borderRadius: '12px', border: '1px solid #f3f4ff', width: '300px' }}>
                      <Search size={18} color="#a0a3bd" style={{ marginRight: '10px' }} />
                      <input 
                        type="text" 
                        placeholder="Search logs..." 
                        value={logSearchQuery}
                        onChange={(e) => setLogSearchQuery(e.target.value)}
                        style={{ border: 'none', backgroundColor: 'transparent', outline: 'none', fontSize: '0.85rem', width: '100%', color: '#303972', fontWeight: '600' }}
                      />
                    </div>
                  </div>

                  {/* Table */}
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #f3f4ff', color: '#a0a3bd', fontSize: '0.85rem', fontWeight: '700' }}>
                          <th style={{ padding: '15px', width: '180px' }}>Timestamp</th>
                          <th style={{ padding: '15px', width: '180px' }}>Action Type</th>
                          <th style={{ padding: '15px', width: '150px' }}>Operator</th>
                          <th style={{ padding: '15px', width: '180px' }}>Target Record</th>
                          <th style={{ padding: '15px' }}>Details / Changes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredLogs.length === 0 ? (
                          <tr>
                            <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#a0a3bd', fontSize: '0.9rem', fontWeight: '600' }}>
                              No activity logs match the selected filter.
                            </td>
                          </tr>
                        ) : (
                          filteredLogs.map(log => (
                            <tr key={log.id} style={{ borderBottom: '1px solid #f3f4ff', fontSize: '0.9rem', color: '#303972' }}>
                              <td style={{ padding: '15px', color: '#a0a3bd', fontWeight: '600', fontSize: '0.8rem' }}>
                                {new Date(log.timestamp).toLocaleString()}
                              </td>
                              <td style={{ padding: '15px' }}>
                                <span style={{ backgroundColor: `${log.color}15`, color: log.color, padding: '5px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', border: `1px solid ${log.color}30`, display: 'inline-block' }}>
                                  {log.action}
                                </span>
                              </td>
                              <td style={{ padding: '15px', fontWeight: '700', fontSize: '0.85rem' }}>
                                {log.operator}
                              </td>
                              <td style={{ padding: '15px', color: '#4d44b5', fontWeight: '700' }}>
                                {log.target}
                              </td>
                              <td style={{ padding: '15px', color: '#4e5d78', fontWeight: '600' }}>
                                {log.details}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            );
          })()}

        </div>

      </div>

      {/* MODAL: Register Student */}
      <AnimatePresence>
        {isCreatingStudent && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(48, 57, 114, 0.4)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              style={{ backgroundColor: 'white', borderRadius: '24px', padding: '35px', width: '100%', maxWidth: '600px', boxSizing: 'border-box', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}
            >
              <button onClick={() => setIsCreatingStudent(false)} style={{ position: 'absolute', top: '20px', right: '20px', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: '#a0a3bd' }}>
                <X size={24} />
              </button>

              <h3 style={{ margin: '0 0 25px 0', fontSize: '1.5rem', fontWeight: '800', color: '#303972' }}>Register New Student</h3>

              <form onSubmit={handleCreateStudent} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Full Name *</label>
                  <input type="text" name="name" required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Register Number *</label>
                  <input type="text" name="reg_no" required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Section *</label>
                  <select name="section" style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }}>
                    <option value="ECE - A">ECE - A</option>
                    <option value="ECE - B">ECE - B</option>
                    <option value="ECE - C">ECE - C</option>
                  </select>
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Official Email *</label>
                  <input type="email" name="email" required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>CGPA</label>
                  <input type="number" step="0.01" name="cgpa" defaultValue="0.0" style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Gender</label>
                  <select name="gender" style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }}>
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                  </select>
                </div>

                <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '10px' }}>
                  <button type="button" onClick={() => setIsCreatingStudent(false)} style={{ backgroundColor: '#f3f4ff', color: '#4d44b5', border: 'none', padding: '12px 25px', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ backgroundColor: '#4d44b5', color: 'white', border: 'none', padding: '12px 30px', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}>Register</button>
                </div>

              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL: Register Teacher */}
      <AnimatePresence>
        {isCreatingTeacher && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(48, 57, 114, 0.4)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              style={{ backgroundColor: 'white', borderRadius: '24px', padding: '35px', width: '100%', maxWidth: '600px', boxSizing: 'border-box', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}
            >
              <button onClick={() => setIsCreatingTeacher(false)} style={{ position: 'absolute', top: '20px', right: '20px', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: '#a0a3bd' }}>
                <X size={24} />
              </button>

              <h3 style={{ margin: '0 0 25px 0', fontSize: '1.5rem', fontWeight: '800', color: '#303972' }}>Register New Teacher</h3>

              <form onSubmit={handleCreateTeacher} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Full Name *</label>
                  <input type="text" name="name" required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Official Email *</label>
                  <input type="email" name="email" required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Phone Number *</label>
                  <input type="text" name="phone" required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Designation</label>
                  <select name="designation" style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }}>
                    <option value="Assistant Professor">Assistant Professor</option>
                    <option value="Associate Professor">Associate Professor</option>
                    <option value="Professor">Professor</option>
                    <option value="HOD-ECE">HOD-ECE</option>
                  </select>
                </div>

                <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '10px' }}>
                  <button type="button" onClick={() => setIsCreatingTeacher(false)} style={{ backgroundColor: '#f3f4ff', color: '#fb7d5b', border: 'none', padding: '12px 25px', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ backgroundColor: '#fb7d5b', color: 'white', border: 'none', padding: '12px 30px', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}>Register</button>
                </div>

              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL: Edit Student */}
      <AnimatePresence>
        {editingStudent && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(48, 57, 114, 0.4)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              style={{ backgroundColor: 'white', borderRadius: '24px', padding: '35px', width: '100%', maxWidth: '600px', boxSizing: 'border-box', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}
            >
              <button onClick={() => setEditingStudent(null)} style={{ position: 'absolute', top: '20px', right: '20px', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: '#a0a3bd' }}>
                <X size={24} />
              </button>

              <h3 style={{ margin: '0 0 25px 0', fontSize: '1.5rem', fontWeight: '800', color: '#303972' }}>Edit Student Details</h3>

              <form onSubmit={handleUpdateStudent} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Full Name *</label>
                  <input type="text" value={editingStudent.name} onChange={e => setEditingStudent({ ...editingStudent, name: e.target.value })} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Register Number *</label>
                  <input type="text" value={editingStudent.reg_no} onChange={e => setEditingStudent({ ...editingStudent, reg_no: e.target.value })} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Section *</label>
                  <select value={editingStudent.section} onChange={e => setEditingStudent({ ...editingStudent, section: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }}>
                    <option value="ECE - A">ECE - A</option>
                    <option value="ECE - B">ECE - B</option>
                    <option value="ECE - C">ECE - C</option>
                  </select>
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Official Email *</label>
                  <input type="email" value={editingStudent.email} onChange={e => setEditingStudent({ ...editingStudent, email: e.target.value })} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Personal Email</label>
                  <input type="email" value={editingStudent.personal_email || ''} onChange={e => setEditingStudent({ ...editingStudent, personal_email: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Counselor</label>
                  <input type="text" value={editingStudent.counselor || ''} onChange={e => setEditingStudent({ ...editingStudent, counselor: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>WhatsApp</label>
                  <input type="text" value={editingStudent.whatsapp || ''} onChange={e => setEditingStudent({ ...editingStudent, whatsapp: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>CGPA (upto 6th)</label>
                  <input type="number" step="0.01" value={editingStudent.cgpa_upto_6th || 0.0} onChange={e => setEditingStudent({ ...editingStudent, cgpa_upto_6th: parseFloat(e.target.value || '0') })} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Address</label>
                  <input type="text" value={editingStudent.address || ''} onChange={e => setEditingStudent({ ...editingStudent, address: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '10px' }}>
                  <button type="button" onClick={() => setEditingStudent(null)} style={{ backgroundColor: '#f3f4ff', color: '#4d44b5', border: 'none', padding: '12px 25px', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ backgroundColor: '#4d44b5', color: 'white', border: 'none', padding: '12px 30px', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}>Save Changes</button>
                </div>

              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL: Edit Teacher */}
      <AnimatePresence>
        {editingTeacher && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(48, 57, 114, 0.4)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              style={{ backgroundColor: 'white', borderRadius: '24px', padding: '35px', width: '100%', maxWidth: '600px', boxSizing: 'border-box', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}
            >
              <button onClick={() => setEditingTeacher(null)} style={{ position: 'absolute', top: '20px', right: '20px', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: '#a0a3bd' }}>
                <X size={24} />
              </button>

              <h3 style={{ margin: '0 0 25px 0', fontSize: '1.5rem', fontWeight: '800', color: '#303972' }}>Edit Faculty Details</h3>

              <form onSubmit={handleUpdateTeacher} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Full Name *</label>
                  <input type="text" value={editingTeacher.name} onChange={e => setEditingTeacher({ ...editingTeacher, name: e.target.value })} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Official Email *</label>
                  <input type="email" value={editingTeacher.email} onChange={e => setEditingTeacher({ ...editingTeacher, email: e.target.value })} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Phone Number *</label>
                  <input type="text" value={editingTeacher.phone} onChange={e => setEditingTeacher({ ...editingTeacher, phone: e.target.value })} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Designation</label>
                  <select value={editingTeacher.designation} onChange={e => setEditingTeacher({ ...editingTeacher, designation: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }}>
                    <option value="Assistant Professor">Assistant Professor</option>
                    <option value="Associate Professor">Associate Professor</option>
                    <option value="Professor">Professor</option>
                    <option value="HOD-ECE">HOD-ECE</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Cabin Number</label>
                  <input type="text" value={editingTeacher.cabin || ''} onChange={e => setEditingTeacher({ ...editingTeacher, cabin: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Qualifications</label>
                  <input type="text" value={editingTeacher.qualifications || ''} onChange={e => setEditingTeacher({ ...editingTeacher, qualifications: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Area of Specialization</label>
                  <input type="text" value={editingTeacher.specialization || ''} onChange={e => setEditingTeacher({ ...editingTeacher, specialization: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '700', color: '#303972' }}>Office Hours</label>
                  <input type="text" value={editingTeacher.office_hours || ''} onChange={e => setEditingTeacher({ ...editingTeacher, office_hours: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>

                <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '10px' }}>
                  <button type="button" onClick={() => setEditingTeacher(null)} style={{ backgroundColor: '#f3f4ff', color: '#fb7d5b', border: 'none', padding: '12px 25px', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ backgroundColor: '#fb7d5b', color: 'white', border: 'none', padding: '12px 30px', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}>Save Changes</button>
                </div>

              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default AdminDashboard;
