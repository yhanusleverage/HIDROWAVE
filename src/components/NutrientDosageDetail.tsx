'use client';

/**
 * Capa designer — detalhe por nutriente da última secuencia.
 * Cor: índice automático; clique no nome abre paleta (hex + localStorage).
 */

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '@/lib/supabase';
import { subscribeNutrientDosageInserts } from '@/lib/realtime/nutrient-dosages';
import {
  loadNutrientColorOverrides,
  nutrientColorMapKey,
  NUTRIENT_SEGMENT_PALETTE,
  resolveNutrientSegmentColors,
  saveNutrientColorOverrides,
  type NutrientSegmentColorId,
} from '@/lib/nutrient-composition-colors';

interface NutrientDosageRow {
  nutrient_name: string;
  relay_number: number;
  dosage_ml: number;
  dosage_time_seconds: number;
  created_at: string;
}

interface NutrientDosageDetailProps {
  deviceId: string;
  sequenceId: string | null;
  enabled?: boolean;
}

type PaletteAnchor = { top: number; left: number; bottom?: number; openUp: boolean };

function formatPct(value: number): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

function formatMl(value: number): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function buildCompositionAriaLabel(
  items: { name: string; pct: number; ml: number }[],
  totalMl: number
): string {
  const parts = items.map(
    (item) =>
      `${item.name} ${formatPct(item.pct)} por cento, ${formatMl(item.ml)} mililitros`
  );
  return `Composição da dosagem: ${parts.join('; ')}; total ${formatMl(totalMl)} mililitros`;
}

function aggregateNutrientRows(rows: NutrientDosageRow[]): NutrientDosageRow[] {
  const map = new Map<string, NutrientDosageRow>();

  for (const row of rows) {
    const name = (row.nutrient_name || '').trim() || `Relé ${row.relay_number + 1}`;
    const key = `${name.toLowerCase()}|${row.relay_number}`;
    const ml = Number(row.dosage_ml) || 0;
    const sec = Number(row.dosage_time_seconds) || 0;
    const existing = map.get(key);

    if (existing) {
      existing.dosage_ml = Number(existing.dosage_ml) + ml;
      existing.dosage_time_seconds = Number(existing.dosage_time_seconds) + sec;
    } else {
      map.set(key, {
        ...row,
        nutrient_name: name,
        dosage_ml: ml,
        dosage_time_seconds: sec,
      });
    }
  }

  return Array.from(map.values());
}

const PALETTE_W = 208;
const PALETTE_H = 168;

