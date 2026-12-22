'use client';

import NavLink from '@/components/NavLink';
import { BeakerIcon } from '@heroicons/react/24/outline';
import { InstrumentCard } from '@/components/ui/InstrumentCard';
import { HW_TEXT } from '@/lib/design-tokens';
import OperationStateBadges from '@/components/OperationStateBadges';
import { AutoControlStatusMetrics } from '@/components/AutoControlStatusMetrics';
import { usePhConfig } from '@/hooks/usePhConfig';
import { usePhOperationState } from '@/hooks/usePhOperationState';
import { useHydroEcReading } from '@/hooks/useHydroEcReading';
import { useLevelSensors } from '@/hooks/useLevelSensors';
import { MixInterlockBadge } from '@/components/MixInterlockBadge';
import { DeviceLinkBadge } from '@/components/DeviceLinkBadge';
import { useDeviceLinkStatus } from '@/hooks/useDeviceLinkStatus';
import { phErrorAbs, previewPhDoseOperatorMl } from '@/lib/ph-control-display';
import {
  estimatePhCycleBreakdown,
  formatCyclePreview,
} from '@/lib/dose-cycle-eta';
import { formatSensorValue } from '@/lib/format-sensor-value';
import { supabase } from '@/lib/supabase';
import { subscribeRelayStateUpdates } from '@/lib/realtime/relay-states';
import { subscribePhDosageInserts } from '@/lib/realtime/ph-dosages';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCallback, useEffect, useMemo, useState } from 'react';

interface PhAutoStatusCardProps {
  deviceId: string;
  /** Si viene del Dashboard, misma fuente PV que Sensor pH. */
  livePh?: number | null;
}

