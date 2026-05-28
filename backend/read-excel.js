// Quick script to read Excel and show column names + first 3 rows
const XLSX = require('xlsx');
const path = require('path');

const wb = XLSX.readFile(path.join(__dirname, 'data', 'ece_teachers.xlsx'));
const sheetName = wb.SheetNames[0];
console.log('Sheet name:', sheetName);

const data = XLSX.utils.sheet_to_json(wb.Sheets[sheetName]);
console.log('\nTotal rows:', data.length);
console.log('\nColumn names:', Object.keys(data[0]));
console.log('\nFirst 3 rows:');
console.log(JSON.stringify(data.slice(0, 3), null, 2));
