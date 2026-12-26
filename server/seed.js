import 'dotenv/config';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { Product } from './models/Product.js';

const CATALOG_VERSION = 'itc-club-v1';
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(readFileSync(path.join(ROOT, 'public', 'images', 'manifest.json'), 'utf8'));
const products = manifest.products;

for (const product of products) {
  for (const color of product.colors) {
    if (!color.image.startsWith('/images/')) {
      throw new Error(`Invalid local image path for ${product.sku}: ${color.image}`);
    }
    const imagePath = path.join(ROOT, 'public', 'images', ...color.image.slice('/images/'.length).split('/'));
    if (!existsSync(imagePath)) throw new Error(`Missing catalog image for ${product.sku}: ${imagePath}`);
  }
}
if (!existsSync(path.join(ROOT, 'public', 'images', 'placeholder.png'))) {
  throw new Error('Missing server/public/images/placeholder.png');
}

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  console.error('Missing MONGODB_URI in server/.env');
  process.exit(1);
}

mongoose
  .connect(mongoUri)
  .then(() => {
    const ops = products.map((product, index) => {
      const images = product.colors.map(({ image }) => image);
      const doc = {
        ...product,
        externalId: 9000001 + index,
        catalogVersion: CATALOG_VERSION,
        images,
        reviews: [],
      };
      return {
        updateOne: {
          filter: { sku: product.sku },
          update: { $set: doc },
          upsert: true,
        },
      };
    });
    ops.push({
      deleteMany: {
        filter: { catalogVersion: CATALOG_VERSION, sku: { $nin: products.map(({ sku }) => sku) } },
      },
    });

    return Product.bulkWrite(ops, { ordered: false });
  })
  .then((result) => {
    console.log('MongoDB seed complete:', {
      total: products.length,
      upserted: result.upsertedCount,
      modified: result.modifiedCount,
      deleted: result.deletedCount,
    });
  })
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(() => {
    mongoose.connection.close();
  });