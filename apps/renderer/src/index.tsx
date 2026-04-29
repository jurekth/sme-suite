import '@sme-suite/env/renderer';
import { Hono } from 'hono';
import { logger } from 'hono/logger';
import { serveStatic } from 'hono/bun';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '@sme-suite/db';
import { page, project, siteLayout, media } from '@sme-suite/db/schema/index';
import { eq, and, inArray } from 'drizzle-orm';
import {
  type Branding,
  DEFAULT_BRANDING,
  mergeBrandingWithDefaults,
} from '@sme-suite/editor-content';
import {
  renderPageToHtml,
  collectMediaIds,
  generateMediaUrls,
  type PageContent,
  type MediaUrlMap,
} from './render';

const app = new Hono();
const rendererDir = path.dirname(fileURLToPath(import.meta.url));
const assetsRoot = path.resolve(rendererDir, '../assets');

app.use('*', logger());

app.use('/_assets/*', serveStatic({
  root: assetsRoot,
  rewriteRequestPath: (path) => path.replace(/^\/_assets/, ''),
}));

app.get('/health', (c) => {
  return c.json({ status: 'ok', service: 'renderer' });
});

async function prefetchMediaUrls(content: PageContent): Promise<MediaUrlMap> {
  const mediaIds = collectMediaIds(content);
  if (mediaIds.length === 0) return {};

  const mediaRecords = await db
    .select({ id: media.id, s3Key: media.s3Key })
    .from(media)
    .where(inArray(media.id, mediaIds as any[]));

  return generateMediaUrls(mediaRecords);
}

function parseBuilderDocument(raw: unknown): PageContent | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const rootOrder = Array.isArray(obj.rootOrder) ? obj.rootOrder : null;
  const nodes = obj.nodes && typeof obj.nodes === 'object' && !Array.isArray(obj.nodes) ? obj.nodes as Record<string, unknown> : null;
  if (!rootOrder || !nodes) return null;
  return { rootOrder: rootOrder.filter((v): v is string => typeof v === 'string'), nodes: nodes as Record<string, any> };
}

function parsePageContent(raw: unknown): PageContent | null {
  if (!raw) return null;
  if (typeof raw === 'object' && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    if (obj.page && typeof obj.page === 'object') {
      return parseBuilderDocument(obj.page);
    }
  }
  return parseBuilderDocument(raw);
}

interface RenderContext {
  pageContent: PageContent;
  headerContent: PageContent | null;
  footerContent: PageContent | null;
  branding: Branding;
  mediaUrls: MediaUrlMap;
}

async function buildRenderContext(
  pageData: typeof page.$inferSelect,
  projectData: typeof project.$inferSelect,
): Promise<RenderContext> {
  const pageContent = parsePageContent(pageData.content) || { rootOrder: [], nodes: {} };

  const layouts = await db
    .select({ slot: siteLayout.slot, content: siteLayout.content })
    .from(siteLayout)
    .where(eq(siteLayout.projectId, projectData.id));

  let headerContent: PageContent | null = null;
  let footerContent: PageContent | null = null;
  for (const layout of layouts) {
    const parsed = parseBuilderDocument(layout.content);
    if (layout.slot === 'header' && parsed) headerContent = parsed;
    if (layout.slot === 'footer' && parsed) footerContent = parsed;
  }

  const brandingField = (projectData.settings as any)?.branding;
  const branding = brandingField
    ? mergeBrandingWithDefaults(brandingField)
    : DEFAULT_BRANDING;

  const allMediaUrls: MediaUrlMap = {};
  const mediaSources = [pageContent, headerContent, footerContent].filter(
    (c): c is PageContent => c !== null,
  );
  for (const content of mediaSources) {
    const urls = await prefetchMediaUrls(content);
    Object.assign(allMediaUrls, urls);
  }

  return { pageContent, headerContent, footerContent, branding, mediaUrls: allMediaUrls };
}

async function getPageByProjectSubdomain(subdomain: string, pageSlug: string = '') {
  const result = await db
    .select({ page, project })
    .from(page)
    .innerJoin(project, eq(page.projectId, project.id))
    .where(
      and(
        eq(project.subdomain, subdomain),
        eq(project.isPublished, true),
        eq(page.slug, pageSlug),
      ),
    )
    .limit(1);

  return result[0] || null;
}

