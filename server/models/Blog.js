import mongoose from 'mongoose';

export const BLOG_CATEGORIES = [
  'Technology',
  'Design',
  'Engineering',
  'Culture',
  'Productivity',
  'Business',
  'Science',
  'Lifestyle',
  'Travel',
  'Other',
];

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    content: {
      type: String,
      required: [true, 'Blog content is required'],
      minlength: [20, 'Blog content must be at least 20 characters'],
    },
    coverImage: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: BLOG_CATEGORIES,
        message: 'Selected category is not supported',
      },
      default: 'Technology',
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 10,
        message: 'You can attach up to 10 tags per post',
      },
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    readTime: {
      type: Number,
      default: 1,
      min: 1,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

blogSchema.index({ title: 'text', description: 'text', content: 'text', tags: 'text', category: 'text' });
blogSchema.index({ createdAt: -1 });
blogSchema.index({ category: 1, createdAt: -1 });

const Blog = mongoose.model('Blog', blogSchema);
export default Blog;
