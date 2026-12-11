import mongoose from 'mongoose';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';
import { PUBLIC_USER_FIELDS } from '../models/User.js';

export async function getCommentsByBlog(req, res, next) {
  try {
    const { blogId } = req.params;
    if (!mongoose.isValidObjectId(blogId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog post ID.',
      });
    }

    const comments = await Comment.find({ blog: blogId })
      .populate('user', PUBLIC_USER_FIELDS)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      comments,
    });
  } catch (error) {
    return next(error);
  }
}

export async function createComment(req, res, next) {
  try {
    const { blogId, text } = req.body;
    if (!mongoose.isValidObjectId(blogId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog post ID.',
      });
    }

    const blog = await Blog.findById(blogId).select('_id');
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.',
      });
    }

    const comment = await Comment.create({
      blog: blog._id,
      user: req.user._id,
      text: text.trim(),
    });

    await comment.populate('user', PUBLIC_USER_FIELDS);

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully.',
      comment,
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteComment(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid comment ID.',
      });
    }

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found.',
      });
    }

    const blog = await Blog.findById(comment.blog).select('author');
    const currentUserId = req.user._id.toString();
    const isCommentOwner = comment.user.toString() === currentUserId;
    const isBlogOwner = blog && blog.author.toString() === currentUserId;

    if (!isCommentOwner && !isBlogOwner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this comment.',
      });
    }

    await comment.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Comment deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
}
