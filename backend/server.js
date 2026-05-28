const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Manually load environmental variables from backend/.env if it exists
try {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach(line => {
      const parts = line.split('=');
      if (parts.length >= 2) {
        const key = parts[0].trim();
        const val = parts.slice(1).join('=').trim().replace(/^['"]|['"]$/g, '');
        if (key) process.env[key] = val;
      }
    });
  }
} catch (e) {
  console.error('Error loading .env file:', e);
}

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Load local backup databases (used for offline development / blocked ports fallback)
const localStudents = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'students.json'), 'utf-8'));
const localTeachers = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'teachers.json'), 'utf-8'));
let localMessages = [];
try {
  localMessages = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'messages.json'), 'utf-8'));
} catch (e) {}

// MongoDB Configuration
const MONGO_URI = "mongodb://RMKCET:Rmkcet%401128@ac-hiuflxb-shard-00-00.mkzzbel.mongodb.net:27017,ac-hiuflxb-shard-00-01.mkzzbel.mongodb.net:27017,ac-hiuflxb-shard-00-02.mkzzbel.mongodb.net:27017/college_chatbot?ssl=true&replicaSet=atlas-hiuflxb-shard-0&authSource=admin&retryWrites=true&w=majority&appName=RMKCET";

let isMongoActive = false;

// We use strict: false to allow flexible document fields just like your JSON files
const Student = mongoose.model('Student', new mongoose.Schema({}, { strict: false }));
const Teacher = mongoose.model('Teacher', new mongoose.Schema({}, { strict: false }));
const AppMessage = mongoose.model('Message', new mongoose.Schema({}, { strict: false }));

// Connect to MongoDB Atlas (Timeout quickly in local dev if ports are blocked)
async function connectDatabase() {
  const isProduction = process.env.NODE_ENV === 'production';
  const timeoutMs = isProduction ? 15000 : 2500; // short timeout locally for blocked ISP ports

  console.log(`Connecting to MongoDB Atlas... (Timeout: ${timeoutMs}ms)`);
  try {
    await mongoose.connect(MONGO_URI, { 
      family: 4, 
      serverSelectionTimeoutMS: timeoutMs 
    });
    isMongoActive = true;
    console.log('✅ Connected to MongoDB Atlas Cluster!');
    
    // Seed Database if empty
    const studentCount = await Student.countDocuments();
    if (studentCount === 0) {
      console.log('Migrating students from JSON to MongoDB...');
      await Student.insertMany(localStudents);
    }
    
    const teacherCount = await Teacher.countDocuments();
    if (teacherCount === 0) {
      console.log('Migrating teachers from JSON to MongoDB...');
      await Teacher.insertMany(localTeachers);
    }

    const messageCount = await AppMessage.countDocuments();
    if (messageCount === 0 && localMessages.length > 0) {
      console.log('Migrating messages from JSON to MongoDB...');
      await AppMessage.insertMany(localMessages);
    }
    console.log('📚 MongoDB Database is synced and fully active!');
  } catch (err) {
    if (isProduction) {
      console.error('❌ Critical MongoDB Error in Production:', err);
    } else {
      console.log('\n⚠️  MongoDB port 27017 is BLOCKED on this network (Airtel Broadband restriction).');
      console.log('⚙️  Activated: Local JSON Database Fallback Engine.');
    }
  }
}
connectDatabase();

// ============ UTILITIES ============
// Dynamically retrieve database records depending on connection status
async function getStudents() {
  if (isMongoActive) return await Student.find({});
  return localStudents;
}

async function getTeachers() {
  if (isMongoActive) return await Teacher.find({});
  return localTeachers;
}

async function getMessages() {
  if (isMongoActive) return await AppMessage.find({});
  return localMessages;
}

