'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { parseConfigApiError } from '@/lib/controller-config-api';
import { subscribeAutoEnabled, type ControllerConfigChange } from '@/lib/realtime/auto-controller';
import { normalizeSlaveMac } from '@/lib/slave-relay-allocation';

export interface EcDilutionConfigSnapshot {
  dilution_auto_enabled: boolean;
  dilution_drain_relay: number;
  dilution_fill_relay: number;
  dilution_drain_slave_mac: string;
  dilution_fill_slave_mac: string;
  dilution_drain_mates: number[];
  dilution_fill_mates: number[];
  dilution_max_volume_l: number;
  flowmeter_pulses_per_liter: number;
  dilution_fill_flow_lps: number;
  volume: number;
  ec_setpoint: number;
  tolerance: number;
  isLoading: boolean;
  isSaving: boolean;
}

const DEFAULT: EcDilutionConfigSnapshot = {
  dilution_auto_enabled: true,
  dilution_drain_relay: -1,
  dilution_fill_relay: -1,
  dilution_drain_slave_mac: '',
  dilution_fill_slave_mac: '',
  dilution_drain_mates: [],
  dilution_fill_mates: [],
  dilution_max_volume_l: 50,
  flowmeter_pulses_per_liter: 450,
  dilution_fill_flow_lps: 0.5,
  volume: 100,
  ec_setpoint: 0,
  tolerance: 50,
  isLoading: true,
  isSaving: false,
};

type ServerDilution = Pick<
  EcDilutionConfigSnapshot,
  | 'dilution_auto_enabled'
  | 'dilution_drain_relay'
  | 'dilution_fill_relay'
  | 'dilution_drain_slave_mac'
  | 'dilution_fill_slave_mac'
  | 'dilution_drain_mates'
  | 'dilution_fill_mates'
>;

function parseMates(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  const out: number[] = [];
  for (const item of value) {
    const n = Math.floor(Number(item));
    if (!Number.isFinite(n) || n < 0 || n > 7 || out.includes(n)) continue;
    out.push(n);
    if (out.length >= 3) break;
  }
  return out;
}

function sameMates(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((n, i) => n === b[i]);
}

function serverOf(data: Omit<EcDilutionConfigSnapshot, 'isLoading' | 'isSaving'>): ServerDilution {
  return {
    dilution_auto_enabled: data.dilution_auto_enabled,
    dilution_drain_relay: data.dilution_drain_relay,
    dilution_fill_relay: data.dilution_fill_relay,
    dilution_drain_slave_mac: data.dilution_drain_slave_mac,
    dilution_fill_slave_mac: data.dilution_fill_slave_mac,
    dilution_drain_mates: data.dilution_drain_mates,
    dilution_fill_mates: data.dilution_fill_mates,
  };
}

function patchFromRow(base: ServerDilution, row: ControllerConfigChange): Partial<ServerDilution> | null {
  const patch: Partial<ServerDilution> = {};
  if (
    typeof row.dilution_auto_enabled === 'boolean' &&
    row.dilution_auto_enabled !== base.dilution_auto_enabled
  ) {
    patch.dilution_auto_enabled = row.dilution_auto_enabled;
  }
  if (
    row.dilution_drain_relay !== undefined &&
    row.dilution_drain_relay !== base.dilution_drain_relay
  ) {
    patch.dilution_drain_relay = row.dilution_drain_relay;
  }
  if (
    row.dilution_fill_relay !== undefined &&
    row.dilution_fill_relay !== base.dilution_fill_relay
  ) {
    patch.dilution_fill_relay = row.dilution_fill_relay;
  }
  if (row.dilution_drain_slave_mac !== undefined) {
    const mac = normalizeSlaveMac(row.dilution_drain_slave_mac);
    if (mac !== base.dilution_drain_slave_mac) patch.dilution_drain_slave_mac = mac;
  }
  if (row.dilution_fill_slave_mac !== undefined) {
    const mac = normalizeSlaveMac(row.dilution_fill_slave_mac);
    if (mac !== base.dilution_fill_slave_mac) patch.dilution_fill_slave_mac = mac;
  }
  if (row.dilution_drain_mates !== undefined && !sameMates(parseMates(row.dilution_drain_mates), base.dilution_drain_mates)) {
    patch.dilution_drain_mates = parseMates(row.dilution_drain_mates);
  }
  if (row.dilution_fill_mates !== undefined && !sameMates(parseMates(row.dilution_fill_mates), base.dilution_fill_mates)) {
    patch.dilution_fill_mates = parseMates(row.dilution_fill_mates);
  }
  return Object.keys(patch).length > 0 ? patch : null;
}

