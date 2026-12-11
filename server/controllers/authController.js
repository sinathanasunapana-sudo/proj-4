import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { removeUploadedFile, toPublicUploadPath } from '../utils/fileHelper.js';
import { getCookieOptions, signAuthToken } from '../utils/token.js';

export async function registerUser(req, res, next) {
  try {
    const fullName = req.body.fullName?.trim();
    const username = req.body.username?.trim().toLowerCase();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      if (req.file?.filename) {
        removeUploadedFile(toPublicUploadPath(req.file.filename));
      }
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      if (req.file?.filename) {
        removeUploadedFile(toPublicUploadPath(req.file.filename));
      }
      return res.status(409).json({
        success: false,
        message: 'This username is already taken. Please choose another one.',
      });
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const profileImage = req.file?.filename ? toPublicUploadPath(req.file.filename) : '';

    const user = await User.create({
      fullName,
      username,
      email,
      password: hashedPassword,
      profileImage,
    });

    const token = signAuthToken(user._id.toString());
    res.cookie('token', token, getCookieOptions());

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      user: user.toSafeObject(),
      token,
    });
  } catch (error) {
    if (req.file?.filename) {
      removeUploadedFile(toPublicUploadPath(req.file.filename));
    }
    return next(error);
  }
}

export async function loginUser(req, res, next) {
  try {
    const rawIdentifier = (req.body.identifier || req.body.email || req.body.username || '')
      .trim()
      .toLowerCase();
    const password = req.body.password || '';

    const user = await User.findOne({
      $or: [{ email: rawIdentifier }, { username: rawIdentifier }],
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email/username and password.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email/username and password.',
      });
    }

    const token = signAuthToken(user._id.toString());
    res.cookie('token', token, getCookieOptions());

    return res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      user: user.toSafeObject(),
      token,
    });
  } catch (error) {
    return next(error);
  }
}

export function logoutUser(_req, res) {
  const cookieOptions = getCookieOptions();
  res.clearCookie('token', {
    httpOnly: cookieOptions.httpOnly,
    secure: cookieOptions.secure,
    sameSite: cookieOptions.sameSite,
    path: cookieOptions.path,
  });

  return res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
}

export async function getCurrentUser(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
}
