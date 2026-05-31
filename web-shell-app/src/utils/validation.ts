const URL_PATTERN = /^https?:\/\/.+/i;

export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function isValidUrl(input: string): boolean {
  const normalized = normalizeUrl(input);
  if (!URL_PATTERN.test(normalized)) return false;
  try {
    const parsed = new URL(normalized);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidName(name: string): boolean {
  return name.trim().length > 0;
}

export function isValidPackageId(pkg: string): boolean {
  return /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/i.test(pkg.trim());
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function packageFromSlug(slug: string): string {
  const safe = slug.replace(/-/g, '');
  return `com.norsamelco.${safe || 'webapp'}`;
}
