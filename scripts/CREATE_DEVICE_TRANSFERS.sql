-- ============================================================
-- device_transfers — traspaso de propiedad entre usuarios
-- El dueño solicita (con confirmación de contraseña en la web),
-- el receptor acepta o rechaza. Al aceptar, /api/device/transfer
-- cambia device_status.user_email y guarda previous_user_email.
-- Ejecutar en el SQL Editor de Supabase.
-- ============================================================

BEGIN;

CREATE TABLE IF NOT EXISTS public.device_transfers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id text NOT NULL
    REFERENCES public.device_status(device_id) ON DELETE CASCADE,
  from_email text NOT NULL,
  to_email text NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
  decided_at timestamptz
);

-- Una sola solicitud pendiente por dispositivo.
CREATE UNIQUE INDEX IF NOT EXISTS device_transfers_one_pending
  ON public.device_transfers (device_id)
  WHERE status = 'pending';

COMMENT ON TABLE public.device_transfers IS
  'Traspaso de propiedad de dispositivo entre usuarios: pending -> accepted/rejected.';

ALTER TABLE public.device_transfers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS device_transfers_own ON public.device_transfers;
CREATE POLICY device_transfers_own ON public.device_transfers
  FOR ALL TO authenticated
  USING (
    lower(from_email) = lower(auth.jwt() ->> 'email')
    OR lower(to_email) = lower(auth.jwt() ->> 'email')
  )
  WITH CHECK (
    lower(from_email) = lower(auth.jwt() ->> 'email')
    OR lower(to_email) = lower(auth.jwt() ->> 'email')
  );

DROP POLICY IF EXISTS device_transfers_service_all ON public.device_transfers;
CREATE POLICY device_transfers_service_all ON public.device_transfers
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.device_transfers TO authenticated;
GRANT ALL ON public.device_transfers TO service_role;

COMMIT;
