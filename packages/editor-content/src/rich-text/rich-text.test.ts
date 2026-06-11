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
import {
  getYouTubeEmbedUrl,
  parseYouTubeVideoId,
  sanitizeRichTextMediaUrl,
  sanitizeRichTextUrl,
} from "./url";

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
    {
      type: "image",
      mediaId: "11111111-1111-4111-8111-111111111111",
      mediaUrl: "https://example.com/window.jpg",
      alt: "Storefront window",
      caption: "Fresh pastries every morning.",
    },
    {
      type: "youtube",
      videoId: "dQw4w9WgXcQ",
      title: "Kitchen tour",
    },
    {
      type: "table",
      rows: [
        ["Service", "Price"],
        ["Consultation", "$100"],
      ],
    },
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
    expect(text).toContain("Storefront window");
    expect(text).toContain("Kitchen tour");
    expect(text).toContain("Service Price Consultation $100");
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

describe("YouTube URL helpers", () => {
  it("extracts video ids from common YouTube URL shapes", () => {
    expect(parseYouTubeVideoId("dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(parseYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ",
    );
    expect(parseYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ?t=43")).toBe("dQw4w9WgXcQ");
    expect(parseYouTubeVideoId("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ",
    );
    expect(parseYouTubeVideoId("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ",
    );
  });

  it("rejects non-YouTube or malformed values", () => {
    expect(parseYouTubeVideoId("https://example.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseYouTubeVideoId("not a video")).toBeNull();
    expect(getYouTubeEmbedUrl("bad")).toBeNull();
  });

  it("creates privacy-enhanced embed URLs", () => {
    expect(getYouTubeEmbedUrl("dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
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

describe("sanitizeRichTextMediaUrl", () => {
  it("allows image/video embeddable URL shapes", () => {
    expect(sanitizeRichTextMediaUrl("https://example.com/image.jpg")).toBe(
      "https://example.com/image.jpg",
    );
    expect(sanitizeRichTextMediaUrl("/media/image.jpg")).toBe("/media/image.jpg");
  });

  it("rejects link-only protocols", () => {
    expect(sanitizeRichTextMediaUrl("mailto:hi@example.com")).toBeNull();
    expect(sanitizeRichTextMediaUrl("tel:+4112345678")).toBeNull();
    expect(sanitizeRichTextMediaUrl("javascript:alert(1)")).toBeNull();
  });
});
