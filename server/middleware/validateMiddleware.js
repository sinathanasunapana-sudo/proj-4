import { validationResult } from 'express-validator';
import { removeUploadedFile, toPublicUploadPath } from '../utils/fileHelper.js';

export function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  // Clean up any uploaded image if validation fails after multer parsed the file
  if (req.file?.filename) {
    removeUploadedFile(toPublicUploadPath(req.file.filename));
  }

  const formatted = errors.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  return res.status(400).json({
    success: false,
    message: formatted[0]?.message || 'Validation failed',
    errors: formatted,
  });
}
