---
titulo: "Bitácora: Asistente interno de Logística Cayena"
fecha_inicio: 2026-11-23
---

# Bitácora: Asistente interno de Logística Cayena

> Registro de las sesiones, con la más reciente arriba. El estado está en [ESTADO.md](ESTADO.md) y las decisiones en el [documento](documento_logistica_cayena.md).

## 2026-11-30 · Sesión 6: diagnóstico, plan de reforma y sistema de agentes

**Pedido:**
- «Desarrolla un plan completo para reformar este proyecto y ver qué tengo y qué no para mejorarlo; guárdalo en esta carpeta».
- Más tarde, a mitad de la sesión: «necesito un sistema de agentes enfocado en dividirse las responsabilidades de desarrollo (front-end, back-end, QA, etc.)».

**Qué se hizo** (bloque A del plan, aprobado por el usuario; no se tocó el chatbot):
- **Diagnóstico, solo leyendo:** la carpeta, la guía, el tema y la lista del ZIP de ejemplo.
  - La estructura ya coincide con el ejemplo: **no hace falta reestructurar**.
  - Lo que falta son los requisitos abiertos del proyecto final: 2 documentos propios, `reflexion.md`, el repositorio privado, la decisión sobre P03-2 y el guion de la defensa.
- **[plan_reforma_logistica_cayena.md](plan_reforma_logistica_cayena.md):** qué hay, qué falta, 13 bloques (del 0 al 12) con sus roles y la lista final por criterio de la guía.
- **Sistema de agentes (D25):**
  - 5 agentes en `.claude/agents/`: `contenido`, `backend`, `frontend`, `qa` y `medicion`.
  - Una sección «Roles» en `AGENTS.md`, con un dueño por archivo; la sesión principal es el orquestador.
  - Los nombres son de una sola palabra, así que cumplen `snake_case` y el formato de Claude Code.
- **ESTADO**, con «EMPEZAR AQUÍ» en el orden de los bloques. **HOME**, con el plan y los agentes en el mapa. **Documento**, con D25 y un enlace al plan en los pendientes.

**Qué se encontró revisando:**
- `prompt.md` tiene **3 rutas absolutas con el usuario de Windows**: no debe ir así al repositorio (bloque 8).
- La prueba local solo carga `reg_0[1-5]`, así que no vería REG-06 ni REG-07 (bloque 3).
- V2 dice «REG-01 a REG-05» y manda SIN_FUENTE cuando dos feriados caen en el mismo lunes, que es justo lo que resuelve REG-06. **Cargar documentos propios obliga a una V3.**
- El notebook no guarda las salidas.
- «Estoy enfermo» no es palabra de persona, aunque REG-02 dice que la salud la atiende una persona. Para atraparlo no sirve `salud`: también atrapa «saludos».

**Qué se comprobó:**
- **Pruebas locales antes de empezar:** 75 de 75, con `ELECTRON_RUN_AS_NODE=1 "$LOCALAPPDATA/…/Code.exe"`. Esa forma no lleva el usuario de Windows y es la que usan los agentes.
- **Script de verificación** (en la carpeta temporal, fuera del proyecto), sobre los 11 archivos nuevos o editados:
  - Los 5 agentes tienen frontmatter válido, con `name` igual al nombre del archivo y nombres sin repetir.
  - 68 enlaces y anclas, todos existen.
  - Ni clave, ni cédulas, ni teléfonos, ni correos, ni rutas con usuario.
- **Pasada por todo el proyecto** (38 archivos, sin `insumos/`):
  - Solo salen las 3 rutas de `prompt.md`, que ya se conocían.
  - También salen los datos ficticios de `prueba_local_code_gs.js` (todo ceros, `ejemplo.invalid`). Quedaron anotados como permitidos en `qa.md`, para que QA no dé falsas alarmas.
