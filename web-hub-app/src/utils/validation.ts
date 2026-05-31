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

export function validateAppForm(name: string, url: string): string | null {
  if (!isValidName(name)) return 'App name is required.';
  if (!isValidUrl(url)) return 'Please enter a valid website URL.';
  return null;
}

export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}
