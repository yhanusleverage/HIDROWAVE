'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { DeviceStatus } from '@/lib/automation';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/contexts/LanguageContext';
import { HwModal } from '@/components/ui/HwModal';

interface DeviceTransferModalProps {
  device: DeviceStatus | null;
  userEmail: string;
  open: boolean;
  onClose: () => void;
  onSent?: () => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Traspaso de propiedad entre usuarios: explicación, correo del receptor
 * y confirmación con la contraseña del dueño actual (nunca se guarda).
 */
export default function DeviceTransferModal({
  device,
  userEmail,
  open,
  onClose,
  onSent,
}: DeviceTransferModalProps) {
  const { t } = useLanguage();
  const d = t.dispositivos;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const normalizedEmail = email.trim().toLowerCase();
  const canConfirm =
    EMAIL_RE.test(normalizedEmail) &&
    normalizedEmail !== userEmail.trim().toLowerCase() &&
    password.length > 0 &&
    !busy;

  const reset = () => {
    setEmail('');
    setPassword('');
  };

  const handleClose = () => {
    if (busy) return;
    reset();
    onClose();
  };

  const handleConfirm = async () => {
    if (!device || !canConfirm) return;
    setBusy(true);
    try {
      // Confirmación con la contraseña actual: login silencioso que renueva
      // la sesión; si falla, no se crea ninguna solicitud.
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: userEmail.trim().toLowerCase(),
        password,
      });
      if (authError) {
        toast.error(d.toastPasswordWrong);
        return;
      }
      const res = await fetch('/api/device/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'request',
          device_id: device.device_id,
          from_email: userEmail,
          to_email: normalizedEmail,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(data?.error || d.toastTransferError);
        return;
      }
      toast.success(d.toastTransferSent);
      reset();
      onSent?.();
      onClose();
    } catch {
      toast.error(d.toastTransferError);
    } finally {
      setBusy(false);
    }
  };

  if (!device) return null;

  return (
    <HwModal open={open} onClose={handleClose} title={d.transferTitle} size="md">
      <div className="space-y-4">
        <div className="rounded-xl border border-aqua-400/30 bg-aqua-500/10 p-4">
          <p className="text-base font-semibold text-dark-text">
            {device.device_name || device.device_id}
          </p>
          <p className="mt-1 text-sm text-dark-textSecondary">{d.transferExplain}</p>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm text-dark-textSecondary">{d.recipientEmail}</span>
          <input
            type="email"
            autoComplete="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-dark-border bg-dark-surface px-3 py-2 text-dark-text focus:border-aqua-500 focus:outline-none"
            placeholder="amigo@ejemplo.com"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm text-dark-textSecondary">{d.passwordConfirm}</span>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-dark-border bg-dark-surface px-3 py-2 text-dark-text focus:border-aqua-500 focus:outline-none"
          />
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={busy}
            className="rounded-lg px-4 py-2 text-sm text-dark-textSecondary hover:text-dark-text disabled:opacity-50"
          >
            {d.close}
          </button>
          <button
            type="button"
            onClick={() => void handleConfirm()}
            disabled={!canConfirm}
            className="rounded-lg bg-gradient-to-r from-aqua-500 to-primary-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {d.transferConfirm}
          </button>
        </div>
      </div>
    </HwModal>
  );
}