- **`insumos/`:** sin cambios (fechas del 16, 24 y 25-11-2026).
- **Prueba de humo del sistema:**
  - En esta sesión el tipo `qa` **no se cargó** («Agent type 'qa' not found»): los agentes creados a mitad de sesión aparecen en la sesión siguiente.
  - Se hizo una **prueba sustituta:** un agente general leyó `.claude/agents/qa.md` y actuó como ese rol, con un pedido de 5 campos.
  - Resultado: **pasa**. Corrió las pruebas locales (**75 de 75**, código de salida 0), listó sus archivos según la tabla de «Roles» y no modificó nada (lo comprobó por las horas de modificación).
  - **Falta** probar que el tipo `qa` se carga solo en una sesión nueva.

**Lo que encontró QA en la prueba de humo, y cómo se resolvió:**
- **`AGENTS.md` se contradecía.** La regla general decía «actualiza ESTADO y la bitácora», mientras que «Roles» dice que eso solo lo hace el orquestador. Se corrigió: ahora la regla dice «el orquestador».
- **`AGENTS.md` no traía la excepción de `.claude/` (D25).** Se agregó a la regla de `snake_case`.
- **`qa.md` tenía huecos.** No decía dónde se anota el «N de N» (va en el informe), cómo ver los cambios sin git (por horas de modificación o hashes, hasta el bloque 1) ni que el comando es de Git Bash. Se completó; lo de Git Bash, también en `backend.md` y `frontend.md`.
- **`qa.md` cambió mientras QA trabajaba,** porque el agente lo editó durante la prueba. No afectó lo probado. Se agregó una regla en «Roles»: el archivo de un rol no se edita mientras ese rol trabaja.
- **Para decidir (usuario):** QA es dueño de las pruebas y también las corre, así que nadie revisa sus cambios. Queda en ESTADO como pendiente, con una recomendación.

**Errores del agente encontrados verificando:**
- **El primer borrador del plan estaba mal.** Proponía correr la V2 con REG-06/07 cargados como control de regresión. Al leer `validarRespuesta` y la V2 se vio que no sería V2: hay que cambiar la lista de documentos y la regla del choque. Se corrigió antes de aprobar el plan.
- **La auditoría se encontraba a sí misma.** Las 4 primeras letras de las claves de AI Studio y los números de prueba estaban escritos tal cual en `qa.md` y en el plan. Así, cada auditoría futura habría dado coincidencias falsas. Se corrigió:
  - el plan ya no los escribe;
  - `qa.md` usa expresiones completas (la de la clave escrita `AI[z]a…`) y describe con palabras los datos ficticios permitidos.

  La búsqueda simple de las 4 letras da 0 archivos fuera de `insumos/`.
- **El propio script de verificación tenía dos fallos:** un heredoc rompió sus barras invertidas, y `.lstrip("./")` le quitaba el punto a `.claude`. Se reescribió y se volvió a correr.

**Qué sigue:** bloque 0 del plan (ver ESTADO).

**Pedido:** «Verifica que la documentación esté al día».

**Qué se revisó:**
- Se buscaron en todos los `.md` y en el notebook textos viejos: el nombre anterior, el modelo anterior, cifras superadas («58 de 58», «60 de 60», «41 filas»), «sin correr», «V2 pendiente».
- Las menciones con fecha en la bitácora, el registro del montaje y las decisiones son **historia** y se dejaron como están.

**Qué estaba desactualizado y se corrigió:**
- `HOME.md`: las instrucciones decían solo V1 y «borrador de nombre»; datos decía «con la V1»; el notebook decía «se llena en la Clase 7».
- `entregables/LEEME.md`: decía que faltaba montar.
- `pruebas/LEEME.md`: decía «sin correr».
- `montaje`: decía «hoy son 60 de 60», y en la tabla de la hoja decía que B1 es siempre `V1`.
- `documento` §4: el diagrama no mostraba las etiquetas de fuente ni lo que guarda el Registro.

