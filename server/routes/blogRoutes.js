import express from 'express';
import { body } from 'express-validator';
import {
  createBlog,
  deleteBlog,
  getAllBlogs,
  getBlogById,
  searchBlogs,
  updateBlog,
} from '../controllers/blogController.js';
import { BLOG_CATEGORIES } from '../models/Blog.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { uploadImage } from '../middleware/uploadMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = express.Router();

const blogValidators = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Blog title is required.')
    .isLength({ min: 3, max: 160 })
    .withMessage('Title must be between 3 and 160 characters.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Short description is required.')
    .isLength({ min: 10, max: 500 })
    .withMessage('Short description must be between 10 and 500 characters.'),
  body('content').notEmpty().withMessage('Blog content is required.'),
  body('category')
    .optional()
    .isIn(BLOG_CATEGORIES)
    .withMessage('Please select a valid category.'),
];

router.get('/', getAllBlogs);
router.get('/search', searchBlogs);
router.get('/:id', getBlogById);

router.post(
  '/',
  verifyToken,
  uploadImage.single('coverImage'),
  blogValidators,
  handleValidationErrors,
  createBlog
);

router.put(
  '/:id',
  verifyToken,
  uploadImage.single('coverImage'),
  blogValidators,
  handleValidationErrors,
  updateBlog
);

router.delete('/:id', verifyToken, deleteBlog);

export default router;
