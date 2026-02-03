/**
 * SSR Page Renderer - Hono Server
 * 
 * This server renders pages from the database as HTML with React hydration.
 * It's designed to be deployed separately from the main server,
 * allowing for fast, cacheable page rendering with full interactivity.
 * 
 * Subdomain Routing:
 * - Caddy reverse proxy sets X-Project-Slug header from subdomain
 * - Example: my-business.jrth.dev → X-Project-Slug: my-business
 * 
 * Routes:
 * - GET /               - Render home page (page with empty slug)
 * - GET /:pageSlug      - Render a specific page
 * - POST /preview       - Render preview from JSON body
 * - GET /health         - Health check
 * - GET /_assets/*      - Static assets (client JS bundle)
 * 
 * Legacy Routes (for development/testing):
 * - GET /_legacy/:projectId/:pageSlug - Direct access by project ID
 */

import { Hono } from 'hono';
import { logger } from 'hono/logger';
import { serveStatic } from 'hono/bun';
import { db } from '@sme-suite/db';
import { page, project, media } from '@sme-suite/db/schema/index';
import { eq, and, inArray } from 'drizzle-orm';
import { type Branding, DEFAULT_BRANDING } from '@sme-suite/editor-content';
import {
  renderPageToHtml,
  collectMediaIds,
  generateMediaUrls,
  type PageContent,
  type MediaUrlMap,
} from './render';

const app = new Hono();

// Middleware
app.use('*', logger());

// Serve static assets (client bundle)
app.use('/_assets/*', serveStatic({ 
  root: './dist',
  rewriteRequestPath: (path) => path.replace(/^\/_assets/, ''),
}));

// Health check
app.get('/health', (c) => {
  return c.json({ status: 'ok', service: 'renderer' });
});

/**
 * Prefetch media URLs for all images in the content.
 * Queries the database for media records and generates imgproxy URLs.
 */
async function prefetchMediaUrls(content: PageContent): Promise<MediaUrlMap> {
  const mediaIds = collectMediaIds(content);

  if (mediaIds.length === 0) {
    return {};
  }

  // Batch query media records
  const mediaRecords = await db
    .select({ id: media.id, s3Key: media.s3Key })
    .from(media)
    .where(inArray(media.id, mediaIds as any[]));

  // Generate imgproxy URLs
  return generateMediaUrls(mediaRecords);
}

/**
 * Render a page given project and page data.
 * Shared between subdomain routing and legacy routing.
 */
async function renderPage(
  pageData: typeof page.$inferSelect,
  projectData: typeof project.$inferSelect
): Promise<string> {
  // Parse content (stored as JSONB in database)
  // The database might store content in different formats:
  // 1. { page: { rootOrder, nodes }, branding: {...} } - wrapped format
  // 2. { rootOrder, nodes } - direct format
  const rawContent = pageData.content as any;

  // Try to extract content - handle both wrapped and direct formats
  let pageContent: PageContent | undefined;
  let branding: Branding | undefined;

  if (rawContent?.page?.rootOrder && rawContent?.page?.nodes) {
    // Wrapped format: { page: {...}, branding: {...} }
    pageContent = rawContent.page;
    branding = rawContent.branding;
  } else if (rawContent?.rootOrder && rawContent?.nodes) {
    // Direct format: { rootOrder, nodes }
    pageContent = rawContent;
    branding = undefined;
  }

  // Provide default empty structure if no content
  const content: PageContent = pageContent && pageContent.rootOrder && pageContent.nodes
    ? pageContent
    : { rootOrder: [], nodes: {} };

  // Prefetch media URLs for all images
  const mediaUrls = await prefetchMediaUrls(content);

  // Render the page to HTML with branding and resolved media URLs
  return renderPageToHtml({
    title: `${pageData.name} | ${projectData.name}`,
    content,
    branding: branding || DEFAULT_BRANDING,
    mediaUrls,
  });
}

/**
 * Query page by project subdomain and page slug.
 * Only returns published projects.
 */
async function getPageByProjectSubdomain(subdomain: string, pageSlug: string = "") {
  const result = await db
    .select({
      page: page,
      project: project,
    })
    .from(page)
    .innerJoin(project, eq(page.projectId, project.id))
    .where(
      and(
        eq(project.subdomain, subdomain),
        eq(project.isPublished, true),
        eq(page.slug, pageSlug)
      )
    )
    .limit(1);

  return result[0] || null;
}