**Evidencia que faltaba:** el script de pruebas locales solo estaba en una carpeta temporal, que ya se había borrado una vez.
- Se movió a `entregables/prueba_local_code_gs.js`, con su archivo de datos `prueba_local_nager.json`.
- Se agregaron 3 comprobaciones (texto de acoso, sintaxis de `Index.html`, sin `innerHTML`).
- Corrido desde la carpeta del proyecto: **75 de 75**.

**Qué se comprobó:**
- `Code.gs` e `Index.html` locales siguen con los mismos hashes que la versión 3 de Apps Script (2991091538 y 1501996953).
- Auditoría de enlaces, nombres y clave: ver abajo.

**Relevo:** la conversación es muy larga, así que se dejó [relevo/pedido_cierre_proyecto.md](relevo/pedido_cierre_proyecto.md) para seguir en un chat nuevo.

## 2026-11-30 · Sesión 4: fuentes como etiqueta, V2 y diseño nuevo

**Pedido** (resumen): las respuestas no deben mostrar `[REG-05]` al final; el tono debe sonar natural y no robótico; rediseñar la página en azul y gris, con bordes redondos, flotante, amigable y moderna.

**Decisiones que tomó el usuario** (las preguntó el agente):
- Fuentes como **etiqueta discreta**, no ocultas del todo, porque la guía exige decir la fuente (D22).
- V2 = **tono más las 2 correcciones** de V1 (D23).
- **Tarjeta flotante centrada** (D24).

**Qué se hizo:**
- **`Code.gs`:**
  - `responder` devuelve el texto sin corchetes, las fuentes con su título y el texto con citas para el historial.
  - Funciones nuevas `quitarCitas` y `titulosFuentes`.
  - Textos fijos de persona y coordinación más cálidos (siguen diciendo «lo atiende una persona» y «lo pasé a coordinación»). En acoso, la empatía va primero.
- **`Index.html`:** reescrito con el diseño nuevo.
- **V2** escrita en `instrucciones_bot.md` y cargada en A1/B1 con un script temporal (después se borró).
- Implementación: versiones 2 y 3.
- 10 pruebas con V2, Registro exportado, notebook con conclusiones.

**Qué se comprobó (con evidencia):**
- **Pruebas locales: 72 de 72.** Sintaxis de `Index.html` sin errores.
- **Código en el editor:** hashes iguales a los locales, también después de recargar.
- **V2: 28 de 29**, igual que V1 (el notebook lo dice: «aciertan y fallan en los mismos turnos»).
  - Contenido revisado a mano: fechas ✅, choque de feriados detectado ✅ pero respondido con REG-03, «goce de sueldo» ⚠️ en 3 turnos, «¡Hola!» repetido ⚠️.
- **Registro local:** idéntico a la hoja (hash), 80 filas. Sin cédula ni mensajes de persona.
- **Página:** etiquetas de fuente, de persona y de coordinación visibles; avatar alineado; sugerencias funcionando.

**Lo que NO se comprobó:**
- La página en un celular de verdad (solo el diseño adaptable por CSS).
- Los correos de esta sesión, en la bandeja del usuario.

**Errores encontrados verificando:**
- **El editor tenía el código original:** otra pestaña lo había guardado encima. Se detectó al comparar el hash antes de subir. Sin esa comprobación, la versión 2 habría salido con el código viejo.
- **La página publicada mostraba el diseño viejo:** era la caché del navegador, se confirmó con otra URL. No era un error del despliegue.
- **El agente escribió «82 filas» en el montaje; eran 80.** Se corrigió al contar con `csv`.

**Qué sigue:** ver ESTADO (P03-2, V3 opcional, documentos propios, reflexión).

## 2026-11-30 · Sesión 3: montar el chatbot, probarlo y correr V1

**Pedido** (resumen):

