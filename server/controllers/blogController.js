import mongoose from 'mongoose';
import Blog, { BLOG_CATEGORIES } from '../models/Blog.js';
import Comment from '../models/Comment.js';
import User, { PUBLIC_USER_FIELDS } from '../models/User.js';
import { removeUploadedFile, toPublicUploadPath } from '../utils/fileHelper.js';
import {
  calculateReadTime,
  sanitizeBlogHtml,
  stripHtmlToPlainText,
} from '../utils/sanitizeHtml.js';

function escapeRegex(value = '') {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseTags(rawTags) {
  if (!rawTags) return [];
  let list = [];
  if (Array.isArray(rawTags)) {
    list = rawTags;
  } else if (typeof rawTags === 'string') {
    const trimmed = rawTags.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        list = Array.isArray(parsed) ? parsed : trimmed.split(',');
      } catch {
        list = trimmed.split(',');
      }
    } else {
      list = trimmed.split(',');
    }
  }

  const seen = new Set();
  const result = [];
  for (const item of list) {
    const cleaned = String(item).trim().replace(/^#+/, '').toLowerCase();
    if (cleaned && !seen.has(cleaned) && result.length < 10) {
      seen.add(cleaned);
      result.push(cleaned);
    }
  }
  return result;
}

export async function getAllBlogs(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));
    const category = req.query.category?.trim();
    const tag = req.query.tag?.trim().toLowerCase();
    const featuredParam = req.query.featured;
    const sortParam = req.query.sort || 'latest';

    const filter = {};
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (tag) {
      filter.tags = tag;
    }
    if (featuredParam === 'true') {
      filter.featured = true;
    }

    let sortStage = { createdAt: -1 };
    if (sortParam === 'oldest') {
      sortStage = { createdAt: 1 };
    } else if (sortParam === 'popular') {
      sortStage = { featured: -1, views: -1, createdAt: -1 };
    }

    const total = await Blog.countDocuments(filter);
    const blogs = await Blog.find(filter)
      .populate('author', PUBLIC_USER_FIELDS)
      .sort(sortStage)
      .skip((page - 1) * limit)
      .limit(limit);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return res.status(200).json({
      success: true,
      blogs,
      categories: BLOG_CATEGORIES,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function searchBlogs(req, res, next) {
  try {
    const rawQuery = (req.query.q || req.query.query || '').trim();
    const category = req.query.category?.trim();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));

    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (rawQuery) {
      const regex = new RegExp(escapeRegex(rawQuery), 'i');

      const matchingAuthors = await User.find({
        $or: [{ fullName: regex }, { username: regex }],
      }).select('_id');

      const authorIds = matchingAuthors.map((u) => u._id);

      const orConditions = [
        { title: regex },
        { description: regex },
        { content: regex },
        { category: regex },
        { tags: regex },
      ];

      if (authorIds.length > 0) {
        orConditions.push({ author: { $in: authorIds } });
      }

      filter.$or = orConditions;
    }

    const total = await Blog.countDocuments(filter);
    const blogs = await Blog.find(filter)
      .populate('author', PUBLIC_USER_FIELDS)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return res.status(200).json({
      success: true,
      query: rawQuery,
      blogs,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getBlogById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog post ID.',
      });
    }

    const shouldIncrementView = req.query.noView !== 'true';
    const blog = shouldIncrementView
      ? await Blog.findByIdAndUpdate(id, { $inc: { views: 1 } }, { new: true }).populate(
          'author',
          PUBLIC_USER_FIELDS
        )
      : await Blog.findById(id).populate('author', PUBLIC_USER_FIELDS);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.',
      });
    }

    const relatedCriteria = [
      { category: blog.category },
      ...(blog.tags?.length ? [{ tags: { $in: blog.tags } }] : []),
    ];

    const relatedPosts = await Blog.find({
      _id: { $ne: blog._id },
      $or: relatedCriteria,
    })
      .populate('author', PUBLIC_USER_FIELDS)
      .sort({ createdAt: -1 })
      .limit(3);

    const commentCount = await Comment.countDocuments({ blog: blog._id });

    return res.status(200).json({
      success: true,
      blog,
      relatedPosts,
      commentCount,
    });
  } catch (error) {
    return next(error);
  }
}

