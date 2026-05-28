// Import real ECE teacher data from Excel into teachers.json database
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const wb = XLSX.readFile(path.join(__dirname, 'data', 'ece_teachers.xlsx'));
const sheetName = wb.SheetNames[0];
const rawData = XLSX.utils.sheet_to_json(wb.Sheets[sheetName]);

console.log(`📖 Read ${rawData.length} teachers from Excel\n`);

const teachers = rawData.map((row, index) => {
  const name = row['Name'] || '';
  const email = row['Email'] || '';
  const phone = String(row['Phone number'] || '');
  const type = row['Type'] || 'Faculty';
  const id = String(index + 1).padStart(3, '0');

  return {
    id: `TCH${id}`,
    email: email.toLowerCase().trim(),             // Login email = Email
    password: phone.trim(),                         // Login password = Phone number
    name: name,
    phone: phone,
    role: 'teacher',
    designation: type,
    department: 'Electronics & Communication Engineering',
    courses: 4,
    students: 121
  };
});

// Save to teachers.json
fs.writeFileSync(
  path.join(__dirname, 'data', 'teachers.json'),
  JSON.stringify(teachers, null, 2)
);

console.log(`✅ Imported ${teachers.length} REAL ECE teachers into database!\n`);
console.log(`📋 Sample logins:`);
console.log(`   Teacher 1: ${teachers[0].name}`);
console.log(`   Email: ${teachers[0].email}`);
    console.log(`   Password: ${teachers[0].password}\n`);
console.log(`   Teacher 2: ${teachers[1].name}`);
console.log(`   Email: ${teachers[1].email}`);
console.log(`   Password: ${teachers[1].password}\n`);
