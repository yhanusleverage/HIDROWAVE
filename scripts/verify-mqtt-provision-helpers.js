/**
 * Checagens locais das regras de mqtt-provision (sem broker).
 * Uso: node scripts/verify-mqtt-provision-helpers.js
 */
const DEVICE_ID_RE = /^ESP32_HIDRO_[0-9A-F]{6}$/;

function normalizeMac(mac) {
  const hex = String(mac || '')
    .toUpperCase()
    .replace(/[^0-9A-F]/g, '');
  if (hex.length !== 12) return '';
  return hex.match(/.{2}/g).join(':');
}

function isSlaveDeviceType(deviceType) {
  const t = String(deviceType || '').toLowerCase();
  return t.includes('slave') || t.includes('relay');
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

assert(DEVICE_ID_RE.test('ESP32_HIDRO_1A575C'), 'banco device_id');
assert(!DEVICE_ID_RE.test('ESP32_SLAVE_1A575C'), 'slave id rejeitado');
assert(normalizeMac('aa-bb-cc-dd-ee-ff') === 'AA:BB:CC:DD:EE:FF', 'mac normalize');
assert(normalizeMac('bad') === '', 'mac invalido');
assert(isSlaveDeviceType('ESP32_SLAVE'), 'slave type');
assert(!isSlaveDeviceType('ESP32_HYDROPONIC'), 'master type');
console.log('mqtt-provision helpers ok');
