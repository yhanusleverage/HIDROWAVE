-- Permite water_level = 'medio_alto' (3/4) en device_status + hydro_measurements.
-- Sin esto el bridge falla:
--   violates check constraint "device_status_water_level_check"
-- y la web se queda en 2/4 aunque el Master ya tenga L3=MOJADO.
--
-- Ejecutar en Supabase SQL Editor (prod).

BEGIN;

ALTER TABLE public.device_status
  DROP CONSTRAINT IF EXISTS device_status_water_level_check;

ALTER TABLE public.device_status
  ADD CONSTRAINT device_status_water_level_check
  CHECK (
    water_level IS NULL
    OR water_level IN ('vazio', 'baixo', 'medio', 'medio_alto', 'alto')
  );

ALTER TABLE public.hydro_measurements
  DROP CONSTRAINT IF EXISTS hydro_measurements_water_level_check;

ALTER TABLE public.hydro_measurements
  ADD CONSTRAINT hydro_measurements_water_level_check
  CHECK (
    water_level IS NULL
    OR water_level IN ('vazio', 'baixo', 'medio', 'medio_alto', 'alto')
  );

COMMENT ON COLUMN public.device_status.water_level IS
  'Agregado V2: vazio|baixo|medio|medio_alto|alto';

COMMIT;
