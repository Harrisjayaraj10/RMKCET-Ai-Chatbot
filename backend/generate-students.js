// This script generates 121 student records and saves them to data/students.json
const fs = require('fs');
const path = require('path');

const firstNames = [
  'Aarav', 'Aditi', 'Aisha', 'Ajay', 'Akash', 'Amara', 'Amit', 'Ananya', 'Anil', 'Anjali',
  'Arjun', 'Arun', 'Bhavya', 'Chandra', 'Deepa', 'Deepak', 'Devi', 'Dhruv', 'Divya', 'Esha',
  'Ganesh', 'Gauri', 'Gopal', 'Hari', 'Harini', 'Ishaan', 'Jaya', 'Karthik', 'Kavitha', 'Kiran',
  'Krishna', 'Lakshmi', 'Madhav', 'Meena', 'Mohan', 'Mukesh', 'Nandini', 'Naveen', 'Neha', 'Nikhil',
  'Nisha', 'Pavan', 'Pooja', 'Pradeep', 'Pranav', 'Priya', 'Rahul', 'Rajesh', 'Ramya', 'Ravi',
  'Rekha', 'Rohit', 'Sai', 'Sakshi', 'Sandeep', 'Sangeetha', 'Sanjay', 'Sarika', 'Sathish', 'Savitha',
  'Sharan', 'Shreya', 'Shweta', 'Sneha', 'Sridhar', 'Srinivas', 'Sunil', 'Sunitha', 'Suresh', 'Swathi',
  'Tanvi', 'Tejas', 'Uma', 'Varun', 'Vidya', 'Vijay', 'Vinay', 'Yamini', 'Yogesh', 'Zara',
  'Abhinav', 'Anand', 'Bharath', 'Chitra', 'Darshan', 'Fathima', 'Gokul', 'Hemanth', 'Indira', 'Janani',
  'Kamal', 'Latha', 'Mani', 'Naresh', 'Oviya', 'Prabha', 'Rakesh', 'Saranya', 'Tharun', 'Usha',
  'Vaishnavi', 'Waseem', 'Yuvaraj', 'Ashwin', 'Bala', 'Charulatha', 'Dinesh', 'Elango', 'Feroz', 'Gayathri',
  'Hari Prasad', 'Ilayaraja', 'Jeevan', 'Keerthana', 'Lokesh', 'Manoj', 'Nandhini', 'Om Prakash', 'Pavithra', 'Raghu',
  'Sowmya'
];

const lastNames = [
  'Kumar', 'Sharma', 'Patel', 'Reddy', 'Iyer', 'Nair', 'Singh', 'Gupta', 'Rajan', 'Pillai',
  'Menon', 'Sundaram', 'Rao', 'Naidu', 'Bhat', 'Joshi', 'Desai', 'Mukherjee', 'Das', 'Verma',
  'Pandey', 'Mishra', 'Trivedi', 'Srinivasan', 'Subramaniam', 'Krishnamurthy', 'Venkatesh', 'Ramachandran', 'Natarajan', 'Balaji'
];

const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical'];
const subjects = {
  'Computer Science': [
    { sub: 'Object Oriented Programming', code: 'CS301' },
    { sub: 'Database Management Systems', code: 'CS302' },
    { sub: 'Computer Networks', code: 'CS303' },
    { sub: 'Operating Systems', code: 'CS304' },
    { sub: 'Software Engineering', code: 'CS305' }
  ],
  'Electronics': [
    { sub: 'Digital Signal Processing', code: 'EC301' },
    { sub: 'VLSI Design', code: 'EC302' },
    { sub: 'Embedded Systems', code: 'EC303' },
    { sub: 'Communication Systems', code: 'EC304' },
    { sub: 'Control Engineering', code: 'EC305' }
  ],
  'Mechanical': [
    { sub: 'Thermodynamics', code: 'ME301' },
    { sub: 'Fluid Mechanics', code: 'ME302' },
    { sub: 'Machine Design', code: 'ME303' },
    { sub: 'Manufacturing Tech', code: 'ME304' },
    { sub: 'Dynamics of Machinery', code: 'ME305' }
  ],
  'Civil': [
    { sub: 'Structural Analysis', code: 'CE301' },
    { sub: 'Geotechnical Engineering', code: 'CE302' },
    { sub: 'Surveying', code: 'CE303' },
    { sub: 'Environmental Engineering', code: 'CE304' },
    { sub: 'Transportation Engineering', code: 'CE305' }
  ],
  'Electrical': [
    { sub: 'Power Systems', code: 'EE301' },
    { sub: 'Electric Machines', code: 'EE302' },
    { sub: 'Power Electronics', code: 'EE303' },
    { sub: 'Control Systems', code: 'EE304' },
    { sub: 'Instrumentation', code: 'EE305' }
  ]
};

