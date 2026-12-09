-- ============================================================
-- pump_bottle_costs — litros y precio del bidón por bomba
-- Lo escribe la calculadora de Quantidade (botón Guardar).
-- No se borra al zerar pump_quantity: vale para todo el cultivo.
-- El analytics futuro cruza esta fila con los ml y grow_cycle_instances.
-- Ejecutar en el SQL Editor de Supabase.
-- ============================================================

BEGIN;

CREATE TABLE IF NOT EXISTS public.pump_bottle_costs (
  device_id text NOT NULL
    REFERENCES public.device_status(device_id) ON DELETE CASCADE,
  relay_index smallint NOT NULL
    CHECK (relay_index >= 0 AND relay_index <= 7),
  bottle_liters numeric(10, 3)
    CHECK (bottle_liters IS NULL OR bottle_liters > 0),
  bottle_price numeric(12, 2)
    CHECK (bottle_price IS NULL OR bottle_price >= 0),
  currency text NOT NULL DEFAULT 'BRL',
  nutrient_name text,
  cycle_instance_id uuid,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (device_id, relay_index)
);

-- La instancia es opcional: si la tabla de ciclos no existe, la columna queda suelta.
DO $$
BEGIN
  IF to_regclass('public.grow_cycle_instances') IS NOT NULL THEN
    ALTER TABLE public.pump_bottle_costs
      DROP CONSTRAINT IF EXISTS pump_bottle_costs_cycle_fkey;
    ALTER TABLE public.pump_bottle_costs
      ADD CONSTRAINT pump_bottle_costs_cycle_fkey
      FOREIGN KEY (cycle_instance_id)
      REFERENCES public.grow_cycle_instances(id)
      ON DELETE SET NULL;
  END IF;
END $$;

COMMENT ON TABLE public.pump_bottle_costs IS
  'Litros y precio del bidón por bomba. Independiente del reset de ml. Calculadora y analytics del ciclo.';

ALTER TABLE public.pump_bottle_costs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pump_bottle_costs_own ON public.pump_bottle_costs;
CREATE POLICY pump_bottle_costs_own ON public.pump_bottle_costs
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.device_status ds
      WHERE ds.device_id = pump_bottle_costs.device_id
        AND lower(ds.user_email) = lower(auth.jwt() ->> 'email')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.device_status ds
      WHERE ds.device_id = pump_bottle_costs.device_id
        AND lower(ds.user_email) = lower(auth.jwt() ->> 'email')
    )
  );

DROP POLICY IF EXISTS pump_bottle_costs_service_all ON public.pump_bottle_costs;
CREATE POLICY pump_bottle_costs_service_all ON public.pump_bottle_costs
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pump_bottle_costs TO authenticated;
GRANT ALL ON public.pump_bottle_costs TO service_role;

COMMIT;
