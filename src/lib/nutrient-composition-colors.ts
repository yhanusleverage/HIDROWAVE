/**
 * Paleta de composição da última dosagem EC.
 * Override opcional por nutriente+relé em localStorage (por device).
 */

export const NUTRIENT_SEGMENT_PALETTE = [
  { id: 'aqua', bar: 'bg-aqua-500', legend: 'bg-aqua-500', swatch: '#22d3ee' },
  { id: 'primary', bar: 'bg-primary-500', legend: 'bg-primary-500', swatch: '#3b82f6' },
  { id: 'emerald', bar: 'bg-emerald-500', legend: 'bg-emerald-500', swatch: '#10b981' },
  { id: 'violet', bar: 'bg-violet-500', legend: 'bg-violet-500', swatch: '#8b5cf6' },
  { id: 'amber', bar: 'bg-amber-500', legend: 'bg-amber-500', swatch: '#f59e0b' },
  { id: 'rose', bar: 'bg-rose-500', legend: 'bg-rose-500', swatch: '#f43f5e' },
  { id: 'cyan', bar: 'bg-cyan-500', legend: 'bg-cyan-500', swatch: '#06b6d4' },
  { id: 'orange', bar: 'bg-orange-500', legend: 'bg-orange-500', swatch: '#f97316' },
] as const;

export type NutrientSegmentColorId = (typeof NUTRIENT_SEGMENT_PALETTE)[number]['id'];

export type NutrientSegmentColors = {
  id: NutrientSegmentColorId;
  bar: string;
  legend: string;
  swatch: string;
};

const STORAGE_PREFIX = 'hidrowave:nutrient-colors:';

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

function isPaletteId(value: unknown): value is NutrientSegmentColorId {
  return typeof value === 'string' && value in PALETTE_BY_ID;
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
      if (isPaletteId(value)) out[key] = value;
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
