# Auto EC — Índice serial de handoffs

**Punto de entrada:** [00_GUIA_DOSING_VS_METRICAS.md](../00_GUIA_DOSING_VS_METRICAS.md)

**Device ref:** `ESP32_HIDRO_269844` · **Jun/2026**

---

## Mapa serial (dosing + métricas)

| Paso | Documento | Capa | Gate | Estado prod |
|------|-----------|------|------|-------------|
| S01 | [S01_NUTRIENT_DOSAGES_E2E.md](S01_NUTRIENT_DOSAGES_E2E.md) | Eventos `nutrient_dosages` | **V1** | Cerrado |
| S02 | [S02_EC_CONTROLLER_METRICS.md](S02_EC_CONTROLLER_METRICS.md) | Métricas `ec_controller_metrics` | **V3** | Cerrado 17/06 |
| S03 | [S03_BRIDGE_METRICS.md](S03_BRIDGE_METRICS.md) | Bridge + ACL métricas + hydro | R1–V4 | **Cerrado** 17/06 |
| UI | [AUTO_EC_UI_SESSION_HANDOFF.md](AUTO_EC_UI_SESSION_HANDOFF.md) | Abas `/automacao` — sessão Auto EC P2 | — | **Cerrado** 10/07 |
| Transport | [AUTO_EC_PH_CONFIG_TRANSPORT_HANDOFF.md](AUTO_EC_PH_CONFIG_TRANSPORT_HANDOFF.md) | Config Auto EC/pH MQTT retained; GET fallback | Fase B MQTT | **Código 27/08** — [ACL+mapa](../../../../ESP-HIDROWAVE-main/docs/mqtt/ACL_MAPA_FUNCIONALIDADES_27AGO2026.md) |
| F0 | [HMI_WEB_PARITY_F0.md](../HMI_WEB_PARITY_F0.md) | Contrato paridad HMI ↔ web ↔ Master (Tanque, enable=armed, F1–F5) | — | **Congelado** 12/08 |
| — | [DILUCION_AUTO_COMPONENTE.md](../../engineering/DILUCION_AUTO_COMPONENTE.md) | Dilución automática independiente de Auto EC; espejo HMI/web; puerta de circulación | Bancada 11/12 | **En firmware** reboot 176 |
| — | [HANDOFF_DEV_RELAX_SENSORS_17JUN2026.md](../../HANDOFF_DEV_RELAX_SENSORS_17JUN2026.md) | Banco dev + hydro Realtime | V3+V4+hydro | **Cerrado** 17/06 |

```mermaid
flowchart LR
  V1[S01 eventos] --> V3[S02 metricas]
  V3 --> Hydro[hydro_measurements ph_raw]
```

S01 no bloquea S02 en SQL, pero comparten bridge y firmware — validar V1 antes de debug V3.

---

## Gates

| Gate | Comando | Cuándo |
|------|---------|--------|
| V1 | `npm run verify:nutrient-dosages` | Tras SQL nutrient_dosages |
| V3 | `npm run verify:controller-metrics` | Tras `RUN_CONTROLLER_METRICS_MIGRATIONS.sql` |
| Hydro raw | `npm run verify:hydro-raw` | Tras bridge INSERT hydro OK |
| Global | `npm run verify:e2e-schema` | Smoke schema |

---

## Relacionado pH

| Doc | Uso |
|-----|-----|
| [ph/00_INDICE_SERIAL.md](../ph/00_INDICE_SERIAL.md) | Sendero pH completo S01–S08 |
| [ph/S01_PH_DOSAGES_E2E.md](../ph/S01_PH_DOSAGES_E2E.md) | Eventos pH (V2) |
| [ph/S02_PH_CONTROLLER_METRICS.md](../ph/S02_PH_CONTROLLER_METRICS.md) | Métricas pH (V4) — **cerrado bancada** 17/06 |
| [HANDOFF_ULTIMA_DOSAGEM_E2E.md](../../HANDOFF_ULTIMA_DOSAGEM_E2E.md) | Histórico + evidencia EC |
