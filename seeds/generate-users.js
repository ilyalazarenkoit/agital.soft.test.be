const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const COUNT = 10;
const users = [];

const names = [
  'Alice Johnson',
  'Bob Smith',
  'Charlie Brown',
  'Diana Prince',
  'Eve Adams',
  'Frank Miller',
  'Grace Hopper',
  'Heidi Klum',
  'Ivan Petrov',
  'Judy Garland',
];

function randomBirth() {
  const start = new Date('1975-01-01').getTime();
  const end = new Date('2002-12-31').getTime();
  const ts = Math.floor(Math.random() * (end - start + 1)) + start;
  const d = new Date(ts);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function hashPassword(plain) {
  return crypto.createHash('sha256').update(plain).digest('hex');
}

for (let i = 0; i < COUNT; i++) {
  const name = names[i % names.length];
  const email = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}.${i + 1}@example.com`;
  const password = `Password${100 + i}!`;
  users.push({
    name,
    birth: randomBirth(),
    email,
    passwordHash: hashPassword(password),
  });
}

const targetPath = path.join(__dirname, 'users.json');
fs.writeFileSync(targetPath, JSON.stringify(users, null, 2), 'utf8');
console.log(`Generated ${users.length} users at ${targetPath}`);
