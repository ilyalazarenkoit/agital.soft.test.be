const fs = require('fs');
const path = require('path');

const COUNT = 100;
const products = [];

function randomFloat(min, max, decimals = 2) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomBool() {
  return Math.random() < 0.75;
}

for (let i = 1; i <= COUNT; i++) {
  const uvp = randomFloat(50, 500);
  const discount = randomInt(0, 30);
  const reseller = parseFloat((uvp * (1 - discount / 100)).toFixed(2));

  products.push({
    name: `Product #${i}`,
    version: `v${2024 + (i % 2)}.${(i % 12) + 1}.${(i % 20) + 1}`,
    images: [
      {
        url: `https://picsum.photos/seed/agital-${i}/640/400`,
        alt: `Product ${i} screenshot`,
      },
    ],
    shortDescription: `Powerful software toolset #${i} for modern teams.`,
    longDescription: `Agital Suite #${i} delivers performance, reliability, and ease of use for software delivery teams. Includes integrations, monitoring, and automation features to accelerate workflows.`,
    price: {
      reseller,
      uvp,
      discount: discount === 0 ? undefined : discount,
    },
    inStock: randomBool(),
    avgRating: 0,
    reviewCount: 0,
  });
}

const targetPath = path.join(__dirname, 'products.json');
fs.writeFileSync(targetPath, JSON.stringify(products, null, 2), 'utf8');
console.log(`Generated ${COUNT} products at ${targetPath}`);
