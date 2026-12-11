import express from 'express';
import { body } from 'express-validator';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../controllers/authController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { uploadImage } from '../middleware/uploadMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post(
  '/register',
  uploadImage.single('profileImage'),
  [
    body('fullName')
      .trim()
      .notEmpty()
      .withMessage('Full name is required.')
      .isLength({ min: 2, max: 80 })
      .withMessage('Full name must be between 2 and 80 characters.'),
    body('username')
      .trim()
      .notEmpty()
      .withMessage('Username is required.')
      .isLength({ min: 3, max: 30 })
      .withMessage('Username must be between 3 and 30 characters.')
      .matches(/^[a-zA-Z0-9_.-]+$/)
      .withMessage('Username may only contain letters, numbers, underscores, dots, and hyphens.'),
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email address is required.')
      .isEmail()
      .withMessage('Please enter a valid email address.'),
    body('password')
      .notEmpty()
      .withMessage('Password is required.')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long.'),
    body('confirmPassword')
      .optional()
      .custom((value, { req }) => {
        if (value !== req.body.password) {
          throw new Error('Passwords do not match.');
        }
        return true;
      }),
  ],
  handleValidationErrors,
  registerUser
);

router.post(
  '/login',
  [
    body('password').notEmpty().withMessage('Password is required.'),
    body().custom((_value, { req }) => {
      const id = req.body.identifier || req.body.email || req.body.username;
      if (!id || !String(id).trim()) {
        throw new Error('Email or username is required.');
      }
      return true;
    }),
  ],
  handleValidationErrors,
  loginUser
);

router.post('/logout', logoutUser);

router.get('/me', verifyToken, getCurrentUser);

export default router;
