'use client';

import { useCallback, useMemo } from 'react';
import toast from 'react-hot-toast';
import { SignalIcon } from '@heroicons/react/24/outline';
import { EcDilutionPreviewCard } from '@/components/EcDilutionPreviewCard';
import { SlaveRelaySelect } from '@/components/SlaveRelaySelect';
import { HwSwitch } from '@/components/ui/HwSwitch';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ESPNowSlave } from '@/lib/esp-now-slaves';
import { useEcDilutionConfig } from '@/hooks/useEcDilutionConfig';
import { useLastEcDilution } from '@/hooks/useLastEcDilution';
import { hwToast } from '@/lib/control-toast';
import {
  dilutionDrainRef,
  dilutionFillRef,
  validateEcDilutionSlaveAssignment,
  type SlaveRelayRef,
} from '@/lib/slave-relay-allocation';

interface EcMalhaFechadaConfigProps {
  deviceId: string;
  ecActual: number | null;
  ecSetpoint: number;
  tolerance: number;
  tankVolumeL: number;
  espnowSlaves: ESPNowSlave[];
  locked?: boolean;
  autoEnabled?: boolean;
}

export function EcMalhaFechadaConfig({
  deviceId,
  ecActual,
  ecSetpoint,
  tolerance,
  tankVolumeL,
  espnowSlaves,
  locked = false,
}: EcMalhaFechadaConfigProps) {
  const { t } = useLanguage();
  const dil = t.automacao.dilution;
  const config = useEcDilutionConfig(deviceId, Boolean(deviceId?.trim()));
  const lastDilution = useLastEcDilution(deviceId, Boolean(deviceId?.trim()));

  const drainRef = useMemo(
    (): SlaveRelayRef | null =>
      dilutionDrainRef({
        dilution_drain_slave_mac: config.dilution_drain_slave_mac,
        dilution_drain_relay: config.dilution_drain_relay,
      }),
    [config.dilution_drain_slave_mac, config.dilution_drain_relay]
  );

  const fillRef = useMemo(
    (): SlaveRelayRef | null =>
      dilutionFillRef({
        dilution_fill_slave_mac: config.dilution_fill_slave_mac,
        dilution_fill_relay: config.dilution_fill_relay,
      }),
    [config.dilution_fill_slave_mac, config.dilution_fill_relay]
  );

  const onlineSlaves = useMemo(
    () => espnowSlaves.filter((s) => s.status === 'online').length,
    [espnowSlaves]
  );

  const fillReserved = useMemo(
    (): SlaveRelayRef[] => (fillRef ? [fillRef] : []),
    [fillRef]
  );
  const drainReserved = useMemo(
    (): SlaveRelayRef[] => (drainRef ? [drainRef] : []),
    [drainRef]
  );

  const controlsDisabled = locked || config.isLoading || config.isSaving;

  const handleSave = useCallback(async () => {
    const validation = validateEcDilutionSlaveAssignment(
      {
        dilution_drain_slave_mac: config.dilution_drain_slave_mac,
        dilution_drain_relay: config.dilution_drain_relay,
        dilution_fill_slave_mac: config.dilution_fill_slave_mac,
        dilution_fill_relay: config.dilution_fill_relay,
        dilution_drain_mates: config.dilution_drain_mates ?? [],
        dilution_fill_mates: config.dilution_fill_mates ?? [],
      },
      espnowSlaves
    );
    if (!validation.ok) {
      toast.error(validation.error);
      return;
    }

    const result = await config.save({
      dilution_drain_slave_mac: config.dilution_drain_slave_mac,
      dilution_drain_relay: config.dilution_drain_relay,
      dilution_fill_slave_mac: config.dilution_fill_slave_mac,
      dilution_fill_relay: config.dilution_fill_relay,
      dilution_drain_mates: config.dilution_drain_mates ?? [],
      dilution_fill_mates: config.dilution_fill_mates ?? [],
      dilution_auto_enabled: config.dilution_auto_enabled,
    });

    if (result.ok) {
      hwToast.success(dil.toastSaved, 'AUTO EC');
    } else {
      toast.error(result.error ?? dil.toastSaveError);
    }
  }, [config, dil.toastSaveError, dil.toastSaved, espnowSlaves]);

  const handleToggleAuto = useCallback(
    async (next: boolean) => {
      if (next === config.dilution_auto_enabled) return;
      const result = await config.save({ dilution_auto_enabled: next });
      if (result.ok) {
        hwToast.info(next ? dil.toastAutoOn : dil.toastAutoOff, 'AUTO EC');
      } else {
        toast.error(result.error ?? dil.toastToggleError);
      }
    },
    [config, dil.toastAutoOff, dil.toastAutoOn, dil.toastToggleError]
  );

  const drainMates = config.dilution_drain_mates ?? [];
  const fillMates = config.dilution_fill_mates ?? [];

  const setDrainRef = (ref: SlaveRelayRef | null) => {
    const sameMac = ref?.slaveMac === config.dilution_drain_slave_mac;
    config.updateLocal({
      dilution_drain_slave_mac: ref?.slaveMac ?? '',
      dilution_drain_relay: ref?.relayId ?? -1,
      dilution_drain_mates: !ref
        ? []
        : sameMac
          ? drainMates.filter((relay) => relay !== ref.relayId)
          : [],
    });
  };

  const setFillRef = (ref: SlaveRelayRef | null) => {
    const sameMac = ref?.slaveMac === config.dilution_fill_slave_mac;
    config.updateLocal({
      dilution_fill_slave_mac: ref?.slaveMac ?? '',
      dilution_fill_relay: ref?.relayId ?? -1,
      dilution_fill_mates: !ref
        ? []
        : sameMac
          ? fillMates.filter((relay) => relay !== ref.relayId)
          : [],
    });
  };

  const firstFreeRelay = (mac: string, used: number[]): number | null => {
    const slave = espnowSlaves.find(
      (item) => item.macAddress.toUpperCase() === mac.toUpperCase()
    );
    const ids = slave?.relays?.map((relay) => relay.id) ?? [0, 1, 2, 3, 4, 5, 6, 7];
    return ids.find((id) => id >= 0 && id <= 7 && !used.includes(id)) ?? null;
  };

  return (
    <div className="mt-6 pt-6 border-t border-dark-border space-y-5">
      <div>
        <h3 className="text-base font-bold text-dark-text mb-1">
          Diluição automática da solução
        </h3>
        <p className="text-xs sm:text-sm text-dark-textSecondary">{dil.hint}</p>
      </div>

      <div className="flex items-center gap-2 text-xs text-dark-textSecondary rounded-lg border border-violet-500/20 bg-violet-500/5 px-3 py-2">
        <SignalIcon className="w-4 h-4 text-violet-400 shrink-0" />
        <span>
          {espnowSlaves.length === 0
            ? 'Nenhum HydroWave Atlas ligado — sincronize o Core na bancada.'
            : `${espnowSlaves.length} Atlas · ${onlineSlaves} online`}
        </span>
      </div>

      <EcDilutionPreviewCard
        ecSetpoint={ecSetpoint || config.ec_setpoint}
        tolerance={tolerance || config.tolerance}
        tankVolumeL={tankVolumeL || config.volume}
        ecActual={ecActual}
      />

      <div className="rounded-xl border border-violet-500/25 bg-violet-500/[0.04] p-4 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-violet-300/90">
          Relés Atlas (dreno + reposição)
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(
            [
              {
                key: 'drain' as const,
                label: 'Relé dreno',
                value: drainRef,
                mac: config.dilution_drain_slave_mac,
                mates: drainMates,
                onPrimary: setDrainRef,
                onMates: (next: number[]) =>
                  config.updateLocal({ dilution_drain_mates: next }),
              },
              {
                key: 'fill' as const,
                label: 'Relé reposição (água)',
                value: fillRef,
                mac: config.dilution_fill_slave_mac,
                mates: fillMates,
                onPrimary: setFillRef,
                onMates: (next: number[]) =>
                  config.updateLocal({ dilution_fill_mates: next }),
              },
            ] as const
          ).map((side) => {
            const otherMac =
              side.key === 'drain'
                ? config.dilution_fill_slave_mac
                : config.dilution_drain_slave_mac;
            const otherRelays =
              side.key === 'drain'
                ? [config.dilution_fill_relay, ...fillMates]
                : [config.dilution_drain_relay, ...drainMates];
            const sameAtlas =
              side.mac.toUpperCase() !== '' &&
              side.mac.toUpperCase() === otherMac.toUpperCase();
            const atlasSlaves = espnowSlaves.filter(
              (slave) => slave.macAddress.toUpperCase() === side.mac.toUpperCase()
            );
            const reserved = [
              ...(side.key === 'drain' ? fillReserved : drainReserved),
              ...side.mates.map((relayId) => ({ slaveMac: side.mac, relayId })),
              ...(sameAtlas
                ? otherRelays
                    .filter((relayId) => relayId >= 0)
                    .map((relayId) => ({ slaveMac: otherMac, relayId }))
                : []),
            ];
            return (
              <div key={side.key} className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <SlaveRelaySelect
                      slaves={espnowSlaves}
                      label={side.label}
                      value={side.value}
                      reserved={reserved.filter(
                        (r) =>
                          !(
                            side.value &&
                            r.slaveMac === side.value.slaveMac &&
                            r.relayId === side.value.relayId
                          )
                      )}
                      onChange={side.onPrimary}
                      disabled={controlsDisabled}
                      emptyMessage="Nenhum relé Atlas disponível."
                    />
                  </div>
                  {side.mates.length < 3 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!side.value) return;
                        const used = [
                          side.value.relayId,
                          ...side.mates,
                          ...(sameAtlas ? otherRelays : []),
                        ];
                        const free = firstFreeRelay(side.mac, used);
                        if (free == null) return;
                        side.onMates([...side.mates, free]);
                      }}
                      disabled={controlsDisabled || !side.value}
                      className="h-16 w-16 shrink-0 self-center rounded-xl border border-violet-400/50 bg-violet-500/10 text-4xl leading-none text-violet-100 disabled:opacity-40"
                      aria-label={dil.addRelay}
                    >
                      +
                    </button>
                  )}
                </div>
                {side.mac &&
                  side.mates.map((relay, index) => (
                    <div key={`${side.key}-${index}`} className="flex items-center gap-3">
                      <div className="min-w-0 flex-1">
                        <SlaveRelaySelect
                          slaves={atlasSlaves}
                          label={`+ ${index + 1}`}
                          value={{ slaveMac: side.mac, relayId: relay }}
                          reserved={reserved.filter(
                            (r) =>
                              !(
                                r.slaveMac.toUpperCase() === side.mac.toUpperCase() &&
                                r.relayId === relay
                              )
                          )}
                          onChange={(ref) => {
                            if (!ref) return;
                            const next = side.mates.slice();
                            next[index] = ref.relayId;
                            side.onMates(next);
                          }}
                          disabled={controlsDisabled}
                          emptyMessage="Nenhum relé Atlas disponível."
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => side.onMates(side.mates.filter((_, i) => i !== index))}
                        disabled={controlsDisabled}
                        className="h-16 w-16 shrink-0 self-center rounded-xl border border-dark-border text-4xl leading-none text-dark-text disabled:opacity-40"
                        aria-label="-"
                      >
                        −
                      </button>
                    </div>
                  ))}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 min-w-0">
          <HwSwitch
            checked={config.dilution_auto_enabled}
            disabled={controlsDisabled}
            accent="violet"
            title={dil.switchTitle}
            hint={config.dilution_auto_enabled ? dil.autoActive : dil.autoInactive}
            onChange={(next) => void handleToggleAuto(next)}
          />
        </div>
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={controlsDisabled}
          className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg disabled:opacity-50 whitespace-nowrap"
        >
          {config.isSaving ? dil.saving : dil.save}
        </button>
      </div>

      {lastDilution.volumeMeasuredL != null && (
        <p className="text-xs text-dark-textSecondary border-t border-dark-border pt-3">
          Última diluição: {lastDilution.volumeMeasuredL.toFixed(1)} L medidos
          {lastDilution.source ? ` · ${lastDilution.source}` : ''}
        </p>
      )}
    </div>
  );
}
