# Fuentes del asistente

## Niveles, adaptados al chatbot

| Nivel | Qué es aquí | Cómo se usa |
|---|---|---|
| **A** | Documento oficial de Logística Cayena | El bot responde con él tal cual |
| **B** | Dato en vivo de una institución con nombre | Se muestra con su fuente y su fecha |
| **C** | Dato en vivo de terceros o de la comunidad | Se muestra con su fuente y una advertencia |
| **D** | Lo que el modelo «sabe» sin documento | **El bot no lo muestra**: va a coordinación |
| **E** | Medición propia: las pruebas y el Registro | La que más vale para decir si el bot funciona |

## Fuentes

| Id | Fuente | Nivel | Qué da | Advertencias |
|---|---|---|---|---|
| REG-01 | [Vacaciones](../documentos/reg_01_vacaciones.md) | A | Días según antigüedad y cómo se piden | Documento ficticio del kit del proyecto |
| REG-02 | [Permisos](../documentos/reg_02_permisos.md) | A | Permisos con goce de días | Las licencias médicas no las decide el bot |
| REG-03 | [Feriados: qué día se disfruta](../documentos/reg_03_feriados.md) | A | El día libre que da la empresa y qué pasa si se trabaja | **La regla de traslado es supuesto** hasta que RR. HH. la confirme (D5). No resuelve dos feriados en un mismo lunes |
| REG-04 | [Horario y atención](../documentos/reg_04_horario_oficina.md) | A | Horarios y atención de RR. HH. | — |
| REG-05 | [Solicitudes](../documentos/reg_05_solicitudes.md) | A | Pasos del formulario interno | El bot no tramita nada |
| NAGER-HOY | [Nager.Date](https://date.nager.at/), feriados de RD (código `DO`); endpoint `api/v3/NextPublicHolidays/DO` | C | `date` (fecha **oficial**, `AAAA-MM-DD`) y `localName` (nombre) de cada feriado de los próximos 12 meses. El código le agrega el día de la semana (D12) | Es un servicio comunitario, sin clave. **Da la fecha oficial, no el día que la empresa da libre** (D4). **Comprobado el 25-11-2026** desde la carpeta y **el 30-11-2026 desde Apps Script** (HTTP 200; antes decía «sin comprobar», ver bitácora sesión 1): las fechas vienen **sin trasladar** (Día de Reyes: 2027-01-06, miércoles). Advertencias de los datos: «Good Friday» viene en inglés (el código lo traduce, D17); «Nuestra Senora de las Mercedes» viene sin tilde; lista el **«Día de las Madres» (2027-05-28)**, que no aparece en ningún documento de la empresa: **confirmar con RR. HH.** si se da libre |
| REG-06 · REG-07 | [Feriados en el mismo lunes](../documentos/reg_06_feriados_mismo_lunes_borrador.md) · [Día compensatorio](../documentos/reg_07_dia_compensatorio_borrador.md) | — | Propuestas para completar REG-03 | **Borradores del agente, por revisar.** No son nivel A ni se cargan a la hoja hasta que los revises y RR. HH. los confirme |
| — | Lo que el modelo sepa de feriados o de leyes laborales | D | — | No se usa: sin documento, va a coordinación |
| — | Pruebas y Registro | E | [10 pruebas](../../pruebas/pruebas_logistica_cayena.md) y el [Registro exportado](../../datos/registro_logistica_cayena.csv) | **V1 y V2 corridas el 30-11-2026: 28 de 29 cada una** (las dos fallan en P03-2, dos feriados en el mismo lunes). Modelo `gemini-3.5-flash-lite`. En la página, las fuentes se muestran como etiquetas (D22) |
