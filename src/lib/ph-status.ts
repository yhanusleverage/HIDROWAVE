export const PH_OK_MIN = 5.8;
export const PH_OK_MAX = 6.25;
export const PH_WARN_MIN = 5.5;
export const PH_WARN_MAX = 6.5;

export type PhStatus = 'normal' | 'warning' | 'danger';

/** Verde 5.80–6.25, amarillo 5.50–5.79 y 6.26–6.50, rojo < 5.50 o > 6.50. */
export function getPhStatus(ph: number): PhStatus {
  if (ph < PH_WARN_MIN || ph > PH_WARN_MAX) return 'danger';
  if (ph < PH_OK_MIN || ph > PH_OK_MAX) return 'warning';
  return 'normal';
}
