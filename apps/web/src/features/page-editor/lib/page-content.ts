import { type BuilderNode } from './types';

export interface BuilderDocumentContent {
    rootOrder: string[];
    nodes: Record<string, BuilderNode>;
}

export interface PageContent {
    page: BuilderDocumentContent;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === 'object' && !Array.isArray(value);
}

export function parsePageContent(raw: unknown): PageContent | null {
    if (!isRecord(raw)) {
        return null;
    }

    const nestedPage = isRecord(raw.page) ? raw.page : raw;
    const page = parseBuilderDocument(nestedPage);

    return page ? { page } : null;
}

export function parseBuilderDocument(raw: unknown): BuilderDocumentContent | null {
    if (!isRecord(raw)) {
        return null;
    }

    const rootOrder = Array.isArray(raw.rootOrder)
        ? raw.rootOrder.filter((value): value is string => typeof value === 'string')
        : [];
    const rawNodes = isRecord(raw.nodes) ? (raw.nodes as Record<string, BuilderNode>) : {};

    return {
        rootOrder,
        nodes: rawNodes,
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
