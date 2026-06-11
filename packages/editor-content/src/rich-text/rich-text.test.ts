import { describe, expect, it } from "bun:test";

import {
  RICH_TEXT_DOCUMENT_VERSION,
  createEmptyRichTextDocument,
  createRichTextDocumentFromPlainText,
  estimateRichTextReadingMinutes,
  isRichTextDocumentEmpty,
  richTextDocumentToPlainText,
  type RichTextDocument,
} from "./model";
import {
  normalizeRichTextContent,
  parseRichTextContent,
  serializeRichTextContent,
} from "./serialization";
import { sanitizeRichTextUrl } from "./url";

const sampleDocument: RichTextDocument = {
  version: RICH_TEXT_DOCUMENT_VERSION,
  blocks: [
    { type: "heading", level: 2, children: [{ type: "text", text: "Opening Hours" }] },
    {
      type: "paragraph",
      children: [
        { type: "text", text: "We are " },
        { type: "text", text: "open", marks: ["bold"] },
        { type: "text", text: " every day. See " },
        {
          type: "link",
          url: "https://example.com",
          children: [{ type: "text", text: "our site" }],
        },
        { type: "text", text: "." },
      ],
    },
    {
      type: "list",
      listType: "bullet",
      items: [
        [{ type: "text", text: "Mon-Fri 9-17" }],
        [{ type: "text", text: "Sat 10-14" }],
      ],
    },
    { type: "divider" },
    { type: "quote", children: [{ type: "text", text: "Best bakery in town." }] },
  ],
};

describe("rich text serialization", () => {
  it("round-trips a document", () => {
    const serialized = serializeRichTextContent(sampleDocument);
    expect(parseRichTextContent(serialized)).toEqual(sampleDocument);
  });

  it("is stable under repeated normalization", () => {
    const once = normalizeRichTextContent(serializeRichTextContent(sampleDocument));
    expect(normalizeRichTextContent(once)).toBe(once);
  });

  it("parses empty content to an empty document", () => {
    expect(parseRichTextContent("")).toEqual(createEmptyRichTextDocument());
    expect(parseRichTextContent(null)).toEqual(createEmptyRichTextDocument());
    expect(parseRichTextContent("   ")).toEqual(createEmptyRichTextDocument());
  });

  it("converts legacy plain text to paragraphs", () => {
    const parsed = parseRichTextContent("First line\n\nSecond line");
    expect(parsed.blocks).toEqual([
      { type: "paragraph", children: [{ type: "text", text: "First line" }] },
      { type: "paragraph", children: [{ type: "text", text: "Second line" }] },
    ]);
  });

  it("falls back to plain text for malformed JSON", () => {
    const parsed = parseRichTextContent("{not valid json");
    expect(parsed.blocks).toHaveLength(1);
    expect(richTextDocumentToPlainText(parsed)).toBe("{not valid json");
  });

  it("falls back to plain text for JSON that is not a document", () => {
    const parsed = parseRichTextContent('{"foo": "bar"}');
    expect(parsed.blocks[0]?.type).toBe("paragraph");
  });
});

describe("rich text model helpers", () => {
  it("extracts plain text across block types", () => {
    const text = richTextDocumentToPlainText(sampleDocument);
    expect(text).toContain("Opening Hours");
    expect(text).toContain("We are open every day. See our site.");
    expect(text).toContain("Mon-Fri 9-17");
    expect(text).toContain("Best bakery in town.");
  });

  it("detects empty documents", () => {
    expect(isRichTextDocumentEmpty(createEmptyRichTextDocument())).toBe(true);
    expect(
      isRichTextDocumentEmpty({
        version: RICH_TEXT_DOCUMENT_VERSION,
        blocks: [{ type: "paragraph", children: [] }],
      }),
    ).toBe(true);
    expect(isRichTextDocumentEmpty(sampleDocument)).toBe(false);
  });

  it("estimates reading minutes", () => {
    expect(estimateRichTextReadingMinutes(createEmptyRichTextDocument())).toBe(0);
    expect(estimateRichTextReadingMinutes(sampleDocument)).toBe(1);

    const longDocument = createRichTextDocumentFromPlainText("word ".repeat(500));
    expect(estimateRichTextReadingMinutes(longDocument)).toBe(3);
  });
});

describe("sanitizeRichTextUrl", () => {
  it("allows safe protocols and relative paths", () => {
    expect(sanitizeRichTextUrl("https://example.com")).toBe("https://example.com");
    expect(sanitizeRichTextUrl("http://example.com")).toBe("http://example.com");
    expect(sanitizeRichTextUrl("mailto:hi@example.com")).toBe("mailto:hi@example.com");
    expect(sanitizeRichTextUrl("tel:+4112345678")).toBe("tel:+4112345678");
    expect(sanitizeRichTextUrl("/contact")).toBe("/contact");
    expect(sanitizeRichTextUrl("#section")).toBe("#section");
  });

  it("rejects scriptable or unknown protocols", () => {
    expect(sanitizeRichTextUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeRichTextUrl(" javascript:alert(1)")).toBeNull();
    expect(sanitizeRichTextUrl("data:text/html,<script>")).toBeNull();
    expect(sanitizeRichTextUrl("vbscript:msgbox")).toBeNull();
    expect(sanitizeRichTextUrl("example.com")).toBeNull();
  });
});
