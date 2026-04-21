import { Client } from "@neondatabase/serverless";
import React from 'react';
import { renderToString } from 'react-dom/server';
import {
	type SectionNode,
	type ComponentNode,
	type SlotItemNode,
	type BuilderNode,
	type Branding,
	isSectionNode,
	isComponentNode,
	isSlotItemNode,
	ATOM_REGISTRY,
	SECTION_REGISTRY,
	mapPropsToAtom,
	getSlotPropName,
	generateThemeStylesheet,
	DEFAULT_BRANDING,
} from '@sme-suite/editor-content';

// =============================================================================
// TYPES & INTERFACES
// =============================================================================

interface Env {
	DATABASE_URL: string;
	ASSETS: Fetcher; // Added strict typing for ASSETS binding
}

type SectionVariantId = keyof typeof SECTION_REGISTRY;

interface PageContent {
	rootOrder: string[];
	nodes: Record<string, BuilderNode>;
}

type MediaUrlMap = Record<string, string>;

interface PageProps {
	title: string;
	content: PageContent;
	mediaUrls: MediaUrlMap;
	styles?: string;
	globalCssUrl: string; // New prop for the CSS URL
	hydrate?: boolean;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const PREVIEW_IMAGE_URL = "https://placehold.co/600x400?text=Preview+Image";

// =============================================================================
// RENDERING LOGIC
// =============================================================================

/**
 * Renders a single atom/component to React element
 */
function renderAtom(
	node: ComponentNode,
	mediaUrls: MediaUrlMap
): React.ReactElement | null {
	const AtomComponent = ATOM_REGISTRY[node.componentType];

	if (!AtomComponent) {
		return null;
	}

	const props = mapPropsToAtom(node.componentType, node.props);

	if (node.componentType === 'image') {
		const mediaId = node.props.mediaId as string | undefined;
		if (mediaId && mediaUrls[mediaId]) {
			(props as Record<string, unknown>).src = mediaUrls[mediaId];
		}
	}

	return React.createElement(AtomComponent as React.ComponentType<Record<string, unknown>>, {
		...props,
		key: node.id
	});
}

/**
 * Renders all components in a slot
 */
function renderSlotComponents(
	slotNodeIds: string[],
	nodes: Record<string, BuilderNode>,
	mediaUrls: MediaUrlMap
): React.ReactNode[] {
	const elements: React.ReactNode[] = [];

	for (const nodeId of slotNodeIds) {
		const node = nodes[nodeId];
		if (!node) continue;

		if (isComponentNode(node)) {
			const rendered = renderAtom(node, mediaUrls);
			if (rendered) {
				elements.push(rendered);
			}
		} else if (isSlotItemNode(node)) {
			const childElements = renderSlotComponents(node.slots.content ?? [], nodes, mediaUrls);
			if (childElements.length > 0) {
				elements.push(React.createElement('div', { key: node.id }, ...childElements));
			}
		}
	}

	return elements;
}

/**
 * Renders a section with its slot components
 */
function renderSection(
	node: SectionNode,
	nodes: Record<string, BuilderNode>,
	mediaUrls: MediaUrlMap
): React.ReactElement | null {
	const SectionComponent = SECTION_REGISTRY[node.variantId as SectionVariantId];

	if (!SectionComponent) {
		return null;
	}

	const slotProps: Record<string, React.ReactNode> = {};

	for (const [slotName, nodeIds] of Object.entries(node.slots)) {
		const slotElements = renderSlotComponents(nodeIds, nodes, mediaUrls);
		if (slotElements.length > 0) {
			const propName = getSlotPropName(slotName);
			slotProps[propName] = React.createElement(React.Fragment, { key: slotName }, ...slotElements);
		}
	}

	const props = {
		key: node.id,
		...node.settings,
		...slotProps,
	};

	return React.createElement(SectionComponent as React.ComponentType<Record<string, unknown>>, props);
}

/**
 * Internal component to iterate over the root order
 */
function RenderPageContent({ content, mediaUrls }: { content: PageContent; mediaUrls: MediaUrlMap }) {
	const { rootOrder, nodes } = content;

	const sections = rootOrder
		.map((sectionId) => {
			const node = nodes[sectionId];
			if (node && isSectionNode(node)) {
				return renderSection(node, nodes, mediaUrls);
			}
			return null;
		})
		.filter((el): el is React.ReactElement => el !== null);

	return React.createElement(React.Fragment, null, ...sections);
}

/**
 * The HTML Shell Component
 * REMOVED ASYNC here. Now accepts globalCssUrl as a prop.
 */
function Page({ title, content, mediaUrls, styles, globalCssUrl, hydrate = true }: PageProps): React.ReactElement {
	const pageData = JSON.stringify({
		content,
		mediaUrls,
	});

	return React.createElement('html', { lang: 'en' },
		React.createElement('head', null,
			React.createElement('meta', { charSet: 'utf-8' }),
			React.createElement('meta', { name: 'viewport', content: 'width=device-width, initial-scale=1' }),
			React.createElement('title', null, title),

			// Fonts
			// Add prefetch
			React.createElement('link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }),
			React.createElement('link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: true }),
			React.createElement('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Instrument+Sans:ital,wght@0,400..700;1,400..700&family=Instrument+Serif:ital@0;1&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Lato:ital,wght@0,100;0,300;0,400;0,700;0,900;1,100;1,300;1,400;1,700;1,900&family=Merriweather:ital,opsz,wght@0,18..144,300..900;1,18..144,300..900&family=Nunito+Sans:ital,opsz,wght@0,6..12,200..1000;1,6..12,200..1000&family=Oswald:wght@200..700&family=Outfit:wght@100..900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&family=Source+Sans+3:ital,wght@0,200..900;1,200..900&family=Space+Grotesk:wght@300..700&family=Syne:wght@400..800&display=swap' }),

			// Global Styles - NOW USING PROP
			React.createElement('link', { rel: 'stylesheet', href: globalCssUrl }),
			styles && React.createElement('style', { dangerouslySetInnerHTML: { __html: styles } }),
		),
		React.createElement('body', { className: 'min-h-screen bg-theme-background text-theme-foreground' },
			React.createElement('div', { id: '__APP__' },
				React.createElement(RenderPageContent, { content, mediaUrls })
			),
			hydrate && React.createElement('script', {
				id: '__PAGE_DATA__',
				type: 'application/json',
				dangerouslySetInnerHTML: { __html: pageData },
			}),
		)
	);
}

// =============================================================================
// WORKER HANDLER
// =============================================================================

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const { pathname } = new URL(request.url);
		const parts = pathname.slice(1).split('/');

		if (parts.length < 1) {
			return new Response("Expected format: /projectId/pageSlug", { status: 400 });
		}

		const projectId = parts[0];
		const pageSlug = parts[1] || "";

		const client = new Client(env.DATABASE_URL);
		await client.connect();

		try {
			// 1. Fetch Data
			const query = `
          SELECT 
              p.*, 
              pr.name as project_name,
              pr.is_published as project_is_published
          FROM page p
          INNER JOIN project pr ON p."project_id" = pr.id
          WHERE pr.id = $1 AND p.slug = $2
          LIMIT 1
      `;

			const result = await client.query(query, [projectId, pageSlug]);

			if (result.rows.length === 0) {
				return new Response("Page not found", { status: 404 });
			}

			const row = result.rows[0];

			// Check if project is published
			if (!row.project_is_published) {
				return new Response("Project not published", { status: 403 });
			}
			const rawContent = row.content as any;

			// 2. Parse Content
			let pageContent: PageContent | undefined;
			let branding: Branding | undefined;

			if (rawContent?.page?.rootOrder && rawContent?.page?.nodes) {
				pageContent = rawContent.page;
				branding = rawContent.branding;
			} else if (rawContent?.rootOrder && rawContent?.nodes) {
				pageContent = rawContent;
				branding = undefined;
			}

			const content: PageContent = pageContent && pageContent.rootOrder
				? pageContent
				: { rootOrder: [], nodes: {} };

			// 3. Mock Media URLs
			const mediaUrls: MediaUrlMap = {};
			Object.values(content.nodes).forEach((node: any) => {
				if (node.componentType === 'image' && node.props?.mediaId) {
					mediaUrls[node.props.mediaId] = PREVIEW_IMAGE_URL;
				}
			});

			// 4. Generate Styles
			const styles = generateThemeStylesheet(branding || DEFAULT_BRANDING);

			// 5. FETCH ASSETS HERE INSTEAD OF COMPONENT
			// Note: env.ASSETS.fetch returns a Response object. 
			// If you need the URL to link to, usually you just link to the path relative to the worker domain.
			// If you need the *content* of the CSS to inline it, you would await .text().
			// Assuming you want to LINK to it (standard <link href=...>):

			// NOTE: In Cloudflare Workers with Assets, usually the asset is available at the path directly.
			// You don't usually need to 'fetch' it inside the code to get the URL, the URL is just `/global.v1.css`.
			// However, keeping your logic similar:

			const globalCssUrl = '/global.v1.css';

			// If you actually wanted to inline the CSS content to avoid a network roundtrip:
			// const assetResponse = await env.ASSETS.fetch(new Request(new URL('/global.v1.css', request.url)));
			// const globalCssContent = await assetResponse.text();

			// 6. Render to HTML
			const element = React.createElement(Page, {
				title: `${row.name} | ${row.project_name}`,
				content,
				mediaUrls,
				styles,
				globalCssUrl, // Passing the string here
				hydrate: true
			});

			const html = renderToString(element);
			const fullHtml = `<!DOCTYPE html>${html}`;

			return new Response(fullHtml, {
				headers: { "Content-Type": "text/html; charset=utf-8" }
			});

		} catch (error) {
			console.error('Render Error:', error);
			return new Response(`Server error: ${error}`, { status: 500 });
		} finally {
			ctx.waitUntil(client.end());
		}
	},
} satisfies ExportedHandler<Env>;