export function NutrientDosageDetail({
  deviceId,
  sequenceId,
  enabled = true,
}: NutrientDosageDetailProps) {
  const [rows, setRows] = useState<NutrientDosageRow[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [colorOverrides, setColorOverrides] = useState<
    Record<string, NutrientSegmentColorId>
  >({});
  const [paletteKey, setPaletteKey] = useState<string | null>(null);
  const [paletteAnchor, setPaletteAnchor] = useState<PaletteAnchor | null>(null);
  const [portalReady, setPortalReady] = useState(false);
  const paletteRef = useRef<HTMLDivElement | null>(null);
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const sequenceIdRef = useRef(sequenceId);
  sequenceIdRef.current = sequenceId;

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    setColorOverrides(loadNutrientColorOverrides(deviceId));
    setPaletteKey(null);
    setPaletteAnchor(null);
  }, [deviceId]);

  const placePalette = useCallback((mapKey: string) => {
    const btn = triggerRefs.current.get(mapKey);
    if (!btn || typeof window === 'undefined') {
      setPaletteAnchor(null);
      return;
    }
    const rect = btn.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < PALETTE_H + 12;
    let left = rect.left;
    left = Math.max(8, Math.min(left, window.innerWidth - PALETTE_W - 8));
    if (openUp) {
      setPaletteAnchor({
        top: 0,
        left,
        openUp: true,
        bottom: window.innerHeight - rect.top + 8,
      });
    } else {
      setPaletteAnchor({ top: rect.bottom + 8, left, openUp: false });
    }
  }, []);

  useLayoutEffect(() => {
    if (!paletteKey) {
      setPaletteAnchor(null);
      return;
    }
    placePalette(paletteKey);
    const onResize = () => placePalette(paletteKey);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onResize, true);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onResize, true);
    };
  }, [paletteKey, placePalette]);

  useEffect(() => {
    if (!paletteKey) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (paletteRef.current?.contains(t)) return;
      const trigger = triggerRefs.current.get(paletteKey);
      if (trigger?.contains(t)) return;
      setPaletteKey(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPaletteKey(null);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [paletteKey]);

  const setOverride = useCallback(
    (mapKey: string, colorId: NutrientSegmentColorId | null) => {
      setColorOverrides((prev) => {
        const next = { ...prev };
        if (colorId == null) {
          delete next[mapKey];
        } else {
          next[mapKey] = colorId;
        }
        saveNutrientColorOverrides(deviceId, next);
        return next;
      });
      setPaletteKey(null);
    },
    [deviceId]
  );

  const load = useCallback(async () => {
    if (!enabled || !deviceId?.trim() || !sequenceId) {
      setRows([]);
      return;
    }

    const { data, error } = await supabase
      .from('nutrient_dosages')
      .select('nutrient_name, relay_number, dosage_ml, dosage_time_seconds, created_at')
      .eq('device_id', deviceId.trim())
      .eq('sequence_id', sequenceId)
      .order('created_at', { ascending: true });

    if (error) {
      setRows([]);
      return;
    }

    setRows((data as NutrientDosageRow[]) ?? []);
  }, [deviceId, sequenceId, enabled]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!enabled || !deviceId?.trim()) return;

    return subscribeNutrientDosageInserts(deviceId.trim(), (row) => {
      if (row.sequence_id === sequenceIdRef.current) {
        load();
      }
    });
  }, [deviceId, enabled, load]);

  const aggregatedRows = useMemo(() => aggregateNutrientRows(rows), [rows]);
  const hasDuplicateEntries = aggregatedRows.length < rows.length;

  const composition = useMemo(() => {
    const totalMl = aggregatedRows.reduce((s, r) => s + (Number(r.dosage_ml) || 0), 0);
    return aggregatedRows.map((row, idx) => {
      const ml = Number(row.dosage_ml) || 0;
      const pct = totalMl > 0 ? (ml / totalMl) * 100 : 0;
      const name = row.nutrient_name || `Relé ${row.relay_number + 1}`;
      const mapKey = nutrientColorMapKey(name, row.relay_number);
      const colors = resolveNutrientSegmentColors(idx, colorOverrides[mapKey]);
      return { row, ml, pct, name, colors, idx, mapKey };
    });
  }, [aggregatedRows, colorOverrides]);

  if (!sequenceId || rows.length === 0) {
    return null;
  }

  const totalMl = composition.reduce((s, c) => s + c.ml, 0);
  const singleNutrient = composition.length === 1;
  const ariaLabel = buildCompositionAriaLabel(
    composition.map((c) => ({ name: c.name, pct: c.pct, ml: c.ml })),
    totalMl
  );

  const nutrientCount = composition.length;
  const openItem = composition.find((c) => c.mapKey === paletteKey);

  const palettePortal =
    portalReady &&
    paletteKey &&
    paletteAnchor &&
    openItem &&
    createPortal(
      <div
        ref={paletteRef}
        role="dialog"
        aria-label={`Cor de ${openItem.name}`}
        className="fixed z-[80] w-52 rounded-lg border border-dark-border bg-dark-card p-2.5 shadow-2xl"
        style={{
          left: paletteAnchor.left,
          width: PALETTE_W,
          ...(paletteAnchor.openUp
            ? { bottom: paletteAnchor.bottom, top: 'auto' }
            : { top: paletteAnchor.top }),
        }}
      >
        <p className="text-[10px] uppercase tracking-wide text-dark-textSecondary mb-2">
          Cor na composição
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          {NUTRIENT_SEGMENT_PALETTE.map((swatch) => {
            const selected = colorOverrides[paletteKey] === swatch.id;
            return (
              <button
                key={swatch.id}
                type="button"
                onClick={() => setOverride(paletteKey, swatch.id)}
                className={`h-8 rounded-md border-2 transition-transform hover:scale-105 focus:outline-none focus-visible:ring-1 focus-visible:ring-aqua-400 ${
                  selected ? 'border-white scale-105' : 'border-white/20'
                }`}
                style={{ backgroundColor: swatch.hex }}
                title={swatch.id}
                aria-label={swatch.id}
                aria-pressed={selected}
              />
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setOverride(paletteKey, null)}
          className="mt-2 w-full text-[11px] py-1.5 rounded-md border border-dark-border bg-dark-surface text-dark-textSecondary hover:text-dark-text hover:border-aqua-500/40"
        >
          Automático (por ordem)
        </button>
      </div>,
      document.body
    );

  return (
    <div className="mt-3 border border-dark-border border-t-2 border-t-emerald-500 rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => {
          setPaletteKey(null);
          setExpanded((v) => !v);
        }}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-dark-surface hover:bg-dark-surface/80 text-left"
      >
        <span className="text-sm font-medium text-dark-text">
          Detalhe da última dosagem ({nutrientCount} nutriente{nutrientCount !== 1 ? 's' : ''})
        </span>
        <span className="text-sm text-aqua-400 font-mono tabular-nums">
          {formatMl(totalMl)} ml total
        </span>
      </button>

      {expanded && (
        <div className="px-4 py-3 bg-dark-bg/50 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-dark-textSecondary">
                Composição da dosagem
              </span>
              {!singleNutrient && (
                <p className="text-[11px] text-dark-textSecondary mt-0.5 normal-case tracking-normal">
                  participação de cada nutriente no volume total · clique no nome para cor
                </p>
              )}
            </div>
            <span className="text-xs font-mono tabular-nums text-aqua-400 shrink-0">
              {formatMl(totalMl)} ml total
            </span>
          </div>

          {hasDuplicateEntries && (
            <p className="text-[11px] text-amber-400/90 border border-amber-500/30 rounded-md px-2 py-1.5 bg-amber-500/10">
              Registos duplicados do mesmo nutriente/relé foram unificados. Verifique a tabela
              nutricional (uma linha por nutriente) e flash do firmware recente.
            </p>
          )}

          <div
            role="img"
            aria-label={ariaLabel}
            className="flex h-3 w-full rounded-md overflow-hidden bg-dark-border/60"
          >
            {composition.map(({ pct, name, ml, colors, idx }) => (
              <div
                key={`seg-${idx}`}
                className="h-full transition-all min-w-0"
                style={{
                  width: `${Math.max(pct, pct > 0 ? 0.5 : 0)}%`,
                  backgroundColor: colors.hex,
                }}
                title={`${name} — ${formatPct(pct)}% (${formatMl(ml)} ml)`}
              />
            ))}
          </div>

          {!singleNutrient && (
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {composition.map(({ name, pct, colors, idx }) => (
                <div
                  key={`leg-${idx}`}
                  className="flex items-center gap-1.5 text-xs text-dark-textSecondary"
                >
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: colors.hex }}
                    aria-hidden
                  />
                  <span className="text-dark-text">{name}</span>
                  <span className="font-mono tabular-nums">{formatPct(pct)}%</span>
                </div>
              ))}
            </div>
          )}

          {singleNutrient && (
            <p className="text-xs text-dark-textSecondary font-mono tabular-nums">100%</p>
          )}

          <ul className="divide-y divide-dark-border border-t border-dark-border pt-1">
            {composition.map(({ row, ml, pct, name, colors, idx, mapKey }) => {
              const open = paletteKey === mapKey;
              const hasOverride = Boolean(colorOverrides[mapKey]);
              return (
                <li
                  key={`${row.nutrient_name}-${row.relay_number}-${idx}`}
                  className="py-2.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <button
                      type="button"
                      ref={(el) => {
                        if (el) triggerRefs.current.set(mapKey, el);
                        else triggerRefs.current.delete(mapKey);
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPaletteKey((k) => (k === mapKey ? null : mapKey));
                      }}
                      className="text-dark-text text-left rounded-md px-1 -mx-1 hover:bg-dark-surface/80 focus:outline-none focus-visible:ring-1 focus-visible:ring-aqua-500 shrink-0"
                      title="Escolher cor da composição"
                      aria-haspopup="dialog"
                      aria-expanded={open}
                    >
                      {name}
                      <span className="text-dark-textSecondary ml-2">
                        R{row.relay_number + 1}
                      </span>
                      {hasOverride && (
                        <span
                          className="ml-1.5 inline-block w-2 h-2 rounded-full align-middle"
                          style={{ backgroundColor: colors.hex }}
                          aria-hidden
                        />
                      )}
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono tabular-nums px-1.5 py-0.5 rounded bg-dark-surface border border-dark-border text-aqua-400">
                        {formatPct(pct)}%
                      </span>
                      <span className="font-mono tabular-nums text-dark-text">
                        {formatMl(ml)} ml
                      </span>
                      <span className="text-dark-textSecondary text-xs font-mono tabular-nums">
                        {Number(row.dosage_time_seconds).toLocaleString('pt-BR', {
                          minimumFractionDigits: 1,
                          maximumFractionDigits: 1,
                        })}
                        s
                      </span>
                    </div>
                  </div>
                  <div
                    className="h-1.5 w-full rounded-full bg-dark-border/60 overflow-hidden"
                    aria-hidden
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(pct, pct > 0 ? 2 : 0)}%`,
                        backgroundColor: colors.hex,
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {palettePortal}
    </div>
  );
}
