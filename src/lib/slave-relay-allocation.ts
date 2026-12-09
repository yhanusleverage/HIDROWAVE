/**
 * Seleção e validação de relés ESP-NOW slave (diluição EC, etc.).
 */

import type { ESPNowSlave } from '@/lib/esp-now-slaves';

export type SlaveRelayRef = {
  slaveMac: string;
  relayId: number;
};

export type SlaveRelayOption = {
  slaveMac: string;
  slaveName: string;
  relayId: number;
  relayName: string;
  slaveOnline: boolean;
  valueKey: string;
};

export function normalizeSlaveMac(mac: string | null | undefined): string {
  return (mac || '').trim().toUpperCase();
}

export function slaveRelayKey(ref: SlaveRelayRef): string {
  return `${normalizeSlaveMac(ref.slaveMac)}|${ref.relayId}`;
}

export function parseSlaveRelayKey(key: string): SlaveRelayRef | null {
  const sep = key.lastIndexOf('|');
  if (sep <= 0) return null;
  const slaveMac = normalizeSlaveMac(key.slice(0, sep));
  const relayId = parseInt(key.slice(sep + 1), 10);
  if (!slaveMac || !Number.isFinite(relayId) || relayId < 0 || relayId > 7) return null;
  return { slaveMac, relayId };
}

export function buildSlaveRelayOptions(
  slaves: ESPNowSlave[],
  reserved: SlaveRelayRef[],
  current?: SlaveRelayRef | null
): SlaveRelayOption[] {
  const reservedKeys = new Set(
    reserved
      .filter((r) => r.slaveMac && r.relayId >= 0)
      .map((r) => slaveRelayKey(r))
  );
  const currentKey = current?.slaveMac ? slaveRelayKey(current) : null;

  const options: SlaveRelayOption[] = [];

  for (const slave of slaves) {
    const mac = normalizeSlaveMac(slave.macAddress);
    if (!mac) continue;

    for (const relay of slave.relays) {
      const key = `${mac}|${relay.id}`;
      if (reservedKeys.has(key) && key !== currentKey) continue;

      options.push({
        slaveMac: mac,
        slaveName: slave.name || mac,
        relayId: relay.id,
        relayName: relay.name || `Relé ${relay.id}`,
        slaveOnline: slave.status === 'online',
        valueKey: key,
      });
    }
  }

  return options.sort((a, b) => {
    const nameCmp = a.slaveName.localeCompare(b.slaveName);
    if (nameCmp !== 0) return nameCmp;
    return a.relayId - b.relayId;
  });
}

export type DilutionSlaveConfig = {
  dilution_drain_slave_mac?: string | null;
  dilution_drain_relay?: number | null;
  dilution_fill_slave_mac?: string | null;
  dilution_fill_relay?: number | null;
  dilution_drain_mates?: number[] | null;
  dilution_fill_mates?: number[] | null;
};

export function dilutionDrainRef(config: DilutionSlaveConfig): SlaveRelayRef | null {
  const mac = normalizeSlaveMac(config.dilution_drain_slave_mac);
  const relayId = Number(config.dilution_drain_relay);
  if (!mac || !Number.isFinite(relayId) || relayId < 0 || relayId > 7) return null;
  return { slaveMac: mac, relayId };
}

export function dilutionFillRef(config: DilutionSlaveConfig): SlaveRelayRef | null {
  const mac = normalizeSlaveMac(config.dilution_fill_slave_mac);
  const relayId = Number(config.dilution_fill_relay);
  if (!mac || !Number.isFinite(relayId) || relayId < 0 || relayId > 7) return null;
  return { slaveMac: mac, relayId };
}

export type ValidationResult = { ok: true } | { ok: false; error: string };

