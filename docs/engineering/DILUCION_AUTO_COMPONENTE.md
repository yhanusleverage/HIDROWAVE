# Dilución automática — componente funcional

**Estado:** en el firmware de bancada (reboot 176, 11 dic 2026).  
**Device:** `ESP32_HIDRO_1A575C`. Esclavo de válvulas y bomba: `14:33:5C:38:BF:60`.  
**Ley del volumen:** [EQUACOES_AUTO_EC_PH.md](EQUACOES_AUTO_EC_PH.md) (`V_dreno = V · (1 − SP / EC)`).  
**Ciclo hidráulico:** [DILUTION_FLOW_AND_LEVEL_MATRIX.md](../handoffs/DILUTION_FLOW_AND_LEVEL_MATRIX.md).

La dilución automática es un interruptor propio. Encender Auto EC no la enciende. Apagarla corta el ciclo que esté abierto y el siguiente overshoot no arranca otro.

---

## Dos interruptores

| Interruptor | Campo | Qué hace con EC 189 y SP 100 |
|-------------|--------|------------------------------|
| Auto EC | `auto_enabled` / UART `autoEc` | Dosa nutrientes solo si el EC está **por debajo** del setpoint, fuera de tolerancia |
| Dilución automática | `dilution_auto_enabled` / UART `dilAuto` / NVS `dil_auto` | Drena y repone solo si el EC está **por encima** del setpoint, fuera de tolerancia |

Con el tanque en 2 L, EC 189 y SP 100 el volumen es 0,94 L. El error de nutrientes es −89 µS/cm: `Sem ajuste necessário` es correcto mientras la dilución está apagada. No es un fallo del lazo.

Puerta en `HydroControl::checkAutoEC`:

- Arranca si `(autoEC && dilAuto && overshoot)` o `(consumo 24 h pendiente && dilAuto)`, y el volumen sale ≥ 0,1 L.
- Si `dilAuto` está off y hay overshoot o consumo pendiente: `[DILUTION] auto apagado — el overshoot espera`. No abre válvulas.
- `setAutoECEnabled` no escribe `dilutionAutoEnabled`.
- Boot: si `dil_auto` existe en NVS, se respeta (un 0 sigue off). Si la clave no existe, sigue a Auto EC para no apagar equipos viejos.
- Un `ec/config` MQTT sin la clave `dilution_auto_enabled` no llama a `setDilutionAutoEnabled` (`dilution_auto_set`).

`setDilutionAutoEnabled(false)` llama a `finishDilutionSequence(false)` si el estado no es idle. Serial: `[Hydro] Dil cancel` y `Sequência abortada`. Los relés de drenaje y llenado pasan a OFF.

---

## Orden de las puertas

1. **Circulación tipada y en marcha.** Si falta `circ_slave_mac` en NVS, Auto EC sale antes con `bomba de circulação não tipada`. El relé físicamente ON no cuenta: hace falta el target en NVS y el estado observado o latcheado ON.
2. **Interlock de nivel** (`ilock=normal` en esta bancada). Es puerta de **arranque**, no el corte del llenado.
3. **`dilAuto`.** Si está off, el overshoot espera.
4. Ciclo: drenaje por litros del caudalímetro (cierra en target − 0,05 L) → llenado hasta L4 mojado (`isTankHighCapacitive`, sensor 4) → recirculación (`tempo_recirculacao`, o 60 s si la config es 0).

Mientras `dilutionState != IDLE`, Auto EC queda en pausa: `Pausado — diluição/script tanque P1 activo`.

ACK de válvula: el waiter se arma antes del envío. Timeout de ACK 10 s (reintenta ON). Aborto por enlace perdido a los 30 s. Durante la recirculación, `[DIL LINK] ack=R1 espera` es el estado normal. `rem=` en `ec_operation` durante la espera de ACK es el plazo del ACK (a menudo 9 s). Durante el drenaje es el tiempo que falta según litros y caudal. `dreno 0.00 / 0.94 L` con `rem=2s` ya está drenando.

---

## Numeración en esta bancada

Índice de config y UART: 0…7. El log `[COORD] SLAVE … relay N` imprime índice + 1.

| Función | Índice | COORD | Máscara (bit 0 a la izquierda) |
|---------|--------|-------|--------------------------------|
| Circulación | 0 | relay 1 | `TFFFFFFF` |
| Drenaje | 1 | relay 2 | con circ: `TTFFFFFF` |
| Llenado | 2 | relay 3 | con circ: `TFTFFFFF` |

