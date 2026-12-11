import { API_ORIGIN } from './constants';

export function resolveMediaUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path) || path.startsWith('blob:') || path.startsWith('data:')) {
    return path;
  }
  if (path.startsWith('/uploads/') && !import.meta.env.DEV && API_ORIGIN) {
    return `${API_ORIGIN}${path}`;
  }
  return path;
}
