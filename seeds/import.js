const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error('MONGODB_URI is not set');
}

mongoose.set('strictQuery', false);

const productSchema = new mongoose.Schema(
  {
    name: String,
    version: String,
    images: [{ url: String, alt: String }],
    shortDescription: String,
    longDescription: String,
    price: {
      reseller: Number,
      uvp: Number,
      discount: Number,
    },
    inStock: Boolean,
    avgRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const reviewSchema = new mongoose.Schema(
  {
    productId: mongoose.Schema.Types.ObjectId,
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
    stars: Number,
    text: String,
    createdAt: Date,
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const userSchema = new mongoose.Schema(
  {
    name: String,
    birth: String,
    email: String,
    password: String,
  },
  { timestamps: true },
);

const Product = mongoose.model('Product', productSchema);
const Review = mongoose.model('Review', reviewSchema);
const User = mongoose.model('User', userSchema);

async function loadJson(file) {
  const full = path.join(__dirname, file);
  return JSON.parse(fs.readFileSync(full, 'utf8'));
}

async function main() {
  await mongoose.connect(uri);

  const productsJson = await loadJson('products.json');
  const usersJson = await loadJson('users.json');
  const reviewsJson = await loadJson('reviews.json');

  // Clear collections
  await Promise.all([
    Product.deleteMany({}),
    Review.deleteMany({}),
    User.deleteMany({}),
  ]);

  // Insert users
  const users = await User.insertMany(usersJson);
  const userByEmail = new Map(users.map((u) => [u.email, u._id]));

  // Insert products
  const products = await Product.insertMany(productsJson);
  const productIds = products.map((p) => p._id);

  // Prepare reviews with mapped ids
  const reviewsToInsert = reviewsJson
    .map((r) => {
      const productId = productIds[r.productIndex];
      if (!productId) return null;
      const userId = r.userEmail ? userByEmail.get(r.userEmail) : undefined;
      return {
        productId,
        userId,
        name: r.name,
        stars: r.stars,
        text: r.text,
        createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
      };
    })
    .filter(Boolean);

  const insertedReviews = await Review.insertMany(reviewsToInsert);

  const stats = new Map();
  insertedReviews.forEach((rev) => {
    const p = stats.get(rev.productId.toString()) || { sum: 0, count: 0 };
    p.sum += rev.stars;
    p.count += 1;
    stats.set(rev.productId.toString(), p);
  });

  const bulk = [];
  stats.forEach((val, pid) => {
    bulk.push({
      updateOne: {
        filter: { _id: pid },
        update: { avgRating: val.sum / val.count, reviewCount: val.count },
      },
    });
  });
  if (bulk.length) {
    await Product.bulkWrite(bulk);
  }

  console.log(
    `Imported ${products.length} products, ${users.length} users, ${insertedReviews.length} reviews`,
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
