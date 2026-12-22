'use client';

import { useEffect, useMemo, useState } from 'react';
import { useActiveDevice } from '@/contexts/ActiveDeviceContext';
import {
  getDeviceDisplayStatus,
  minutesSinceLastSeen,
  type DeviceDisplayStatus,
} from '@/lib/realtime/device-status';
import { setVisibleInterval } from '@/lib/realtime/visible-interval';

const TICK_MS = 5_000;

const tickListeners = new Set<() => void>();
let stopSharedTick: (() => void) | null = null;

function subscribeDeviceLinkTick(onTick: () => void): () => void {
  tickListeners.add(onTick);
  if (!stopSharedTick) {
    stopSharedTick = setVisibleInterval(() => {
      tickListeners.forEach((listener) => listener());
    }, TICK_MS);
  }
  return () => {
    tickListeners.delete(onTick);
    if (tickListeners.size === 0 && stopSharedTick) {
      stopSharedTick();
      stopSharedTick = null;
    }
  };
}

/** Reloj compartido: un solo intervalo para todo el sitio. */
export function useDeviceLinkTick(): number {
  const [tick, setTick] = useState(0);

  useEffect(() => subscribeDeviceLinkTick(() => setTick((n) => n + 1)), []);

  return tick;
}

export type DeviceLinkStatus = {
  deviceId: string;
  status: DeviceDisplayStatus;
  lastSeen: string | null;
  minutesAgo: number | null;
  isOnline: boolean;
  isWarning: boolean;
  isOffline: boolean;
  /** true solo con last_seen fresco (< 1 min). */
  isLive: boolean;
};

/**
 * Estado de enlace del master seleccionado (o de `deviceId`).
 * Misma regla que el selector: 1 min aviso, 5 min offline.
 * Tick local para pasar a amarillo/rojo sin F5.
 */
export function useDeviceLinkStatus(deviceId?: string): DeviceLinkStatus {
  const { deviceId: activeId, masters } = useActiveDevice();
  const id = (deviceId ?? activeId)?.trim() ?? '';
  const tick = useDeviceLinkTick();

  return useMemo(() => {
    void tick;
    const row = id ? masters.find((m) => m.device_id === id) : undefined;
    const lastSeen = row?.last_seen ?? null;
    const status: DeviceDisplayStatus = row ? getDeviceDisplayStatus(row) : 'offline';
    const minutes = minutesSinceLastSeen(lastSeen);
    return {
      deviceId: id,
      status,
      lastSeen,
      minutesAgo: minutes == null ? null : Math.max(0, Math.floor(minutes)),
      isOnline: status === 'online',
      isWarning: status === 'warning',
      isOffline: status === 'offline',
      isLive: status === 'online',
    };
  }, [id, masters, tick]);
}
