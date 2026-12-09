-- =====================================================
-- Realtime: pump_bottle_costs → card de dispositivos
-- Ejecutar una vez en el SQL Editor de Supabase.
-- Sin esto, el costo del card solo cambia al recargar.
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'pump_bottle_costs'
  ) THEN
    RAISE NOTICE 'Omitido: public.pump_bottle_costs no existe';
    RETURN;
  END IF;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.pump_bottle_costs;
    RAISE NOTICE 'Added pump_bottle_costs to supabase_realtime';
  EXCEPTION
    WHEN duplicate_object THEN
      RAISE NOTICE 'Already in publication: pump_bottle_costs';
  END;
END $$;

SELECT schemaname, tablename
FROM pg_publication_tables
WHERE pubname = 'supabase_realtime'
  AND tablename = 'pump_bottle_costs';