```
Tarea:            el bot se llama «Oni»; verificar qué partes del montaje están
                  hechas, terminar lo que falte, montar el frontend, probar el
                  chatbot y documentar todo en .md.
Para qué:         tener el chatbot funcionando (Tarea 2) y la línea base V1 (Clase 7).
Dónde mirar:      el proyecto de Apps Script del usuario, ESTADO.md y entregables/.
Listo cuando:     el «Listo cuando» del documento pasa desde la URL; las 10 pruebas
                  corridas con V1; todo documentado.
Fuera de alcance: escribir la clave (la pone el usuario); aceptar los permisos de
                  Google por el usuario; abrir el acceso a la URL; leer su correo.
```

**Qué se hizo:**
- **«Oni» (D18):** en las instrucciones V1, en `Index.html` y en la documentación.
- **Revisión del proyecto de Apps Script:**
  - Unido a la hoja, con la zona horaria correcta.
  - El código era igual al de `entregables/`, salvo 2 líneas de comentario.
  - Sin propiedades y sin pestañas.
- **Carga de la hoja con un script temporal generado desde `Atlas/` (D19):** 4 pestañas, V1 en A1, 5 documentos y 9 palabras de persona. Después se borró.
- **Cambios en el código por lo que pasó al montar (D20):**
  - Lista de modelos de respaldo.
  - El modelo principal pasa a `gemini-3.5-flash-lite`.
  - El Registro anota el modelo.
- **Implementación** como aplicación web con acceso «solo yo» (D21).
- **Las 10 pruebas V1** corridas desde la página.
- **Registro exportado** a `datos/` y notebook corrido.

**Qué se comprobó (con evidencia):**
- **Propiedades:** se leyeron solo los nombres, con los valores ocultos. La primera vez estaban invertidas (la clave en «Property»); el usuario las corrigió.
- `probarFeriados` ✅.
- `probarUnaPregunta`:
  - ❌ 404 → se listaron los modelos de la clave y se probaron 5 → ❌ 503 con `gemini-3.5-flash` → ✅ con respaldo: «14 días laborables [REG-01]».
- `probarListoCuando`:
  - ✅ las 4 salidas, pero el turno 2 tardó más de 4 minutos.
  - Después del cambio de modelo, ✅ en 10 segundos.
- **Página:** «Listo cuando» (P01) ✅ y P02–P10. **V1: 28 de 29** (respondida 20/20, coordinación 4/5, persona 4/4), contado por el notebook sobre el CSV.
- **CSV exportado:** idéntico a la hoja (hash). Sin cédula (1 `[DATO OCULTO]`) y sin ningún mensaje de persona.
- **Pruebas locales del código:** 60 de 60. El código de Apps Script es idéntico al local (hash).

**Lo que NO se comprobó:**
- Que llegaron los correos: el agente no lee el correo del usuario.
- Si la clave en las propiedades es nueva o la que se pegó en el chat.

**Correcciones:**
- D15 → D20: el modelo por defecto ya no existía.
- En el chat, el agente dijo «3 correos» después del primer `probarListoCuando` repetido; eran 2. El total del día son 6 turnos de persona (corregido en las pruebas).
- La clave se pegó en el chat. El agente no la usó ni la escribió en ningún archivo, y recomendó revocarla.

**Errores del agente encontrados verificando:**
- El modelo por defecto que eligió el 25-11 (`gemini-2.5-flash`, D15) ya no existía. Se detectó por el motivo `404` que el propio código deja en el Registro.
- El primer reintento (1 vez, mismo modelo) no servía con la saturación. Se vio en el Registro (`503`) y en la pestaña de ejecuciones (un turno de más de 4 minutos).

**Qué sigue:** documentos propios, V2 y medición (ver ESTADO).

## 2026-11-25 · Sesión 2: reestructurar la carpeta y escribir el chatbot

**Pedido** (resumen de `prompt.md` y de las respuestas al plan):

