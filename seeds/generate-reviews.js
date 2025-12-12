const fs = require('fs');
const path = require('path');

const productsPath = path.join(__dirname, 'products.json');
const reviewsPath = path.join(__dirname, 'reviews.json');
const usersPath = path.join(__dirname, 'users.json');

const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
const users = fs.existsSync(usersPath)
  ? JSON.parse(fs.readFileSync(usersPath, 'utf8'))
  : [];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFrom(arr) {
  return arr[randomInt(0, arr.length - 1)];
}

const names = [
  'Alice',
  'Bob',
  'Charlie',
  'Diana',
  'Eve',
  'Frank',
  'Grace',
  'Heidi',
  'Ivan',
  'Judy',
  'Mallory',
  'Niaj',
  'Olivia',
  'Peggy',
  'Sybil',
  'Trent',
  'Victor',
  'Walter',
];

const comments = [
  'Great product, works as expected.',
  'Solid performance and easy setup.',
  'Good value for money.',
  'Met our needs perfectly.',
  'Support could be faster, but the tool is good.',
  'UI is clean and intuitive.',
  'Feature set is impressive.',
  'Performance could be better on large datasets.',
  'Documentation is helpful.',
  'Reliability has been excellent so far.',
];

const reviews = [];

products.forEach((product, index) => {
  const count = randomInt(2, 5);
  for (let i = 0; i < count; i++) {
    const user =
      users.length > 0 ? randomFrom(users) : { name: randomFrom(names) };
    reviews.push({
      productIndex: index,
      productName: product.name,
      name: user.name ?? randomFrom(names),
      userEmail: user.email,
      userIndex: users.length > 0 ? users.indexOf(user) : undefined,
      stars: randomInt(3, 5),
      text: randomFrom(comments),
      createdAt: new Date().toISOString(),
    });
  }
});

fs.writeFileSync(reviewsPath, JSON.stringify(reviews, null, 2), 'utf8');
console.log(`Generated ${reviews.length} reviews at ${reviewsPath}`);
