/**
 * Helpers compartilhados — POST config EC/pH (strip, sanitize, parse erro).
 */

export const EC_WRITABLE_KEYS = [
  'base_dose',
  'volume',
  'total_ml',
  'kp',
  'ec_setpoint',
  'tolerance',
  'auto_enabled',
  'intervalo_auto_ec',
  'tempo_recirculacao',
  'nutrients',
  'distribution',
  'dilution_auto_enabled',
  'dilution_drain_relay',
  'dilution_fill_relay',
  'dilution_drain_slave_mac',
  'dilution_fill_slave_mac',
  'dilution_drain_mates',
  'dilution_fill_mates',
  'dilution_max_volume_l',
  'flowmeter_pulses_per_liter',
  'dilution_fill_flow_lps',
  'aggressiveness',
  'consumo_24h',
  'pulse_ml',
  'pulse_gap_sec',
  'updated_at',
  'created_by',
] as const;

export const PH_WRITABLE_KEYS = [
  'ph_setpoint',
  'ph_tolerance',
  'flow_rate_ph_up',
  'flow_rate_ph_down',
  'volume',
  'ml_per_ph_unit',
  'ml_per_ph_unit_acid',
  'ml_per_ph_unit_base',
  'relay_ph_up',
  'relay_ph_down',
  'auto_enabled',
  'intervalo_auto_ph',
  'tempo_recirculacao',
  'aggressiveness',
  'consumo_24h',
  'pulse_ml',
  'pulse_gap_sec',
  'gain_alpha',
  'reset_k_gains',
  'updated_at',
  'created_by',
] as const;

function pickKeys(
  config: Record<string, unknown>,
  keys: readonly string[]
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of keys) {
    if (key in config && config[key] !== undefined) {
      out[key] = config[key];
    }
  }
  return out;
}

function finiteFloat(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const n = parseFloat(value.trim().replace(',', '.'));
    if (Number.isFinite(n)) return n;
  }
  return undefined;
}

function clampAggressiveness(value: unknown): number | undefined {
  const v = finiteFloat(value);
  if (v === undefined) return undefined;
  return Math.min(1, Math.max(0.05, v));
}

/** ml por pulso (HMI pulseMl). */
function clampPulseMl(value: unknown): number | undefined {
  const v = finiteFloat(value);
  if (v === undefined) return undefined;
  return Math.min(50, Math.max(0.05, v));
}

/** Gap pulsos (s) (HMI pulseGapSec). */
function clampPulseGapSec(value: unknown): number | undefined {
  const v = finiteFloat(value);
  if (v === undefined) return undefined;
  return Math.min(120, Math.max(0, v));
}

function asBoolean(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') return value;
  return undefined;
}

function positiveInt(value: unknown, min = 1): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
  const n = Math.floor(value);
  return n >= min ? n : min;
}

/** Remove chaves read-only / debug antes do whitelist. */
function omitKeys(
  config: Record<string, unknown>,
  keys: readonly string[]
): Record<string, unknown> {
  const out = { ...config };
  for (const key of keys) {
    delete out[key];
  }
  return out;
}

/** Remove id, created_at, _debug e campos fora da whitelist EC. */
export function stripEcWritableConfig(
  config: Record<string, unknown>
): Record<string, unknown> {
  const withoutMeta = omitKeys(config, [
    'id',
    'created_at',
    'k_value',
    '_debug',
    'device_id',
    'flow_rate',
  ]);
  return pickKeys(withoutMeta, EC_WRITABLE_KEYS);
}

/** Remove id, created_at, k_* aprendidos, _debug e campos fora da whitelist pH. */
export function stripPhWritableConfig(
  config: Record<string, unknown>
): Record<string, unknown> {
  const withoutMeta = omitKeys(config, [
    'id',
    'created_at',
    'k_acid',
    'k_base',
    '_debug',
    'device_id',
  ]);
  return pickKeys(withoutMeta, PH_WRITABLE_KEYS);
}

