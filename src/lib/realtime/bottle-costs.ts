import { supabase } from '@/lib/supabase';
import { addSharedChannelListener } from '@/lib/realtime/channel';

export type BottleCostRow = {
  device_id: string;
  relay_index: number;
  bottle_liters: number | null;
  bottle_price: number | null;
};

export type BottleCostEvent = 'INSERT' | 'UPDATE' | 'DELETE';

export type BottleCostSnapshot = {
  deviceId: string;
  rows: Pick<BottleCostRow, 'relay_index' | 'bottle_liters' | 'bottle_price'>[];
};

const BROADCAST = 'hidrowave-bottle-costs';

/**
 * Avisa al card del dispositivo en el mismo navegador, en el instante del Guardar,
 * aunque la página de dispositivos no esté suscrita todavía al WebSocket.
 */
export function publishBottleCosts(snapshot: BottleCostSnapshot): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(BROADCAST, { detail: snapshot }));
  try {
    const channel = new BroadcastChannel(BROADCAST);
    channel.postMessage(snapshot);
    channel.close();
  } catch {
    // BroadcastChannel no existe en este navegador.
  }
}

export function listenBottleCosts(
  deviceId: string,
  onSnapshot: (rows: BottleCostSnapshot['rows']) => void
): () => void {
  if (typeof window === 'undefined' || !deviceId.trim()) return () => {};
  const id = deviceId.trim();
  const apply = (snapshot: BottleCostSnapshot | null | undefined) => {
    if (!snapshot || snapshot.deviceId !== id) return;
    onSnapshot(snapshot.rows);
  };
  const onCustom = (event: Event) => {
    apply((event as CustomEvent<BottleCostSnapshot>).detail);
  };
  window.addEventListener(BROADCAST, onCustom);
  let channel: BroadcastChannel | null = null;
  try {
    channel = new BroadcastChannel(BROADCAST);
    channel.onmessage = (event: MessageEvent<BottleCostSnapshot>) => apply(event.data);
  } catch {
    channel = null;
  }
  return () => {
    window.removeEventListener(BROADCAST, onCustom);
    channel?.close();
  };
}

/**
 * Realtime de pump_bottle_costs.
 * Requiere scripts/ENABLE_PUMP_BOTTLE_COSTS_REALTIME.sql.
 */
export function subscribePumpBottleCosts(
  deviceId: string,
  onChange: (row: BottleCostRow, event: BottleCostEvent) => void
): () => void {
  if (!deviceId?.trim()) return () => {};
  const id = deviceId.trim();
  const channelName = `hidrowave-bottle-costs-${id}`;

  return addSharedChannelListener(channelName, onChange, (listeners) =>
    supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'pump_bottle_costs',
          filter: `device_id=eq.${id}`,
        },
        (payload) => {
          const event = payload.eventType as BottleCostEvent;
          const row = (event === 'DELETE' ? payload.old : payload.new) as BottleCostRow;
          if (row?.relay_index == null) return;
          listeners.forEach((listener) => listener({ ...row, device_id: row.device_id || id }, event));
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('[Realtime] pump_bottle_costs SUBSCRIBED —', id);
        }
        if (status === 'CHANNEL_ERROR') {
          console.warn(
            '[Realtime] pump_bottle_costs CHANNEL_ERROR — ejecutar ENABLE_PUMP_BOTTLE_COSTS_REALTIME.sql'
          );
        }
      })
  );
}
