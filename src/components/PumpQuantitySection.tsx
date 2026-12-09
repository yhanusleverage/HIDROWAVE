'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { supabase } from '@/lib/supabase';
import type { RealtimeChannelStatus } from '@/lib/realtime/channel';
import {
  subscribePumpQuantity,
  type PumpQuantityRow,
} from '@/lib/realtime/pump-quantity';
import { publishBottleCosts } from '@/lib/realtime/bottle-costs';
import { useLanguage } from '@/contexts/LanguageContext';
import { toBcp47 } from '@/lib/locale';
import { cardTitle } from '@/lib/pump-display';
import {
  fillEmptyPeristalticSlots,
  readLegacyDosingPumpRegistry,
  type DosingPumpLegacySource,
} from '@/lib/dosing-pump-registry';

export type { PumpQuantityRow };

type Props = {
  deviceId: string;
};

type QtyPump = {
  relay: number;
  name: string;
};

function titleFor(source: DosingPumpLegacySource, relay: number, raw: string): string {
  const kind = source === 'ph_up' ? 'ph_up' : source === 'ph_down' ? 'ph_down' : 'ec';
  return cardTitle(kind, relay, raw);
}

type CostDraft = { liters: string; price: string };
type DraftBag = { values: Record<number, CostDraft>; dirty: boolean };

const costDrafts = new Map<string, DraftBag>();

function draftsFor(deviceId: string): DraftBag {
  const found = costDrafts.get(deviceId);
  if (found) return found;
  const empty: DraftBag = { values: {}, dirty: false };
  costDrafts.set(deviceId, empty);
  return empty;
}

function numToDraft(value: number | string | null | undefined): string {
  if (value == null || value === '') return '';
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? String(n) : '';
}

function CalcMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <rect x="7.4" y="5.5" width="9.2" height="2.6" rx="0.4" />
      <g fill="currentColor" stroke="none">
        <rect x="7.4" y="10.6" width="2.2" height="1.7" rx="0.3" />
        <rect x="10.9" y="10.6" width="2.2" height="1.7" rx="0.3" />
        <rect x="14.4" y="10.6" width="2.2" height="1.7" rx="0.3" />
        <rect x="7.4" y="13.4" width="2.2" height="1.7" rx="0.3" />
        <rect x="10.9" y="13.4" width="2.2" height="1.7" rx="0.3" />
        <rect x="14.4" y="13.4" width="2.2" height="1.7" rx="0.3" />
        <rect x="7.4" y="16.2" width="2.2" height="1.7" rx="0.3" />
        <rect x="10.9" y="16.2" width="2.2" height="1.7" rx="0.3" />
        <rect x="14.4" y="16.2" width="2.2" height="1.7" rx="0.3" />
      </g>
    </svg>
  );
}

