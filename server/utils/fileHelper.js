import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const UPLOADS_DIR = path.resolve(__dirname, '../uploads');

export function ensureUploadsDir() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function toPublicUploadPath(filename) {
  if (!filename) return '';
  return `/uploads/${filename}`;
}

export function removeUploadedFile(publicPath) {
  if (!publicPath || typeof publicPath !== 'string') return;
  if (!publicPath.startsWith('/uploads/')) return;

  const filename = path.basename(publicPath);
  const fullPath = path.join(UPLOADS_DIR, filename);

  // Prevent path traversal outside uploads directory
  if (!fullPath.startsWith(UPLOADS_DIR)) return;

  fs.unlink(fullPath, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.warn(`Could not delete upload ${filename}: ${err.message}`);
    }
  });
}
