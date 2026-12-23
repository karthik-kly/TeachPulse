import mongoose from 'mongoose';

export const SOURCE_TYPES = ['api', 'rss'];

const articleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 500,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 5000,
    },
    sourceName: {
      type: String,
      required: [true, 'Source name is required'],
      trim: true,
      maxlength: 200,
    },
    sourceType: {
      type: String,
      required: [true, 'Source type is required'],
      enum: {
        values: SOURCE_TYPES,
        message: 'sourceType must be one of: {VALUE}',
      },
    },
    originalUrl: {
      type: String,
      required: [true, 'Original URL is required'],
      trim: true,
      maxlength: 2048,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: null,
      maxlength: 2048,
    },
    category: {
      type: String,
      trim: true,
      lowercase: true,
      default: 'general',
      maxlength: 100,
      index: true,
    },
    author: {
      type: String,
      trim: true,
      default: null,
      maxlength: 200,
    },
    publishedAt: {
      type: Date,
      index: true,
    },
    collectedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
    versionKey: false,
  }
);

// Prevents duplicate articles across collection runs.
articleSchema.index({ originalUrl: 1 }, { unique: true, name: 'uniq_originalUrl' });

// Common listing pattern: newest first, optionally filtered by category.
articleSchema.index({ category: 1, publishedAt: -1 });

const Article = mongoose.model('Article', articleSchema);

export default Article;
