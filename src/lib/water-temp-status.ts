export const WATER_TEMP_OK_MIN = 18;
export const WATER_TEMP_WARN_MIN = 24;
export const WATER_TEMP_WARN_MAX = 25;

export type WaterTempStatus = 'normal' | 'warning' | 'danger';

/** Verde 18.0–23.9, amarillo 24.0–25.0, rojo < 18.0 o > 25.0. */
export function getWaterTempStatus(temp: number): WaterTempStatus {
  if (temp < WATER_TEMP_OK_MIN || temp > WATER_TEMP_WARN_MAX) return 'danger';
  if (temp >= WATER_TEMP_WARN_MIN) return 'warning';
  return 'normal';
}
