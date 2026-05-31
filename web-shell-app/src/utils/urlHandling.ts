export function shouldOpenExternally(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.startsWith('tel:') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('sms:') ||
    lower.startsWith('intent:') ||
    lower.startsWith('market:') ||
    lower.startsWith('geo:')
  );
}
