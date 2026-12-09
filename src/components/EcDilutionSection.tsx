'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  LockClosedIcon,
  LockOpenIcon,
  BeakerIcon,
  SignalIcon,
} from '@heroicons/react/24/outline';
import { EcDilutionPreviewCard } from '@/components/EcDilutionPreviewCard';
import { SlaveRelaySelect } from '@/components/SlaveRelaySelect';
import OperationStateBadges from '@/components/OperationStateBadges';
import type { ESPNowSlave } from '@/lib/esp-now-slaves';
import { useEcDilutionConfig } from '@/hooks/useEcDilutionConfig';
import { useEcDilutionState } from '@/hooks/useEcDilutionState';
import { useLastEcDilution } from '@/hooks/useLastEcDilution';
import { hwToast } from '@/lib/control-toast';
import {
  calcDrainVolumeL,
  clampDilutionVolume,
  DILUTION_MAX_VOLUME_L_DEFAULT,
  needsDilution,
} from '@/lib/ec-dilution';
import { parseConfigApiError } from '@/lib/controller-config-api';
import {
  dilutionDrainRef,
  dilutionFillRef,
  validateEcDilutionSlaveAssignment,
  type SlaveRelayRef,
} from '@/lib/slave-relay-allocation';
import { HW_TEXT } from '@/lib/design-tokens';
import { HwSwitch } from '@/components/ui/HwSwitch';
import { TopicHelp } from '@/components/automacao/TopicHelp';
import { useLanguage } from '@/contexts/LanguageContext';
import { toBcp47 } from '@/lib/locale';

interface EcDilutionSectionProps {
  deviceId: string;
  ecActual: number | null;
  espnowSlaves: ESPNowSlave[];
  locked?: boolean;
  onToggleLock?: () => void;
}

function formatCountdown(totalSec: number): string {
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  if (minutes > 0) {
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  }
  return `${seconds}s`;
}

