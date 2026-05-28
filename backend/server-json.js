const express = require('express');
const cors = require('cors');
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

// Allow frontend to talk to backend
app.use(cors());
app.use(express.json());

// Load all student data
const students = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data', 'students.json'), 'utf-8')
);

// Load all teacher data
const teachers = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data', 'teachers.json'), 'utf-8')
);

console.log(`📚 Loaded ${students.length} student records`);
console.log(`🧑‍🏫 Loaded ${teachers.length} teacher records`);

// ============ LOGIN API ============
// Student sends email + password, we check if it matches
app.post('/api/login', (req, res) => {
  const { email, password, role } = req.body;

  if (role === 'student') {
    const student = students.find(
      s => s.email.toLowerCase() === email.toLowerCase() && s.password === password
    );

    if (student) {
      // Send back student data (without password)
      const { password: pw, ...safeData } = student;
      return res.json({ success: true, user: safeData });
    } else {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  }

  // Teacher login
  if (role === 'teacher') {
    const teacher = teachers.find(
      t => t.email.toLowerCase() === email.toLowerCase() && t.password === password
    );

    if (teacher) {
      // Send back teacher data (without password)
      const { password: pw, ...safeData } = teacher;
      return res.json({ success: true, user: safeData });
    } else {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  }

  // Admin login
  if (role === 'admin') {
    if (email === 'admin' && password === 'admin') {
      return res.json({
        success: true,
        user: { name: 'Super Admin', role: 'admin' }
      });
    } else {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }
  }

  return res.status(401).json({ success: false, message: 'Invalid credentials' });
});

// ============ GET STUDENT DATA ============
app.get('/api/student/:id', (req, res) => {
  const student = students.find(s => s.id === req.params.id);
  if (student) {
    const { password, ...safeData } = student;
    return res.json(safeData);
  }
  return res.status(404).json({ message: 'Student not found' });
});

// ============ UPDATE STUDENT MARKS (for teachers) ============
app.post('/api/student/:id/marks', (req, res) => {
  const { id } = req.params;
  const { test_marks } = req.body;

  const idx = students.findIndex(s => s.id === id);
  if (idx !== -1) {
    students[idx].test_marks = {
      unit_test_1: '-',
      unit_test_2: '-',
      internal_test_1: '-',
      internal_test_2: '-',
      model_exam: '-',
      ...(students[idx].test_marks || {}),
      ...test_marks
    };

    // Save to students.json
    fs.writeFileSync(
      path.join(__dirname, 'data', 'students.json'),
      JSON.stringify(students, null, 2)
    );

    return res.json({ success: true, message: 'Marks updated successfully', student: students[idx] });
  }

  return res.status(404).json({ success: false, message: 'Student not found' });
});

// ============ GET ALL STUDENTS (for teacher/admin) ============
app.get('/api/students', (req, res) => {
  const list = students.map(({ password, ...rest }) => rest);
  return res.json(list);
});

// ============ GET ALL TEACHERS (for portal staff lists) ============
app.get('/api/teachers', (req, res) => {
  const list = teachers.map(({ password, ...rest }) => rest);
  return res.json(list);
});

// ============ SEARCH STUDENTS ============
app.get('/api/students/search', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  if (!q) return res.json([]);
  
  const results = students
    .filter(s => 
      s.name.toLowerCase().includes(q) || 
      String(s.reg_no).includes(q) ||
      s.email.toLowerCase().includes(q)
    )
    .map(({ password, ...rest }) => rest);
  
  return res.json(results);
});
// ============ ADMIN: CREATE STUDENT ============
app.post('/api/admin/student/create', (req, res) => {
  const newStudent = req.body;
  if (!newStudent.name || !newStudent.reg_no || !newStudent.email) {
    return res.status(400).json({ success: false, message: 'Missing required student fields' });
  }

  // Set default password to reg_no, similar to Excel flow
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

  students.push(studentObj);
  fs.writeFileSync(
    path.join(__dirname, 'data', 'students.json'),
    JSON.stringify(students, null, 2)
  );

  return res.json({ success: true, message: 'Student registered successfully', student: studentObj });
});

// ============ ADMIN: UPDATE STUDENT ============
app.post('/api/admin/student/update', (req, res) => {
  const updatedData = req.body;
  const idx = students.findIndex(s => s.id === updatedData.id);

  if (idx !== -1) {
    students[idx] = {
      ...students[idx],
      ...updatedData
    };

    fs.writeFileSync(
      path.join(__dirname, 'data', 'students.json'),
      JSON.stringify(students, null, 2)
    );

    return res.json({ success: true, message: 'Student details updated successfully', student: students[idx] });
  }

  return res.status(404).json({ success: false, message: 'Student not found' });
});

// ============ ADMIN: DELETE STUDENT ============
app.post('/api/admin/student/delete', (req, res) => {
  const { id } = req.body;
  const idx = students.findIndex(s => s.id === id);

  if (idx !== -1) {
    students.splice(idx, 1);
    fs.writeFileSync(
      path.join(__dirname, 'data', 'students.json'),
      JSON.stringify(students, null, 2)
    );
    return res.json({ success: true, message: 'Student deleted successfully' });
  }

  return res.status(404).json({ success: false, message: 'Student not found' });
});

// ============ ADMIN: CREATE TEACHER ============
app.post('/api/admin/teacher/create', (req, res) => {
  const newTeacher = req.body;
  if (!newTeacher.name || !newTeacher.email || !newTeacher.phone) {
    return res.status(400).json({ success: false, message: 'Missing required teacher fields' });
  }

  // Set default password to phone number, similar to Excel flow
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

  teachers.push(teacherObj);
  fs.writeFileSync(
    path.join(__dirname, 'data', 'teachers.json'),
    JSON.stringify(teachers, null, 2)
  );

  return res.json({ success: true, message: 'Teacher registered successfully', teacher: teacherObj });
});

// ============ ADMIN: UPDATE TEACHER ============
app.post('/api/admin/teacher/update', (req, res) => {
  const updatedData = req.body;
  const idx = teachers.findIndex(t => t.id === updatedData.id);

  if (idx !== -1) {
    teachers[idx] = {
      ...teachers[idx],
      ...updatedData
    };

    fs.writeFileSync(
      path.join(__dirname, 'data', 'teachers.json'),
      JSON.stringify(teachers, null, 2)
    );

    return res.json({ success: true, message: 'Teacher details updated successfully', teacher: teachers[idx] });
  }

  return res.status(404).json({ success: false, message: 'Teacher not found' });
});

// ============ ADMIN: DELETE TEACHER ============
app.post('/api/admin/teacher/delete', (req, res) => {
  const { id } = req.body;
  const idx = teachers.findIndex(t => t.id === id);

  if (idx !== -1) {
    teachers.splice(idx, 1);
    fs.writeFileSync(
      path.join(__dirname, 'data', 'teachers.json'),
      JSON.stringify(teachers, null, 2)
    );
    return res.json({ success: true, message: 'Teacher deleted successfully' });
  }

  return res.status(404).json({ success: false, message: 'Teacher not found' });
});

// ============ AI AGENT: CHAT & DATABASE ORCHESTRATION ============
app.post('/api/chat', async (req, res) => {
  const { message, history } = req.body;
  const geminiKey = req.headers['x-gemini-key'] || process.env.GEMINI_API_KEY;

  if (!message) {
    return res.status(400).json({ success: false, message: 'Message is required' });
  }

  const query = message.toLowerCase().trim();

  // 1. DYNAMIC SYSTEM CONTEXT (For RAG)
  const collegeNotices = [
    { title: "ECE Department Advisory Board Meeting", date: "2026-05-18", detail: "A review of curriculum, placements, and industry collaborations." },
    { title: "Placement Drive - Tech Giant Inc.", date: "2026-05-25", detail: "Campus interviews for ECE and CSE final year students." },
    { title: "Symposium ECE - ELEKTRA 2026", date: "2026-06-05", detail: "National level technical symposium for ECE." }
  ];

  // 2. USE OPENAI AI AGENT
  if (true) {
    try {
      // Build a comprehensive, rich system prompt with database context
      const systemContext = `
You are the RMKCET ECE Department AI Oracle. You are highly intelligent, helpful, and have real-time access to the college databases:

STUDENT DATABASE:
${JSON.stringify(students.map(s => ({ id: s.id, name: s.name, reg_no: s.reg_no, section: s.section, email: s.email, counselor: s.counselor, cgpa: s.cgpa_upto_6th, test_marks: s.test_marks || {} })), null, 2)}

FACULTY DATABASE:
${JSON.stringify(teachers.map(t => ({ id: t.id, name: t.name, email: t.email, phone: t.phone, designation: t.designation, cabin: t.cabin, qualifications: t.qualifications })), null, 2)}

LIVE DEPARTMENT CIRCULARS / NOTICES:
${JSON.stringify(collegeNotices, null, 2)}

INSTRUCTIONS:
1. Answer any question asked about students, marks, teacher contact info, cabin location, counselor assignments, and circulars accurately and naturally.
2. Keep your answers brief, friendly, professional, and clear.
3. If the user commands you to UPDATE, CREATE, or DELETE any database record (e.g. "change Agalya S counselor to Dr. ECE Expert", "set Agalya S UT-1 mark to 95", "add a student...", "delete teacher..."), do the following:
   - Provide a natural conversational confirmation that you've done this.
   - At the absolute end of your response, append a SPECIAL JSON BLOCK on a new line. The block MUST start with "---DB_ACTION_JSON---" followed by the JSON object.
   Format:
   ---DB_ACTION_JSON---
   {
     "action": "student_update" | "student_create" | "student_delete" | "teacher_create" | "teacher_update" | "teacher_delete" | "marks_update",
     "params": { ... }
   }
   - For 'student_update': "params": { "id": "student_id", "field": "counselor|address|personal_email|section|cgpa_upto_6th", "value": "new_value" }
   - For 'marks_update': "params": { "id": "student_id", "test_field": "unit_test_1|unit_test_2|internal_test_1|internal_test_2|model_exam", "score": "number" }
   - For 'student_create': "params": { "name": "Name", "reg_no": "RegNo", "email": "Email" }
   - For 'teacher_create': "params": { "name": "Name", "email": "Email", "phone": "Phone" }
   - For 'student_delete': "params": { "id": "student_id" }
   - For 'teacher_delete': "params": { "id": "teacher_id" }

USER QUESTION: "${message}"
`;

      const openRouterKey = process.env.OPENROUTER_API_KEY;

      if (!openRouterKey) {
        console.error('Error: OPENROUTER_API_KEY is not defined in the environment!');
        return res.json({
          success: true,
          reply: "⚠️ **System Error:** The AI Chatbot's OpenRouter API Key is not configured. Please set `OPENROUTER_API_KEY` in your environment variables.",
          apiUsed: 'System Configuration'
        });
      }

      let responseData = null;
      let successEndpoint = null;

      try {
        console.log(`Trying OpenRouter (GPT-4o-mini)...`);
        const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${openRouterKey}`
          },
          body: JSON.stringify({
            model: "openai/gpt-4o-mini",
            messages: [
              { role: "system", content: systemContext },
              ...(history || []).filter(m => m.text).map(m => ({ role: m.isBot ? "assistant" : "user", content: m.text })),
              { role: "user", content: message }
            ]
          })
        });
        
        responseData = await res.json();
        successEndpoint = "OpenRouter (GPT-4o-mini)";
      } catch (e) {
        console.error(`Fetch error on OpenRouter endpoint:`, e);
      }

      if (!responseData || (!responseData.choices && responseData.error)) {
        console.error("OpenRouter Error Response:", responseData);
        return res.json({
          success: true,
          reply: `❌ **OpenRouter API Error:** "${responseData?.error?.message || responseData?.message || 'Failed to reach OpenRouter.'}"`,
          apiUsed: 'OpenRouter Error'
        });
      }

      if (responseData.choices && responseData.choices[0].message.content) {
        const rawReply = responseData.choices[0].message.content;
        
        // Parse the custom DB action block
        let finalReply = rawReply;
        let actionTriggered = null;

        if (rawReply.includes('---DB_ACTION_JSON---')) {
          const parts = rawReply.split('---DB_ACTION_JSON---');
          finalReply = parts[0].trim();
          try {
            const actionJson = JSON.parse(parts[1].trim());
            actionTriggered = actionJson;
          } catch(e) {
            console.error('Failed to parse DB action block:', e);
          }
        }

        // Process Database mutation if triggered by LLM
        let dbStatus = '';
        if (actionTriggered) {
          const { action, params } = actionTriggered;
          
          if (action === 'marks_update') {
            const sIdx = students.findIndex(s => String(s.id) === String(params.id));
            if (sIdx !== -1) {
              students[sIdx].test_marks = {
                ...(students[sIdx].test_marks || {}),
                [params.test_field]: params.score
              };
              fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(students, null, 2));
              dbStatus = ` (Database committed: updated marks for ${students[sIdx].name})`;
            }
          } else if (action === 'student_update') {
            const sIdx = students.findIndex(s => String(s.id) === String(params.id));
            if (sIdx !== -1) {
              students[sIdx][params.field] = params.value;
              fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(students, null, 2));
              dbStatus = ` (Database committed: updated student ${students[sIdx].name})`;
            }
          } else if (action === 'student_create') {
            const newStudentObj = {
              id: `STU${Date.now()}`,
              password: String(params.reg_no),
              role: 'student',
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
              address: 'Chennai, India',
              test_marks: {},
              ...params
            };
            students.push(newStudentObj);
            fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(students, null, 2));
            dbStatus = ` (Database committed: registered ${params.name})`;
          } else if (action === 'teacher_create') {
            const newTeacherObj = {
              id: `TCH${Date.now()}`,
              password: String(params.phone),
              role: 'teacher',
              designation: 'Assistant Professor',
              department: 'Electronics & Communication Engineering',
              cabin: 'ECE Block',
              qualifications: 'M.E.',
              specialization: 'General',
              office_hours: '9:00 AM - 4:00 PM',
              ...params
            };
            teachers.push(newTeacherObj);
            fs.writeFileSync(path.join(__dirname, 'data', 'teachers.json'), JSON.stringify(teachers, null, 2));
            dbStatus = ` (Database committed: registered teacher ${params.name})`;
          } else if (action === 'student_delete') {
            const sIdx = students.findIndex(s => String(s.id) === String(params.id));
            if (sIdx !== -1) {
              const name = students[sIdx].name;
              students.splice(sIdx, 1);
              fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(students, null, 2));
              dbStatus = ` (Database committed: deleted student ${name})`;
            }
          } else if (action === 'teacher_delete') {
            const tIdx = teachers.findIndex(t => String(t.id) === String(params.id));
            if (tIdx !== -1) {
              const name = teachers[tIdx].name;
              teachers.splice(tIdx, 1);
              fs.writeFileSync(path.join(__dirname, 'data', 'teachers.json'), JSON.stringify(teachers, null, 2));
              dbStatus = ` (Database committed: deleted teacher ${name})`;
            }
          }
        }

        return res.json({
          success: true,
          reply: finalReply + dbStatus,
          apiUsed: successEndpoint || 'Gemini'
        });
      }
    } catch(err) {
      console.error('Gemini API Error:', err);
    }
  }

  // 3. OFFLINE SEMANTIC INTELLIGENCE AGENT (Falls back gracefully when key is not set, simulating high-end ChatGPT logic)
  let reply = '';
  let dbStatus = '';

  // a. Handle DB Updates: "change Agalya S counselor to Dr. ECE Expert", etc.
  if (query.includes('change') || query.includes('update') || query.includes('set') || query.includes('modify')) {
    // Check Students
    const student = students.find(s => query.includes(s.name.toLowerCase()) || query.includes(String(s.reg_no)));
    if (student) {
      const sIdx = students.findIndex(s => s.id === student.id);
      
      // Update Marks
      if (query.includes('mark') || query.includes('ut') || query.includes('unit test') || query.includes('internal') || query.includes('model exam')) {
        let testField = null;
        let score = null;
        
        if (query.includes('unit test 1') || query.includes('ut1') || query.includes('ut-1')) testField = 'unit_test_1';
        else if (query.includes('unit test 2') || query.includes('ut2') || query.includes('ut-2')) testField = 'unit_test_2';
        else if (query.includes('internal 1') || query.includes('ia1') || query.includes('ia-1') || query.includes('internal test 1')) testField = 'internal_test_1';
        else if (query.includes('internal 2') || query.includes('ia2') || query.includes('ia-2') || query.includes('internal test 2')) testField = 'internal_test_2';
        else if (query.includes('model exam') || query.includes('model')) testField = 'model_exam';
        
        const matchNum = query.match(/\b\d{1,3}\b/);
        if (matchNum) score = matchNum[0];
        
        if (testField && score) {
          students[sIdx].test_marks = {
            ...(students[sIdx].test_marks || {}),
            [testField]: score
          };
          fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(students, null, 2));
          reply = `🦾 **RMKCET ECE AI Agent:** "Certainly! I have updated **${student.name}**'s **${testField.replace(/_/g, ' ').toUpperCase()}** marks to **${score}** successfully."`;
          return res.json({ success: true, reply, apiUsed: 'Offline ECE Agent Model' });
        }
      }

      // Update Counselor or Address or CGPA
      let field = null;
      let val = null;
      
      if (query.includes('counselor')) field = 'counselor';
      else if (query.includes('address')) field = 'address';
      else if (query.includes('email') || query.includes('personal email')) field = 'personal_email';
      else if (query.includes('whatsapp') || query.includes('phone')) field = 'whatsapp';
      else if (query.includes('cgpa')) field = 'cgpa_upto_6th';
      
      if (field) {
        const valMatch = message.match(/(?:to|as|=)\s+(.+)$/i);
        if (valMatch && valMatch[1]) val = valMatch[1].trim();
        
        if (val) {
          if (field === 'cgpa_upto_6th') val = parseFloat(val);
          students[sIdx][field] = val;
          fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(students, null, 2));
          reply = `🦾 **RMKCET ECE AI Agent:** "Understood. I have updated **${student.name}**'s **${field.toUpperCase()}** to **"${val}"** directly in the student records."`;
          return res.json({ success: true, reply, apiUsed: 'Offline ECE Agent Model' });
        }
      }
    }

    // Check Teachers
    const teacher = teachers.find(t => query.includes(t.name.toLowerCase()));
    if (teacher) {
      const tIdx = teachers.findIndex(t => t.id === teacher.id);
      let field = null;
      let val = null;
      
      if (query.includes('cabin') || query.includes('office')) field = 'cabin';
      else if (query.includes('qualification')) field = 'qualifications';
      else if (query.includes('specialization')) field = 'specialization';
      else if (query.includes('office hours')) field = 'office_hours';
      
      if (field) {
        const valMatch = message.match(/(?:to|as|=)\s+(.+)$/i);
        if (valMatch && valMatch[1]) val = valMatch[1].trim();
        
        if (val) {
          teachers[tIdx][field] = val;
          fs.writeFileSync(path.join(__dirname, 'data', 'teachers.json'), JSON.stringify(teachers, null, 2));
          reply = `🦾 **RMKCET ECE AI Agent:** "Understood. I have successfully modified Faculty **${teacher.name}**'s **${field.toUpperCase()}** to **"${val}"**."`;
          return res.json({ success: true, reply, apiUsed: 'Offline ECE Agent Model' });
        }
      }
    }
  }

  // b. Handle creations: "add student named...", "register teacher..."
  if (query.includes('add') || query.includes('register') || query.includes('create')) {
    if (query.includes('student')) {
      const regMatch = query.match(/\b\d{12}\b/);
      const emailMatch = message.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      let name = "New Student";
      const nameMatch = message.match(/(?:named|student)\s+([A-Za-z\s]+?)(?:\s+with|\s+reg|\s+email|$)/i);
      if (nameMatch && nameMatch[1]) name = nameMatch[1].trim();

      if (regMatch && emailMatch) {
        const newStudent = {
          id: `STU${Date.now()}`,
          name,
          reg_no: regMatch[0],
          email: emailMatch[0],
          password: regMatch[0],
          role: 'student',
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
          address: 'Chennai, India',
          test_marks: {}
        };
        students.push(newStudent);
        fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(students, null, 2));
        reply = `🦾 **RMKCET ECE AI Agent:** "Successfully registered new student **${name}** (Reg No: ${regMatch[0]}) with official portal email **${emailMatch[0]}**."`;
        return res.json({ success: true, reply, apiUsed: 'Offline ECE Agent Model' });
      }
    }

    if (query.includes('teacher') || query.includes('faculty')) {
      const phoneMatch = query.match(/\b\d{10}\b/);
      const emailMatch = message.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      let name = "New Teacher";
      const nameMatch = message.match(/(?:named|teacher|faculty)\s+([A-Za-z\s]+?)(?:\s+with|\s+phone|\s+email|$)/i);
      if (nameMatch && nameMatch[1]) name = nameMatch[1].trim();

      if (phoneMatch && emailMatch) {
        const newTeacher = {
          id: `TCH${Date.now()}`,
          name,
          email: emailMatch[0],
          password: phoneMatch[0],
          role: 'teacher',
          phone: phoneMatch[0],
          designation: 'Assistant Professor',
          department: 'Electronics & Communication Engineering',
          cabin: 'ECE Block',
          qualifications: 'M.E.',
          specialization: 'General',
          office_hours: '9:00 AM - 4:00 PM'
        };
        teachers.push(newTeacher);
        fs.writeFileSync(path.join(__dirname, 'data', 'teachers.json'), JSON.stringify(teachers, null, 2));
        reply = `🦾 **RMKCET ECE AI Agent:** "Faculty member **${name}** has been successfully registered on the portal."`;
        return res.json({ success: true, reply, apiUsed: 'Offline ECE Agent Model' });
      }
    }
  }

  // c. Handle Deletion: "delete student..."
  if (query.includes('delete') || query.includes('remove')) {
    if (query.includes('student')) {
      const student = students.find(s => query.includes(s.name.toLowerCase()) || query.includes(String(s.reg_no)));
      if (student) {
        const sIdx = students.findIndex(s => s.id === student.id);
        students.splice(sIdx, 1);
        fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(students, null, 2));
        reply = `🦾 **RMKCET ECE AI Agent:** "Student **${student.name}** (Reg No: ${student.reg_no}) was deleted from the portal database successfully."`;
        return res.json({ success: true, reply, apiUsed: 'Offline ECE Agent Model' });
      }
    }
    if (query.includes('teacher') || query.includes('faculty')) {
      const teacher = teachers.find(t => query.includes(t.name.toLowerCase()) || query.includes(t.email.toLowerCase()));
      if (teacher) {
        const tIdx = teachers.findIndex(t => t.id === teacher.id);
        teachers.splice(tIdx, 1);
        fs.writeFileSync(path.join(__dirname, 'data', 'teachers.json'), JSON.stringify(teachers, null, 2));
        reply = `🦾 **RMKCET ECE AI Agent:** "Faculty **${teacher.name}** has been deleted from the database successfully."`;
        return res.json({ success: true, reply, apiUsed: 'Offline ECE Agent Model' });
      }
    }
  }

  // d. Handle General Questions about Students
  const targetedStudent = students.find(s => query.includes(s.name.toLowerCase()) || query.includes(String(s.reg_no)));
  if (targetedStudent) {
    if (query.includes('counselor') || query.includes('advisor')) {
      reply = `👩‍💼 **RMKCET ECE AI Agent:** "The counselor assigned to **${targetedStudent.name}** is **${targetedStudent.counselor}**."`;
    } else if (query.includes('cgpa') || query.includes('gpa')) {
      reply = `📈 **RMKCET ECE AI Agent:** "**${targetedStudent.name}** has an active CGPA of **${targetedStudent.cgpa_upto_6th || 'N/A'}** (up to the 6th semester)."`;
    } else if (query.includes('mark') || query.includes('test') || query.includes('ut') || query.includes('internal')) {
      const m = targetedStudent.test_marks || {};
      reply = `📊 **RMKCET ECE AI Agent:** "Here are the test marks for **${targetedStudent.name}**:\n\n` +
              `- **Unit Test 1**: ${m.unit_test_1 || 'Not uploaded'}\n` +
              `- **Unit Test 2**: ${m.unit_test_2 || 'Not uploaded'}\n` +
              `- **Internal Test 1**: ${m.internal_test_1 || 'Not uploaded'}\n` +
              `- **Internal Test 2**: ${m.internal_test_2 || 'Not uploaded'}\n` +
              `- **Model Exam**: ${m.model_exam || 'Not uploaded'}`;
    } else {
      reply = `🎒 **RMKCET ECE AI Agent:** "Here is the academic overview of student **${targetedStudent.name}**:\n\n` +
              `- **Register Number**: ${targetedStudent.reg_no}\n` +
              `- **Official Email**: ${targetedStudent.email}\n` +
              `- **Assigned Section**: ${targetedStudent.section}\n` +
              `- **CGPA**: ${targetedStudent.cgpa_upto_6th}\n` +
              `- **Arrears**: Current: ${targetedStudent.current_arrears} | History: ${targetedStudent.history_of_arrears}\n` +
              `- **Assigned Counselor**: ${targetedStudent.counselor}`;
    }
    return res.json({ success: true, reply, apiUsed: 'Offline ECE Agent Model' });
  }

  // e. Handle General Questions about Teachers
  const targetedTeacher = teachers.find(t => query.includes(t.name.toLowerCase()));
  if (targetedTeacher) {
    reply = `🧑‍🏫 **RMKCET ECE AI Agent:** "Here is Faculty **${targetedTeacher.name}**'s contact profile:\n\n` +
            `- **Designation**: ${targetedTeacher.designation}\n` +
            `- **Qualifications**: ${targetedTeacher.qualifications}\n` +
            `- **Cabin/Office Location**: ${targetedTeacher.cabin}\n` +
            `- **Official Email**: ${targetedTeacher.email}\n` +
            `- **Office Hours**: ${targetedTeacher.office_hours}`;
    return res.json({ success: true, reply, apiUsed: 'Offline ECE Agent Model' });
  }

  // f. Handle Questions about Circulars / Notices
  if (query.includes('notice') || query.includes('circular') || query.includes('event') || query.includes('announcement') || query.includes('what is happening')) {
    reply = `📢 **RMKCET ECE AI Agent:** "Here are the latest college notices & department circulars:\n\n` +
            collegeNotices.map((n, i) => `${i+1}. **${n.title}** (${n.date})\n   _${n.detail}_`).join('\n\n') + `"`;
    return res.json({ success: true, reply, apiUsed: 'Offline ECE Agent Model' });
  }

  // g. General fallback conversation
  reply = `🤖 **RMKCET AI Oracle:** "I am fully connected to the active RMKCET college database records. Ask me anything about:\n\n` +
          `1. **Student Profiles**: 'What is Agalya's CGPA?' or 'Who is Agalya's counselor?'\n` +
          `2. **Exam Marks**: 'Show me the UT-1 marks for Agalya S'\n` +
          `3. **Faculty Details**: 'Where is teacher Arthi Devarani's cabin?'\n` +
          `4. **Circulars**: 'What notices are posted on the board?'\n\n` +
          `You can also prompt me to modify any student/teacher details or register new records!"`;

  return res.json({ success: true, reply, apiUsed: 'Offline ECE Agent Model' });
});

// ============ MESSAGING SYSTEM ENDPOINTS ============
let messages = [];
try {
  messages = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'messages.json'), 'utf8'));
} catch (e) {
  console.error('Failed to load messages database:', e);
}

