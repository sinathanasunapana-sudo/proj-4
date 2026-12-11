import mongoose from 'mongoose';
import Blog from '../models/Blog.js';
import User, { PUBLIC_USER_FIELDS } from '../models/User.js';
import { removeUploadedFile, toPublicUploadPath } from '../utils/fileHelper.js';

export async function getMyProfile(req, res, next) {
  try {
    const totalBlogs = await Blog.countDocuments({ author: req.user._id });
    return res.status(200).json({
      success: true,
      user: req.user.toSafeObject(),
      totalBlogs,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateMyProfile(req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      if (req.file?.filename) {
        removeUploadedFile(toPublicUploadPath(req.file.filename));
      }
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
    }

    const fullName = req.body.fullName?.trim();
    const username = req.body.username?.trim().toLowerCase();
    const bio = req.body.bio !== undefined ? req.body.bio.trim() : user.bio;

    if (username && username !== user.username) {
      const existingUsername = await User.findOne({
        username,
        _id: { $ne: user._id },
      });
      if (existingUsername) {
        if (req.file?.filename) {
          removeUploadedFile(toPublicUploadPath(req.file.filename));
        }
        return res.status(409).json({
          success: false,
          message: 'This username is already taken.',
        });
      }
      user.username = username;
    }

    if (fullName) {
      user.fullName = fullName;
    }

    user.bio = bio;

    if (req.file?.filename) {
      const previousImage = user.profileImage;
      user.profileImage = toPublicUploadPath(req.file.filename);
      if (previousImage) {
        removeUploadedFile(previousImage);
      }
    } else if (req.body.removeProfileImage === 'true' && user.profileImage) {
      removeUploadedFile(user.profileImage);
      user.profileImage = '';
    }

    await user.save();

    const totalBlogs = await Blog.countDocuments({ author: user._id });

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toSafeObject(),
      totalBlogs,
    });
  } catch (error) {
    if (req.file?.filename) {
      removeUploadedFile(toPublicUploadPath(req.file.filename));
    }
    return next(error);
  }
}

export async function getPublicProfile(req, res, next) {
  try {
    const identifier = req.params.username?.trim().toLowerCase();
    const user = await User.findOne({ username: identifier }).select(PUBLIC_USER_FIELDS);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Author profile not found.',
      });
    }

    const totalBlogs = await Blog.countDocuments({ author: user._id });

    return res.status(200).json({
      success: true,
      user,
      totalBlogs,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getUserBlogs(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format.',
      });
    }

    const user = await User.findById(id).select(PUBLIC_USER_FIELDS);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const blogs = await Blog.find({ author: user._id })
      .populate('author', PUBLIC_USER_FIELDS)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      user,
      blogs,
      totalBlogs: blogs.length,
    });
  } catch (error) {
    return next(error);
  }
}