export function PhAutoStatusCard({ deviceId, livePh }: PhAutoStatusCardProps) {
  const { t } = useLanguage();
  const ph = t.automacao.ph;
  const auto = t.dashboard.auto;

  const active = Boolean(deviceId?.trim());
  const phConfig = usePhConfig(deviceId, active);
  const configReady = active && !phConfig.isLoading;
  const [doserRelayStates, setDoserRelayStates] = useState<boolean[]>([]);

  const {
    isDosando,
    isAguardandoRecirculacao,
    operationRemainingSec,
    operationCycleRemainingSec,
    nextCheckInSec,
    operationInterrupted,
  } = usePhOperationState(deviceId, configReady, {
    intervalCeilingSec: phConfig.intervalo_auto_ph,
    autoEnabled: phConfig.auto_enabled,
    mirrorFirmware: phConfig.auto_enabled,
    relayFallback: {
      relayPhUp: phConfig.relay_ph_up ?? -1,
      relayPhDown: phConfig.relay_ph_down ?? -1,
      doserRelayStates,
    },
  });

  const useSharedPv = livePh !== undefined;
  const { ph: phFromHook } = useHydroEcReading(
    deviceId,
    active && !useSharedPv,
    { liveOnly: true }
  );
  const phAtual = useSharedPv ? livePh ?? null : phFromHook;
  const levels = useLevelSensors(deviceId, active);
  const link = useDeviceLinkStatus(deviceId);
  const phError =
    phAtual != null && phConfig.ph_setpoint > 0
      ? phErrorAbs(phConfig.ph_setpoint, phAtual)
      : null;

  const [lastDosageMl, setLastDosageMl] = useState<number | null>(null);
  const [dosageLoading, setDosageLoading] = useState(true);

  const fetchLastDosage = useCallback(async () => {
    if (!active) return;
    setDosageLoading(true);
    try {
      const { data, error } = await supabase
        .from('ph_dosages')
        .select('dosage_ml')
        .eq('device_id', deviceId.trim())
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        setLastDosageMl(Number(data.dosage_ml) || 0);
      } else {
        setLastDosageMl(null);
      }
    } catch {
      setLastDosageMl(null);
    } finally {
      setDosageLoading(false);
    }
  }, [active, deviceId]);

  useEffect(() => {
    fetchLastDosage();
  }, [fetchLastDosage]);

  useEffect(() => {
    if (!active || !deviceId?.trim()) return;
    return subscribePhDosageInserts(deviceId.trim(), (row) => {
      setLastDosageMl(Number(row.dosage_ml) || 0);
      setDosageLoading(false);
    });
  }, [active, deviceId]);

  useEffect(() => {
    if (!deviceId?.trim()) return;

    const applyDoserStates = (row: { doser_relay_states?: boolean[] }) => {
      if (row.doser_relay_states?.length) {
        setDoserRelayStates(row.doser_relay_states);
      }
    };

    void supabase
      .from('relay_master')
      .select('doser_relay_states')
      .eq('device_id', deviceId.trim())
      .maybeSingle()
      .then(({ data }) => {
        if (data) applyDoserStates(data);
      });

    return subscribeRelayStateUpdates(deviceId.trim(), applyDoserStates, () => {});
  }, [deviceId]);

  const idleCyclePreview = useMemo(() => {
    if (
      !phConfig.auto_enabled ||
      isDosando ||
      isAguardandoRecirculacao ||
      phAtual == null
    ) {
      return null;
    }
    const needUp = phAtual < phConfig.ph_setpoint - phConfig.ph_tolerance;
    const needDown = phAtual > phConfig.ph_setpoint + phConfig.ph_tolerance;
    if (!needUp && !needDown) return null;
    const mlPerL = needUp ? phConfig.ml_per_ph_unit_base : phConfig.ml_per_ph_unit_acid;
    const flow = needUp ? phConfig.flow_rate_ph_up : phConfig.flow_rate_ph_down;
    const doseMl = previewPhDoseOperatorMl(
      phConfig.ph_setpoint,
      phAtual,
      phConfig.aggressiveness,
      mlPerL,
      phConfig.ph_tolerance,
      phConfig.volume
    );
    if (doseMl == null || flow < 0.01) return null;
    const breakdown = estimatePhCycleBreakdown({
      doseMl,
      flowRateMlPerSec: flow,
      pulseMl: phConfig.pulse_ml,
      pulseGapSec: phConfig.pulse_gap_sec,
      recircSec: phConfig.tempo_recirculacao,
    });
    return breakdown ? formatCyclePreview(breakdown.totalSec) : null;
  }, [phConfig, phAtual, isDosando, isAguardandoRecirculacao]);

  if (!active) {
    return null;
  }

  const showNextCheck =
    link.isLive &&
    phConfig.auto_enabled &&
    !isDosando &&
    !isAguardandoRecirculacao &&
    nextCheckInSec > 0;

  const limitHint =
    phConfig.ph_setpoint > 0
      ? auto.limitPhBand
          .replace('{min}', (phConfig.ph_setpoint - phConfig.ph_tolerance).toFixed(2))
          .replace('{max}', (phConfig.ph_setpoint + phConfig.ph_tolerance).toFixed(2))
      : undefined;

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className={`text-xl font-bold flex items-center gap-2 ${HW_TEXT.ph}`}>
          <BeakerIcon className="w-6 h-6" />
          {ph.title}
        </h2>
        <NavLink
          href="/automacao"
          className={`text-sm transition-colors ${HW_TEXT.brand} hover:opacity-80`}
        >
          {auto.openAutomacao}
        </NavLink>
      </div>

      <InstrumentCard accent="ph">
        <OperationStateBadges
          autoEnabled={phConfig.auto_enabled}
          autoActiveLabel={ph.autoActive}
          autoInactiveLabel={ph.autoInactive}
          isLoading={phConfig.isLoading}
          isDosando={link.isLive && isDosando}
          dosandoLabel={
            isDosando && operationRemainingSec > 0
              ? ph.dosingTimed.replace('{n}', String(operationRemainingSec))
              : ph.dosing
          }
          isAguardandoRecirculacao={link.isLive && isAguardandoRecirculacao}
          operationRemainingSec={link.isLive ? operationRemainingSec : 0}
          cycleRemainingSec={link.isLive ? operationCycleRemainingSec : 0}
          cycleLabel={ph.cycleBadge}
          showNextCheck={showNextCheck}
          nextCheckInSec={nextCheckInSec}
          nextCheckLabel={ph.nextCheck}
          accent="violet"
          operationInterrupted={operationInterrupted}
        >
          <MixInterlockBadge levels={levels} />
          {!link.isLive && <DeviceLinkBadge deviceId={deviceId} />}
        </OperationStateBadges>

        <AutoControlStatusMetrics
          accent="ph"
          metrics={[
            {
              label: ph.phActual.replace(/:$/, ''),
              value: phAtual != null ? formatSensorValue(phAtual, 2) : '--',
            },
            {
              label: ph.errorAbs.replace(/:$/, ''),
              value: phError != null ? formatSensorValue(phError, 2) : '--',
            },
            {
              label: auto.lastDose,
              value:
                lastDosageMl != null ? `${lastDosageMl.toFixed(2)} ml` : '-- ml',
              loading: dosageLoading && lastDosageMl == null,
            },
            {
              label: auto.setpoint,
              value:
                phConfig.ph_setpoint > 0 ? `pH ${phConfig.ph_setpoint.toFixed(1)}` : '--',
            },
          ]}
          footer={{
            bandLabel: `± ${phConfig.ph_tolerance.toFixed(2)} · ${phConfig.intervalo_auto_ph}s`,
            recircSec: phConfig.tempo_recirculacao,
            limitHint,
            nextCyclePreview: idleCyclePreview,
          }}
        />
      </InstrumentCard>
    </section>
  );
}
