-- Relés extra de diluição: até 3 por dreno e 3 por reposição, no mesmo Atlas do relé principal.
-- Índices 0–7. O relé principal continua em dilution_drain_relay / dilution_fill_relay.

ALTER TABLE public.ec_config_view
  ADD COLUMN IF NOT EXISTS dilution_drain_mates smallint[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS dilution_fill_mates smallint[] NOT NULL DEFAULT '{}';

ALTER TABLE public.ec_config_view
  DROP CONSTRAINT IF EXISTS ec_config_dilution_drain_mates_chk;

ALTER TABLE public.ec_config_view
  ADD CONSTRAINT ec_config_dilution_drain_mates_chk
  CHECK (
    cardinality(dilution_drain_mates) <= 3
    AND dilution_drain_mates <@ ARRAY[0, 1, 2, 3, 4, 5, 6, 7]::smallint[]
  );

ALTER TABLE public.ec_config_view
  DROP CONSTRAINT IF EXISTS ec_config_dilution_fill_mates_chk;

ALTER TABLE public.ec_config_view
  ADD CONSTRAINT ec_config_dilution_fill_mates_chk
  CHECK (
    cardinality(dilution_fill_mates) <= 3
    AND dilution_fill_mates <@ ARRAY[0, 1, 2, 3, 4, 5, 6, 7]::smallint[]
  );