Compañeros (mates) van en `dilDrainX` / `dilFillX`. Un retain corto no debe borrar mates con `null`: solo un array (vacío incluido) los sustituye. Ese cambio de `EC_RETAIN_KEYS` está en el `index.js` local del bridge y **no** está desplegado en la VM.

---

## Espejo HMI ↔ web ↔ Master

```text
HMI  loop_control dilAuto     →  setDilutionAutoEnabled  →  NVS dil_auto
Master  hmi_loop  dil=0|1     →  bridge PATCH ec_config_view  →  retain ec/config
Web  save                      →  MQTT ec/config retained     →  applyECConfig  →  UART loop_cfg
```

El HMI manda `dilAuto` solo cuando el operador tocó el control (`takeDilutionPush`). El eco `loop_cfg` actualiza el switch local y no vuelve a empujar.

Hecho en bancada, mismo boot:

- Apagado a mitad de drenaje: válvulas OFF, `dil=0`, `loop_cfg` con `"dilAuto":false`.
- El retain de 538 bytes (sin nutrientes) repite `dilAuto:false`.
- El chequeo siguiente imprime `auto apagado — el overshoot espera` y `dil=idle` se mantiene (visto hasta ~887 s, uptime del reboot 176).

---

## Circulación: tres sitios distintos

| Sitio | Qué guarda | Qué pasó el 11 dic |
|-------|------------|--------------------|
| Web / `decision_rules` | La regla se ve tipada | El retained `rules/fn_recirculacao_continua` llegó enabled=1 |
| NVS `circ_slave_mac` + `circ_relay_id` | Target que abre la puerta | Este boot ya no las tenía (`nvs_erase_key` → `NOT_FOUND`) |
| `circ/config` retained | Publicación de la tipagem | Un payload con `enabled: false` (len 103) ejecuta `clearCirculationTarget` y loguea `circulation cleared (NVS only)`. No borra la regla |
| Regla local `fn_recirculacao_continua` | Siembra el target si NVS está vacío | `Regra adicionada` y luego `[CIRC] tipagem seeded from rule … R0` |

`fn_circulation` es el id legado. El id vivo es `fn_recirculacao_continua`. El parche de `dilAuto` no toca estas claves ni esta regla.

Detalle previo: [HANDOFF_CIRCULATION_FN_RULE.md](../../../ESP-HIDROWAVE-main/docs/handoffs/HANDOFF_CIRCULATION_FN_RULE.md).

---

## Huecos que siguen abiertos

- Un `ec/config` completo (~966 bytes, con nutrientes) puede reescribir `loop_cfg` con `dilAuto:true` después de un apagado correcto del HMI. El retain corto de 538 bytes no lo hace.
- Entre el primer apagado (~763 s) y un `AUTO DILUTION` nuevo (~811 s) la bandera volvió a on. Ese intervalo no está en el serial. El segundo apagado (~817 s) sí se sostuvo.
- Mates en el retain del bridge: código local, VM sin ese `index.js`.
- Reset bidireccional del total de la bomba (paso 4) no forma parte de este componente.

Ruido esperado en el serial, no es fallo de la dilución: `WebServerTask nullptr`, `[CALLBACK] Mapeamento não encontrado` en ACK con `supabaseCommandId` 0, esclavo `3C:71:BF:7E:E6:B0` offline.

---

## Código

| Pieza | Dónde |
|-------|--------|
| Puerta overshoot | `HydroControl::checkAutoEC` |
| Apagado y aborto | `HydroControl::setDilutionAutoEnabled` |
| Boot `dil_auto` | carga de config EC, misma clase |
| Alto = L4 | `HydroControl::isTankHighCapacitive` |
| `ec/config` sin clave no pisa el flag | `parseMqttEcConfigJson` / `applyECConfig` (`dilution_auto_set`) |
| UART | `HmiUartBridge` `loop_control` / `loop_cfg`; `MqttClient` publica `dil=` en `hmi_loop` |
| Siembra de circulación | `DecisionEngine` al actuar `fn_recirculacao_continua` o `fn_circulation` |
| Clear de NVS | `HydroSystemCore::applyCirculationConfigMqtt` |
