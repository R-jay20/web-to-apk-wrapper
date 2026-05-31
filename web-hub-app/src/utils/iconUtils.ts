import { MaterialCommunityIcons } from '@expo/vector-icons';

export const VECTOR_ICON_PREFIX = 'mdi:';

export type MdiIconName = keyof typeof MaterialCommunityIcons.glyphMap;

export const ALL_MDI_ICONS: MdiIconName[] = Object.keys(
  MaterialCommunityIcons.glyphMap,
).sort() as MdiIconName[];

export function isVectorIcon(value: string | null | undefined): value is string {
  return !!value && value.startsWith(VECTOR_ICON_PREFIX);
}

export function getVectorIconName(value: string): MdiIconName | null {
  if (!isVectorIcon(value)) return null;
  const name = value.slice(VECTOR_ICON_PREFIX.length);
  if (name in MaterialCommunityIcons.glyphMap) {
    return name as MdiIconName;
  }
  return null;
}

export function makeVectorIcon(name: MdiIconName): string {
  return `${VECTOR_ICON_PREFIX}${name}`;
}

export function filterMdiIcons(query: string, icons: MdiIconName[] = ALL_MDI_ICONS): MdiIconName[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return icons;

  const startsWith: MdiIconName[] = [];
  const includes: MdiIconName[] = [];

  for (const icon of icons) {
    if (icon.startsWith(trimmed)) {
      startsWith.push(icon);
    } else if (icon.includes(trimmed)) {
      includes.push(icon);
    }
  }

  return [...startsWith, ...includes];
}
