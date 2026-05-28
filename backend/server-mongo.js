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

// Bypass strict Home WiFi DNS blockers by using the classic explicit connection string
const MONGO_URI = "mongodb://RMKCET:Rmkcet%401128@ac-hiuflxb-shard-00-00.mkzzbel.mongodb.net:27017,ac-hiuflxb-shard-00-01.mkzzbel.mongodb.net:27017,ac-hiuflxb-shard-00-02.mkzzbel.mongodb.net:27017/college_chatbot?ssl=true&replicaSet=atlas-hiuflxb-shard-0&authSource=admin&retryWrites=true&w=majority&appName=RMKCET";

// Force IPv4 because Node.js 24 on Windows has known bugs with IPv6 DNS resolution
mongoose.connect(MONGO_URI, { family: 4, serverSelectionTimeoutMS: 5000 })
  .then(() => console.log('\n✅ Successfully connected to MongoDB Atlas!'))
  .catch(err => console.error('\n❌ MongoDB Connection Error:', err));

// ============ MONGOOSE MODELS ============
// We use strict: false to allow flexible document fields just like your JSON files
const Student = mongoose.model('Student', new mongoose.Schema({}, { strict: false }));
const Teacher = mongoose.model('Teacher', new mongoose.Schema({}, { strict: false }));
const AppMessage = mongoose.model('Message', new mongoose.Schema({}, { strict: false }));

// ============ DATABASE SEEDING ============
// Automatically migrate data from your local JSON files to MongoDB if the database is empty
async function seedDatabase() {
  try {
    const studentCount = await Student.countDocuments();
    if (studentCount === 0) {
      console.log('Migrating students from JSON to MongoDB...');
      const localStudents = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'students.json'), 'utf-8'));
      await Student.insertMany(localStudents);
    }
    
    const teacherCount = await Teacher.countDocuments();
    if (teacherCount === 0) {
      console.log('Migrating teachers from JSON to MongoDB...');
      const localTeachers = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'teachers.json'), 'utf-8'));
      await Teacher.insertMany(localTeachers);
    }

    const messageCount = await AppMessage.countDocuments();
    if (messageCount === 0) {
      console.log('Migrating messages from JSON to MongoDB...');
      let localMessages = [];
      try {
        localMessages = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'messages.json'), 'utf-8'));
        if (localMessages.length > 0) await AppMessage.insertMany(localMessages);
      } catch (e) {}
    }
    console.log('📚 Database is ready and synced!');
  } catch (err) {
    console.error('Error seeding database:', err);
  }
}
seedDatabase();


