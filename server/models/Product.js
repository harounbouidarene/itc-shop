import mongoose from 'mongoose';

const ColorOptionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    hex: { type: String, required: true },
    image: { type: String, required: true },
  },
  { _id: false }
);

const ReviewSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    author: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    date: { type: String, required: true },
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    externalId: { type: Number, unique: true, sparse: true },
    sku: { type: String, required: true, unique: true, sparse: true },
    catalogVersion: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    brand: {
      type: String,
      enum: ['Zara', 'Bershka', 'Nike', 'Adidas', 'Puma', 'Dior', 'Rolex', 'Pull&Bear'],
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: ['shoes', 'pants', 'tshirts', 'jackets', 'watches', 'caps'],
      required: true,
      index: true,
    },
    price: { type: Number, required: true },
    compareAtPrice: { type: Number },
    rating: { type: Number, default: 4.5 },
    reviewCount: { type: Number, default: 0 },
    images: { type: [String], default: [] },
    colors: { type: [ColorOptionSchema], default: [] },
    sizes: { type: [String], default: ['One Size'] },
    stock: { type: Number, default: 10 },
    flashDealEndsAt: { type: String },
    reviews: { type: [ReviewSchema], default: [] },
  },
  { timestamps: true }
);

ProductSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = String(ret.sku ?? ret.externalId ?? ret._id);
    delete ret._id;
    return ret;
  },
});

export const Product = mongoose.model('Product', ProductSchema);