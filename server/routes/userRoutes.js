import express from 'express';
import { body } from 'express-validator';
import {
  getMyProfile,
  getPublicProfile,
  getUserBlogs,
  updateMyProfile,
} from '../controllers/userController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { uploadImage } from '../middleware/uploadMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.get('/profile', verifyToken, getMyProfile);

router.put(
  '/profile',
  verifyToken,
  uploadImage.single('profileImage'),
  [
    body('fullName')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Full name must be between 2 and 80 characters.'),
    body('username')
      .optional()
      .trim()
      .isLength({ min: 3, max: 30 })
      .withMessage('Username must be between 3 and 30 characters.')
      .matches(/^[a-zA-Z0-9_.-]+$/)
      .withMessage('Username may only contain letters, numbers, underscores, dots, and hyphens.'),
    body('bio')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Biography cannot exceed 500 characters.'),
  ],
  handleValidationErrors,
  updateMyProfile
);

router.get('/public/:username', getPublicProfile);
router.get('/:id/blogs', getUserBlogs);

export default router;