/** Garante CHECK constraints ec_config_view (intervalo/tempo > 0). */
export function sanitizeEcNumericFields(
  config: Record<string, unknown>
): Record<string, unknown> {
  const out = { ...config };
  delete out.flow_rate;

  for (const key of ['base_dose', 'volume', 'total_ml', 'kp', 'ec_setpoint', 'tolerance', 'dilution_max_volume_l', 'flowmeter_pulses_per_liter', 'dilution_fill_flow_lps'] as const) {
    const v = finiteFloat(out[key]);
    if (v !== undefined) out[key] = v;
  }

  const aggressiveness = clampAggressiveness(out.aggressiveness);
  if (aggressiveness !== undefined) out.aggressiveness = aggressiveness;

  const pulseMl = clampPulseMl(out.pulse_ml);
  if (pulseMl !== undefined) out.pulse_ml = pulseMl;

  const pulseGapSec = clampPulseGapSec(out.pulse_gap_sec);
  if (pulseGapSec !== undefined) out.pulse_gap_sec = pulseGapSec;

  const consumo24h = asBoolean(out.consumo_24h);
  if (consumo24h !== undefined) out.consumo_24h = consumo24h;

  if (out.dilution_drain_relay !== undefined && typeof out.dilution_drain_relay === 'number') {
    out.dilution_drain_relay = Math.floor(out.dilution_drain_relay);
  }
  if (out.dilution_fill_relay !== undefined && typeof out.dilution_fill_relay === 'number') {
    out.dilution_fill_relay = Math.floor(out.dilution_fill_relay);
  }
  for (const key of ['dilution_drain_mates', 'dilution_fill_mates'] as const) {
    if (!Array.isArray(out[key])) continue;
    const mates: number[] = [];
    for (const item of out[key] as unknown[]) {
      const n = Math.floor(Number(item));
      if (!Number.isFinite(n) || n < 0 || n > 7 || mates.includes(n)) continue;
      mates.push(n);
      if (mates.length >= 3) break;
    }
    out[key] = mates;
  }

  for (const key of ['dilution_drain_slave_mac', 'dilution_fill_slave_mac'] as const) {
    if (typeof out[key] === 'string') {
      const trimmed = (out[key] as string).trim().toUpperCase();
      out[key] = trimmed.length > 0 ? trimmed : null;
    }
  }

  if (out.intervalo_auto_ec !== undefined) {
    out.intervalo_auto_ec = positiveInt(out.intervalo_auto_ec as number, 1);
  }
  if (out.tempo_recirculacao !== undefined) {
    out.tempo_recirculacao = positiveInt(out.tempo_recirculacao as number, 1);
  }

  return out;
}

/** Garante CHECK constraints ph_config_view. */
export function sanitizePhNumericFields(
  config: Record<string, unknown>
): Record<string, unknown> {
  const out = { ...config };

  for (const key of [
    'ph_setpoint',
    'ph_tolerance',
    'flow_rate_ph_up',
    'flow_rate_ph_down',
    'volume',
    'ml_per_ph_unit',
    'ml_per_ph_unit_acid',
    'ml_per_ph_unit_base',
  ] as const) {
    const v = finiteFloat(out[key]);
    if (v !== undefined) out[key] = v;
  }

  if (out.intervalo_auto_ph !== undefined) {
    out.intervalo_auto_ph = positiveInt(out.intervalo_auto_ph as number, 1);
  }
  if (out.tempo_recirculacao !== undefined) {
    out.tempo_recirculacao = positiveInt(out.tempo_recirculacao as number, 1);
  }

  for (const key of ['relay_ph_up', 'relay_ph_down'] as const) {
    if (out[key] === null) continue;
    if (typeof out[key] === 'number') {
      const n = Math.floor(out[key] as number);
      out[key] = n >= 0 && n <= 7 ? n : null;
    }
  }

  const aggressiveness = clampAggressiveness(out.aggressiveness);
  if (aggressiveness !== undefined) out.aggressiveness = aggressiveness;

  const pulseMl = clampPulseMl(out.pulse_ml);
  if (pulseMl !== undefined) out.pulse_ml = pulseMl;

  const pulseGapSec = clampPulseGapSec(out.pulse_gap_sec);
  if (pulseGapSec !== undefined) out.pulse_gap_sec = pulseGapSec;

  const consumo24h = asBoolean(out.consumo_24h);
  if (consumo24h !== undefined) out.consumo_24h = consumo24h;

  return out;
}

export interface ParsedConfigApiError {
  message: string;
  status: number;
  body: Record<string, unknown>;
}

/** Parse resposta de erro — nunca devolve message vazio. */
export async function parseConfigApiError(
  response: Response
): Promise<ParsedConfigApiError> {
  const status = response.status;
  let body: Record<string, unknown> = {};
  let rawText = '';

  try {
    rawText = await response.text();
    if (rawText.trim()) {
      body = JSON.parse(rawText) as Record<string, unknown>;
    }
  } catch {
    body = rawText.trim() ? { raw: rawText.slice(0, 500) } : {};
  }

  const nestedError =
    body.error && typeof body.error === 'object' && body.error !== null
      ? (body.error as Record<string, unknown>)
      : null;
  const fromBody =
    (typeof body.error === 'string' && body.error) ||
    (typeof body.message === 'string' && body.message) ||
    (typeof nestedError?.message === 'string' && nestedError.message) ||
    (typeof body.raw === 'string' && body.raw) ||
    '';

  const message =
    fromBody ||
    `HTTP ${status}${response.statusText ? `: ${response.statusText}` : ''}`;

  return { message, status, body };
}

/** Coluna SQL `flow_rate` é legado. Vazão real = `nutrients[].flowRate` (Calibragem). */
export function omitDeprecatedEcGlobalFlowRate<T extends Record<string, unknown>>(
  row: T
): T {
  const out = { ...row };
  delete (out as Record<string, unknown>).flow_rate;
  return out;
}

/** Resposta JSON padronizada para rotas API (server). */
export function configApiErrorResponse(
  error: string,
  status: number,
  extra?: Record<string, unknown>
) {
  return {
    error: error || 'Erro desconhecido',
    ...extra,
  };
}