export function EcDilutionSection({
  deviceId,
  ecActual,
  espnowSlaves,
  locked = false,
  onToggleLock,
}: EcDilutionSectionProps) {
  const { t, locale } = useLanguage();
  const dil = t.automacao.dilution;

  const [expanded, setExpanded] = useState(false);
  const [manualVolume, setManualVolume] = useState<string>('');
  const [confirmManual, setConfirmManual] = useState(false);
  const [starting, setStarting] = useState(false);

  const config = useEcDilutionConfig(deviceId, Boolean(deviceId?.trim()));
  const dilutionState = useEcDilutionState(deviceId, Boolean(deviceId?.trim()), {
    dilutionAutoEnabled: config.dilution_auto_enabled,
    mirrorFirmware: config.dilution_auto_enabled,
  });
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

  const reservedRelays = useMemo((): SlaveRelayRef[] => {
    const list: SlaveRelayRef[] = [];
    if (drainRef) list.push(drainRef);
    if (fillRef) list.push(fillRef);
    for (const relay of config.dilution_drain_mates) {
      if (config.dilution_drain_slave_mac) {
        list.push({ slaveMac: config.dilution_drain_slave_mac, relayId: relay });
      }
    }
    for (const relay of config.dilution_fill_mates) {
      if (config.dilution_fill_slave_mac) {
        list.push({ slaveMac: config.dilution_fill_slave_mac, relayId: relay });
      }
    }
    return list;
  }, [
    drainRef,
    fillRef,
    config.dilution_drain_mates,
    config.dilution_fill_mates,
    config.dilution_drain_slave_mac,
    config.dilution_fill_slave_mac,
  ]);

  const onlineSlaves = espnowSlaves.filter((s) => s.status === 'online').length;

  const suggestedVolume = useMemo(() => {
    if (ecActual == null || config.ec_setpoint <= 0) return 0;
    const raw = calcDrainVolumeL(config.ec_setpoint, ecActual, config.volume);
    return clampDilutionVolume(raw, DILUTION_MAX_VOLUME_L_DEFAULT);
  }, [ecActual, config.ec_setpoint, config.volume]);

  useEffect(() => {
    if (suggestedVolume > 0 && !manualVolume) {
      setManualVolume(suggestedVolume.toFixed(1));
    }
  }, [suggestedVolume, manualVolume]);

  const handleSaveConfig = useCallback(async () => {
    const validation = validateEcDilutionSlaveAssignment(
      {
        dilution_drain_slave_mac: config.dilution_drain_slave_mac,
        dilution_drain_relay: config.dilution_drain_relay,
        dilution_fill_slave_mac: config.dilution_fill_slave_mac,
        dilution_fill_relay: config.dilution_fill_relay,
        dilution_drain_mates: config.dilution_drain_mates,
        dilution_fill_mates: config.dilution_fill_mates,
      },
      espnowSlaves
    );
    if (!validation.ok) {
      toast.error(validation.error);
      return;
    }

    const result = await config.save({
      dilution_drain_relay: config.dilution_drain_relay,
      dilution_fill_relay: config.dilution_fill_relay,
      dilution_drain_slave_mac: config.dilution_drain_slave_mac,
      dilution_fill_slave_mac: config.dilution_fill_slave_mac,
      dilution_drain_mates: config.dilution_drain_mates,
      dilution_fill_mates: config.dilution_fill_mates,
      dilution_auto_enabled: config.dilution_auto_enabled,
    });

    if (!result.ok) {
      toast.error(result.error || dil.toastSaveError);
      return;
    }
    hwToast.success(dil.toastSaved, 'DILUIÇÃO EC');
  }, [config, espnowSlaves, dil]);

  const handleToggleAuto = useCallback(async (next: boolean) => {
    if (next === config.dilution_auto_enabled) return;
    const result = await config.save({ dilution_auto_enabled: next });
    if (!result.ok) {
      toast.error(result.error || dil.toastToggleError);
      return;
    }
    hwToast.info(next ? dil.toastAutoOn : dil.toastAutoOff, 'DILUIÇÃO EC');
  }, [config, dil]);

  const handleStartManual = useCallback(async () => {
    const vol = parseFloat(manualVolume.replace(',', '.'));
    if (!Number.isFinite(vol) || vol < 0.1) {
      toast.error(dil.toastInvalidVolume);
      return;
    }
    if (!drainRef || !fillRef) {
      toast.error(dil.toastNeedRelays);
      return;
    }
    if (dilutionState.isDiluting) {
      toast.error(dil.toastAlreadyRunning);
      return;
    }

    setStarting(true);
    try {
      const res = await fetch('/api/ec-controller/dilution-start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          device_id: deviceId,
          volume_l: vol,
        }),
      });
      if (!res.ok) {
        const parsed = await parseConfigApiError(res);
        toast.error(parsed.message);
        return;
      }
      hwToast.success(dil.toastStarted.replace('{n}', vol.toFixed(1)), 'DILUIÇÃO EC');
      setConfirmManual(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : dil.toastStartError);
    } finally {
      setStarting(false);
    }
  }, [manualVolume, config, dilutionState.isDiluting, deviceId, drainRef, fillRef, dil]);

  const controlsDisabled = locked || config.isSaving;

  const setDrainRef = (ref: SlaveRelayRef | null) => {
    const sameMac = ref?.slaveMac === config.dilution_drain_slave_mac;
    config.updateLocal({
      dilution_drain_slave_mac: ref?.slaveMac ?? '',
      dilution_drain_relay: ref?.relayId ?? -1,
      dilution_drain_mates: !ref
        ? []
        : sameMac
          ? config.dilution_drain_mates.filter((relay) => relay !== ref.relayId)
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
          ? config.dilution_fill_mates.filter((relay) => relay !== ref.relayId)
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
    <div className="bg-dark-card border border-dark-border rounded-lg shadow-lg overflow-hidden mb-6">
      <div
        onClick={() => setExpanded((v) => !v)}
        className="w-full p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-dark-surface transition-colors cursor-pointer"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 flex-1 min-w-0">
          <div className="flex items-center space-x-3 min-w-0">
            {expanded ? (
              <ChevronUpIcon className="w-5 h-5 text-cyan-400 shrink-0" />
            ) : (
              <ChevronDownIcon className="w-5 h-5 text-dark-textSecondary shrink-0" />
            )}
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="text-lg font-semibold text-dark-text flex items-center gap-2 min-w-0">
                <BeakerIcon className={`w-5 h-5 shrink-0 ${HW_TEXT.wait}`} aria-hidden />
                <span className="truncate">{dil.title}</span>
              </h3>
              <TopicHelp
                title={t.automacao.topicHelp.dilution.title}
                meaning={t.automacao.topicHelp.dilution.meaning}
                how={t.automacao.topicHelp.dilution.how}
              />
            </div>
          </div>
          <OperationStateBadges
            variant="header"
            autoEnabled={config.dilution_auto_enabled}
            autoActiveLabel={dil.autoActive}
            autoInactiveLabel={dil.autoInactive}
            isLoading={config.isLoading}
            isDosando={dilutionState.isDraining}
            dosandoLabel={dil.draining}
            isReplacing={dilutionState.isFilling}
            replacingLabel={dil.filling}
            isAguardandoRecirculacao={
              dilutionState.state === 'recirculating' &&
              dilutionState.operationRemainingSec > 0
            }
            operationRemainingSec={dilutionState.operationRemainingSec}
            accent="emerald"
          />
        </div>
        {onToggleLock && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleLock();
            }}
            className={`p-1.5 rounded transition-colors ${
              locked
                ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30'
                : 'bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 border border-cyan-500/30'
            }`}
            title={locked ? dil.unlock : dil.lock}
          >
            {locked ? (
              <LockClosedIcon className="w-4 h-4" />
            ) : (
              <LockOpenIcon className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {expanded && (
        <div className="p-4 sm:p-6 border-t border-dark-border space-y-6">
          <p className="text-xs sm:text-sm text-dark-textSecondary">{dil.hint}</p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1 min-w-0">
              <HwSwitch
                checked={config.dilution_auto_enabled}
                disabled={controlsDisabled || config.isLoading}
                accent="violet"
                title={dil.switchTitle}
                hint={config.dilution_auto_enabled ? dil.autoActive : dil.autoInactive}
                onChange={(next) => void handleToggleAuto(next)}
              />
            </div>
            <button
              type="button"
              onClick={() => void handleSaveConfig()}
              disabled={controlsDisabled}
              className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg disabled:opacity-50 whitespace-nowrap"
            >
              {config.isSaving ? dil.saving : dil.save}
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-dark-textSecondary rounded-lg border border-violet-500/20 bg-violet-500/5 px-3 py-2">
            <SignalIcon className="w-4 h-4 text-violet-400 shrink-0" />
            <span>
              {espnowSlaves.length === 0
                ? dil.noAtlas
                : dil.atlasCount
                    .replace('{n}', String(espnowSlaves.length))
                    .replace('{online}', String(onlineSlaves))}
            </span>
          </div>

          <EcDilutionPreviewCard
            ecSetpoint={config.ec_setpoint}
            tolerance={config.tolerance}
            tankVolumeL={config.volume}
            ecActual={ecActual}
          />

          {dilutionState.isDraining && dilutionState.targetL > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-cyan-300">
                <span>{dil.stateDraining}</span>
                <span>
                  {dilutionState.progressL.toFixed(1)} / {dilutionState.targetL.toFixed(1)} L
                </span>
              </div>
              <div className="h-2 rounded-full bg-dark-surface overflow-hidden">
                <div
                  className="h-full bg-cyan-500 transition-all duration-500"
                  style={{ width: `${Math.round(dilutionState.progressRatio * 100)}%` }}
                />
              </div>
              {dilutionState.operationRemainingSec > 0 && (
                <p className="text-xs text-dark-textSecondary">
                  {dil.remaining} {formatCountdown(dilutionState.operationRemainingSec)}
                </p>
              )}
            </div>
          )}

          {dilutionState.isFilling && (
            <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/5 px-3 py-2.5">
              <p className="text-xs text-cyan-300">{dil.stateFilling}</p>
            </div>
          )}

          <div className="rounded-xl border border-violet-500/25 bg-violet-500/[0.04] p-4 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-violet-300/90">
              {dil.relaysTitle}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <SlaveRelaySelect
                  slaves={espnowSlaves}
                  label={dil.drainRelay}
                  value={drainRef}
                  reserved={reservedRelays.filter(
                    (r) => !(drainRef && r.slaveMac === drainRef.slaveMac && r.relayId === drainRef.relayId)
                  )}
                  onChange={setDrainRef}
                  disabled={controlsDisabled}
                  emptyMessage={dil.emptyRelays}
                />
                {config.dilution_drain_slave_mac &&
                  config.dilution_drain_mates.map((relay, index) => (
                    <div key={`drain-${index}`} className="flex items-end gap-2">
                      <div className="min-w-0 flex-1">
                        <SlaveRelaySelect
                          slaves={espnowSlaves.filter(
                            (slave) =>
                              slave.macAddress.toUpperCase() ===
                              config.dilution_drain_slave_mac.toUpperCase()
                          )}
                          label={`+ ${index + 1}`}
                          value={{
                            slaveMac: config.dilution_drain_slave_mac,
                            relayId: relay,
                          }}
                          reserved={reservedRelays.filter(
                            (r) =>
                              !(
                                r.slaveMac.toUpperCase() ===
                                  config.dilution_drain_slave_mac.toUpperCase() &&
                                r.relayId === relay
                              )
                          )}
                          onChange={(ref) => {
                            if (!ref) return;
                            const next = config.dilution_drain_mates.slice();
                            next[index] = ref.relayId;
                            config.updateLocal({ dilution_drain_mates: next });
                          }}
                          disabled={controlsDisabled}
                          emptyMessage={dil.emptyRelays}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          config.updateLocal({
                            dilution_drain_mates: config.dilution_drain_mates.filter(
                              (_, i) => i !== index
                            ),
                          })
                        }
                        disabled={controlsDisabled}
                        className="mb-0.5 h-10 w-10 shrink-0 rounded-lg border border-dark-border text-lg text-dark-text disabled:opacity-50"
                        aria-label="-"
                      >
                        −
                      </button>
                    </div>
                  ))}
                {drainRef && config.dilution_drain_mates.length < 3 && (
                  <button
                    type="button"
                    onClick={() => {
                      const used = [
                        config.dilution_drain_relay,
                        ...config.dilution_drain_mates,
                        ...(config.dilution_drain_slave_mac.toUpperCase() ===
                        config.dilution_fill_slave_mac.toUpperCase()
                          ? [config.dilution_fill_relay, ...config.dilution_fill_mates]
                          : []),
                      ];
                      const free = firstFreeRelay(config.dilution_drain_slave_mac, used);
                      if (free == null) return;
                      config.updateLocal({
                        dilution_drain_mates: [...config.dilution_drain_mates, free],
                      });
                    }}
                    disabled={controlsDisabled}
                    className="h-10 w-10 rounded-lg border border-violet-500/40 text-lg text-violet-200 disabled:opacity-50"
                    aria-label={dil.addRelay}
                  >
                    +
                  </button>
                )}
              </div>
              <div className="space-y-2">
                <SlaveRelaySelect
                  slaves={espnowSlaves}
                  label={dil.fillRelay}
                  value={fillRef}
                  reserved={reservedRelays.filter(
                    (r) =>
                      !(fillRef && r.slaveMac === fillRef.slaveMac && r.relayId === fillRef.relayId)
                  )}
                  onChange={setFillRef}
                  disabled={controlsDisabled}
                  emptyMessage={dil.emptyRelays}
                />
                {config.dilution_fill_slave_mac &&
                  config.dilution_fill_mates.map((relay, index) => (
                    <div key={`fill-${index}`} className="flex items-end gap-2">
                      <div className="min-w-0 flex-1">
                        <SlaveRelaySelect
                          slaves={espnowSlaves.filter(
                            (slave) =>
                              slave.macAddress.toUpperCase() ===
                              config.dilution_fill_slave_mac.toUpperCase()
                          )}
                          label={`+ ${index + 1}`}
                          value={{
                            slaveMac: config.dilution_fill_slave_mac,
                            relayId: relay,
                          }}
                          reserved={reservedRelays.filter(
                            (r) =>
                              !(
                                r.slaveMac.toUpperCase() ===
                                  config.dilution_fill_slave_mac.toUpperCase() &&
                                r.relayId === relay
                              )
                          )}
                          onChange={(ref) => {
                            if (!ref) return;
                            const next = config.dilution_fill_mates.slice();
                            next[index] = ref.relayId;
                            config.updateLocal({ dilution_fill_mates: next });
                          }}
                          disabled={controlsDisabled}
                          emptyMessage={dil.emptyRelays}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          config.updateLocal({
                            dilution_fill_mates: config.dilution_fill_mates.filter(
                              (_, i) => i !== index
                            ),
                          })
                        }
                        disabled={controlsDisabled}
                        className="mb-0.5 h-10 w-10 shrink-0 rounded-lg border border-dark-border text-lg text-dark-text disabled:opacity-50"
                        aria-label="-"
                      >
                        −
                      </button>
                    </div>
                  ))}
                {fillRef && config.dilution_fill_mates.length < 3 && (
                  <button
                    type="button"
                    onClick={() => {
                      const used = [
                        config.dilution_fill_relay,
                        ...config.dilution_fill_mates,
                        ...(config.dilution_fill_slave_mac.toUpperCase() ===
                        config.dilution_drain_slave_mac.toUpperCase()
                          ? [config.dilution_drain_relay, ...config.dilution_drain_mates]
                          : []),
                      ];
                      const free = firstFreeRelay(config.dilution_fill_slave_mac, used);
                      if (free == null) return;
                      config.updateLocal({
                        dilution_fill_mates: [...config.dilution_fill_mates, free],
                      });
                    }}
                    disabled={controlsDisabled}
                    className="h-10 w-10 rounded-lg border border-violet-500/40 text-lg text-violet-200 disabled:opacity-50"
                    aria-label={dil.addRelay}
                  >
                    +
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.04] p-4">
            <h4 className="text-sm font-semibold text-dark-text mb-3">{dil.manualTitle}</h4>
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
              <div className="flex-1 w-full">
                <label className="block text-sm font-medium text-dark-textSecondary mb-1">
                  {dil.volumeL}
                </label>
                <input
                  type="number"
                  min={0.1}
                  step={0.1}
                  value={manualVolume}
                  onChange={(e) => setManualVolume(e.target.value)}
                  disabled={controlsDisabled || dilutionState.isDiluting}
                  className="w-full p-2 bg-dark-surface border border-dark-border rounded-md text-dark-text"
                />
              </div>
              {!confirmManual ? (
                <button
                  type="button"
                  onClick={() => setConfirmManual(true)}
                  disabled={controlsDisabled || dilutionState.isDiluting || !manualVolume}
                  className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-lg disabled:opacity-50 whitespace-nowrap"
                >
                  {dil.start}
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void handleStartManual()}
                    disabled={starting}
                    className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white rounded-lg disabled:opacity-50"
                  >
                    {starting ? dil.sending : dil.confirm}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmManual(false)}
                    className="px-4 py-2 bg-dark-surface border border-dark-border rounded-lg"
                  >
                    {t.automacao.common.cancel}
                  </button>
                </div>
              )}
            </div>
            {ecActual != null &&
              config.ec_setpoint > 0 &&
              needsDilution(config.ec_setpoint, ecActual, config.tolerance) && (
                <p className="mt-2 text-xs text-cyan-300/80">
                  {dil.overshootHint}
                </p>
              )}
          </div>

          {lastDilution.available && lastDilution.volumeMeasuredL != null && (
            <p className="text-xs text-dark-textSecondary">
              {dil.lastDilution
                .replace('{vol}', lastDilution.volumeMeasuredL.toFixed(1))
                .replace('{source}', lastDilution.source || 'auto')
                .replace(
                  '{when}',
                  lastDilution.completedAt
                    ? new Date(lastDilution.completedAt).toLocaleString(toBcp47(locale))
                    : '--'
                )}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