// ============ LOGIN API ============
app.post('/api/login', async (req, res) => {
  const { email, password, role } = req.body;

  try {
    if (role === 'student') {
      // Use regex for case-insensitive email match
      const student = await Student.findOne({ email: new RegExp('^' + email + '$', 'i'), password });
      if (student) {
        const safeData = student.toObject();
        delete safeData.password;
        return res.json({ success: true, user: safeData });
      }
    } else if (role === 'teacher') {
      const teacher = await Teacher.findOne({ email: new RegExp('^' + email + '$', 'i'), password });
      if (teacher) {
        const safeData = teacher.toObject();
        delete safeData.password;
        return res.json({ success: true, user: safeData });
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
  const student = await Student.findOne({ id: req.params.id });
  if (student) {
    const safeData = student.toObject();
    delete safeData.password;
    return res.json(safeData);
  }
  return res.status(404).json({ message: 'Student not found' });
});

// ============ UPDATE STUDENT MARKS ============
app.post('/api/student/:id/marks', async (req, res) => {
  const { id } = req.params;
  const { test_marks } = req.body;

  const student = await Student.findOne({ id });
  if (student) {
    const currentMarks = student.test_marks || {
      unit_test_1: '-', unit_test_2: '-', internal_test_1: '-', internal_test_2: '-', model_exam: '-'
    };
    
    student.set('test_marks', { ...currentMarks, ...test_marks });
    await student.save();

    return res.json({ success: true, message: 'Marks updated successfully in MongoDB', student });
  }
  return res.status(404).json({ success: false, message: 'Student not found' });
});

// ============ GET ALL STUDENTS ============
app.get('/api/students', async (req, res) => {
  const students = await Student.find({}, { password: 0 }); // exclude password
  return res.json(students);
});

// ============ GET ALL TEACHERS ============
app.get('/api/teachers', async (req, res) => {
  const teachers = await Teacher.find({}, { password: 0 });
  return res.json(teachers);
});

// ============ SEARCH STUDENTS ============
app.get('/api/students/search', async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.json([]);
  
  // Search across name, reg_no, email using MongoDB regex
  const regex = new RegExp(q, 'i');
  const students = await Student.find({
    $or: [
      { name: regex },
      { reg_no: regex },
      { email: regex }
    ]
  }, { password: 0 });
  
  return res.json(students);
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

  await Student.create(studentObj);
  return res.json({ success: true, message: 'Student created in MongoDB', student: studentObj });
});

// ============ ADMIN: UPDATE STUDENT ============
app.post('/api/admin/student/update', async (req, res) => {
  const updatedData = req.body;
  const student = await Student.findOneAndUpdate({ id: updatedData.id }, { $set: updatedData }, { new: true });
  
  if (student) {
    return res.json({ success: true, message: 'Student updated in MongoDB', student });
  }
  return res.status(404).json({ success: false, message: 'Student not found' });
});

// ============ ADMIN: DELETE STUDENT ============
app.post('/api/admin/student/delete', async (req, res) => {
  const result = await Student.deleteOne({ id: req.body.id });
  if (result.deletedCount > 0) {
    return res.json({ success: true, message: 'Student deleted from MongoDB' });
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
  await Teacher.create(teacherObj);
  return res.json({ success: true, message: 'Teacher created in MongoDB', teacher: teacherObj });
});

// ============ ADMIN: UPDATE & DELETE TEACHER ============
app.post('/api/admin/teacher/update', async (req, res) => {
  const updatedData = req.body;
  const teacher = await Teacher.findOneAndUpdate({ id: updatedData.id }, { $set: updatedData }, { new: true });
  if (teacher) return res.json({ success: true, message: 'Teacher updated', teacher });
  return res.status(404).json({ success: false, message: 'Teacher not found' });
});

app.post('/api/admin/teacher/delete', async (req, res) => {
  const result = await Teacher.deleteOne({ id: req.body.id });
  if (result.deletedCount > 0) return res.json({ success: true, message: 'Teacher deleted' });
  return res.status(404).json({ success: false, message: 'Teacher not found' });
});

// ============ MESSAGING SYSTEM ============
app.get('/api/messages', async (req, res) => {
  const messages = await AppMessage.find();
  res.json(messages);
});

app.post('/api/messages', async (req, res) => {
  const newMsg = { id: `msg_${Date.now()}`, date: new Date().toISOString(), category: 'General Announcement', ...req.body };
  await AppMessage.create(newMsg);
  res.json({ success: true, message: 'Announcement posted to MongoDB!', data: newMsg });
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

  // Fetch real-time data from MongoDB for the AI Context
  const allStudents = await Student.find({}, { password: 0 });
  const allTeachers = await Teacher.find({}, { password: 0 });
  
  const systemContext = `
You are the RMKCET ECE Department AI Oracle. You have real-time access to the MongoDB databases:
STUDENT DATABASE: ${JSON.stringify(allStudents.map(s => ({ id: s.id, name: s.name, reg_no: s.reg_no, counselor: s.counselor, cgpa: s.cgpa_upto_6th, test_marks: s.test_marks || {} })))}
FACULTY DATABASE: ${JSON.stringify(allTeachers.map(t => ({ id: t.id, name: t.name, email: t.email, cabin: t.cabin })))}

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

  // Execute MongoDB Actions if AI requested them
  if (rawReply.includes('---DB_ACTION_JSON---')) {
    const parts = rawReply.split('---DB_ACTION_JSON---');
    finalReply = parts[0].trim();
    try {
      const actionJson = JSON.parse(parts[1].trim());
      const { action, params } = actionJson;
      
      if (action === 'marks_update') {
        const student = await Student.findOne({ id: params.id });
        if (student) {
          student.set(`test_marks.${params.test_field}`, params.score);
          await student.save();
          dbStatus = ` (MongoDB Updated: marks for ${student.name})`;
        }
      } else if (action === 'student_update') {
        await Student.updateOne({ id: params.id }, { $set: { [params.field]: params.value } });
        dbStatus = ` (MongoDB Updated: student details)`;
      } else if (action === 'student_create') {
        await Student.create({ id: `STU${Date.now()}`, role: 'student', password: String(params.reg_no), ...params });
        dbStatus = ` (MongoDB Inserted: new student)`;
      }
    } catch(e) { console.error('Failed to parse/execute MongoDB action:', e); }
  }

  return res.json({ success: true, reply: finalReply + dbStatus });
});

// Conditionally listen if not on Vercel, and export app for Vercel
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`\n🚀 MongoDB Backend server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
