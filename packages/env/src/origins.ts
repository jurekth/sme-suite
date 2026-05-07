export function parseOriginList(value: string): string[] {
  const origins = value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => {
      const url = new URL(origin);

      if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new Error(`Unsupported origin protocol: ${url.protocol}`);
      }

      return url.origin;
    });

  return Array.from(new Set(origins));
}

export function isOriginList(value: string): boolean {
  try {
    return parseOriginList(value).length > 0;
  } catch {
    return false;
  }
}
