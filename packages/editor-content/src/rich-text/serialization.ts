import {
  RichTextDocumentSchema,
  createEmptyRichTextDocument,
  createRichTextDocumentFromPlainText,
  type RichTextDocument,
} from './model';

/**
 * Parse stored blog content into a rich text document.
 *
 * Stored content is canonically the JSON-serialized document, but this parser
 * is lenient so existing rows are never lost:
 * - empty/null content becomes an empty document
 * - legacy plain text becomes one paragraph per line
 * - malformed JSON falls back to the plain text conversion
 */
export function parseRichTextContent(raw: string | null | undefined): RichTextDocument {
  const content = raw?.trim();

  if (!content) {
    return createEmptyRichTextDocument();
  }

  if (content.startsWith('{')) {
    try {
      const result = RichTextDocumentSchema.safeParse(JSON.parse(content));
      if (result.success) {
        return result.data;
      }
    } catch {
      // fall through to the plain text conversion
    }
  }

  return createRichTextDocumentFromPlainText(content);
}

export function serializeRichTextContent(document: RichTextDocument): string {
  return JSON.stringify(document);
}

/**
 * Round-trip arbitrary stored content into canonical serialized form.
 * Used at the API boundary so the database only ever contains valid
 * documents, regardless of what shape the content arrived in.
 */
export function normalizeRichTextContent(raw: string | null | undefined): string {
  return serializeRichTextContent(parseRichTextContent(raw));
}