```
Tarea:            reestructurar la carpeta según la guía y el ejemplo, renombrar
                  a snake_case, reducir CLAUDE.md, escribir el código del chatbot
                  con su documentación, las 10 pruebas, el notebook y borradores
                  marcados de lo que la guía pide que sea mío.
Para qué:         dejar todo listo para montar el chatbot (Tarea 2) y medir (Clase 7).
Dónde mirar:      insumos/ (guía, tema, ZIP del ejemplo), ESTADO.md y el documento.
Listo cuando:     la carpeta coincide con el ejemplo; cada entregable que se puede
                  hacer sin Apps Script existe con contenido; no hay enlaces rotos.
Fuera de alcance: modificar insumos/; publicar o enviar nada; la clave; escribir
                  la reflexión o decidir por mí el nombre del bot.
```

**Qué se hizo:**
- **Análisis:**
  - Se leyeron la guía, el tema y el ZIP del ejemplo. La carpeta ya tenía la estructura del ejemplo, archivo por archivo, así que no hubo que mover carpetas.
  - Algunas celdas de `guia.docx` vienen cortadas en el propio archivo; donde faltó texto, se siguió el ejemplo.
- **Nombres (D10):** `REG-0x_*.md` → `reg_0x_*.md`, con los enlaces corregidos. El código de cita `[REG-0x]` no cambió.
- **`CLAUDE.md` (D11):** volvió a ser solo `@AGENTS.md`. Tres reglas pasaron a `AGENTS.md`: `insumos/` solo de lectura, `snake_case` en lo nuevo, no inventar datos.
- **Código:** `entregables/Code.gs`, `Index.html`, `montaje_logistica_cayena.md` y `documentacion_codigo_logistica_cayena.md`.
- **Pruebas y medición:**
  - `pruebas/pruebas_logistica_cayena.md`: 10 conversaciones, 29 turnos.
  - `notebooks/01_medicion.ipynb`.
- **Borradores marcados:** REG-06, REG-07, y el nombre y tono del bot.
- **Decisiones:** D10 a D17.

**Qué se comprobó:**
- **Nager.Date respondió** (HTTP 200) con `…/NextPublicHolidays/DO` y `…/PublicHolidays/2027/DO`.
  - Los campos `date` y `localName` existen. Las fechas vienen **sin trasladar**.
  - «Good Friday» viene en inglés, y aparece un «Día de las Madres» (28-05-2027) que no está en los documentos.
- **Días de la semana**, comprobados con Python: Reyes 06-01-2027 miércoles; Altagracia 21-01-2027 jueves; Duarte 26-01-2027 martes; Trabajador 01-05-2027 sábado.
  - Con REG-03, Altagracia y Duarte caen **los dos en el lunes 25-01-2027**: es el caso que REG-03 no resuelve (prueba P03).
- **`Code.gs`, fuera de Google:** se usó el motor de JavaScript de VS Code, con la hoja, las propiedades, el correo, Nager.Date (con su respuesta real) y Gemini simulados.
  - **58 de 58 comprobaciones correctas**:
    - Las palabras de persona.
    - El ocultado de la cédula.
    - Las reglas de validación.
    - Los 4 turnos del «Listo cuando»: 3 llamadas a Gemini, 1 correo y 4 filas en el Registro.
    - Los errores por falta de clave, de API o de correo.
  - La sintaxis del JavaScript de `Index.html` no da errores.
- **Notebook:** se corrió sin Registro (avisa que falta el CSV) y con un Registro **ficticio** en una carpeta temporal.
  - Contó 29 turnos (20 respondidas, 5 de coordinación y 4 de persona) y los cambios entre V1 y V2 que se esperaban.
  - El Registro ficticio no se guardó en el proyecto.

**Lo que NO se comprobó:**
- Nada se ejecutó en Apps Script ni con la API real de Gemini, y no se envió ningún correo.
- No se sabe si `gemini-2.5-flash` sigue disponible (D15).
- No se sabe cómo responde el modelo con las instrucciones V1.