/**
 * Query page by project ID and page slug (legacy).
 */
async function getPageByProjectId(projectId: string, pageSlug: string) {
  const result = await db
    .select({
      page: page,
      project: project,
    })
    .from(page)
    .innerJoin(project, eq(page.projectId, project.id))
    .where(
      and(
        eq(project.id, projectId as never),
        eq(page.slug, pageSlug)
      )
    )
    .limit(1);

  return result[0] || null;
}

// =============================================================================
// SUBDOMAIN ROUTING
// =============================================================================

// Home page (subdomain routing)
app.get('/', async (c) => {
  const projectSlug = c.req.header('X-Project-Slug');

  // If no subdomain header, this might be a direct access - show error
  if (!projectSlug) {
    return c.json({
      error: 'Missing X-Project-Slug header',
      hint: 'This endpoint expects subdomain routing via Caddy proxy'
    }, 400);
  }

  try {
    // Query the home page (empty slug) for this project
    const row = await getPageByProjectSubdomain(projectSlug, "");

    if (!row) {
      return c.notFound();
    }

    const html = await renderPage(row.page, row.project);
    return c.html(html);
  } catch (error) {
    console.error('Error rendering home page:', error);
    return c.json({ error: 'Failed to render page' }, 500);
  }
});

// Specific page (subdomain routing)
// Note: This must come after /health and /preview to avoid matching them
app.get('/:pageSlug', async (c) => {
  const projectSlug = c.req.header('X-Project-Slug');
  const pageSlug = c.req.param('pageSlug');

  // Skip if this looks like a special route
  if (pageSlug === 'health' || pageSlug === 'preview' || pageSlug.startsWith('_legacy')) {
    return c.notFound();
  }

  // If no subdomain header, this might be a direct access - show error
  if (!projectSlug) {
    return c.json({
      error: 'Missing X-Project-Slug header',
      hint: 'This endpoint expects subdomain routing via Caddy proxy'
    }, 400);
  }

  try {
    const row = await getPageByProjectSubdomain(projectSlug, pageSlug);

    if (!row) {
      return c.notFound();
    }

    const html = await renderPage(row.page, row.project);
    return c.html(html);
  } catch (error) {
    console.error('Error rendering page:', error);
    return c.json({ error: 'Failed to render page' }, 500);
  }
});

// =============================================================================
// LEGACY ROUTING (for development/testing)
// =============================================================================

// Legacy: Render a page by project ID and page slug
app.get('/_legacy/:projectId/:pageSlug', async (c) => {
  const projectId = c.req.param('projectId');
  const pageSlug = c.req.param('pageSlug');

  try {
    const row = await getPageByProjectId(projectId, pageSlug);

    if (!row) {
      return c.notFound();
    }

    const html = await renderPage(row.page, row.project);
    return c.html(html);
  } catch (error) {
    console.error('Error rendering page:', error);
    return c.json({ error: 'Failed to render page' }, 500);
  }
});

// =============================================================================
// PREVIEW
// =============================================================================

// Preview endpoint - accepts JSON body with content
app.post('/preview', async (c) => {
  try {
    const body = await c.req.json<{
      title?: string;
      content: PageContent;
      branding?: Branding;
      mediaUrls?: MediaUrlMap;
    }>();

    // For preview, mediaUrls should be provided by the caller
    // or we can prefetch them if needed
    let mediaUrls = body.mediaUrls || {};

    // If no mediaUrls provided, prefetch them
    if (Object.keys(mediaUrls).length === 0) {
      mediaUrls = await prefetchMediaUrls(body.content);
    }

    const html = renderPageToHtml({
      title: body.title || 'Preview',
      content: body.content,
      branding: body.branding || DEFAULT_BRANDING,
      mediaUrls,
    });

    return c.html(html);
  } catch (error) {
    console.error('Error rendering preview:', error);
    return c.json({ error: 'Failed to render preview' }, 500);
  }
});

// Start server
const port = 3003;

console.log(`Renderer server starting on port ${port}`);

export default {
  port,
  fetch: app.fetch,
};
