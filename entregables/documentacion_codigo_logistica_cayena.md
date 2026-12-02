---
titulo: "Documentación del código: asistente interno de Logística Cayena"
actualizado: 2026-11-30
archivos: [Code.gs, Index.html]
---

# Documentación del código

> Qué hace cada parte de [Code.gs](Code.gs) y de [Index.html](Index.html), y por qué. Cómo se monta está en [montaje_logistica_cayena.md](montaje_logistica_cayena.md). Las decisiones (D1, D2…) están en el [documento](../documento_logistica_cayena.md#5-decisiones).

## 1. Recorrido de un mensaje

```
Index.html                          Code.gs · responder()
──────────                          ─────────────────────
el empleado escribe ──────────────► 1. recorta a 1000 caracteres
  + historial (últimos 6 turnos)    2. ocultarDatosPersonales()  → cédula, teléfono, correo = [DATO OCULTO]
  + id de conversación + turno      3. buscarTemaPersona()       → ¿palabra de «Decisiones»?
                                         │sí → avisarPersona_() (correo de prueba) → respuesta fija
                                         │     → Registro (mensaje oculto) → FIN, sin IA
                                         │no
                                         ▼
                                    4. obtenerFeriados_()        → Nager.Date (caché de 6 h) o null
                                    5. armarInstruccionSistema() → A1 + REG-xx + NAGER-HOY + fecha de hoy
                                    6. armarContenidos()         → historial limpio + mensaje
                                    7. llamarGemini_()           → texto del modelo
                                    8. validarRespuesta()        → respondida | coordinación
                                    9. registrar_()              → una fila en «Registro» (CON las citas)
                                   10. quitarCitas() + titulosFuentes() → texto sin corchetes + etiquetas (D22)
muestra la respuesta + etiquetas ◄─
  (si no es «persona», guarda en el
   historial el texto CON citas)
```

## 2. Las tres salidas

| Salida | Cuándo | Qué ve el empleado | ¿Llama a Gemini? | ¿Correo? |
|---|---|---|---|---|
| `persona` | El mensaje contiene una palabra de «Decisiones» (sin mayúsculas ni tildes, por raíz) | «Este tema lo atiende directamente una persona de RR. HH., y ya les avisé…» + horario de RR. HH. Si es acoso, empieza con «Lamento que estés pasando por esto» y termina pidiendo que no comparta detalles por el chat. Etiquetas: «👤 Lo atiende una persona de RR. HH.» y «📄 Horario y atención de RR. HH.» | **No** (D6) | Sí, a `CORREO_RRHH_PRUEBA`, solo con el tema, la hora y el id |
| `coordinacion` | El modelo responde `SIN_FUENTE`, no cita una fuente conocida, cita una que no existe, cita `[NAGER-HOY]` sin `[REG-03]`, cita `[NAGER-HOY]` sin que la API haya respondido, o hubo un error | «Eso no lo tengo en el reglamento, así que lo pasé a coordinación para que te respondan. ¿Te ayudo con algo más…?» y la etiqueta «📨 Enviado a coordinación» (D23) | Sí | No |
| `respondida` | El modelo cita al menos una fuente conocida y pasa todas las reglas de arriba | El texto del modelo **sin los corchetes**, y debajo una etiqueta por fuente con su título («📄 Vacaciones», «📅 Feriados oficiales (Nager.Date)») (D22) | Sí | No |

**Lo dudoso no se muestra:** si la respuesta no pasa `validarRespuesta()`, el empleado nunca ve el texto del modelo. El motivo queda en la columna `motivo` del Registro.

## 3. Funciones de `Code.gs`

### Entrada

| Función | Qué hace |
|---|---|
| `doGet()` | Sirve `Index.html` como página web, con la etiqueta *viewport* para el celular |
| `responder(mensaje, historial, idConversacion, turno)` | El flujo completo de la sección 1. La llama la página con `google.script.run`. Devuelve `{texto, decision, fuentes, textoHistorial}`: `texto` sin corchetes, para mostrar; `fuentes` = `[{id, titulo}]`, para las etiquetas; `textoHistorial` con las citas, para el historial que vuelve a Gemini, así el modelo sigue citando (D22) |

### Funciones puras (no usan servicios de Google; están probadas fuera de Google)

| Función | Qué hace | Decisión |
|---|---|---|
| `normalizar(texto)` | Minúsculas y sin tildes: «LICENCIA MÉDICA» → «licencia medica» | D7 |
| `ocultarDatosPersonales(texto)` | Cambia por `[DATO OCULTO]` las cédulas (`000-0000000-0` u 11 dígitos), los teléfonos de RD (809/829/849) y los correos | D14 |
| `buscarTemaPersona(texto, palabras)` | Devuelve la primera palabra de «Decisiones» que aparece dentro del mensaje, o `''` | D6, D7 |
| `esAcoso(palabra)` | `true` para `acoso` y `acosa`: el bot pide que no se cuenten detalles | — |
| `diaSemana(fechaIso)` | Día de la semana en español de `AAAA-MM-DD`, calculado en UTC para que la zona horaria no lo mueva | D12 |
| `formatearFeriados(lista)` | Convierte la respuesta de Nager.Date en líneas `- 2027-01-06 (miércoles): Día de Reyes`. Traduce «Good Friday» → «Viernes Santo» | D12, D17 |
| `armarInstruccionSistema(...)` | Une el texto de A1, la fecha de hoy, los documentos `[REG-xx]` y los feriados `[NAGER-HOY]`, marcados como **fecha oficial, no día que se disfruta**. Si la API no respondió, pone «NO DISPONIBLE: no des fechas» | D4, D9 |
| `armarContenidos(historial, mensaje, palabras)` | Deja solo los últimos 6 turnos, oculta los datos personales de los turnos viejos, quita los turnos de persona y se asegura de que empiece el usuario | D3, D14 |
| `validarRespuesta(texto, documentos, hayFeriados)` | Decide si se muestra la respuesta o va a coordinación (reglas de la sección 2) | D4, D9, D13 |
| `quitarCitas(texto)` | Quita `[REG-01]`, `[NAGER-HOY]`… del texto que se muestra y arregla los espacios y puntos que quedan («…anticipación [REG-02]. [REG-05]» → «…anticipación.»). Respeta los «...» | D22 |
| `titulosFuentes(ids, documentos)` | `['REG-01', 'NAGER-HOY']` → `[{id:'REG-01', titulo:'Vacaciones'}, {id:'NAGER-HOY', titulo:'Feriados oficiales (Nager.Date)'}]`. El título de los REG-xx sale de la columna B de «Documentos» | D22 |

### Servicios de Google

| Función | Servicio | Qué hace |
|---|---|---|
| `llamarGemini_(sistema, contenidos)` | `UrlFetchApp`, `PropertiesService` | `POST` a `generateContent` con temperatura 0.2. La clave sale de `GEMINI_API_KEY` y va en la cabecera `x-goog-api-key`, no en la URL. Prueba los modelos en orden: `GEMINI_MODEL` (o `gemini-3.5-flash-lite`), luego `gemini-3.5-flash` y `gemini-flash-latest`. Pasa al siguiente solo si el actual responde 503 o 429; con otro error se detiene. Ignora las partes de razonamiento (`thought`). Devuelve `{texto, modelo, intentos}` (D20) |
| `obtenerFeriados_()` | `UrlFetchApp`, `CacheService` | `GET` a `https://date.nager.at/api/v3/NextPublicHolidays/DO`. Guarda el resultado 6 horas. Si falla, devuelve `null` |
| `avisarPersona_(palabra, id)` | `MailApp`, `PropertiesService` | Manda el correo **solo** a `CORREO_RRHH_PRUEBA`. No copia el mensaje del empleado |
| `leerInstrucciones_`, `leerVersion_`, `leerDocumentos_`, `leerPalabrasPersona_` | `SpreadsheetApp` | Leen A1 y B1 de «Instrucciones», las filas de «Documentos» y la columna A de «Decisiones» |
| `registrar_(hoja, valores)` | `SpreadsheetApp` | Agrega una fila a «Registro» con la fecha y hora de Santo Domingo |

### Para el montaje y las pruebas (se ejecutan desde el editor)

| Función | Qué hace |
|---|---|
| `configurarHoja()` | Crea las 4 pestañas con sus encabezados; no borra nada |
| `probarFeriados()` | Muestra lo que el bot recibe de Nager.Date |
| `probarUnaPregunta()` | Primer bloque: una pregunta sin historial (14 días con [REG-01]) |
| `probarListoCuando()` | Los 4 turnos del «Listo cuando» en una conversación |

## 4. La hoja

| Pestaña | Estructura |
|---|---|
| Instrucciones | **A1** el texto de las instrucciones; **B1** la versión (`V1`, `V2`), que se copia en cada fila del Registro |
| Documentos | Fila 1 encabezados (`id`, `titulo`, `texto`); una fila por documento |
| Decisiones | Fila 1 encabezados (`palabra`, `por_que`); una palabra por fila |
| Registro | `fecha`, `id_conversacion`, `version`, `turno`, `mensaje`, `respuesta`, `decision`, `fuentes`, `motivo` |

En el Registro, `mensaje` ya viene con los datos personales ocultos. En los temas de persona dice `[oculto: tema de persona]` y la palabra detectada queda en `motivo`. En los turnos que pasan por Gemini, `motivo` dice qué modelo respondió y cuáles fallaron antes, por ejemplo `SIN_FUENTE | modelo: gemini-3.5-flash-lite` o `modelo: gemini-3.5-flash (antes: gemini-3.5-flash-lite 503)`. Así se sabe si V1 y V2 se midieron con el mismo modelo.

## 5. `Index.html`

| Parte | Qué hace |
|---|---|
| `NOMBRE_BOT` | El nombre que se muestra: «Oni» (D18). Si cambias el nombre, cámbialo también en las instrucciones |
| `historial` | Los turnos de la conversación. Vive solo en la página y se recorta a 6 turnos (D3). Los turnos de persona no entran (D14) |
| `idConversacion` | Un id al azar por pestaña. Con `?prueba=P01` en la URL empieza por `P01-` (D16) |
| `mostrarUsuario()`, `mostrarBot()` | Pintan los mensajes con `textContent`, nunca con `innerHTML`, para que el texto no se ejecute como HTML. `mostrarBot` agrega las etiquetas: la salida (persona o coordinación) y una por fuente; al pasar el ratón muestra el id (`Fuente: REG-01`) (D22) |
| `mostrarEscribiendo()` | Tres puntos animados mientras responde el servidor |
| `SUGERENCIAS` | 4 preguntas de ejemplo que se muestran al abrir y desaparecen al primer mensaje |
| `enviar()` | `google.script.run.responder(...)`. Bloquea el botón mientras espera. Guarda en el historial `textoHistorial` (con citas). Si falla, dice «Uy, no pude responder en este momento…» |
| Estilo (D24) | Tarjeta flotante centrada (máx. 760 px) sobre un fondo degradado gris y azul, cabecera azul con avatar y «En línea», burbujas redondeadas (azul para el empleado, blanco para Oni; ámbar en persona, lila en coordinación), caja de texto redondeada que crece y botón de enviar redondo. En el celular (≤ 600 px) ocupa toda la pantalla. Respeta «reducir movimiento». Sin librerías ni fuentes externas |

## 6. Cómo se probó (25-11-2026)

Desde aquí no se puede ejecutar Apps Script, así que el código se probó **fuera de Google**:

- Se cargó `Code.gs` en el motor de JavaScript que trae VS Code (sin instalar nada).
- Se simularon `SpreadsheetApp`, `PropertiesService`, `CacheService`, `MailApp`, `UrlFetchApp` y `Utilities`.
- Gemini se simuló con respuestas fijas. Nager.Date se simuló con su **respuesta real**, descargada el mismo día.
- Las palabras de persona se leyeron de [decisiones_persona.md](../Atlas/decisiones_persona.md) y los documentos, de `Atlas/documentos/`.

**Resultado: 58 de 58 comprobaciones correctas.** Entre ellas:

- Las 9 palabras de persona contra 17 mensajes, incluidos los falsos positivos («aumentan», «despedida», «licencia de matrimonio», «acostumbrado»).
- Los días de la semana de los feriados de las pruebas.
- Las reglas de `validarRespuesta`.
- El recorte del historial.
- Los 4 turnos del «Listo cuando»: 3 llamadas a Gemini, no 4; 1 correo sin el mensaje; 4 filas con el mismo id.
- Que la cédula no llegue a Gemini ni al Registro.
- Los errores por falta de clave, de API o de correo.

**Lo que esto no prueba:** que Gemini responda como se espera con las instrucciones V1, que el nombre del modelo exista, que Google acepte los permisos ni que la página funcione dentro de Apps Script. Eso se comprueba con el paso 4 del [montaje](montaje_logistica_cayena.md#4-comprobar-por-bloques-en-este-orden).

**Actualización (2026-11-30):**
- **Pruebas simuladas:** se agregaron 2 casos, el paso al modelo de respaldo con un 503 y que con un 404 no se prueban otros modelos. Ahora son **60 de 60**.
- **Pruebas reales en Apps Script y desde la página:**
  - `probarFeriados`, `probarUnaPregunta` y `probarListoCuando` salieron bien.
  - Las 10 pruebas de V1 dieron **28 de 29** turnos acertados.
  - El detalle está en el [registro del montaje](montaje_logistica_cayena.md#7-registro-del-montaje-2026-11-30).
- **Dos fallos encontrados al montar:**
  - El modelo por defecto (`gemini-2.5-flash`) ya no existía para la clave (404).
  - Un modelo saturado podía colgar la respuesta varios minutos.
  - De ahí salieron la lista de respaldo y el cambio de modelo principal (D20).

**Actualización (2026-11-30, tarde):** con las etiquetas de fuentes y los textos nuevos (D22, D23) se agregaron 12 pruebas simuladas: `quitarCitas`, `titulosFuentes` y la forma de la respuesta de `responder`. Ahora son **72 de 72**.

**Actualización (2026-11-30, verificación final):** el script de pruebas se movió de una carpeta temporal al proyecto: [prueba_local_code_gs.js](prueba_local_code_gs.js), con la respuesta real de Nager.Date en [prueba_local_nager.json](prueba_local_nager.json). Se agregaron 3 comprobaciones (texto de acoso, sintaxis de `Index.html` y que la página no use `innerHTML`). Resultado: **75 de 75**. Cómo correrlo está al principio del archivo.

## 7. Límites conocidos

- **Coincidencias por raíz:** una palabra de persona dentro de otra palabra también cuenta. Cada palabra nueva se prueba contra frases normales antes de agregarla (ver [decisiones_persona.md](../Atlas/decisiones_persona.md)).
- **Cédulas y teléfonos:** solo se reconocen los formatos de RD. Un número escrito con otro formato puede pasar.
- **La regla de REG-03 la aplica el modelo, no el código.** El código le da el día de la semana y obliga a citar REG-03, pero no calcula el día libre. Así, si RR. HH. cambia REG-03, basta con cambiar el documento.
- **Nager.Date** lista «Día de las Madres» (28-05-2027) como feriado. El código no lo filtra: está anotado en [fuentes.md](../Atlas/Fuentes/fuentes.md) como pendiente de confirmar con RR. HH.
- **Sin tiempo límite en las llamadas a Gemini:** `UrlFetchApp` no permite fijar uno. Si un modelo se queda colgado, la respuesta tarda hasta que Gemini contesta (en el montaje pasó una vez, más de 4 minutos con `gemini-3.5-flash`). Por eso el modelo principal es el que respondió rápido en las pruebas (D20).
- **Los modelos cambian:** si un día todos dan 404, hay que ver qué modelos acepta la clave en AI Studio y cambiar `GEMINI_MODEL` o `CONFIG.MODELOS_RESPALDO`.
- **Choque de feriados:** con V1, el modelo no detecta cuando dos feriados caen en el mismo lunes (prueba P03). Es un tema de las instrucciones (V2), no del código.
