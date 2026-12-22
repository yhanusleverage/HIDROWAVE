'use client';

import { HW_BADGE } from '@/lib/design-tokens';
import { useLanguage } from '@/contexts/LanguageContext';
import { useDeviceLinkStatus } from '@/hooks/useDeviceLinkStatus';

type Props = {
  /** Si falta, usa el master activo del sitio. */
  deviceId?: string;
  className?: string;
  size?: 'sm' | 'md';
  /** Por defecto el badge solo aparece en aviso u offline. */
  showWhenOnline?: boolean;
};

export function DeviceLinkBadge({
  deviceId,
  className = '',
  size = 'sm',
  showWhenOnline = false,
}: Props) {
  const { t } = useLanguage();
  const link = useDeviceLinkStatus(deviceId);

  if (!link.deviceId) {
    return null;
  }
  if (link.status === 'online' && !showWhenOnline) {
    return null;
  }

  const sizeClass = size === 'md' ? 'px-3 py-1 text-sm' : 'px-2.5 py-0.5 text-xs';
  const accent = link.status === 'online' ? 'ok' : link.status === 'warning' ? 'warn' : 'danger';
  const label =
    link.status === 'online'
      ? t.common.online
      : link.status === 'warning'
        ? t.common.linkWarning
        : t.common.coreOffline;
  const age =
    link.minutesAgo == null
      ? null
      : link.minutesAgo < 1
        ? t.common.linkNow
        : t.common.linkMinutesAgo.replace('{n}', String(link.minutesAgo));

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${sizeClass} ${HW_BADGE[accent]} ${className}`}
      role="status"
      title={link.lastSeen ? new Date(link.lastSeen).toLocaleString() : undefined}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          link.status === 'online'
            ? 'bg-green-500'
            : link.status === 'warning'
              ? 'bg-amber-400'
              : 'bg-red-500'
        }`}
        aria-hidden
      />
      {label}
      {age ? <span className="font-medium opacity-80">· {age}</span> : null}
    </span>
  );
}
