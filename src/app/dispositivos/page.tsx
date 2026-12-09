'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import {
  WifiIcon,
  SignalIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { DeviceStatus, registerDeviceWithEmail, discoverAvailableDevices } from '@/lib/automation';
import {
  getDeviceDisplayStatus,
  getDeviceStatusText,
  getLastSeenText,
  type DeviceDisplayStatus,
} from '@/lib/realtime/device-status';
import { useDevicesWithRealtime } from '@/hooks/useDevicesWithRealtime';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import DeviceControlPanel from '@/components/DeviceControlPanel';
import BrandEmptyState from '@/components/BrandEmptyState';
import BrandLoading from '@/components/BrandLoading';
import { supabase, type HydroMeasurement } from '@/lib/supabase';
import { subscribeSensorMeasurements } from '@/lib/realtime/sensor-measurements';
import {
  subscribePumpQuantity,
  type PumpQuantityRow,
} from '@/lib/realtime/pump-quantity';
import {
  listenBottleCosts,
  subscribePumpBottleCosts,
  type BottleCostRow,
} from '@/lib/realtime/bottle-costs';
import { subscribeGrowCycle } from '@/lib/realtime/rule-schedules';
import { resolveEcForDisplay } from '@/lib/realtime/hydro-ec';
import { resolvePhForDisplay } from '@/lib/realtime/hydro-ph';
import { formatSensorValue } from '@/lib/format-sensor-value';
import { toBcp47 } from '@/lib/locale';
import type { GrowCycleInstanceRow, GrowCyclePlanRow } from '@/lib/grow-cycle-plans/types';

type BottleCost = { relay_index: number; bottle_liters: number | null; bottle_price: number | null };

/** Costo acumulado de nutrientes: Σ ml dosados × precio/litro del bidón. */
function nutrientCostTotal(
  quantities: PumpQuantityRow[],
  costs: BottleCost[]
): number | null {
  const byRelay = new Map(costs.map((c) => [c.relay_index, c]));
  let total = 0;
  let priced = false;
  for (const q of quantities) {
    const cost = byRelay.get(q.relay_index);
    const liters = cost?.bottle_liters != null ? Number(cost.bottle_liters) : NaN;
    const price = cost?.bottle_price != null ? Number(cost.bottle_price) : NaN;
    const ml = Number(q.total_ml) || 0;
    if (!(ml > 0) || !(liters > 0) || !(price >= 0)) continue;
    total += (ml / (liters * 1000)) * price;
    priced = true;
  }
  return priced ? total : null;
}

/** Nivel del reservorio a partir de water_level o de las 4 sondas L1..L4. */
function waterLevelLabel(
  device: DeviceStatus,
  labels: { empty: string; low: string; medium: string; high: string }
): string | null {
  const raw = device.water_level?.trim().toLowerCase();
  if (raw === 'alto' || raw === 'high') return labels.high;
  if (raw === 'medio' || raw === 'medium') return labels.medium;
  if (raw === 'baixo' || raw === 'basse' || raw === 'low') return labels.low;
  if (raw === 'vazio' || raw === 'empty') return labels.empty;
  if (raw) return device.water_level as string;
  const wet = [device.level_1, device.level_2, device.level_3, device.level_4].filter(
    Boolean
  ).length;
  if (wet >= 4) return labels.high;
  if (wet >= 2) return labels.medium;
  if (wet >= 1) return labels.low;
  return labels.empty;
}

interface DeviceCardProps {
  device: DeviceStatus;
  status: DeviceDisplayStatus;
  statusText: string;
  statusColorClass: string;
  lastSeenLabels: {
    neverConnected: string;
    now: string;
    minutesAgo: string;
    hoursAgo: string;
    daysAgo: string;
  };
  onOpen: () => void;
}

/**
 * Tarjeta orientada al cultivo: nombre, lugar, estado y lecturas del
 * reservorio (EC, pH, temperatura, nivel). Lo técnico (IP, firmware,
 * memoria, reinícios, ID, MAC) vive dentro, al hacer clic.
 */