export async function createBlog(req, res, next) {
  try {
    const title = req.body.title?.trim();
    const description = req.body.description?.trim();
    const sanitizedContent = sanitizeBlogHtml(req.body.content || '');
    const plainContent = stripHtmlToPlainText(sanitizedContent);

    if (plainContent.length < 20) {
      if (req.file?.filename) {
        removeUploadedFile(toPublicUploadPath(req.file.filename));
      }
      return res.status(400).json({
        success: false,
        message: 'Blog content must contain at least 20 characters of readable text.',
      });
    }

    const category = BLOG_CATEGORIES.includes(req.body.category)
      ? req.body.category
      : 'Technology';
    const tags = parseTags(req.body.tags);
    const featured = req.body.featured === true || req.body.featured === 'true';
    const coverImage = req.file?.filename ? toPublicUploadPath(req.file.filename) : '';
    const readTime = calculateReadTime(sanitizedContent);

    const blog = await Blog.create({
      title,
      description,
      content: sanitizedContent,
      coverImage,
      category,
      tags,
      featured,
      readTime,
      author: req.user._id,
    });

    await blog.populate('author', PUBLIC_USER_FIELDS);

    return res.status(201).json({
      success: true,
      message: 'Blog post published successfully.',
      blog,
    });
  } catch (error) {
    if (req.file?.filename) {
      removeUploadedFile(toPublicUploadPath(req.file.filename));
    }
    return next(error);
  }
}

export async function updateBlog(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      if (req.file?.filename) {
        removeUploadedFile(toPublicUploadPath(req.file.filename));
      }
      return res.status(400).json({
        success: false,
        message: 'Invalid blog post ID.',
      });
    }

    const blog = await Blog.findById(id);
    if (!blog) {
      if (req.file?.filename) {
        removeUploadedFile(toPublicUploadPath(req.file.filename));
      }
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.',
      });
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      if (req.file?.filename) {
        removeUploadedFile(toPublicUploadPath(req.file.filename));
      }
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to edit this blog post.',
      });
    }

    const sanitizedContent = sanitizeBlogHtml(req.body.content || '');
    const plainContent = stripHtmlToPlainText(sanitizedContent);
    if (plainContent.length < 20) {
      if (req.file?.filename) {
        removeUploadedFile(toPublicUploadPath(req.file.filename));
      }
      return res.status(400).json({
        success: false,
        message: 'Blog content must contain at least 20 characters of readable text.',
      });
    }

    blog.title = req.body.title?.trim() || blog.title;
    blog.description = req.body.description?.trim() || blog.description;
    blog.content = sanitizedContent;
    blog.category = BLOG_CATEGORIES.includes(req.body.category)
      ? req.body.category
      : blog.category;
    blog.tags = parseTags(req.body.tags);
    if (req.body.featured !== undefined) {
      blog.featured = req.body.featured === true || req.body.featured === 'true';
    }
    blog.readTime = calculateReadTime(sanitizedContent);

    if (req.file?.filename) {
      const previousCover = blog.coverImage;
      blog.coverImage = toPublicUploadPath(req.file.filename);
      if (previousCover) {
        removeUploadedFile(previousCover);
      }
    } else if (req.body.removeCoverImage === 'true' && blog.coverImage) {
      removeUploadedFile(blog.coverImage);
      blog.coverImage = '';
    }

    await blog.save();
    await blog.populate('author', PUBLIC_USER_FIELDS);

    return res.status(200).json({
      success: true,
      message: 'Blog post updated successfully.',
      blog,
    });
  } catch (error) {
    if (req.file?.filename) {
      removeUploadedFile(toPublicUploadPath(req.file.filename));
    }
    return next(error);
  }
}

export async function deleteBlog(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog post ID.',
      });
    }

    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.',
      });
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this blog post.',
      });
    }

    await Comment.deleteMany({ blog: blog._id });

    if (blog.coverImage) {
      removeUploadedFile(blog.coverImage);
    }

    await blog.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Blog post and associated comments deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
}
