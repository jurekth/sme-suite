import { type BuilderNode } from './types';

export interface PageContent {
    page: {
        rootOrder: string[];
        nodes: Record<string, BuilderNode>;
    };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === 'object' && !Array.isArray(value);
}

export function parsePageContent(raw: unknown): PageContent | null {
    if (!isRecord(raw)) {
        return null;
    }

    const nestedPage = isRecord(raw.page) ? raw.page : raw;
    const rootOrder = Array.isArray(nestedPage.rootOrder)
        ? nestedPage.rootOrder.filter((value): value is string => typeof value === 'string')
        : [];
    const rawNodes = isRecord(nestedPage.nodes) ? (nestedPage.nodes as Record<string, BuilderNode>) : {};

    return {
        page: {
            rootOrder,
            nodes: rawNodes,
        },
    };
}

export function serializePageContent(content: PageContent): PageContent {
    return {
        ...content,
        page: {
            ...content.page,
            nodes: { ...content.page.nodes },
        },
    };
}