function DeviceCard({
  device,
  status,
  statusText,
  statusColorClass,
  lastSeenLabels,
  onOpen,
}: DeviceCardProps) {
  const { t, locale } = useLanguage();
  const d = t.dispositivos;
  const [hydro, setHydro] = useState<HydroMeasurement | null>(null);
  const [cycle, setCycle] = useState<{
    instance: GrowCycleInstanceRow;
    totalWeeks: number | null;
  } | null>(null);
  const [nutrientCost, setNutrientCost] = useState<number | null>(null);

  useEffect(() => {
    const id = device.device_id?.trim();
    if (!id) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/hydro-data?device_id=${encodeURIComponent(id)}`);
        if (!res.ok) return;
        const data = (await res.json().catch(() => null)) as HydroMeasurement | null;
        if (!cancelled && data) setHydro(data);
      } catch {
        // Sin lectura: el cartão muestra '--' hasta que llegue telemetría.
      }
    })();
    const unsubscribe = subscribeSensorMeasurements(id, {
      onHydro: (row) => {
        if (row.device_id && row.device_id !== id) return;
        setHydro(row);
      },
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [device.device_id]);

  // Ciclo activo: inicio, semana y total de semanas del plan — en tiempo real.
  useEffect(() => {
    const id = device.device_id?.trim();
    if (!id) return;
    let cancelled = false;
    const loadCycle = async () => {
      try {
        const res = await fetch(`/api/grow-cycle/plans?device_id=${encodeURIComponent(id)}`);
        if (!res.ok) return;
        const data = (await res.json().catch(() => null)) as {
          plans?: GrowCyclePlanRow[];
          active_instance?: GrowCycleInstanceRow | null;
        };
        if (cancelled) return;
        if (!data.active_instance) {
          setCycle(null);
          return;
        }
        const plan = (data.plans ?? []).find((p) => p.id === data.active_instance?.plan_id);
        setCycle({
          instance: data.active_instance,
          totalWeeks: plan?.total_weeks ?? null,
        });
      } catch {
        // Sin ciclo: el cartão muestra "sin ciclo activo".
      }
    };
    void loadCycle();
    const unsubscribe = subscribeGrowCycle(id, () => {
      void loadCycle();
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [device.device_id]);

  // Costo de nutrientes hasta ahora: ml acumulados × precio del bidón.
  useEffect(() => {
    const id = device.device_id?.trim();
    if (!id) return;
    let cancelled = false;
    let quantities: PumpQuantityRow[] = [];
    let costs: BottleCost[] = [];
    let live = 0;
    const apply = () => {
      if (!cancelled) setNutrientCost(nutrientCostTotal(quantities, costs));
    };
    const load = async () => {
      const ticket = live;
      const [qtyRes, costRes] = await Promise.all([
        supabase
          .from('pump_quantity')
          .select('device_id,relay_index,role,total_ml,last_increment_at,last_reset_at,updated_at')
          .eq('device_id', id),
        supabase
          .from('pump_bottle_costs')
          .select('relay_index,bottle_liters,bottle_price')
          .eq('device_id', id),
      ]);
      if (cancelled || ticket !== live) return;
      if (qtyRes.error) return;
      quantities = (qtyRes.data as PumpQuantityRow[]) || [];
      costs = costRes.error ? costs : ((costRes.data as BottleCost[]) || []);
      apply();
    };
    void load();
    const upsertCost = (row: Pick<BottleCostRow, 'relay_index' | 'bottle_liters' | 'bottle_price'>) => {
      const idx = costs.findIndex((c) => c.relay_index === row.relay_index);
      const next = {
        relay_index: row.relay_index,
        bottle_liters: row.bottle_liters,
        bottle_price: row.bottle_price,
      };
      costs = idx >= 0 ? costs.map((c, i) => (i === idx ? next : c)) : [...costs, next];
    };
    const unsubscribeQty = subscribePumpQuantity(id, (row) => {
      if (row.device_id && row.device_id !== id) return;
      const idx = quantities.findIndex((r) => r.relay_index === row.relay_index);
      quantities =
        idx >= 0
          ? quantities.map((r, i) => (i === idx ? row : r))
          : [...quantities, row];
      live += 1;
      apply();
    });
    const unsubscribeCosts = subscribePumpBottleCosts(id, (row, event) => {
      if (event === 'DELETE') {
        costs = costs.filter((c) => c.relay_index !== row.relay_index);
      } else {
        upsertCost(row);
      }
      live += 1;
      apply();
    });
    const unsubscribeSaved = listenBottleCosts(id, (rows) => {
      costs = rows.map((row) => ({
        relay_index: row.relay_index,
        bottle_liters: row.bottle_liters,
        bottle_price: row.bottle_price,
      }));
      live += 1;
      apply();
    });
    const onFocus = () => {
      if (!cancelled) void load();
    };
    window.addEventListener('focus', onFocus);
    return () => {
      cancelled = true;
      unsubscribeQty();
      unsubscribeCosts();
      unsubscribeSaved();
      window.removeEventListener('focus', onFocus);
    };
  }, [device.device_id]);

  const ec = resolveEcForDisplay(hydro);
  const ph = resolvePhForDisplay(hydro);
  const temp = hydro?.temperature != null && Number.isFinite(Number(hydro.temperature))
    ? Number(hydro.temperature)
    : null;
  const level = waterLevelLabel(device, {
    empty: d.levelEmpty,
    low: d.levelLow,
    medium: d.levelMedium,
    high: d.levelHigh,
  });

  const readings = [
    { label: d.ecShort, value: ec != null ? `${Math.round(ec)} µS/cm` : '--' },
    { label: d.phShort, value: ph != null ? formatSensorValue(ph, 2) : '--' },
    {
      label: d.tempWaterShort,
      value: temp != null ? `${formatSensorValue(temp, 1)} °C` : '--',
    },
    { label: d.waterLevel, value: level ?? '--' },
  ];

  const startedAt = cycle ? new Date(cycle.instance.started_at) : null;
  const daysElapsed =
    startedAt && Number.isFinite(startedAt.getTime())
      ? Math.max(0, Math.floor((Date.now() - startedAt.getTime()) / 86_400_000))
      : null;
  // Semana por calendario desde started_at: el contador guardado nadie lo avanza.
  const calendarWeek =
    daysElapsed != null
      ? Math.min(cycle?.totalWeeks ?? Number.MAX_SAFE_INTEGER, Math.floor(daysElapsed / 7) + 1)
      : null;
  const money =
    nutrientCost != null
      ? `R$ ${nutrientCost.toLocaleString(toBcp47(locale), {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      : '--';

  return (
    <div
      onClick={onOpen}
      className={`bg-dark-card rounded-lg shadow-lg p-6 border-2 ${statusColorClass} hover:shadow-aqua-500/20 transition-all cursor-pointer`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-dark-text mb-1">
            {device.device_name || device.device_id}
          </h3>
          {device.location && (
            <p className="text-sm text-dark-textSecondary">{device.location}</p>
          )}
        </div>
        {status === 'online' ? (
          <CheckCircleIcon className="w-6 h-6 text-green-500" />
        ) : status === 'offline' ? (
          <XCircleIcon className="w-6 h-6 text-red-500" />
        ) : (
          <ExclamationTriangleIcon className="w-6 h-6 text-yellow-500" />
        )}
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-dark-textSecondary">{d.statusLabel}</span>
          <span className={`font-medium ${statusColorClass.split(' ')[1]}`}>{statusText}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-dark-textSecondary">{d.lastSeenLabel}</span>
          <span className="text-dark-text">
            {getLastSeenText(device.last_seen, lastSeenLabels)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        {readings.map((r) => (
          <div
            key={r.label}
            className="bg-dark-surface/50 border border-dark-border rounded-lg px-3 py-2"
          >
            <p className="text-xs text-dark-textSecondary">{r.label}</p>
            <p className="text-sm font-semibold text-dark-text tabular-nums">{r.value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2 mb-4 border-t border-dark-border pt-3">
        {cycle && startedAt ? (
          <>
            <div className="flex justify-between text-sm">
              <span className="text-dark-textSecondary">{d.cycleStart}</span>
              <span className="text-dark-text">
                {startedAt.toLocaleDateString(toBcp47(locale))}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-dark-textSecondary">
                {d.cycleWeek
                  .replace('{current}', String(calendarWeek ?? '--'))
                  .replace('{total}', String(cycle.totalWeeks ?? '--'))}
              </span>
              <span className="text-dark-text tabular-nums">
                {daysElapsed != null ? d.cycleDays.replace('{n}', String(daysElapsed)) : '--'}
              </span>
            </div>
          </>
        ) : (
          <p className="text-sm text-dark-textSecondary">{d.noCycle}</p>
        )}
        <div className="flex justify-between text-sm">
          <span className="text-dark-textSecondary">{d.nutrientCost}</span>
          <span className="font-bold text-aqua-400 tabular-nums">{money}</span>
        </div>
      </div>

      <div className="text-center">
        <span className="text-sm text-aqua-400 font-medium">{d.clickConfigure}</span>
      </div>
    </div>
  );
}

export default function DispositivosPage() {
  const { userProfile } = useAuth();
  const { t } = useLanguage();
  const d = t.dispositivos;
  const { masters: devices, loading, reload } = useDevicesWithRealtime(userProfile?.email);
  const [selectedDevice, setSelectedDevice] = useState<DeviceStatus | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [availableDevices, setAvailableDevices] = useState<DeviceStatus[]>([]);
  const [loadingAvailable, setLoadingAvailable] = useState(false);
  const [incomingTransfers, setIncomingTransfers] = useState<
    { id: string; device_id: string; from_email: string }[]
  >([]);
  const [decidingTransfer, setDecidingTransfer] = useState<string | null>(null);

  const statusLabels = {
    online: t.common.online,
    offline: t.common.offline,
    warning: d.warning,
  };

  const lastSeenLabels = {
    neverConnected: d.neverConnected,
    now: d.now,
    minutesAgo: d.minutesAgo,
    hoursAgo: d.hoursAgo,
    daysAgo: d.daysAgo,
  };

  useEffect(() => {
    if (!selectedDevice) return;
    const updated = devices.find((dev) => dev.device_id === selectedDevice.device_id);
    if (updated) setSelectedDevice(updated);
  }, [devices, selectedDevice?.device_id]);

  const handleDeviceClick = (device: DeviceStatus) => {
    setSelectedDevice(device);
    setIsPanelOpen(true);
  };

  const handleClosePanel = () => {
    setIsPanelOpen(false);
    setSelectedDevice(null);
  };

  const handleOpenAddModal = async () => {
    setIsAddModalOpen(true);
    setLoadingAvailable(true);

    try {
      const userEmail = userProfile?.email || '';
      console.log('🔍 Abrindo modal de adicionar dispositivo...');
      console.log('📧 Email do usuário:', userEmail);
      
      const discovered = await discoverAvailableDevices(userEmail);
      console.log(`✅ ${discovered.length} dispositivos encontrados para adicionar`);

      setAvailableDevices(discovered);

      try {
        const tr = await fetch(
          `/api/device/transfer?email=${encodeURIComponent(userEmail)}&direction=in`
        );
        const trData = await tr.json().catch(() => null);
        setIncomingTransfers(trData?.transfers ?? []);
      } catch {
        setIncomingTransfers([]);
      }
      
      if (discovered.length === 0) {
        toast(d.toastNoneFound, { 
          icon: 'ℹ️',
          duration: 3000 
        });
      }
    } catch (error) {
      console.error('❌ Erro ao descobrir dispositivos:', error);
      toast.error(d.toastDiscoverError);
    } finally {
      setLoadingAvailable(false);
    }
  };

  const handleAssignDevice = async (device: DeviceStatus) => {
    // ✅ VALIDAR: Usuário deve estar autenticado e ter email válido
    if (!userProfile || !userProfile.email) {
      toast.error(d.toastNeedLogin);
      return;
    }

    const userEmail = userProfile.email;
    
    // ✅ VALIDAR: Dispositivo deve ter device_id e mac_address válidos
    if (!device.device_id || !device.mac_address) {
      toast.error(d.toastInvalidDevice);
      return;
    }

    // ✅ VALIDAR: MAC address deve ser válido (não pode ser 00:00:00:00:00:00)
    if (device.mac_address.trim() === '' || device.mac_address === '00:00:00:00:00:00') {
      toast.error(d.toastInvalidMac);
      return;
    }

    // ✅ VALIDAR: Email do usuário deve existir na tabela users e estar ativo
    if (!userProfile.is_active) {
      toast.error(d.toastAccountDisabled);
      return;
    }

    try {
      // 1. Registrar dispositivo no Supabase com email válido do usuário
      const result = await registerDeviceWithEmail(
        device.device_id,
        device.mac_address,
        userEmail,
        device.device_name || undefined,
        device.location || undefined
      );

      if (result) {
        toast.success(
          d.toastAdded.replace('{name}', device.device_name || device.device_id)
        );
        
        // 2. ✅ Se for um slave ESP-NOW, enviar comando de teste
        const isSlave = device.device_type?.toLowerCase().includes('slave') || 
                       device.device_type?.toLowerCase().includes('relaybox') ||
                       device.device_id.startsWith('ESP32_SLAVE_');
        
        if (isSlave) {
          // Buscar o Master para enviar comando
          const masters = devices.filter(dev => 
            dev.device_type?.toLowerCase().includes('hydroponic') || 
            dev.device_type?.toLowerCase().includes('master')
          );
          
          if (masters.length > 0) {
            const master = masters[0];
            toast.loading(d.toastTestSending, { id: 'test-command' });
            
            try {
              // Enviar comando de teste: ligar relé 0 por 2 segundos
              const response = await fetch('/api/esp-now/command', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  master_device_id: master.device_id,
                  slave_mac_address: device.mac_address,
                  slave_name: device.device_name || device.device_id, // ✅ Nome do slave para target_device_id
                  relay_number: 0,
                  action: 'on',
                  duration_seconds: 2, // Teste rápido de 2 segundos
                  triggered_by: 'device_added_test',
                  command_type: 'manual', // ✅ FORK: Comando manual
                }),
              });

              if (response.ok) {
                const data = await response.json();
                toast.success(d.toastTestSent, { id: 'test-command' });
                console.log(`✅ Comando de teste enviado ao slave ${device.device_name}:`, data);
              } else {
                const error = await response.json();
                toast.error(
                  d.toastTestFail.replace('{error}', error.error || 'Erro desconhecido'),
                  { id: 'test-command' }
                );
                console.error('Erro ao enviar comando de teste:', error);
              }
            } catch (error) {
              toast.error(d.toastTestSkip, { id: 'test-command' });
              console.error('Erro ao enviar comando de teste:', error);
            }
          }
        }
        
        setIsAddModalOpen(false);
        reload();
      } else {
        toast.error(d.toastAssignError);
      }
    } catch (error) {
      console.error('Erro ao adicionar dispositivo:', error);
      toast.error(d.toastAssignError);
    }
  };

  const handleDecideTransfer = async (
    transferId: string,
    action: 'accept' | 'reject'
  ) => {
    if (!userProfile?.email) return;
    setDecidingTransfer(transferId);
    try {
      const res = await fetch('/api/device/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, transfer_id: transferId, email: userProfile.email }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(data?.error || d.toastTransferFailed);
        return;
      }
      setIncomingTransfers((prev) => prev.filter((t) => t.id !== transferId));
      toast.success(
        action === 'accept' ? d.toastTransferAccepted : d.toastTransferRejected
      );
      if (action === 'accept') reload();
    } catch {
      toast.error(d.toastTransferFailed);
    } finally {
      setDecidingTransfer(null);
    }
  };

  const getStatusColor = (status: DeviceDisplayStatus) => {
    switch (status) {
      case 'online':
        return 'bg-aqua-500/20 text-aqua-400 border-aqua-500/30';
      case 'offline':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'warning':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default:
        return 'bg-dark-surface text-dark-textSecondary border-dark-border';
    }
  };

  const getStatusText = (status: DeviceDisplayStatus) =>
    getDeviceStatusText(status, statusLabels);

  const onlineCount = devices.filter((dev) => getDeviceDisplayStatus(dev) === 'online').length;
  const offlineCount = devices.filter((dev) => getDeviceDisplayStatus(dev) === 'offline').length;
  const warningCount = devices.filter((dev) => getDeviceDisplayStatus(dev) === 'warning').length;

  return (
    <div className="min-h-screen bg-dark-bg">
      
      <header className="bg-dark-card border-b border-dark-border shadow-lg">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-aqua-400 to-primary-400 bg-clip-text text-transparent">
            📱 {t.pages.dispositivosTitle}
          </h1>
          <p className="text-dark-textSecondary mt-1">{t.pages.dispositivosSubtitle}</p>
        </div>
      </header>
      
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <WifiIcon className="w-5 h-5 text-aqua-400" />
              <span className="text-sm text-dark-textSecondary">
                {d.countOnline.replace('{n}', String(onlineCount))}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <SignalIcon className="w-5 h-5 text-aqua-400" />
              <span className="text-sm text-dark-textSecondary">
                {d.countOffline.replace('{n}', String(offlineCount))}
              </span>
            </div>
          </div>
          <button 
            onClick={handleOpenAddModal}
            className="bg-gradient-to-r from-aqua-500 to-primary-500 hover:from-aqua-600 hover:to-primary-600 text-white font-medium py-2 px-4 rounded-lg transition-all shadow-lg hover:shadow-aqua-500/50"
          >
            + {t.common.addDevice}
          </button>
        </div>

        {loading ? (
          <BrandLoading message={t.common.loadingDevices} />
        ) : devices.length === 0 ? (
          <BrandEmptyState
            title={t.common.noDevices}
            description={t.common.noDevicesHint}
          >
            <button
              onClick={handleOpenAddModal}
              className="bg-gradient-to-r from-aqua-500 to-primary-500 hover:from-aqua-600 hover:to-primary-600 text-white font-medium py-2 px-4 rounded-lg transition-all shadow-lg hover:shadow-aqua-500/50"
            >
              {t.common.addFirstDevice}
            </button>
          </BrandEmptyState>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {devices
              .filter(device => {
                // ✅ FILTRO ADICIONAL: Garantir que só mostra dispositivos do usuário logado
                if (!userProfile?.email) return false;
                const deviceEmail = device.user_email?.toLowerCase().trim();
                const userEmail = userProfile.email.toLowerCase().trim();
                return deviceEmail === userEmail;
              })
              .map((device) => {
                const status = getDeviceDisplayStatus(device);
                return (
                  <DeviceCard
                    key={device.id}
                    device={device}
                    status={status}
                    statusText={getStatusText(status)}
                    statusColorClass={getStatusColor(status)}
                    lastSeenLabels={lastSeenLabels}
                    onOpen={() => handleDeviceClick(device)}
                  />
                );
              })}
          </div>
        )}

        <div className="mt-8 bg-dark-card border border-dark-border border-t-2 border-t-aqua-500 rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-dark-text mb-4">{d.statsTitle}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-aqua-500/20 border border-aqua-500/30 p-4 rounded-lg">
              <p className="text-2xl font-bold text-aqua-400">{onlineCount}</p>
              <p className="text-sm text-aqua-300">{d.onlineDevices}</p>
            </div>
            <div className="bg-yellow-500/20 border border-yellow-500/30 p-4 rounded-lg">
              <p className="text-2xl font-bold text-yellow-400">{warningCount}</p>
              <p className="text-sm text-yellow-300">{d.withWarnings}</p>
            </div>
            <div className="bg-red-500/20 border border-red-500/30 p-4 rounded-lg">
              <p className="text-2xl font-bold text-red-400">{offlineCount}</p>
              <p className="text-sm text-red-300">{d.offlineDevices}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Controle do Dispositivo */}
      {selectedDevice && (
        <DeviceControlPanel
          device={selectedDevice}
          isOpen={isPanelOpen}
          onClose={handleClosePanel}
        />
      )}

      {/* Modal de Descobrir e Adicionar Dispositivo */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-dark-card border border-dark-border rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-xl font-bold text-dark-text">🔍 {t.pages.discoverTitle}</h2>
                <p className="text-sm text-dark-textSecondary mt-1">
                  {d.discoverSubtitle}
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-dark-textSecondary hover:text-dark-text"
                aria-label={d.close}
              >
                <XCircleIcon className="w-6 h-6" />
              </button>
            </div>

            {incomingTransfers.length > 0 && (
              <div className="mb-4 space-y-3">
                <h3 className="text-base font-semibold text-dark-text">
                  {d.pendingIncomingTitle}
                </h3>
                {incomingTransfers.map((tr) => (
                  <div
                    key={tr.id}
                    className="bg-aqua-500/10 border border-aqua-400/30 rounded-lg p-4"
                  >
                    <p className="text-dark-text font-medium">{tr.device_id}</p>
                    <p className="text-sm text-dark-textSecondary">
                      {d.incomingFrom.replace('{email}', tr.from_email)}
                    </p>
                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={decidingTransfer === tr.id}
                        onClick={() => void handleDecideTransfer(tr.id, 'reject')}
                        className="rounded-lg border border-dark-border px-3 py-1.5 text-sm text-dark-textSecondary disabled:opacity-50"
                      >
                        {d.rejectTransfer}
                      </button>
                      <button
                        type="button"
                        disabled={decidingTransfer === tr.id}
                        onClick={() => void handleDecideTransfer(tr.id, 'accept')}
                        className="rounded-lg bg-gradient-to-r from-aqua-500 to-primary-500 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
                      >
                        {d.acceptTransfer}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {loadingAvailable ? (
              <BrandLoading message={t.common.discoveringDevices} />
            ) : availableDevices.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-dark-textSecondary mb-2">{d.noneAvailable}</p>
                <p className="text-sm text-dark-textSecondary">
                  {d.noneAvailableHint}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {availableDevices.map((device) => (
                  <div
                    key={device.device_id}
                    className="bg-dark-surface border border-dark-border rounded-lg p-4 hover:border-aqua-500/50 transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-dark-text mb-1">
                          {device.device_name || device.device_id}
                        </h3>
                        <div className="space-y-1 text-sm text-dark-textSecondary">
                          <p><span className="font-medium">{d.deviceId}</span> {device.device_id}</p>
                          {device.mac_address && (
                            <p><span className="font-medium">{d.mac}</span> {device.mac_address}</p>
                          )}
                          {device.device_type && (
                            <p><span className="font-medium">{d.type}</span> {device.device_type}</p>
                          )}
                          {device.location && (
                            <p><span className="font-medium">{d.location}</span> {device.location}</p>
                          )}
                          {device.user_email ? (
                            <p className="text-yellow-400">
                              <span className="font-medium">{d.assignedTo}</span> {device.user_email}
                            </p>
                          ) : (
                            <p className="text-aqua-400">
                              <span className="font-medium">{d.statusLabel}</span> {d.availableStatus}
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleAssignDevice(device)}
                        className="bg-gradient-to-r from-aqua-500 to-primary-500 hover:from-aqua-600 hover:to-primary-600 text-white font-medium py-2 px-4 rounded-lg transition-all ml-4"
                      >
                        {d.add}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 text-dark-textSecondary hover:text-dark-text transition"
              >
                {d.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