// ============ LOGIN API ============
app.post('/api/login', async (req, res) => {
  const { email, password, role } = req.body;

  try {
    if (role === 'student') {
      if (isMongoActive) {
        const student = await Student.findOne({ email: new RegExp('^' + email + '$', 'i'), password });
        if (student) {
          const safeData = student.toObject();
          delete safeData.password;
          return res.json({ success: true, user: safeData });
        }
      } else {
        const student = localStudents.find(s => s.email.toLowerCase() === email.toLowerCase() && s.password === password);
        if (student) {
          const { password: pw, ...safeData } = student;
          return res.json({ success: true, user: safeData });
        }
      }
    } else if (role === 'teacher') {
      if (isMongoActive) {
        const teacher = await Teacher.findOne({ email: new RegExp('^' + email + '$', 'i'), password });
        if (teacher) {
          const safeData = teacher.toObject();
          delete safeData.password;
          return res.json({ success: true, user: safeData });
        }
      } else {
        const teacher = localTeachers.find(t => t.email.toLowerCase() === email.toLowerCase() && t.password === password);
        if (teacher) {
          const { password: pw, ...safeData } = teacher;
          return res.json({ success: true, user: safeData });
        }
      }
    } else if (role === 'admin') {
      if (email === 'admin' && password === 'admin') {
        return res.json({ success: true, user: { name: 'Super Admin', role: 'admin' } });
      }
    }
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ============ GET STUDENT DATA ============
app.get('/api/student/:id', async (req, res) => {
  const { id } = req.params;
  if (isMongoActive) {
    const student = await Student.findOne({ id });
    if (student) {
      const safeData = student.toObject();
      delete safeData.password;
      return res.json(safeData);
    }
  } else {
    const student = localStudents.find(s => s.id === id);
    if (student) {
      const { password, ...safeData } = student;
      return res.json(safeData);
    }
  }
  return res.status(404).json({ message: 'Student not found' });
});

// ============ UPDATE STUDENT MARKS ============
app.post('/api/student/:id/marks', async (req, res) => {
  const { id } = req.params;
  const { test_marks } = req.body;

  if (isMongoActive) {
    const student = await Student.findOne({ id });
    if (student) {
      const currentMarks = student.test_marks || {
        unit_test_1: '-', unit_test_2: '-', internal_test_1: '-', internal_test_2: '-', model_exam: '-'
      };
      student.set('test_marks', { ...currentMarks, ...test_marks });
      await student.save();
      return res.json({ success: true, message: 'Marks updated in MongoDB', student });
    }
  } else {
    const idx = localStudents.findIndex(s => s.id === id);
    if (idx !== -1) {
      localStudents[idx].test_marks = {
        unit_test_1: '-', unit_test_2: '-', internal_test_1: '-', internal_test_2: '-', model_exam: '-',
        ...(localStudents[idx].test_marks || {}),
        ...test_marks
      };
      fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(localStudents, null, 2));
      return res.json({ success: true, message: 'Marks updated in local files', student: localStudents[idx] });
    }
  }
  return res.status(404).json({ success: false, message: 'Student not found' });
});

// ============ GET ALL STUDENTS ============
app.get('/api/students', async (req, res) => {
  if (isMongoActive) {
    const students = await Student.find({}, { password: 0 });
    return res.json(students);
  } else {
    const list = localStudents.map(({ password, ...rest }) => rest);
    return res.json(list);
  }
});

// ============ GET ALL TEACHERS ============
app.get('/api/teachers', async (req, res) => {
  if (isMongoActive) {
    const teachers = await Teacher.find({}, { password: 0 });
    return res.json(teachers);
  } else {
    const list = localTeachers.map(({ password, ...rest }) => rest);
    return res.json(list);
  }
});

// ============ SEARCH STUDENTS ============
app.get('/api/students/search', async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.json([]);
  
  if (isMongoActive) {
    const regex = new RegExp(q, 'i');
    const students = await Student.find({
      $or: [ { name: regex }, { reg_no: regex }, { email: regex } ]
    }, { password: 0 });
    return res.json(students);
  } else {
    const results = localStudents
      .filter(s => 
        s.name.toLowerCase().includes(q.toLowerCase()) || 
        String(s.reg_no).includes(q) ||
        s.email.toLowerCase().includes(q.toLowerCase())
      )
      .map(({ password, ...rest }) => rest);
    return res.json(results);
  }
});

// ============ ADMIN: CREATE STUDENT ============
app.post('/api/admin/student/create', async (req, res) => {
  const newStudent = req.body;
  if (!newStudent.name || !newStudent.reg_no || !newStudent.email) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  const studentObj = {
    id: `STU${Date.now()}`,
    password: String(newStudent.reg_no),
    cgpa_upto_6th: 0.0,
    current_arrears: 0,
    history_of_arrears: 0,
    marks_10th: 0,
    marks_12th: 0,
    photo: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(newStudent.name)}`,
    ...newStudent
  };

  if (isMongoActive) {
    await Student.create(studentObj);
  } else {
    localStudents.push(studentObj);
    fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(localStudents, null, 2));
  }

  return res.json({ success: true, message: 'Student created successfully', student: studentObj });
});

// ============ ADMIN: UPDATE STUDENT ============
app.post('/api/admin/student/update', async (req, res) => {
  const updatedData = req.body;

  if (isMongoActive) {
    const student = await Student.findOneAndUpdate({ id: updatedData.id }, { $set: updatedData }, { new: true });
    if (student) return res.json({ success: true, message: 'Student updated in MongoDB', student });
  } else {
    const idx = localStudents.findIndex(s => s.id === updatedData.id);
    if (idx !== -1) {
      localStudents[idx] = { ...localStudents[idx], ...updatedData };
      fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(localStudents, null, 2));
      return res.json({ success: true, message: 'Student updated in local files', student: localStudents[idx] });
    }
  }
  return res.status(404).json({ success: false, message: 'Student not found' });
});

// ============ ADMIN: DELETE STUDENT ============
app.post('/api/admin/student/delete', async (req, res) => {
  const { id } = req.body;
  if (isMongoActive) {
    const result = await Student.deleteOne({ id });
    if (result.deletedCount > 0) return res.json({ success: true, message: 'Student deleted from MongoDB' });
  } else {
    const idx = localStudents.findIndex(s => s.id === id);
    if (idx !== -1) {
      localStudents.splice(idx, 1);
      fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(localStudents, null, 2));
      return res.json({ success: true, message: 'Student deleted from local files' });
    }
  }
  return res.status(404).json({ success: false, message: 'Student not found' });
});

// ============ ADMIN: CREATE TEACHER ============
app.post('/api/admin/teacher/create', async (req, res) => {
  const newTeacher = req.body;
  const teacherObj = {
    id: `TCH${Date.now()}`,
    password: String(newTeacher.phone),
    role: 'teacher',
    designation: 'Assistant Professor',
    department: 'Electronics & Communication Engineering',
    courses: 4,
    students: 121,
    ...newTeacher
  };

  if (isMongoActive) {
    await Teacher.create(teacherObj);
  } else {
    localTeachers.push(teacherObj);
    fs.writeFileSync(path.join(__dirname, 'data', 'teachers.json'), JSON.stringify(localTeachers, null, 2));
  }
  return res.json({ success: true, message: 'Teacher created successfully', teacher: teacherObj });
});

// ============ ADMIN: UPDATE & DELETE TEACHER ============
app.post('/api/admin/teacher/update', async (req, res) => {
  const updatedData = req.body;
  if (isMongoActive) {
    const teacher = await Teacher.findOneAndUpdate({ id: updatedData.id }, { $set: updatedData }, { new: true });
    if (teacher) return res.json({ success: true, message: 'Teacher updated', teacher });
  } else {
    const idx = localTeachers.findIndex(t => t.id === updatedData.id);
    if (idx !== -1) {
      localTeachers[idx] = { ...localTeachers[idx], ...updatedData };
      fs.writeFileSync(path.join(__dirname, 'data', 'teachers.json'), JSON.stringify(localTeachers, null, 2));
      return res.json({ success: true, message: 'Teacher updated in local files', teacher: localTeachers[idx] });
    }
  }
  return res.status(404).json({ success: false, message: 'Teacher not found' });
});

app.post('/api/admin/teacher/delete', async (req, res) => {
  const { id } = req.body;
  if (isMongoActive) {
    const result = await Teacher.deleteOne({ id });
    if (result.deletedCount > 0) return res.json({ success: true, message: 'Teacher deleted' });
  } else {
    const idx = localTeachers.findIndex(t => t.id === id);
    if (idx !== -1) {
      localTeachers.splice(idx, 1);
      fs.writeFileSync(path.join(__dirname, 'data', 'teachers.json'), JSON.stringify(localTeachers, null, 2));
      return res.json({ success: true, message: 'Teacher deleted from local files' });
    }
  }
  return res.status(404).json({ success: false, message: 'Teacher not found' });
});

// ============ MESSAGING SYSTEM ============
app.get('/api/messages', async (req, res) => {
  const list = await getMessages();
  res.json(list);
});

app.post('/api/messages', async (req, res) => {
  const newMsg = { id: `msg_${Date.now()}`, date: new Date().toISOString(), category: 'General Announcement', ...req.body };
  if (isMongoActive) {
    await AppMessage.create(newMsg);
  } else {
    localMessages.push(newMsg);
    fs.writeFileSync(path.join(__dirname, 'data', 'messages.json'), JSON.stringify(localMessages, null, 2));
  }
  res.json({ success: true, message: 'Announcement posted successfully!', data: newMsg });
});

// ============ AI AGENT: CHAT & MONGODB ORCHESTRATION ============
app.post('/api/chat', async (req, res) => {
  const { message, history } = req.body;
  const openRouterKey = process.env.OPENROUTER_API_KEY;

  if (!openRouterKey) {
    console.error('Error: OPENROUTER_API_KEY is not defined in the environment!');
    return res.json({
      success: true,
      reply: "⚠️ **System Error:** The AI Chatbot's OpenRouter API Key is not configured. Please set `OPENROUTER_API_KEY` in your environment variables.",
      apiUsed: 'System Configuration'
    });
  }

  if (!message) return res.status(400).json({ success: false, message: 'Message is required' });

  // Fetch dynamic context from active engine
  const activeStudents = await getStudents();
  const activeTeachers = await getTeachers();
  
  const systemContext = `
You are the RMKCET ECE Department AI Oracle. You have real-time access to the ${isMongoActive ? 'MongoDB' : 'local file system'} database:
STUDENT DATABASE: ${JSON.stringify(activeStudents.map(s => ({ id: s.id, name: s.name, reg_no: s.reg_no, counselor: s.counselor, cgpa: s.cgpa_upto_6th, test_marks: s.test_marks || {} })))}
FACULTY DATABASE: ${JSON.stringify(activeTeachers.map(t => ({ id: t.id, name: t.name, email: t.email, cabin: t.cabin })))}

INSTRUCTIONS:
1. Answer naturally.
2. If asked to update/create/delete, append a JSON block at the end:
---DB_ACTION_JSON---
{ "action": "marks_update|student_update|student_create", "params": { ... } }

USER QUESTION: "${message}"
`;

  let responseData = null;
  try {
    const aiRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${openRouterKey}` },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          { role: "system", content: systemContext },
          ...(history || []).filter(m => m.text).map(m => ({ role: m.isBot ? "assistant" : "user", content: m.text })),
          { role: "user", content: message }
        ]
      })
    });
    responseData = await aiRes.json();
  } catch (e) {
    console.error(`AI Fetch error:`, e);
  }

  if (!responseData || !responseData.choices) {
    return res.json({ success: true, reply: `❌ **AI Error:** "${responseData?.error?.message || 'Failed'}"` });
  }

  const rawReply = responseData.choices[0].message.content;
  let finalReply = rawReply;
  let dbStatus = '';

  // Execute Actions if AI requested them
  if (rawReply.includes('---DB_ACTION_JSON---')) {
    const parts = rawReply.split('---DB_ACTION_JSON---');
    finalReply = parts[0].trim();
    try {
      const actionJson = JSON.parse(parts[1].trim());
      const { action, params } = actionJson;
      
      if (action === 'marks_update') {
        if (isMongoActive) {
          const student = await Student.findOne({ id: params.id });
          if (student) {
            student.set(`test_marks.${params.test_field}`, params.score);
            await student.save();
            dbStatus = ` (MongoDB Updated: marks for ${student.name})`;
          }
        } else {
          const idx = localStudents.findIndex(s => s.id === params.id);
          if (idx !== -1) {
            localStudents[idx].test_marks = { ...(localStudents[idx].test_marks || {}), [params.test_field]: params.score };
            fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(localStudents, null, 2));
            dbStatus = ` (Local Database Updated: marks for ${localStudents[idx].name})`;
          }
        }
      } else if (action === 'student_update') {
        if (isMongoActive) {
          await Student.updateOne({ id: params.id }, { $set: { [params.field]: params.value } });
          dbStatus = ` (MongoDB Updated: student details)`;
        } else {
          const idx = localStudents.findIndex(s => s.id === params.id);
          if (idx !== -1) {
            localStudents[idx][params.field] = params.value;
            fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(localStudents, null, 2));
            dbStatus = ` (Local Database Updated: student details)`;
          }
        }
      } else if (action === 'student_create') {
        const studentObj = { id: `STU${Date.now()}`, role: 'student', password: String(params.reg_no), ...params };
        if (isMongoActive) {
          await Student.create(studentObj);
          dbStatus = ` (MongoDB Inserted: new student)`;
        } else {
          localStudents.push(studentObj);
          fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(localStudents, null, 2));
          dbStatus = ` (Local Database Inserted: new student)`;
        }
      }
    } catch(e) { console.error('Failed to parse/execute action:', e); }
  }

  return res.json({ success: true, reply: finalReply + dbStatus });
});

// Conditionally listen if not on Vercel, and export app for Vercel
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`\n🚀 Hybrid database backend server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
