'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { subscribeLevelSensorUpdates, type LevelSensorRow } from '@/lib/realtime/level-sensors';
import { setVisibleInterval } from '@/lib/realtime/visible-interval';

export type WaterLevelAggregate =
  | 'vazio'
  | 'baixo'
  | 'medio'
  | 'medio_alto'
  | 'alto'
  | null;

export type LevelInterlockMode = 'normal' | 'carrera' | 'indep' | null;

export interface LevelSensorsState {
  level1: boolean | null;
  level2: boolean | null;
  level3: boolean | null;
  level4: boolean | null;
  waterLevel: WaterLevelAggregate;
  waterLevelOk: boolean | null;
  levelInterlockMode: LevelInterlockMode;
  levelsSimulated: boolean;
  circulationTyped: boolean | null;
  circulationMixOk: boolean | null;
  lastTelemetryAt: string | null;
  isLoading: boolean;
}

/** Backup REST corto: Realtime debe ganar; esto cura si el canal se atrasa. */
const FALLBACK_MS = 2_000;

const EMPTY: LevelSensorsState = {
  level1: null,
  level2: null,
  level3: null,
  level4: null,
  waterLevel: null,
  waterLevelOk: null,
  levelInterlockMode: null,
  levelsSimulated: false,
  circulationTyped: null,
  circulationMixOk: null,
  lastTelemetryAt: null,
  isLoading: false,
};

function parseWaterLevel(wl: unknown): WaterLevelAggregate {
  if (wl === 'medio_baixo') return 'medio';
  if (
    wl === 'vazio' ||
    wl === 'baixo' ||
    wl === 'medio' ||
    wl === 'medio_alto' ||
    wl === 'alto'
  ) {
    return wl;
  }
  return null;
}

function parseInterlockMode(raw: unknown): LevelInterlockMode {
  if (raw === 'normal' || raw === 'carrera' || raw === 'indep') return raw;
  return null;
}

function parseRow(row: LevelSensorRow | Record<string, unknown> | null): LevelSensorsState {
  if (!row) return { ...EMPTY };
  const updatedAt = typeof row.updated_at === 'string' ? row.updated_at : null;
  const lastSeen = typeof row.last_seen === 'string' ? row.last_seen : null;
  return {
    level1: typeof row.level_1 === 'boolean' ? row.level_1 : null,
    level2: typeof row.level_2 === 'boolean' ? row.level_2 : null,
    level3: typeof row.level_3 === 'boolean' ? row.level_3 : null,
    level4: typeof row.level_4 === 'boolean' ? row.level_4 : null,
    waterLevel: parseWaterLevel(row.water_level),
    waterLevelOk: typeof row.water_level_ok === 'boolean' ? row.water_level_ok : null,
    levelInterlockMode: parseInterlockMode(row.level_interlock_mode),
    levelsSimulated: row.levels_simulated === true,
    circulationTyped:
      typeof row.circulation_typed === 'boolean' ? row.circulation_typed : null,
    circulationMixOk:
      typeof row.circulation_mix_ok === 'boolean' ? row.circulation_mix_ok : null,
    lastTelemetryAt: updatedAt ?? lastSeen,
    isLoading: false,
  };
}

export function useLevelSensors(deviceId: string, enabled = true): LevelSensorsState {
  const [state, setState] = useState<LevelSensorsState>(EMPTY);
  const initialLoadDone = useRef(false);

  const refresh = useCallback(
    async (opts?: { showLoading?: boolean }) => {
      const id = deviceId?.trim();
      if (!enabled || !id || id === 'default_device') return;

      if (opts?.showLoading && !initialLoadDone.current) {
        setState((s) => ({ ...s, isLoading: true }));
      }

      const { data, error } = await supabase
        .from('device_status')
        .select(
          'level_1, level_2, level_3, level_4, water_level, water_level_ok, level_interlock_mode, levels_simulated, circulation_typed, circulation_mix_ok, updated_at, last_seen'
        )
        .eq('device_id', id)
        .maybeSingle();

      if (error) {
        console.warn('[useLevelSensors] fetch:', error.message);
        setState((s) => ({ ...s, isLoading: false }));
        return;
      }

      initialLoadDone.current = true;
      setState(parseRow(data as LevelSensorRow));
    },
    [deviceId, enabled]
  );

  useEffect(() => {
    setState(EMPTY);
    initialLoadDone.current = false;
  }, [deviceId]);

  useEffect(() => {
    const id = deviceId?.trim();
    if (!enabled || !id || id === 'default_device') return;

    void refresh({ showLoading: true });

    const unsubscribe = subscribeLevelSensorUpdates(
      id,
      (row) => {
        setState(parseRow(row));
      },
      () => {
        void refresh();
      }
    );

    const clearInterval = setVisibleInterval(() => {
      void refresh();
    }, FALLBACK_MS);

    const onVisible = () => {
      if (!document.hidden) void refresh();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      unsubscribe();
      clearInterval();
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [deviceId, enabled, refresh]);

  return state;
}
