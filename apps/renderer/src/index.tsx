import { env } from '@sme-suite/env/renderer';
import { Hono, type Context as HonoContext } from 'hono';
import { logger } from 'hono/logger';
import { serveStatic } from 'hono/bun';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '@sme-suite/db';
import { page, project, siteLayout, media, projectDomain, form as formTable } from '@sme-suite/db/schema/index';
import { eq, and, inArray } from 'drizzle-orm';
import { isHostnameUnderDomain, normalizeRequestHostname } from '@sme-suite/domain/custom-domain';
import {
  type Branding,
  DEFAULT_BRANDING,
  normalizeBranding,
} from '@sme-suite/domain/branding';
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
const normalizedPublicDomain = normalizeRequestHostname(env.PUBLIC_DOMAIN);
const publicDomain = normalizedPublicDomain.ok ? normalizedPublicDomain.hostname : 'localhost';
const formsApiBaseUrl = process.env.PUBLIC_API_BASE_URL || 'http://localhost:3000';

app.use('*', logger());

app.use('/assets/*', serveStatic({
  root: assetsRoot,
  rewriteRequestPath: (path) => path.replace(/^\/assets/, ''),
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

function collectFormIds(content: PageContent): string[] {
  const formIds = new Set<string>();

  for (const node of Object.values(content.nodes)) {
    const props = (node as { props?: unknown }).props;
    if (!props || typeof props !== 'object' || Array.isArray(props)) continue;

    const formId = (props as Record<string, unknown>).formId;
    if (typeof formId === 'string' && formId) {
      formIds.add(formId);
    }
  }

  return Array.from(formIds);
}

function applyFormRenderData(
  content: PageContent,
  formsById: Map<string, { schema: unknown; settings: unknown }>,
) {
  for (const node of Object.values(content.nodes)) {
    const props = (node as { props?: unknown }).props;
    if (!props || typeof props !== 'object' || Array.isArray(props)) continue;

    const typedProps = props as Record<string, unknown>;
    const formId = typedProps.formId;
    if (typeof formId !== 'string') continue;

    const formData = formsById.get(formId);
    if (!formData) continue;

    typedProps.formSchema = formData.schema;
    typedProps.formSettings = formData.settings;
  }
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
    ? normalizeBranding(brandingField)
    : DEFAULT_BRANDING;

  const allMediaUrls: MediaUrlMap = {};
  const mediaSources = [pageContent, headerContent, footerContent].filter(
    (c): c is PageContent => c !== null,
  );

  const formIds = new Set<string>();
  for (const content of mediaSources) {
    for (const formId of collectFormIds(content)) {
      formIds.add(formId);
    }
  }

  if (formIds.size > 0) {
    const formRows = await db
      .select({
        id: formTable.id,
        schema: formTable.schema,
        settings: formTable.settings,
      })
      .from(formTable)
      .where(
        and(
          inArray(formTable.id, Array.from(formIds) as never[]),
          eq(formTable.projectId, projectData.id),
          eq(formTable.status, 'active'),
        ),
      );

    const formsById = new Map(
      formRows.map((row) => [row.id, { schema: row.schema, settings: row.settings }]),
    );

    for (const content of mediaSources) {
      applyFormRenderData(content, formsById);
    }
  }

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

async function getPageByCustomDomain(hostname: string, pageSlug: string = '') {
  const result = await db
    .select({ page, project })
    .from(page)
    .innerJoin(project, eq(page.projectId, project.id))
    .innerJoin(projectDomain, eq(projectDomain.projectId, project.id))
    .where(
      and(
        eq(projectDomain.hostname, hostname),
        eq(projectDomain.status, 'active'),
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

function isPlatformHost(hostname: string): boolean {
  return (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    isHostnameUnderDomain(hostname, publicDomain)
  );
}

function getRouteHost(c: HonoContext): string | null {
  const normalized = normalizeRequestHostname(c.req.header('host'));
  return normalized.ok ? normalized.hostname : null;
}

async function getPublishedPageForRequest(c: HonoContext, pageSlug: string) {
  const hostname = getRouteHost(c);
  const projectSlugHeader = c.req.header('X-Project-Slug')?.trim();
  const projectSlug = hostname && projectSlugHeader && isPlatformHost(hostname)
    ? projectSlugHeader
    : null;

  if (projectSlug) {
    return {
      row: await getPageByProjectSubdomain(projectSlug, pageSlug),
      missingProjectSlug: false,
    };
  }

  if (hostname && !isPlatformHost(hostname)) {
    return {
      row: await getPageByCustomDomain(hostname, pageSlug),
      missingProjectSlug: false,
    };
  }

  return {
    row: null,
    missingProjectSlug: true,
  };
}

app.get('/', async (c) => {
  try {
    const { row, missingProjectSlug } = await getPublishedPageForRequest(c, '');
    if (missingProjectSlug) {
      return c.json({ error: 'Missing X-Project-Slug header' }, 400);
    }
    if (!row) return c.notFound();

    const ctx = await buildRenderContext(row.page, row.project);
    const html = renderPageToHtml({
      title: `${row.page.name} | ${row.project.name}`,
      content: ctx.pageContent,
      header: ctx.headerContent,
      footer: ctx.footerContent,
      branding: ctx.branding,
      mediaUrls: ctx.mediaUrls,
      formsApiBaseUrl,
      projectId: row.project.id,
      analyticsApiBaseUrl: formsApiBaseUrl,
    });
    return c.html(html);
  } catch (error) {
    console.error('Error rendering home page:', error);
    return c.json({ error: 'Failed to render page' }, 500);
  }
});

app.get('/:pageSlug', async (c) => {
  const pageSlug = c.req.param('pageSlug');

  if (pageSlug === 'health' || pageSlug === 'preview' || pageSlug.startsWith('_legacy')) {
    return c.notFound();
  }

  try {
    const { row, missingProjectSlug } = await getPublishedPageForRequest(c, pageSlug);
    if (missingProjectSlug) {
      return c.json({ error: 'Missing X-Project-Slug header' }, 400);
    }
    if (!row) return c.notFound();

    const ctx = await buildRenderContext(row.page, row.project);
    const html = renderPageToHtml({
      title: `${row.page.name} | ${row.project.name}`,
      content: ctx.pageContent,
      header: ctx.headerContent,
      footer: ctx.footerContent,
      branding: ctx.branding,
      mediaUrls: ctx.mediaUrls,
      formsApiBaseUrl,
      projectId: row.project.id,
      analyticsApiBaseUrl: formsApiBaseUrl,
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
      formsApiBaseUrl,
      projectId: row.project.id,
      analyticsApiBaseUrl: formsApiBaseUrl,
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
      formsApiBaseUrl,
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