function parseConfig(data: Record<string, unknown>): Omit<EcDilutionConfigSnapshot, 'isLoading' | 'isSaving'> {
  return {
    dilution_auto_enabled: Boolean(data.dilution_auto_enabled),
    dilution_drain_relay: Number(data.dilution_drain_relay ?? -1),
    dilution_fill_relay: Number(data.dilution_fill_relay ?? -1),
    dilution_drain_slave_mac: normalizeSlaveMac(
      typeof data.dilution_drain_slave_mac === 'string' ? data.dilution_drain_slave_mac : ''
    ),
    dilution_fill_slave_mac: normalizeSlaveMac(
      typeof data.dilution_fill_slave_mac === 'string' ? data.dilution_fill_slave_mac : ''
    ),
    dilution_drain_mates: parseMates(data.dilution_drain_mates),
    dilution_fill_mates: parseMates(data.dilution_fill_mates),
    dilution_max_volume_l: Number(data.dilution_max_volume_l) || 50,
    flowmeter_pulses_per_liter: Number(data.flowmeter_pulses_per_liter) || 450,
    dilution_fill_flow_lps: Number(data.dilution_fill_flow_lps) || 0.5,
    volume: Number(data.volume) || 100,
    ec_setpoint: Number(data.ec_setpoint) || 0,
    tolerance: Number(data.tolerance) || 50,
  };
}

export function useEcDilutionConfig(deviceId: string, enabled = true) {
  const [snapshot, setSnapshot] = useState<EcDilutionConfigSnapshot>(DEFAULT);
  const serverRef = useRef<ServerDilution | null>(null);
  const savingRef = useRef(false);

  const refresh = useCallback(async () => {
    if (!enabled || !deviceId?.trim()) {
      setSnapshot((s) => ({ ...s, isLoading: false }));
      return;
    }

    try {
      const q = encodeURIComponent(deviceId.trim());
      const res = await fetch(`/api/ec-controller/config?device_id=${q}`);
      if (!res.ok) {
        setSnapshot((s) => ({ ...s, isLoading: false }));
        return;
      }
      const data = await res.json();
      const parsed = parseConfig(data);
      serverRef.current = serverOf(parsed);
      setSnapshot({ ...parsed, isLoading: false, isSaving: false });
    } catch {
      setSnapshot((s) => ({ ...s, isLoading: false }));
    }
  }, [deviceId, enabled]);

  const save = useCallback(
    async (patch: Partial<EcDilutionConfigSnapshot>) => {
      if (!deviceId?.trim()) return { ok: false as const, error: 'device_id ausente' };

      savingRef.current = true;
      setSnapshot((s) => ({ ...s, isSaving: true }));
      try {
        const body: Record<string, unknown> = { device_id: deviceId.trim() };
        if (patch.dilution_auto_enabled !== undefined) {
          body.dilution_auto_enabled = patch.dilution_auto_enabled;
        }
        if (patch.dilution_drain_relay !== undefined) {
          body.dilution_drain_relay = patch.dilution_drain_relay;
        }
        if (patch.dilution_fill_relay !== undefined) {
          body.dilution_fill_relay = patch.dilution_fill_relay;
        }
        if (patch.dilution_drain_slave_mac !== undefined) {
          body.dilution_drain_slave_mac = patch.dilution_drain_slave_mac || null;
        }
        if (patch.dilution_fill_slave_mac !== undefined) {
          body.dilution_fill_slave_mac = patch.dilution_fill_slave_mac || null;
        }
        if (patch.dilution_drain_mates !== undefined) {
          body.dilution_drain_mates = patch.dilution_drain_mates;
        }
        if (patch.dilution_fill_mates !== undefined) {
          body.dilution_fill_mates = patch.dilution_fill_mates;
        }
        if (patch.dilution_max_volume_l !== undefined) {
          body.dilution_max_volume_l = patch.dilution_max_volume_l;
        }
        if (patch.flowmeter_pulses_per_liter !== undefined) {
          body.flowmeter_pulses_per_liter = patch.flowmeter_pulses_per_liter;
        }
        if (patch.dilution_fill_flow_lps !== undefined) {
          body.dilution_fill_flow_lps = patch.dilution_fill_flow_lps;
        }

        const res = await fetch('/api/ec-controller/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });

        if (!res.ok) {
          const parsed = await parseConfigApiError(res);
          savingRef.current = false;
          setSnapshot((s) => ({ ...s, isSaving: false }));
          return { ok: false as const, error: parsed.message };
        }

        await refresh();
        savingRef.current = false;
        return { ok: true as const };
      } catch (e) {
        savingRef.current = false;
        setSnapshot((s) => ({ ...s, isSaving: false }));
        return {
          ok: false as const,
          error: e instanceof Error ? e.message : 'Erro ao salvar',
        };
      }
    },
    [deviceId, refresh]
  );

  useEffect(() => {
    serverRef.current = null;
    savingRef.current = false;
    setSnapshot({ ...DEFAULT, isLoading: true });
  }, [deviceId]);

  useEffect(() => {
    if (!enabled || !deviceId?.trim()) return;
    refresh();
  }, [deviceId, enabled, refresh]);

  useEffect(() => {
    if (!enabled || !deviceId?.trim()) return;
    return subscribeAutoEnabled(deviceId, 'ec_config_view', (row) => {
      if (savingRef.current) return;
      const base = serverRef.current;
      if (!base) return;
      const patch = patchFromRow(base, row);
      if (!patch) return;
      serverRef.current = { ...base, ...patch };
      setSnapshot((s) => ({ ...s, ...patch }));
    });
  }, [deviceId, enabled]);

  const updateLocal = useCallback(
    (patch: Partial<EcDilutionConfigSnapshot>) => {
      setSnapshot((s) => ({ ...s, ...patch }));
    },
    []
  );

  return { ...snapshot, refresh, save, updateLocal };
}
