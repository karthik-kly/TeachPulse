import mongoose from 'mongoose';

const bookmarkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'userId is required'],
      index: true,
    },
    articleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Article',
      required: [true, 'articleId is required'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },
  {
    timestamps: false,
    versionKey: false,
  }
);

// A user can bookmark a given article only once.
bookmarkSchema.index({ userId: 1, articleId: 1 }, { unique: true, name: 'uniq_user_article_bookmark' });

const Bookmark = mongoose.model('Bookmark', bookmarkSchema);

export default Bookmark;