function parseNum(raw: string): number {
  const n = Number(raw.trim().replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
}

/** ml dosificados / (litros del bidón × 1000) × precio del bidón. */
function lineCost(ml: number, litersRaw: string, priceRaw: string): number | null {
  if (priceRaw.trim() === '') return null;
  const liters = parseNum(litersRaw);
  const price = parseNum(priceRaw);
  if (!(ml > 0) || !(liters > 0) || !(price >= 0)) return null;
  return (ml / (liters * 1000)) * price;
}

function formatMl(v: number): string {
  if (!Number.isFinite(v)) return '0';
  if (v >= 1000) return v.toFixed(1);
  if (v >= 10) return v.toFixed(2);
  return v.toFixed(3);
}

function LiveBadge({ status }: { status: RealtimeChannelStatus | 'connecting' }) {
  const { t } = useLanguage();
  const q = t.calibragem.qty;
  const live = status === 'SUBSCRIBED';
  const label =
    status === 'SUBSCRIBED'
      ? q.live
      : status === 'connecting'
        ? q.connecting
        : status === 'CHANNEL_ERROR'
          ? q.realtimeOff
          : q.offline;

  return (
    <span
      title={live ? q.liveHintOn : q.liveHintOff}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border ${
        live
          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
          : status === 'connecting'
            ? 'border-dark-border bg-dark-card text-dark-textSecondary'
            : 'border-amber-500/40 bg-amber-500/10 text-amber-400'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          live ? 'bg-emerald-400 animate-pulse' : 'bg-current opacity-70'
        }`}
      />
      {label}
    </span>
  );
}

export function PumpQuantitySection({ deviceId }: Props) {
  const { t, locale } = useLanguage();
  const q = t.calibragem.qty;
  const pumpN = t.calibragem.flow.pumpN;
  const deviceRef = useRef(deviceId);
  deviceRef.current = deviceId;
  const [pumps, setPumps] = useState<QtyPump[]>([]);
  const [rows, setRows] = useState<PumpQuantityRow[]>([]);
  const [resetting, setResetting] = useState<number | null>(null);
  const [rtStatus, setRtStatus] = useState<RealtimeChannelStatus | 'connecting'>(
    'connecting'
  );
  const [calcOpen, setCalcOpen] = useState(false);
  const [drafts, setDrafts] = useState<Record<number, CostDraft>>(
    () => draftsFor(deviceId).values
  );
  const [dirty, setDirty] = useState(() => draftsFor(deviceId).dirty);
  const [saving, setSaving] = useState(false);
  const calcRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const requested = deviceId;
    if (!requested) return;
    try {
      const { data, error } = await supabase
        .from('pump_quantity')
        .select(
          'device_id,relay_index,role,total_ml,last_increment_at,last_reset_at,updated_at'
        )
        .eq('device_id', requested)
        .order('relay_index', { ascending: true });
      if (deviceRef.current !== requested) return;
      if (error) throw error;
      setRows((data as PumpQuantityRow[]) || []);
    } catch (e) {
      console.error(e);
      toast.error(q.toastLoadError);
    }
  }, [deviceId, q.toastLoadError]);

  const loadPumps = useCallback(async () => {
    const requested = deviceId;
    if (!requested) return;
    try {
      const registry = fillEmptyPeristalticSlots(
        await readLegacyDosingPumpRegistry(requested)
      );
      if (deviceRef.current !== requested) return;
      setPumps(
        registry.slots.map((slot) => ({
          relay: slot.relayIndex,
          name: titleFor(slot.source, slot.relayIndex, slot.name),
        }))
      );
    } catch (e) {
      console.error(e);
      if (deviceRef.current === requested) {
        setPumps([]);
        toast.error(q.toastLoadError);
      }
    }
  }, [deviceId, q.toastLoadError]);

  const loadCosts = useCallback(async () => {
    const requested = deviceId;
    if (!requested) return;
    const { data, error } = await supabase
      .from('pump_bottle_costs')
      .select('relay_index,bottle_liters,bottle_price')
      .eq('device_id', requested);
    if (deviceRef.current !== requested) return;
    if (error) {
      console.error(error);
      return;
    }
    const bag = draftsFor(requested);
    if (bag.dirty) return;
    const next: Record<number, CostDraft> = {};
    for (const row of data ?? []) {
      next[row.relay_index] = {
        liters: numToDraft(row.bottle_liters),
        price: numToDraft(row.bottle_price),
      };
    }
    bag.values = next;
    bag.dirty = false;
    setDrafts(next);
    setDirty(false);
  }, [deviceId]);

  useEffect(() => {
    const bag = draftsFor(deviceId);
    setRows([]);
    setPumps([]);
    setDrafts(bag.values);
    setDirty(bag.dirty);
    setCalcOpen(false);
    void load();
    void loadPumps();
    void loadCosts();
  }, [deviceId, load, loadPumps, loadCosts]);

  useEffect(() => {
    if (!calcOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCalcOpen(false);
    };
    const onPointer = (event: MouseEvent) => {
      if (!calcRef.current?.contains(event.target as Node)) setCalcOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointer);
    };
  }, [calcOpen]);

  useEffect(() => {
    if (!deviceId) return;
    setRtStatus('connecting');
    return subscribePumpQuantity(
      deviceId,
      (row) => {
        if (row.device_id && row.device_id !== deviceId) return;
        setRows((prev) => {
          const idx = prev.findIndex((r) => r.relay_index === row.relay_index);
          if (idx < 0) {
            return [...prev, row].sort((a, b) => a.relay_index - b.relay_index);
          }
          const next = [...prev];
          next[idx] = { ...next[idx], ...row };
          return next;
        });
      },
      (status) => setRtStatus(status)
    );
  }, [deviceId]);

  const totalFor = (relay: number): number => {
    const r = rows.find((x) => x.relay_index === relay);
    return r ? Number(r.total_ml) || 0 : 0;
  };

  const lastInc = (relay: number): string | null => {
    const r = rows.find((x) => x.relay_index === relay);
    return r?.last_increment_at || null;
  };

  const setDraft = (relay: number, patch: Partial<CostDraft>) => {
    setDrafts((prev) => {
      const next = {
        ...prev,
        [relay]: {
          liters: prev[relay]?.liters ?? '',
          price: prev[relay]?.price ?? '',
          ...patch,
        },
      };
      const bag = draftsFor(deviceId);
      bag.values = next;
      bag.dirty = true;
      return next;
    });
    setDirty(true);
  };

  const handleSave = async () => {
    if (!deviceId || saving) return;
    const payload: {
      device_id: string;
      relay_index: number;
      bottle_liters: number | null;
      bottle_price: number | null;
      nutrient_name: string;
    }[] = [];
    const clear: number[] = [];
    for (const pump of pumps) {
      const draft = drafts[pump.relay] ?? { liters: '', price: '' };
      const litersBlank = draft.liters.trim() === '';
      const priceBlank = draft.price.trim() === '';
      if (litersBlank && priceBlank) {
        clear.push(pump.relay);
        continue;
      }
      const liters = litersBlank ? null : parseNum(draft.liters);
      const price = priceBlank ? null : parseNum(draft.price);
      if ((liters != null && !(liters > 0)) || (price != null && !(price >= 0))) {
        toast.error(q.calcSaveInvalid);
        return;
      }
      payload.push({
        device_id: deviceId,
        relay_index: pump.relay,
        bottle_liters: liters,
        bottle_price: price,
        nutrient_name: pump.name,
      });
    }

    setSaving(true);
    try {
      const { data: inst } = await supabase
        .from('grow_cycle_instances')
        .select('id')
        .eq('device_id', deviceId)
        .is('ended_at', null)
        .order('started_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      const cycleId = (inst?.id as string | undefined) ?? null;
      const now = new Date().toISOString();

      if (payload.length > 0) {
        const { error } = await supabase.from('pump_bottle_costs').upsert(
          payload.map((row) => ({
            ...row,
            currency: 'BRL',
            cycle_instance_id: cycleId,
            updated_at: now,
          })),
          { onConflict: 'device_id,relay_index' }
        );
        if (error) throw error;
      }
      if (clear.length > 0) {
        const { error } = await supabase
          .from('pump_bottle_costs')
          .delete()
          .eq('device_id', deviceId)
          .in('relay_index', clear);
        if (error) throw error;
      }

      const bag = draftsFor(deviceId);
      bag.values = drafts;
      bag.dirty = false;
      setDirty(false);
      publishBottleCosts({
        deviceId,
        rows: payload.map((row) => ({
          relay_index: row.relay_index,
          bottle_liters: row.bottle_liters,
          bottle_price: row.bottle_price,
        })),
      });
      toast.success(q.calcSaved);
    } catch (e) {
      console.error(e);
      toast.error(q.calcSaveFail);
    } finally {
      setSaving(false);
    }
  };

  const money = (value: number) =>
    `R$ ${value.toLocaleString(toBcp47(locale), {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const handleReset = async (relay: number) => {
    if (!deviceId) return;
    setResetting(relay);
    try {
      const { error } = await supabase.rpc('reset_pump_quantity', {
        p_device_id: deviceId,
        p_relay_index: relay,
        p_reset_by: 'web',
      });
      if (error) throw error;
      const pump = pumps.find((item) => item.relay === relay);
      toast.success(q.toastResetOk.replace('{n}', pump?.name || String(relay + 1)));
      // Realtime atualiza; load() cobre se o evento chegar atrasado
      void load();
    } catch (e) {
      console.error(e);
      toast.error(q.toastResetFail);
    } finally {
      setResetting(null);
    }
  };

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/30 rounded-xl p-5">
        <p className="text-sm text-dark-textSecondary">{q.intro}</p>
      </div>

      <div ref={calcRef} className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold text-dark-text">{q.title}</h2>
        <LiveBadge status={rtStatus} />
        <button
          type="button"
          aria-expanded={calcOpen}
          aria-label={q.calcOpen}
          title={q.calcOpen}
          onClick={() => setCalcOpen((open) => !open)}
          className={`ml-auto inline-flex h-11 w-11 items-center justify-center rounded-lg border ${
            calcOpen
              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
              : 'border-dark-border text-dark-textSecondary hover:text-emerald-300'
          }`}
        >
          <CalcMark className="h-7 w-7" />
        </button>
      </div>
      {calcOpen ? (
        <div className="bg-dark-card border border-dark-border rounded-xl px-3 py-2 space-y-1.5">
          <ul className="space-y-1">
            {pumps.map((pump) => {
              const ml = totalFor(pump.relay);
              const draft = drafts[pump.relay] ?? { liters: '', price: '' };
              const cost = lineCost(ml, draft.liters, draft.price);
              return (
                <li
                  key={pump.relay}
                  className="grid grid-cols-[minmax(0,1.1fr)_auto_3.25rem_4.25rem_4.75rem] items-center gap-x-2 text-sm"
                >
                  <span className="truncate font-medium text-dark-text">{pump.name}</span>
                  <span className="tabular-nums text-xs text-emerald-400">
                    {formatMl(ml)} ml
                  </span>
                  <input
                    inputMode="decimal"
                    value={draft.liters}
                    placeholder="L"
                    aria-label={`${pump.name} ${q.calcBottle}`}
                    title={q.calcBottle}
                    onChange={(event) => setDraft(pump.relay, { liters: event.target.value })}
                    className="h-7 w-full rounded border border-dark-border bg-dark-surface px-1.5 text-right text-xs tabular-nums text-dark-text"
                  />
                  <input
                    inputMode="decimal"
                    value={draft.price}
                    placeholder={q.calcPrice}
                    aria-label={`${pump.name} ${q.calcBottlePrice}`}
                    title={q.calcBottlePrice}
                    onChange={(event) => setDraft(pump.relay, { price: event.target.value })}
                    className="h-7 w-full rounded border border-dark-border bg-dark-surface px-1.5 text-right text-xs tabular-nums text-dark-text"
                  />
                  <span className="text-right text-xs font-medium tabular-nums text-dark-text">
                    {cost == null ? '—' : money(cost)}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="flex items-baseline justify-between gap-3 border-t border-dark-border pt-1.5">
            <span className="text-sm font-semibold text-dark-text">{q.calcTotal}</span>
            <span className="text-sm font-semibold tabular-nums text-dark-text">
              {money(
                pumps.reduce((sum, pump) => {
                  const draft = drafts[pump.relay] ?? { liters: '', price: '' };
                  return sum + (lineCost(totalFor(pump.relay), draft.liters, draft.price) ?? 0);
                }, 0)
              )}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] text-dark-textSecondary">{q.calcSinceCycle}</p>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={!dirty || saving}
              className="h-7 shrink-0 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-3 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? q.calcSaving : q.calcSave}
            </button>
          </div>
        </div>
      ) : null}
      </div>

      <ul className="space-y-2">
        {pumps.map((pump) => {
          const ml = totalFor(pump.relay);
          const inc = lastInc(pump.relay);
          return (
            <li
              key={pump.relay}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-dark-card border border-dark-border rounded-xl px-4 py-3"
            >
              <div>
                <div className="font-medium text-dark-text">{pump.name}</div>
                <div className="text-xs text-dark-textSecondary">
                  {pumpN.replace('{n}', String(pump.relay + 1))}
                </div>
                <div className="text-2xl font-semibold text-emerald-400 tabular-nums mt-0.5">
                  {formatMl(ml)}{' '}
                  <span className="text-sm font-normal text-dark-textSecondary">ml</span>
                </div>
                {inc ? (
                  <div className="text-xs text-dark-textSecondary mt-1">
                    {q.lastIncrement.replace(
                      '{when}',
                      new Date(inc).toLocaleString(toBcp47(locale))
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-dark-textSecondary mt-1">{q.noDoses}</div>
                )}
              </div>
              <button
                type="button"
                onClick={() => void handleReset(pump.relay)}
                disabled={resetting === pump.relay || ml <= 0}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-amber-500/40 text-amber-400 hover:bg-amber-500/10 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {resetting === pump.relay ? q.resetting : q.reset}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
