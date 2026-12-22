'use client';

import { useEffect, useMemo, useState } from 'react';
import { useActiveDevice } from '@/contexts/ActiveDeviceContext';
import {
  getDeviceDisplayStatus,
  minutesSinceLastSeen,
  type DeviceDisplayStatus,
} from '@/lib/realtime/device-status';

const TICK_MS = 5_000;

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
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setTick((n) => n + 1), TICK_MS);
    return () => window.clearInterval(timer);
  }, []);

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
