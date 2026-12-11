import { getInitials } from '../utils/formatDate';
import { resolveMediaUrl } from '../utils/mediaUrl';

export default function Avatar({ src, name = 'User', size = 'md', className = '' }) {
  const imageUrl = resolveMediaUrl(src);
  const sizeClass = `avatar-${size}`;

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className={`avatar ${sizeClass} ${className}`.trim()}
      />
    );
  }

  return (
    <span
      className={`avatar ${sizeClass} ${className}`.trim()}
      aria-label={name}
    >
      {getInitials(name)}
    </span>
  );
}