export function validateEcDilutionSlaveAssignment(
  config: DilutionSlaveConfig,
  slaves: ESPNowSlave[]
): ValidationResult {
  const drain = dilutionDrainRef(config);
  const fill = dilutionFillRef(config);

  if (!drain || !fill) {
    return {
      ok: false,
      error: 'Selecione relé Atlas de dreno e reposição (ESP-NOW).',
    };
  }

  if (slaveRelayKey(drain) === slaveRelayKey(fill)) {
    return {
      ok: false,
      error: 'Dreno e reposição não podem ser o mesmo relé Atlas.',
    };
  }

  const findRelay = (ref: SlaveRelayRef) => {
    const mac = normalizeSlaveMac(ref.slaveMac);
    const slave = slaves.find((s) => normalizeSlaveMac(s.macAddress) === mac);
    if (!slave) return null;
    return slave.relays.find((r) => r.id === ref.relayId) ?? null;
  };

  if (!findRelay(drain)) {
    return { ok: false, error: 'Relé de dreno não encontrado no Atlas selecionado.' };
  }
  if (!findRelay(fill)) {
    return { ok: false, error: 'Relé de reposição não encontrado no Atlas selecionado.' };
  }

  const checkMates = (
    mac: string,
    primary: number,
    mates: number[] | null | undefined,
    label: string
  ): ValidationResult | null => {
    const list = Array.isArray(mates) ? mates : [];
    if (list.length > 3) {
      return { ok: false, error: `${label}: no máximo 3 relés extra.` };
    }
    const seen = new Set<number>([primary]);
    for (const relay of list) {
      if (!Number.isFinite(relay) || relay < 0 || relay > 7 || seen.has(relay)) {
        return { ok: false, error: `${label}: relé extra inválido ou repetido.` };
      }
      seen.add(relay);
      if (!findRelay({ slaveMac: mac, relayId: relay })) {
        return { ok: false, error: `${label}: relé extra não encontrado no Atlas.` };
      }
    }
    return null;
  };

  const drainMates = checkMates(
    drain.slaveMac,
    drain.relayId,
    config.dilution_drain_mates,
    'Dreno'
  );
  if (drainMates) return drainMates;
  const fillMates = checkMates(
    fill.slaveMac,
    fill.relayId,
    config.dilution_fill_mates,
    'Reposição'
  );
  if (fillMates) return fillMates;
  if (normalizeSlaveMac(drain.slaveMac) === normalizeSlaveMac(fill.slaveMac)) {
    const drainUsed = new Set<number>([
      drain.relayId,
      ...(config.dilution_drain_mates ?? []),
    ]);
    const fillUsed = [fill.relayId, ...(config.dilution_fill_mates ?? [])];
    if (fillUsed.some((relay) => drainUsed.has(relay))) {
      return { ok: false, error: 'Dreno e reposição não podem repetir o mesmo relé Atlas.' };
    }
  }

  return { ok: true };
}

/**
 * Nome amigável do Atlas para UI.
 * Evita defaults feos ("ESP-NOW Slave …", MAC crudo); MAC completo sigue en valueKey.
 */
export function friendlyAtlasName(
  slaveName: string | null | undefined,
  mac: string | null | undefined
): string {
  const macNorm = normalizeSlaveMac(mac);
  const raw = (slaveName || '').trim();
  const macCompact = macNorm.replace(/[^A-F0-9]/gi, '');
  const looksLikeMac =
    !!raw &&
    normalizeSlaveMac(raw) === macNorm &&
    macNorm.length > 0;
  const looksLikeDefault =
    !raw ||
    looksLikeMac ||
    /^ESP-NOW\s+Slave/i.test(raw) ||
    /^HydroWave\s+Atlas\s+[0-9A-F:]{8,}/i.test(raw);

  if (!looksLikeDefault) {
    return raw;
  }

  const short =
    macCompact.length >= 4
      ? `…${macCompact.slice(-4)}`
      : macNorm || 'Atlas';
  return short;
}

export function formatSlaveRelayLabel(option: SlaveRelayOption): string {
  const friendly = friendlyAtlasName(option.slaveName, option.slaveMac);
  const relayPart = option.relayName?.trim()
    ? `R${option.relayId} ${option.relayName}`
    : `R${option.relayId}`;
  return `Atlas · ${friendly} · ${relayPart}`;
}