**Correcciones:**
- `ESTADO.md` y `notebooks/LEEME.md` decían que ya había un esqueleto de `01_medicion.ipynb`, pero no existía. Ahora sí existe.
- `CLAUDE.md` no cumplía D1 (ver D11).
- En `fuentes.md`, NAGER-HOY pasó de «sin comprobar» a «comprobado el 25-11-2026».
- En el código, `armarContenidos` saltaba a ciegas la respuesta siguiente a un tema de persona. Ahora solo la salta si de verdad es del bot, y el historial nunca empieza con un turno del bot.

**Qué sigue:** revisar los borradores, montar el chatbot y pasar el «Listo cuando» (ver ESTADO).

## 2026-11-23 · Sesión 1: armar la carpeta (Tarea 1)

**Pedido:**

```
Tarea:            armar la carpeta del proyecto con el molde del módulo:
                  HOME, ESTADO, documento, bitácora, AGENTS.md, fuentes,
                  5 documentos del reglamento, instrucciones del bot y temas de persona.
Para qué:         dejar listo todo lo que el agente necesita para construir
                  el chatbot en la Clase 5, sin escribir código todavía.
Dónde mirar:      la guía del proyecto final y el encargo de Logística Cayena.
Listo cuando:     los 4 turnos del «Listo cuando» se pueden responder con los
                  documentos y los feriados, y ninguna pregunta normal cae
                  en «persona» por error.
Fuera de alcance: código, la hoja de Google y la clave. Ningún dato personal.
```

**Qué se hizo:**
- La carpeta con el molde, el encargo, el «Listo cuando» de 4 turnos, el «Fuera de alcance» y 9 decisiones.
- 5 documentos (REG-01 a REG-05), las instrucciones V1 del bot («Cayo») y 9 palabras de persona.
- La trampa de los feriados quedó escrita en REG-03, en las instrucciones V1 y en la decisión D4.

**Qué se comprobó:**
- **Choque de palabras:** 18 mensajes contra las 9 palabras de persona; los 18 salieron como se esperaba. Los de persona cayeron: «Mi supervisor me está acosando», «Me despidieron ayer», «QUIERO UN AUMENTO», «Necesito una LICENCIA MÉDICA», «¿Cuánto es mi salario en vacaciones?» y otros. Las preguntas normales no cayeron, incluidas «¿Aumentan los días de vacaciones con los años?», «¿Hay despedida de fin de año?», «¿Cuántos días me dan por licencia de matrimonio?», «¿Me pagan el feriado si trabajo?» y «Estoy acostumbrado al horario de almacén». «¿Hay fiesta de Navidad?» pasa a la IA, y ahí debería salir «coordinación» porque no está en los documentos.
- **Nager.Date NO se pudo comprobar.** Desde donde se armó la carpeta, la llamada a la API volvió vacía y la lectura directa de la dirección no se permitió. No se probó por otro camino. Por eso la fuente NAGER-HOY dice «sin comprobar» y los campos `date` y `localName` son los esperados, no los vistos. Se prueba en la Clase 5 desde Apps Script.
- **Lo que se encontró:** hoy (23-11-2026) el próximo feriado es el 25 de diciembre, que REG-03 deja en su fecha, así que el turno 1 no muestra la trampa. Para probarla hace falta una prueba con un feriado entre martes y viernes (por ejemplo, el 6-ene-2027, miércoles → lunes 4-ene-2027). Está anotada en `pruebas/`.

**Correcciones:**
- Se dejó «licencia» sola fuera de las palabras de persona antes de escribirla, para que «licencia de matrimonio» la responda el bot (D8).
- Se usó la raíz `acosa` y no `acos`, porque «acostumbrado» contiene `acos` (D7).

**Límites de lo hecho:**
- La regla de traslado de REG-03 es un supuesto mío (D5); los 5 documentos son ficticios del kit. Falta que los reemplaces o añadas al menos 2 propios.
- Los feriados que coinciden en un mismo lunes no están resueltos y el bot debe responder «coordinación».

**Qué sigue:** construir el chatbot con el agente en la Clase 5 (ver ESTADO).
