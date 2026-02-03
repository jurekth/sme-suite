import z from "zod";

/**
 * Slug Utilities
 * 
 * Validation and generation utilities for project subdomain slugs.
 * Slugs are used for subdomain routing: <slug>.jrth.dev
 */

// =============================================================================
// RESERVED SLUGS
// =============================================================================

/**
 * Reserved slugs that cannot be used by projects.
 * These are reserved for system use or common subdomains.
 */
export const RESERVED_SLUGS = [
  // System subdomains
  'www', 'api', 'app', 'admin', 'mail', 'smtp', 'ftp',
  'cdn', 'static', 'assets', 'media', 'img', 'images',
  // Auth/account
  'auth', 'login', 'signup', 'register', 'account', 'oauth',
  // App sections
  'dashboard', 'settings', 'help', 'support', 'docs', 'documentation',
  // Content
  'blog', 'news', 'status', 'health',
  // Development
  'test', 'dev', 'staging', 'preview', 'demo',
  // Infrastructure
  'ns1', 'ns2', 'mx', 'pop', 'imap', 'webmail',
] as const;

export type ReservedSlug = typeof RESERVED_SLUGS[number];

// =============================================================================
// VALIDATION
// =============================================================================

/**
 * Slug validation schema.
 * 
 * Rules:
 * - 3-63 characters
 * - Lowercase letters, numbers, and hyphens only
 * - Must start and end with a letter or number
 * - Cannot be a reserved slug
 */
export const ProjectSlugSchema = z
  .string()
  .min(3, "Subdomain must be at least 3 characters")
  .max(63, "Subdomain must be at most 63 characters")
  .regex(/^[a-z0-9]/, "Subdomain must start with a letter or number")
  .regex(/[a-z0-9]$/, "Subdomain must end with a letter or number")
  .regex(/^[a-z0-9-]+$/, "Subdomain can only contain lowercase letters, numbers, and hyphens")
  .refine(
    (slug) => !slug.includes('--'),
    "Subdomain cannot contain consecutive hyphens"
  )
  .refine(
    (slug) => !RESERVED_SLUGS.includes(slug as ReservedSlug),
    "This subdomain is reserved"
  );

export type ProjectSlug = z.infer<typeof ProjectSlugSchema>;

/**
 * Check if a slug is reserved.
 */
export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.includes(slug as ReservedSlug);
}

// =============================================================================
// GENERATION
// =============================================================================

/**
 * Generate a slug from a project name.
 * 
 * @param name - The project name to convert
 * @returns A valid slug (may need uniqueness check)
 * 
 * @example
 * generateSlugFromName("My Business") // "my-business"
 * generateSlugFromName("Café & Restaurant!") // "caf-restaurant"
 */
export function generateSlugFromName(name: string): string {
  let slug = name
    .toLowerCase()
    .trim()
    // Normalize unicode characters (é → e, etc.)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    // Remove special characters except spaces and hyphens
    .replace(/[^a-z0-9\s-]/g, '')
    // Replace spaces with hyphens
    .replace(/\s+/g, '-')
    // Collapse multiple hyphens
    .replace(/-+/g, '-')
    // Trim hyphens from ends
    .replace(/^-+|-+$/g, '')
    // Max length
    .slice(0, 63);
  
  // Ensure minimum length
  if (slug.length < 3) {
    slug = slug.padEnd(3, '0');
  }
  
  // Ensure it ends with alphanumeric (in case we sliced mid-hyphen)
  slug = slug.replace(/-+$/, '');
  if (slug.length < 3) {
    slug = slug.padEnd(3, '0');
  }
  
  return slug;
}

/**
 * Generate a unique slug by appending a suffix if needed.
 * 
 * @param baseName - The project name to generate from
 * @param existingSlugs - Array of slugs that are already taken
 * @returns A unique slug
 * 
 * @example
 * generateUniqueSlug("My Business", ["my-business"]) // "my-business-1"
 * generateUniqueSlug("My Business", ["my-business", "my-business-1"]) // "my-business-2"
 */
export function generateUniqueSlug(
  baseName: string,
  existingSlugs: string[]
): string {
  const baseSlug = generateSlugFromName(baseName);
  
  // Check if base slug is available and not reserved
  if (!existingSlugs.includes(baseSlug) && !isReservedSlug(baseSlug)) {
    return baseSlug;
  }
  
  // Append numeric suffix until we find an available one
  let counter = 1;
  let candidate = `${baseSlug}-${counter}`;
  
  while (existingSlugs.includes(candidate) || isReservedSlug(candidate)) {
    counter++;
    candidate = `${baseSlug}-${counter}`;
    
    // Safety limit
    if (counter > 1000) {
      // Fallback to random suffix
      candidate = `${baseSlug}-${Date.now().toString(36)}`;
      break;
    }
  }
  
  return candidate;
}

/**
 * Validate a slug string and return validation result.
 * 
 * @param slug - The slug to validate
 * @returns Validation result with success flag and error message if invalid
 */
export function validateSlug(slug: string): { valid: boolean; error?: string } {
  const result = ProjectSlugSchema.safeParse(slug);
  
  if (result.success) {
    return { valid: true };
  }
  
  // Return first error message
  const issues = result.error.issues;
  const error = issues[0]?.message || "Invalid subdomain";
  return { valid: false, error };
}