const teacherNames = [
  'Dr. Alan Turing', 'Dr. E.F. Codd', 'Dr. Vint Cerf', 'Dr. Linus Torvalds', 'Dr. Margaret Hamilton',
  'Dr. Grace Hopper', 'Dr. Ada Lovelace', 'Dr. Tim Berners-Lee', 'Dr. Dennis Ritchie', 'Dr. John McCarthy',
  'Dr. Ramanujan', 'Dr. C.V. Raman', 'Dr. APJ Kalam', 'Dr. Vikram Sarabhai', 'Dr. Homi Bhabha'
];

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randFloat(min, max) { return +(Math.random() * (max - min) + min).toFixed(1); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

const students = [];

for (let i = 1; i <= 121; i++) {
  const firstName = firstNames[i - 1];
  const lastName = pick(lastNames);
  const name = `${firstName} ${lastName}`;
  const id = String(i).padStart(3, '0');
  const dept = departments[(i - 1) % 5];
  const year = pick(['1st Year', '2nd Year', '3rd Year', '4th Year']);
  const sem = year === '1st Year' ? pick([1, 2]) : year === '2nd Year' ? pick([3, 4]) : year === '3rd Year' ? pick([5, 6]) : pick([7, 8]);
  const age = rand(18, 23);

  // Generate CGPA for completed semesters
  const cgpa = [];
  for (let s = 1; s <= 8; s++) {
    if (s < sem) cgpa.push({ sem: s, cgpa: randFloat(6.5, 9.8) });
    else if (s === sem) cgpa.push({ sem: s, cgpa: randFloat(6.5, 9.8) });
    else cgpa.push({ sem: s, cgpa: '-' });
  }

  // Get subjects for department
  const deptSubjects = subjects[dept].map((sub, idx) => ({
    ...sub,
    teacher: teacherNames[idx % teacherNames.length]
  }));

  // Attendance
  const totalDays = rand(40, 55);
  const absentDays = rand(2, 10);
  const presentDays = totalDays - absentDays;
  const attendancePercent = Math.round((presentDays / totalDays) * 100);

  // Payment
  const totalFee = pick([80000, 100000, 120000, 150000]);
  const paidFee = Math.round(totalFee * pick([0.5, 0.6, 0.75, 0.8, 1.0]));
  const pendingFee = totalFee - paidFee;

  const emailName = firstName.toLowerCase().replace(/\s+/g, '') + id;

  students.push({
    id: `STU${id}`,
    email: `${emailName}@rmkcet.ac.in`,
    password: 'password123',
    name,
    age,
    year,
    semester: sem,
    department: dept,
    reg_no: `1117201040${id}`,
    personal_ph: `+91 ${rand(7000000000, 9999999999)}`,
    father_ph: `+91 ${rand(7000000000, 9999999999)}`,
    mother_ph: `+91 ${rand(7000000000, 9999999999)}`,
    personal_email: `${firstName.toLowerCase().replace(/\s+/g, '')}${rand(10, 99)}@gmail.com`,
    college_email: `${emailName}@rmkcet.ac.in`,
    address: `${rand(1, 500)}, ${pick(['Anna Nagar', 'T Nagar', 'Velachery', 'Adyar', 'Tambaram', 'Porur', 'Ambattur', 'Avadi', 'Guindy', 'Mylapore'])}, Chennai - ${pick(['600001', '600004', '600012', '600015', '600017', '600020', '600028', '600032', '600040', '600045'])}`,
    photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${pick(['8b5cf6', 'f97316', '10b981', '3b82f6', 'ef4444', 'eab308'])}&color=fff&size=128`,
    cgpa,
    courses: deptSubjects,
    attendance: {
      total_days: totalDays,
      present: presentDays,
      absent: absentDays,
      percentage: attendancePercent,
      absent_dates: [8, 14, 22].slice(0, absentDays > 3 ? 3 : absentDays)
    },
    payment: {
      total_fee: totalFee,
      paid: paidFee,
      pending: pendingFee
    },
    leaves_taken: absentDays
  });
}

fs.writeFileSync(
  path.join(__dirname, 'data', 'students.json'),
  JSON.stringify(students, null, 2)
);

console.log(`✅ Generated ${students.length} student records!`);
console.log(`\nSample login credentials:`);
console.log(`  Email: ${students[0].email}`);
console.log(`  Password: password123`);
console.log(`\n  Email: ${students[1].email}`);
console.log(`  Password: password123`);
console.log(`\n  Email: ${students[120].email}`);
console.log(`  Password: password123`);
