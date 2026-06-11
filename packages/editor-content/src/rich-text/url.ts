const SAFE_URL_PATTERN = /^(https?:\/\/|mailto:|tel:|\/|#)/i;

/**
 * Only allow link destinations a site visitor can safely follow. Anything
 * else (javascript:, data:, vbscript:, ...) is rejected.
 */
export function sanitizeRichTextUrl(url: string): string | null {
  const trimmed = url.trim();
  return SAFE_URL_PATTERN.test(trimmed) ? trimmed : null;
}
