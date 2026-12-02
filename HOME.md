---
tipo: home
actualizado: 2026-11-30
---

# HOME — Asistente interno de Logística Cayena

> Proyecto final de chatbot del M08.

Los empleados de Logística Cayena le preguntan a RR. HH. por vacaciones, permisos y feriados. Este proyecto construye un asistente interno que contesta con el reglamento y los feriados oficiales de RD, y que le pasa a una persona lo delicado. La trampa: la API da la fecha oficial; el día libre lo dice el reglamento.

## Qué leer y en qué orden

| # | Archivo | Tiempo | Para qué |
|---|---|---|---|
| 1 | Este HOME | 1 min | Qué es y el mapa |
| 2 | [ESTADO.md](ESTADO.md) | 2 min | Dónde vamos y qué sigue |
| 3 | [documento](documento_logistica_cayena.md) | 5 min | El encargo, el «Listo cuando» y las decisiones |
| 4 | [fuentes](Atlas/Fuentes/fuentes.md) | 2 min | De dónde sale cada respuesta y cuánto vale |
| 5 | [plan de reforma](plan_reforma_logistica_cayena.md) | 3 min | Qué hay, qué falta y los bloques para cerrar el proyecto, cada uno con su rol |

## Mapa

- [Atlas/documentos/](Atlas/documentos/): los 5 documentos del reglamento (`reg_01` a `reg_05`, citados como [REG-01] a [REG-05]). Van a la pestaña «Documentos» de la hoja. Están también los borradores `reg_06` y `reg_07`, que **no** se cargan hasta revisarlos.
- [Atlas/instrucciones_bot.md](Atlas/instrucciones_bot.md): el texto de la celda A1 de «Instrucciones»: V1 y V2 (la que está cargada), con el nombre «Oni» (D18).
- [Atlas/decisiones_persona.md](Atlas/decisiones_persona.md): los temas que siempre atiende una persona. Van a la pestaña «Decisiones».
- [Atlas/Fuentes/fuentes.md](Atlas/Fuentes/fuentes.md): las fuentes con su nivel.
- [AGENTS.md](AGENTS.md): las reglas para el agente y los [roles](AGENTS.md#roles). [CLAUDE.md](CLAUDE.md) solo apunta a él.
- [.claude/agents/](.claude/agents/): los 5 agentes por rol (`contenido`, `backend`, `frontend`, `qa` y `medicion`). La sesión principal es el orquestador (D25).
- [plan_reforma_logistica_cayena.md](plan_reforma_logistica_cayena.md): el diagnóstico y los bloques para cerrar el proyecto final.
- [pruebas/](pruebas/): las [10 conversaciones de prueba](pruebas/pruebas_logistica_cayena.md), escritas antes de correrlas; V1 y V2 corridas el 30-11-2026 (28 de 29 cada una).
- [datos/](datos/): el [Registro exportado](datos/registro_logistica_cayena.csv) con V1 y V2 (30-11-2026, 80 filas), sin datos personales.
- [notebooks/](notebooks/): [01_medicion.ipynb](notebooks/01_medicion.ipynb), la medición V1 contra V2 (hecha: 28 de 29 cada una) y sus conclusiones.
- [entregables/](entregables/): [Code.gs](entregables/Code.gs), [Index.html](entregables/Index.html), el [montaje](entregables/montaje_logistica_cayena.md) con su registro, la [documentación del código](entregables/documentacion_codigo_logistica_cayena.md) y las pruebas locales ([prueba_local_code_gs.js](entregables/prueba_local_code_gs.js)). Montado: versión 3, acceso «solo yo» (URL en [ESTADO](ESTADO.md)).
- [relevo/](relevo/): prompts para seguir en un chat nuevo.
- [bitácora](bitacora_logistica_cayena.md): qué se hizo en cada sesión.
