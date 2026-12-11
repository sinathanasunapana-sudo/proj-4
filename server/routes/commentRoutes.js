import express from 'express';
import { body } from 'express-validator';
import {
  createComment,
  deleteComment,
  getCommentsByBlog,
} from '../controllers/commentController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.get('/:blogId', getCommentsByBlog);

router.post(
  '/',
  verifyToken,
  [
    body('blogId').notEmpty().withMessage('Blog ID is required.'),
    body('text')
      .trim()
      .notEmpty()
      .withMessage('Comment text cannot be empty.')
      .isLength({ max: 1000 })
      .withMessage('Comment cannot exceed 1000 characters.'),
  ],
  handleValidationErrors,
  createComment
);

router.delete('/:id', verifyToken, deleteComment);

export default router;
