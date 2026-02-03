import { db } from '@sme-suite/db';
import { page, project, media } from '@sme-suite/db/schema/index';
import { eq, inArray } from 'drizzle-orm';
import { type Branding, DEFAULT_BRANDING } from '@sme-suite/editor-content';
import { 
  renderPageToHtml, 
  collectMediaIds, 
  generateMediaUrls,
  type PageContent,
} from './render';

async function test() {
  const pages = await db.select({ page, project }).from(page).innerJoin(project, eq(page.projectId, project.id)).limit(1);
  
  if (pages.length === 0) {
    console.log('No pages found');
    process.exit(1);
  }
  
  const row = pages[0]!;
  const rawContent = row.page.content as { page?: PageContent; branding?: Branding } | null;
  const pageContent = rawContent?.page;
  const branding = rawContent?.branding;
  const content: PageContent = pageContent && pageContent.rootOrder && pageContent.nodes
    ? pageContent
    : { rootOrder: [], nodes: {} };
  
  console.log('Content being rendered:');
  console.log('rootOrder:', content.rootOrder);
  console.log('nodes count:', Object.keys(content.nodes).length);
  console.log('nodes:', Object.keys(content.nodes));
  
  // Prefetch media URLs
  const mediaIds = collectMediaIds(content);
  let mediaUrls = {};
  
  if (mediaIds.length > 0) {
    console.log('Media IDs found:', mediaIds);
    const mediaRecords = await db
      .select({ id: media.id, s3Key: media.s3Key })
      .from(media)
      .where(inArray(media.id, mediaIds as any[]));
    mediaUrls = generateMediaUrls(mediaRecords);
    console.log('Media URLs resolved:', Object.keys(mediaUrls).length);
  }
  
  const html = renderPageToHtml({
    title: row.page.name + ' | ' + row.project.name,
    content,
    branding: branding || DEFAULT_BRANDING,
    mediaUrls,
  });
  
  console.log('\n=== Rendered HTML (first 3000 chars) ===');
  console.log(html.substring(0, 3000));
  
  process.exit(0);
}

test().catch(console.error);
