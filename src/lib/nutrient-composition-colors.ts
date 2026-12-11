/**
 * Paleta de composição da última dosagem EC.
 * Cores em hex (inline style) — evita purge Tailwind em classes dinâmicas.
 * Override opcional por nutriente+relé em localStorage (por device).
 */

export const NUTRIENT_SEGMENT_PALETTE = [
  { id: 'aqua', hex: '#22d3ee' },
  { id: 'sky', hex: '#38bdf8' },
  { id: 'blue', hex: '#3b82f6' },
  { id: 'emerald', hex: '#10b981' },
  { id: 'violet', hex: '#8b5cf6' },
  { id: 'amber', hex: '#f59e0b' },
  { id: 'rose', hex: '#f43f5e' },
  { id: 'orange', hex: '#f97316' },
] as const;

export type NutrientSegmentColorId = (typeof NUTRIENT_SEGMENT_PALETTE)[number]['id'];

export type NutrientSegmentColors = {
  id: NutrientSegmentColorId;
  hex: string;
};

const STORAGE_PREFIX = 'hidrowave:nutrient-colors:';

/** ids antigos (primary/cyan) → paleta actual */
const LEGACY_ID_MAP: Record<string, NutrientSegmentColorId> = {
  primary: 'blue',
  cyan: 'sky',
};

const PALETTE_BY_ID: Record<NutrientSegmentColorId, NutrientSegmentColors> =
  Object.fromEntries(NUTRIENT_SEGMENT_PALETTE.map((c) => [c.id, c])) as Record<
    NutrientSegmentColorId,
    NutrientSegmentColors
  >;

export function nutrientColorStorageKey(deviceId: string): string {
  return `${STORAGE_PREFIX}${deviceId.trim()}`;
}

export function nutrientColorMapKey(name: string, relayNumber: number): string {
  return `${name.trim().toLowerCase()}|${relayNumber}`;
}

function normalizePaletteId(value: unknown): NutrientSegmentColorId | null {
  if (typeof value !== 'string') return null;
  if (value in PALETTE_BY_ID) return value as NutrientSegmentColorId;
  const mapped = LEGACY_ID_MAP[value];
  return mapped ?? null;
}

export function loadNutrientColorOverrides(
  deviceId: string
): Record<string, NutrientSegmentColorId> {
  if (typeof window === 'undefined' || !deviceId?.trim()) return {};
  try {
    const raw = window.localStorage.getItem(nutrientColorStorageKey(deviceId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const out: Record<string, NutrientSegmentColorId> = {};
    for (const [key, value] of Object.entries(parsed)) {
      const id = normalizePaletteId(value);
      if (id) out[key] = id;
    }
    return out;
  } catch {
    return {};
  }
}

export function saveNutrientColorOverrides(
  deviceId: string,
  overrides: Record<string, NutrientSegmentColorId>
): void {
  if (typeof window === 'undefined' || !deviceId?.trim()) return;
  try {
    const key = nutrientColorStorageKey(deviceId);
    if (Object.keys(overrides).length === 0) {
      window.localStorage.removeItem(key);
      return;
    }
    window.localStorage.setItem(key, JSON.stringify(overrides));
  } catch {
    /* quota / private mode */
  }
}

/** Índice automático se não houver override do utilizador. */
export function resolveNutrientSegmentColors(
  idx: number,
  overrideId: NutrientSegmentColorId | undefined
): NutrientSegmentColors {
  if (overrideId && PALETTE_BY_ID[overrideId]) {
    return PALETTE_BY_ID[overrideId];
  }
  return NUTRIENT_SEGMENT_PALETTE[idx % NUTRIENT_SEGMENT_PALETTE.length];
}