async function getPageByProjectId(projectId: string, pageSlug: string) {
  const result = await db
    .select({ page, project })
    .from(page)
    .innerJoin(project, eq(page.projectId, project.id))
    .where(
      and(
        eq(project.id, projectId as never),
        eq(page.slug, pageSlug),
      ),
    )
    .limit(1);

  return result[0] || null;
}

app.get('/', async (c) => {
  const projectSlug = c.req.header('X-Project-Slug');
  if (!projectSlug) {
    return c.json({ error: 'Missing X-Project-Slug header' }, 400);
  }

  try {
    const row = await getPageByProjectSubdomain(projectSlug, '');
    if (!row) return c.notFound();

    const ctx = await buildRenderContext(row.page, row.project);
    const html = renderPageToHtml({
      title: `${row.page.name} | ${row.project.name}`,
      content: ctx.pageContent,
      header: ctx.headerContent,
      footer: ctx.footerContent,
      branding: ctx.branding,
      mediaUrls: ctx.mediaUrls,
    });
    return c.html(html);
  } catch (error) {
    console.error('Error rendering home page:', error);
    return c.json({ error: 'Failed to render page' }, 500);
  }
});

app.get('/:pageSlug', async (c) => {
  const projectSlug = c.req.header('X-Project-Slug');
  const pageSlug = c.req.param('pageSlug');

  if (pageSlug === 'health' || pageSlug === 'preview' || pageSlug.startsWith('_legacy')) {
    return c.notFound();
  }

  if (!projectSlug) {
    return c.json({ error: 'Missing X-Project-Slug header' }, 400);
  }

  try {
    const row = await getPageByProjectSubdomain(projectSlug, pageSlug);
    if (!row) return c.notFound();

    const ctx = await buildRenderContext(row.page, row.project);
    const html = renderPageToHtml({
      title: `${row.page.name} | ${row.project.name}`,
      content: ctx.pageContent,
      header: ctx.headerContent,
      footer: ctx.footerContent,
      branding: ctx.branding,
      mediaUrls: ctx.mediaUrls,
    });
    return c.html(html);
  } catch (error) {
    console.error('Error rendering page:', error);
    return c.json({ error: 'Failed to render page' }, 500);
  }
});

app.get('/_legacy/:projectId/:pageSlug', async (c) => {
  const projectId = c.req.param('projectId');
  const pageSlug = c.req.param('pageSlug');

  try {
    const row = await getPageByProjectId(projectId, pageSlug);
    if (!row) return c.notFound();

    const ctx = await buildRenderContext(row.page, row.project);
    const html = renderPageToHtml({
      title: `${row.page.name} | ${row.project.name}`,
      content: ctx.pageContent,
      header: ctx.headerContent,
      footer: ctx.footerContent,
      branding: ctx.branding,
      mediaUrls: ctx.mediaUrls,
    });
    return c.html(html);
  } catch (error) {
    console.error('Error rendering page:', error);
    return c.json({ error: 'Failed to render page' }, 500);
  }
});

app.post('/preview', async (c) => {
  try {
    const body = await c.req.json<{
      title?: string;
      content: PageContent;
      header?: PageContent;
      footer?: PageContent;
      branding?: Branding;
      mediaUrls?: MediaUrlMap;
    }>();

    let mediaUrls = body.mediaUrls || {};
    if (Object.keys(mediaUrls).length === 0) {
      mediaUrls = await prefetchMediaUrls(body.content);
    }

    const html = renderPageToHtml({
      title: body.title || 'Preview',
      content: body.content,
      header: body.header ?? null,
      footer: body.footer ?? null,
      branding: body.branding || DEFAULT_BRANDING,
      mediaUrls,
    });

    return c.html(html);
  } catch (error) {
    console.error('Error rendering preview:', error);
    return c.json({ error: 'Failed to render preview' }, 500);
  }
});

const port = 3003;

console.log(`Renderer server starting on port ${port}`);

export default {
  port,
  fetch: app.fetch,
};
