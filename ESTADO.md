# ESTADO — Asistente interno de Logística Cayena

**Actualizado:** 2026-11-30 (noche) · **Este es el único «EMPEZAR AQUÍ» del proyecto.** La entrada general es [HOME.md](HOME.md).

## Dónde estamos

- **Oni está montado con la V2 y el diseño nuevo:**
  - Implementación **versión 3**, acceso **solo yo**.
  - URL: `https://script.google.com/macros/s/AKfycbz5wAx82P7AGnC2RTFAKpUThRz6HNTuaBeIv5tqwmRcLA41kFeFTfCSDK8g69fguLv9/exec`
  - El código de Apps Script es idéntico al de [entregables/](entregables/) (hash).
- **Lo que cambió hoy por la tarde:**
  - Las fuentes se ven como **etiquetas**, no como `[REG-01]` en el texto (D22).
  - Tono natural: **V2** de las instrucciones, más textos fijos más cálidos (D23).
  - **Diseño nuevo:** tarjeta flotante azul y gris (D24).
- **Medición ([notebook](notebooks/01_medicion.ipynb), [pruebas](pruebas/pruebas_logistica_cayena.md#resultado-de-v2-y-comparación-con-v1-2026-11-30)):**
  - **V1 28/29 y V2 28/29**, con el mismo fallo de salida: P03-2.
  - **Mejoró el contenido:** fechas del día que se disfruta, el choque de feriados se detecta y el tono es más natural.
  - **Problemas nuevos:** «goce de sueldo» en 3 turnos y «¡Hola!» repetido.
- **Pruebas locales del código:** 75 de 75, con [prueba_local_code_gs.js](entregables/prueba_local_code_gs.js) (antes solo existía en una carpeta temporal).
- **Agente:** Claude Code. Las reglas están en [AGENTS.md](AGENTS.md); `CLAUDE.md` solo apunta a ellas.
- **Nuevo (sesión 6):**
  - El [plan de reforma](plan_reforma_logistica_cayena.md) dice qué hay, qué falta y en qué orden se cierra el proyecto.
  - Hay un **sistema de agentes por rol** (D25). La sesión principal orquesta. Los roles `contenido`, `backend`, `frontend`, `qa` y `medicion` están en [.claude/agents/](.claude/agents/), y la tabla de quién es dueño de qué, en [AGENTS.md § Roles](AGENTS.md#roles).
  - No se tocó el chatbot: las pruebas locales siguen en 75 de 75.
  - **Prueba de humo:** pasó con una prueba sustituta, en la que un agente general siguió `qa.md` y dio 75 de 75. Los agentes nuevos se cargan **a partir de la próxima sesión**. Al abrirla, comprueba que `qa` aparece como tipo de agente.

## EMPEZAR AQUÍ — Cerrar el proyecto final

Sigue los [bloques del plan](plan_reforma_logistica_cayena.md#4-bloques) en este orden, uno a la vez y con tu aprobación. En cada bloque, el orquestador propone qué hace cada rol.

1. **Bloque 0, seguridad (tú):**
   - Cierra cualquier otra pestaña del editor de Apps Script: una pestaña vieja ya pisó el código una vez.
   - Si la clave de las propiedades es la que se pegó en el chat, revócala y pon una nueva.
2. **Bloque 1, repositorio local:** `git init` y `.gitignore`, sin subir nada. Tú decides si `insumos/` entra.
3. **Bloque 2, P03-2 (D26):** decide cómo se cuenta en V1/V2. La recomendación es dejar 28 de 29 y explicarlo en la defensa.
4. **Bloque 3, tus 2 documentos:** reescribe con tus palabras los [borradores](Atlas/documentos/) REG-06 y REG-07, o escribe otros dos.
5. **Bloque 4, V3:** cargar los documentos propios y ajustar las instrucciones. Se mide igual que la V2.
6. **Bloques 7 a 10:**
   - el notebook con sus salidas;
   - el orden y la auditoría;
   - el guion de la defensa;
   - el repositorio privado.
7. **Cuando quieras:**
   - Prueba la página en el celular (bloque 6).
   - Revisa la bandeja de prueba: correos de persona sin el mensaje del empleado.
   - Escribe `reflexion.md` (bloque 11).
   - Opcional: salud → persona (bloque 5, antes del 4).
8. **Al cerrar:** actualiza este ESTADO y la bitácora (bloque 12).

## Pendiente

- Confirmar con RR. HH. la regla de traslado (D5) y si el «Día de las Madres» se da libre. Como la organización es ficticia, lo decides tú y se anota como decisión.
- La fecha de la Clase 8 (está en Moodle).
- **Decidir quién revisa los cambios de QA.** QA es dueño de las pruebas y también las corre, así que hoy nadie revisa sus cambios. La recomendación:
  - Las salidas esperadas nuevas de `pruebas/` las apruebas **tú** antes de correrlas, porque la guía habla de «tus 10 pruebas».
  - Los cambios en `prueba_local_code_gs.js` los revisa el orquestador con `git diff`.
- **Tú, no el agente:** el repositorio privado de GitHub y la decisión de abrir la URL más allá de «solo yo».