app.get('/api/messages', (req, res) => {
  res.json(messages);
});

app.post('/api/messages', (req, res) => {
  const { from, to, subject, body, category } = req.body;
  if (!from || !to || !subject || !body) {
    return res.status(400).json({ success: false, message: 'All message fields are required' });
  }

  const newMsg = {
    id: `msg_${Date.now()}`,
    from,
    to,
    subject,
    body,
    date: new Date().toISOString(),
    category: category || 'General Announcement'
  };

  messages.push(newMsg);
  try {
    fs.writeFileSync(path.join(__dirname, 'data', 'messages.json'), JSON.stringify(messages, null, 2));
    res.json({ success: true, message: 'Announcement posted successfully!', data: newMsg });
  } catch (err) {
    console.error('Failed to write message:', err);
    res.status(500).json({ success: false, message: 'Failed to persist message' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Backend server running at http://localhost:${PORT}`);
  console.log(`\n📋 Sample student logins:`);
  console.log(`   Email: ${students[0].email} | Password: ${students[0].password}`);
  console.log(`   Email: ${students[1].email} | Password: ${students[1].password}`);
  console.log(`\n📋 Sample teacher logins:`);
  console.log(`   Email: ${teachers[0].email} | Password: ${teachers[0].password}`);
  console.log(`   Email: ${teachers[1].email} | Password: ${teachers[1].password}`);
});
