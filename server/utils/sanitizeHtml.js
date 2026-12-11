const BLOCKED_TAGS_WITH_BODY = /<(script|style|iframe|object|embed|svg|math|form|input|textarea|button)[^>]*>[\s\S]*?<\/\1>/gi;
const BLOCKED_SELF_CLOSING = /<(script|style|iframe|object|embed|meta|link|base|input)[^>]*\/?>/gi;
const ALLOWED_TAGS = new Set([
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'blockquote',
  'ul',
  'ol',
  'li',
  'a',
  'code',
  'pre',
  'br',
  'hr',
  'div',
  'span',
]);

/**
 * Sanitizes rich-text HTML from the blog editor to prevent XSS while preserving
 * editorial formatting tags (headings, lists, blockquotes, links, inline styles).
 */
export function sanitizeBlogHtml(rawHtml = '') {
  if (typeof rawHtml !== 'string') return '';

  let cleaned = rawHtml
    .replace(BLOCKED_TAGS_WITH_BODY, '')
    .replace(BLOCKED_SELF_CLOSING, '');

  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (match, tagName, attrs) => {
    const tag = tagName.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) {
      return '';
    }

    const isClosing = match.startsWith('</');
    if (isClosing) {
      return `</${tag}>`;
    }

    if (tag === 'a') {
      const hrefMatch = attrs.match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const rawHref = hrefMatch ? (hrefMatch[1] || hrefMatch[2] || hrefMatch[3] || '').trim() : '';
      const isSafeUrl = /^https?:\/\//i.test(rawHref) || rawHref.startsWith('/');
      if (!isSafeUrl) {
        return '<a>';
      }
      const escapedHref = rawHref.replace(/"/g, '&quot;');
      return `<a href="${escapedHref}" target="_blank" rel="noopener noreferrer">`;
    }

    if (tag === 'br' || tag === 'hr') {
      return `<${tag} />`;
    }

    return `<${tag}>`;
  });

  return cleaned.trim();
}

export function stripHtmlToPlainText(html = '') {
  return String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function calculateReadTime(htmlOrText = '') {
  const plain = stripHtmlToPlainText(htmlOrText);
  if (!plain) return 1;
  const wordCount = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}
