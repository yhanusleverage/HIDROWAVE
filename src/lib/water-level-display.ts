import type { HwAccent, HwMetricVariant } from '@/lib/design-tokens';
import type { WaterLevelAggregate } from '@/hooks/useLevelSensors';
import type { AppTranslations } from '@/lib/translations/app/types';

export type WaterLabels = AppTranslations['automacao']['water'];

export const PROBE_COUNT = 4;

/** @deprecated Prefer getAggregateLevelLabels(water). */
export const WATER_LEVEL_PT: Record<NonNullable<WaterLevelAggregate>, string> = {
  vazio: '0/4 — Vazio',
  baixo: '1/4 — Baixo',
  medio: '2/4 — Médio',
  medio_alto: '3/4 — Médio alto',
  alto: '4/4 — Alto',
};

/** @deprecated Prefer water.probeReached / probeNotReached. */
export const PROBE_STATE_REACHED = 'Alcançado';
/** @deprecated Prefer water.probeNotReached. */
export const PROBE_STATE_NOT_REACHED = 'Não alcançado';

export type ProbeMeta = {
  index: number;
  shortLabel: string;
  positionHint: string | null;
};

/** L1 base/vazio → L4 topo/alto (V2). Histórico V1: LEVEL_LOGIC_VERSIONS.md */
export const PROBE_META: ProbeMeta[] = [
  { index: 1, shortLabel: 'Nível 1', positionHint: 'base' },
  { index: 2, shortLabel: 'Nível 2', positionHint: null },
  { index: 3, shortLabel: 'Nível 3', positionHint: null },
  { index: 4, shortLabel: 'Nível 4', positionHint: 'topo' },
];

/** Visualización UI: topo (L4) arriba, base (L1) abajo. */
export const PROBE_META_DISPLAY: ProbeMeta[] = [...PROBE_META].reverse();

export function getProbeMetaDisplay(water: WaterLabels): ProbeMeta[] {
  return [
    {
      index: 1,
      shortLabel: water.probeLevel.replace('{n}', '1'),
      positionHint: water.schematicBase,
    },
    {
      index: 2,
      shortLabel: water.probeLevel.replace('{n}', '2'),
      positionHint: null,
    },
    {
      index: 3,
      shortLabel: water.probeLevel.replace('{n}', '3'),
      positionHint: null,
    },
    {
      index: 4,
      shortLabel: water.probeLevel.replace('{n}', '4'),
      positionHint: water.schematicTop,
    },
  ].reverse();
}

export function getAggregateLevelLabels(
  water: WaterLabels
): Record<NonNullable<WaterLevelAggregate>, string> {
  return {
    vazio: water.levelVazio,
    baixo: water.levelBaixo,
    medio: water.levelMedio,
    medio_alto: water.levelMedioAlto,
    alto: water.levelAlto,
  };
}

export function getProbeValue(probes: (boolean | null)[], levelIndex: number): boolean | null {
  return probes[levelIndex - 1] ?? null;
}

export type ProbeCell = {
  text: string;
  variant: HwMetricVariant;
  accent: HwAccent;
  ledClass: string;
};

export function getProbeCell(
  wet: boolean | null,
  levelsSimulated = false,
  water?: Pick<WaterLabels, 'probeReached' | 'probeNotReached'>
): ProbeCell {
  if (levelsSimulated) {
    return {
      text: '--',
      variant: 'default',
      accent: 'warn',
      ledClass: 'bg-dark-border ring-1 ring-amber-500/40',
    };
  }
  if (wet === null) {
    return {
      text: '--',
      variant: 'default',
      accent: 'neutral',
      ledClass: 'bg-dark-border ring-1 ring-dark-border',
    };
  }
  if (wet) {
    return {
      text: water?.probeReached ?? PROBE_STATE_REACHED,
      variant: 'ok',
      accent: 'brand',
      ledClass: 'bg-aqua-400 shadow-[0_0_6px_rgba(38,198,218,0.45)]',
    };
  }
  return {
    text: water?.probeNotReached ?? PROBE_STATE_NOT_REACHED,
    variant: 'danger',
    accent: 'danger',
    ledClass: 'bg-red-500/90 shadow-[0_0_6px_rgba(248,113,113,0.35)]',
  };
}

