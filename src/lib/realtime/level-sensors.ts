import {
  addSharedChannelListener,
  createRealtimeChannel,
  type RealtimeChannelStatus,
} from '@/lib/realtime/channel';

export type LevelSensorRow = {
  level_1?: boolean | null;
  level_2?: boolean | null;
  level_3?: boolean | null;
  level_4?: boolean | null;
  water_level?: string | null;
  water_level_ok?: boolean | null;
  level_interlock_mode?: string | null;
  levels_simulated?: boolean | null;
  circulation_typed?: boolean | null;
  circulation_mix_ok?: boolean | null;
  updated_at?: string | null;
  last_seen?: string | null;
};

type LevelSensorListener = (row: LevelSensorRow) => void;
type StatusListener = (status: RealtimeChannelStatus) => void;

const statusListenersByChannel = new Map<string, Set<StatusListener>>();
const lastStatusByChannel = new Map<string, RealtimeChannelStatus>();

function notifyStatus(channelName: string, status: RealtimeChannelStatus) {
  lastStatusByChannel.set(channelName, status);
  statusListenersByChannel.get(channelName)?.forEach((cb) => cb(status));
}

/**
 * Realtime device_status (L1–L4 + water_level).
 * onStatus: SUBSCRIBED → apagar poll REST; ERROR/TIMEOUT/CLOSED → encenderlo.
 */
export function subscribeLevelSensorUpdates(
  deviceId: string,
  onUpdate: LevelSensorListener,
  onStatus?: StatusListener
): () => void {
  if (!deviceId?.trim()) return () => {};

  const id = deviceId.trim();
  const channelName = `level-sensors-${id}`;

  let statusSet = statusListenersByChannel.get(channelName);
  if (!statusSet) {
    statusSet = new Set();
    statusListenersByChannel.set(channelName, statusSet);
  }
  if (onStatus) {
    statusSet.add(onStatus);
    const prev = lastStatusByChannel.get(channelName);
    if (prev === 'SUBSCRIBED') {
      onStatus('SUBSCRIBED');
    }
  }

  const unsubChannel = addSharedChannelListener(channelName, onUpdate, (listeners) =>
    createRealtimeChannel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'device_status',
          filter: `device_id=eq.${id}`,
        },
        (payload) => {
          const row = payload.new as LevelSensorRow;
          if (!row) return;
          listeners.forEach((listener) => listener(row));
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('[Realtime] level-sensors SUBSCRIBED —', id);
          notifyStatus(channelName, 'SUBSCRIBED');
          return;
        }
        if (
          status === 'CHANNEL_ERROR' ||
          status === 'TIMED_OUT' ||
          status === 'CLOSED'
        ) {
          console.warn('[Realtime] level-sensors', status);
          notifyStatus(channelName, status);
        }
      })
  );

  return () => {
    if (onStatus) statusSet!.delete(onStatus);
    if (statusSet!.size === 0) {
      statusListenersByChannel.delete(channelName);
      lastStatusByChannel.delete(channelName);
    }
    unsubChannel();
  };
}
