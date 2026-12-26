import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Product } from './models/Product.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/itc-shop';
const CATALOG_VERSION = 'itc-club-v1';
const CATEGORIES = [
  { id: 'shoes', label: 'Shoes', emoji: '👟' },
  { id: 'pants', label: 'Pants', emoji: '👖' },
  { id: 'tshirts', label: 'T-shirts', emoji: '👕' },
  { id: 'jackets', label: 'Jackets', emoji: '🧥' },
  { id: 'watches', label: 'Watches', emoji: '⌚' },
  { id: 'caps', label: 'Caps', emoji: '🧢' },
];
const CATEGORY_IDS = new Set(CATEGORIES.map(({ id }) => id));
const BRANDS = new Set(['Zara', 'Bershka', 'Nike', 'Adidas', 'Puma', 'Dior', 'Rolex', 'Pull&Bear']);
const IMAGE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public', 'images');
const PLACEHOLDER_IMAGE = path.join(IMAGE_DIR, 'placeholder.png');

app.use(cors());
app.use(express.json());
app.use('/images', express.static(IMAGE_DIR, { fallthrough: true, maxAge: '1d' }));
app.get('/images/*', (_req, res) => res.sendFile(PLACEHOLDER_IMAGE));

app.get('/api/health', (_req, res) => {
  const dbState = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.json({ ok: true, db: dbState });
});

app.get('/api/categories', (_req, res) => res.json(CATEGORIES));

app.get('/api/products', (req, res, next) => {
  const { category, brand, q, minPrice, maxPrice, minRating, flash, limit } = req.query;
  if (category && (typeof category !== 'string' || !CATEGORY_IDS.has(category))) {
    return res.status(400).json({ message: 'Unsupported category' });
  }
  if (brand && (typeof brand !== 'string' || !BRANDS.has(brand))) {
    return res.status(400).json({ message: 'Unsupported brand' });
  }
  const filter = { catalogVersion: CATALOG_VERSION };

  if (category) filter.category = String(category);
  if (brand) filter.brand = String(brand);
  if (flash === 'true') filter.flashDealEndsAt = { $exists: true, $ne: null };
  if (minRating) filter.rating = { ...(filter.rating || {}), $gte: Number(minRating) };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (q) {
    const regex = new RegExp(String(q).trim(), 'i');
    filter.$or = [{ title: regex }, { brand: regex }, { description: regex }];
  }

  let query = Product.find(filter).select('-reviews');
  if (limit) query = query.limit(Number(limit));

  query
    .then((docs) => res.json(docs.map((d) => d.toJSON())))
    .catch(next);
});

app.get('/api/products/:id', (req, res, next) => {
  const rawId = req.params.id;
  const numericId = Number(rawId);
  const filter = {
    catalogVersion: CATALOG_VERSION,
    ...(Number.isFinite(numericId) ? { externalId: numericId } : { sku: rawId }),
  };

  Product.findOne(filter)
    .then((doc) => {
      if (!doc) {
        res.status(404).json({ message: 'Product not found' });
        return;
      }
      res.json(doc.toJSON());
    })
    .catch(next);
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: err.message || 'Internal server error' });
});

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`itc-shop API running on http://0.0.0.0:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err);
    process.exit(1);
  });