export function getAggregateLabel(
  level: WaterLevelAggregate,
  isLoading = false,
  levelsSimulated = false,
  water?: WaterLabels
): string {
  if (levelsSimulated) return water?.simulatedDev ?? 'Simulado (dev)';
  if (isLoading) return '…';
  if (!level) return '--';
  if (water) return getAggregateLevelLabels(water)[level] ?? level;
  return WATER_LEVEL_PT[level] ?? level;
}

export function getAggregateBadgeAccent(
  level: WaterLevelAggregate,
  levelsSimulated = false
): HwAccent {
  if (levelsSimulated) return 'warn';
  switch (level) {
    case 'vazio':
    case 'baixo':
      return 'danger';
    case 'medio':
    case 'medio_alto':
      return 'warn';
    case 'alto':
      return 'ok';
    default:
      return 'neutral';
  }
}

export function getAggregateVariant(level: WaterLevelAggregate): HwMetricVariant {
  switch (level) {
    case 'vazio':
      return 'danger';
    case 'baixo':
      return 'alarm';
    case 'medio':
    case 'medio_alto':
      return 'default';
    case 'alto':
      return 'ok';
    default:
      return 'default';
  }
}

export function getInterlockLabel(
  waterLevelOk: boolean | null,
  levelsSimulated = false,
  water?: Pick<WaterLabels, 'badgeInterlockOk' | 'badgeInterlockBlocked'>
): {
  text: string;
  accent: HwAccent;
  variant: HwMetricVariant;
} {
  if (levelsSimulated) {
    return { text: '--', accent: 'warn', variant: 'default' };
  }
  if (waterLevelOk === null) {
    return { text: '--', accent: 'neutral', variant: 'default' };
  }
  if (waterLevelOk) {
    return {
      text: water?.badgeInterlockOk ?? 'Liberado',
      accent: 'ok',
      variant: 'ok',
    };
  }
  return {
    text: water?.badgeInterlockBlocked ?? 'Bloqueado',
    accent: 'danger',
    variant: 'alarm',
  };
}

export function countWetProbes(probes: (boolean | null)[]): number {
  return probes.filter((v) => v === true).length;
}

export function countKnownProbes(probes: (boolean | null)[]): number {
  return probes.filter((v) => v !== null).length;
}

/** 0–100 % para barra de llenado del mimic (4/4 → 100). */
export function deriveFillHeightPct(wetCount: number, total = PROBE_COUNT): number {
  if (total <= 0) return 0;
  return Math.round((Math.max(0, Math.min(wetCount, total)) / total) * 100);
}

export function formatTelemetryTime(
  iso: string | null | undefined,
  locale = 'pt-BR'
): string {
  if (!iso) return '--';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--';
  return date.toLocaleString(locale, {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/** Edad del último PATCH de niveles; null si no hay timestamp válido. */
export function getTelemetryAgeMs(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  return Math.max(0, Date.now() - t);
}

/** Umbral suave: por encima, la UI avisa sin cambiar la lógica de control. */
export const LEVEL_TELEMETRY_STALE_MS = 8_000;

export function isLevelTelemetryStale(iso: string | null | undefined): boolean {
  const age = getTelemetryAgeMs(iso);
  return age != null && age >= LEVEL_TELEMETRY_STALE_MS;
}

export function hasLevelTelemetry(
  probes: (boolean | null)[],
  waterLevel: WaterLevelAggregate,
  levelsSimulated = false
): boolean {
  if (levelsSimulated) return true;
  return probes.some((v) => v !== null) || waterLevel != null;
}
