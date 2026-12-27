import { DEVICE_ID_RE } from '@/lib/mqtt-relay-command-schema';
import { supabaseAnonKey } from '@/lib/env';
import { getSupabaseServerClient } from '@/lib/supabase-server';

const MAC_RE = /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 12;

const rateHits = new Map<string, number[]>();

export function normalizeMac(mac: string): string {
  const hex = String(mac || '')
    .toUpperCase()
    .replace(/[^0-9A-F]/g, '');
  if (hex.length !== 12) return '';
  return hex.match(/.{2}/g)?.join(':') ?? '';
}

export function isMasterDeviceId(deviceId: string): boolean {
  return DEVICE_ID_RE.test(deviceId);
}

export function bearerMatchesAnonKey(authorization: string | null): boolean {
  if (!authorization?.toLowerCase().startsWith('bearer ')) return false;
  const token = authorization.slice(7).trim();
  return token.length > 20 && token === supabaseAnonKey;
}

export function allowProvisionAttempt(deviceId: string, now = Date.now()): boolean {
  const prev = (rateHits.get(deviceId) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX) {
    rateHits.set(deviceId, prev);
    return false;
  }
  prev.push(now);
  rateHits.set(deviceId, prev);
  return true;
}

export function isSlaveDeviceType(deviceType: string | null | undefined): boolean {
  const t = String(deviceType || '').toLowerCase();
  return t.includes('slave') || t.includes('relay');
}

type ClaimedMaster = {
  device_id: string;
  mac_address: string | null;
  user_email: string | null;
  device_type: string | null;
};

export async function loadClaimedMaster(
  deviceId: string
): Promise<
  | { ok: true; device: ClaimedMaster }
  | { ok: false; status: number; error: string }
> {
  const sb = getSupabaseServerClient();
  const { data, error } = await sb
    .from('device_status')
    .select('device_id, mac_address, user_email, device_type')
    .eq('device_id', deviceId)
    .maybeSingle();

  if (error) {
    return { ok: false, status: 500, error: 'falha ao ler device_status' };
  }
  if (!data) {
    return { ok: false, status: 403, error: 'device nao claimed' };
  }

  const email = String(data.user_email || '').trim();
  if (!email) {
    return { ok: false, status: 403, error: 'device nao claimed' };
  }
  if (isSlaveDeviceType(data.device_type)) {
    return { ok: false, status: 403, error: 'slave nao provisiona MQTT' };
  }

  return {
    ok: true,
    device: {
      device_id: data.device_id,
      mac_address: data.mac_address ?? null,
      user_email: email,
      device_type: data.device_type ?? null,
    },
  };
}

export function macMatchesClaimed(
  requestMac: string,
  storedMac: string | null
): boolean {
  const got = normalizeMac(requestMac);
  if (!got || !MAC_RE.test(got)) return false;
  const stored = storedMac ? normalizeMac(storedMac) : '';
  if (!stored) return true;
  return stored === got;
}

export async function callLightsailProvisioner(input: {
  deviceId: string;
  mqttPass: string;
}): Promise<{ ok: true; created?: boolean } | { ok: false; status: number; error: string }> {
  const base = process.env.MQTT_PROVISION_URL?.trim();
  const token = process.env.MQTT_PROVISION_TOKEN?.trim();
  if (!base || !token) {
    return {
      ok: false,
      status: 503,
      error: 'MQTT_PROVISION_URL/TOKEN ausentes no servidor',
    };
  }

  const url = `${base.replace(/\/$/, '')}/provision`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        device_id: input.deviceId,
        mqtt_pass: input.mqttPass,
      }),
      signal: controller.signal,
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      created?: boolean;
      error?: string;
    };
    if (!res.ok || !json.ok) {
      return {
        ok: false,
        status: 502,
        error: json.error || `provisioner HTTP ${res.status}`,
      };
    }
    return { ok: true, created: json.created };
  } catch {
    return { ok: false, status: 502, error: 'provisioner inacessivel' };
  } finally {
    clearTimeout(timer);
  }
}
