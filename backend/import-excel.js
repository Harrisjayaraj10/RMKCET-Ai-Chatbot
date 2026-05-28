// Import real ECE student data from Excel into students.json database
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const wb = XLSX.readFile(path.join(__dirname, 'data', 'ece_students.xlsx'));
const sheetName = wb.SheetNames[0];
const rawData = XLSX.utils.sheet_to_json(wb.Sheets[sheetName]);

console.log(`📖 Read ${rawData.length} students from Excel\n`);

const students = rawData.map((row, index) => {
  const name = row['Full Name'] || '';
  const regNo = String(row['Register Number'] || '');
  const officialMail = row['Official mail id'] || '';
  const id = String(index + 1).padStart(3, '0');

  return {
    id: `STU${id}`,
    email: officialMail.toLowerCase().trim(),       // Login email = official mail
    password: regNo,                                 // Login password = register number
    name: name,
    reg_no: regNo,
    section: row['SEC'] || '',
    counselor: row['COUNSELOR'] || '',
    gender: row['Gender'] || '',
    department: 'Electronics & Communication Engineering',
    year: '4th Year',
    semester: 7,
    official_mail: officialMail,
    personal_email: row['Personal mail id'] || '',
    college_email: officialMail,
    whatsapp: String(row["Students' WhatsApp Number"] || ''),
    personal_ph: `+91 ${row["Students' WhatsApp Number"] || ''}`,
    father_ph: `+91 ${row['Father Phone Number'] || ''}`,
    mother_ph: `+91 ${row['Mother Phone Number'] || ''}`,
    marks_10th: row['10th Marks'] || 0,
    marks_12th: row['12th Marks'] || 0,
    cgpa_upto_6th: row['CGPA upto 6th'] || 0,
    current_arrears: row['Current arrears'] || 0,
    current_arrears_status: row['Current arrears status'] || 'No',
    history_of_arrears: row['History of Arrears'] || 0,
    photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${row['Gender'] === 'F' ? 'a855f7' : '3b82f6'}&color=fff&size=128`,
    // Academic data (generated based on real CGPA)
    cgpa: [
      { sem: 1, cgpa: +(row['CGPA upto 6th'] + (Math.random() * 0.5 - 0.25)).toFixed(1) || '-' },
      { sem: 2, cgpa: +(row['CGPA upto 6th'] + (Math.random() * 0.5 - 0.25)).toFixed(1) || '-' },
      { sem: 3, cgpa: +(row['CGPA upto 6th'] + (Math.random() * 0.5 - 0.25)).toFixed(1) || '-' },
      { sem: 4, cgpa: +(row['CGPA upto 6th'] + (Math.random() * 0.5 - 0.25)).toFixed(1) || '-' },
      { sem: 5, cgpa: +(row['CGPA upto 6th'] + (Math.random() * 0.3 - 0.15)).toFixed(1) || '-' },
      { sem: 6, cgpa: row['CGPA upto 6th'] || '-' },
      { sem: 7, cgpa: '-' },
      { sem: 8, cgpa: '-' }
    ],
    courses: [
      { sub: 'Digital Signal Processing', code: 'EC401', teacher: 'Dr. Vint Cerf' },
      { sub: 'VLSI Design', code: 'EC402', teacher: 'Dr. Ada Lovelace' },
      { sub: 'Embedded Systems', code: 'EC403', teacher: 'Dr. APJ Kalam' },
      { sub: 'Microwave Engineering', code: 'EC404', teacher: 'Dr. C.V. Raman' },
      { sub: 'Optical Communication', code: 'EC405', teacher: 'Dr. Vikram Sarabhai' }
    ],
    attendance: {
      total_days: 50,
      present: 50 - (row['Current arrears'] > 0 ? 8 : 3),
      absent: row['Current arrears'] > 0 ? 8 : 3,
      percentage: Math.round(((50 - (row['Current arrears'] > 0 ? 8 : 3)) / 50) * 100)
    },
    payment: {
      total_fee: 120000,
      paid: 120000,
      pending: 0
    },
    leaves_taken: row['Current arrears'] > 0 ? 8 : 3
  };
});

// Save to students.json (replacing old mock data)
fs.writeFileSync(
  path.join(__dirname, 'data', 'students.json'),
  JSON.stringify(students, null, 2)
);

console.log(`✅ Imported ${students.length} REAL ECE students into database!\n`);
console.log(`📋 Sample logins:`);
console.log(`   Student 1: ${students[0].name}`);
console.log(`   Email: ${students[0].email}`);
console.log(`   Password: ${students[0].password}\n`);
console.log(`   Student 2: ${students[1].name}`);
console.log(`   Email: ${students[1].email}`);
console.log(`   Password: ${students[1].password}\n`);
console.log(`   Student 121: ${students[120].name}`);
console.log(`   Email: ${students[120].email}`);
console.log(`   Password: ${students[120].password}\n`);
