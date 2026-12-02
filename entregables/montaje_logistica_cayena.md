# Cómo se monta el asistente interno de Logística Cayena

> Pasos para dejar el chatbot funcionando en una hoja de Google. Qué hace cada parte del código está en la [documentación del código](documentacion_codigo_logistica_cayena.md).
> **Estado (2026-11-30):** **montado y funcionando.** Pasa el «Listo cuando» en el editor y en la página, y las 10 pruebas V1 dan 28 de 29. La implementación es una aplicación web con acceso «Solo yo». Lo que se hizo y lo que falló está en el [registro del montaje](#7-registro-del-montaje-2026-11-30).
> Pruebas locales, fuera de Google: 58 de 58 el 25-11-2026; hoy, **75 de 75** con [prueba_local_code_gs.js](prueba_local_code_gs.js). Implementación actual: **versión 3** (V2 de las instrucciones, fuentes como etiqueta, diseño nuevo; ver la [continuación del registro](#continuación-2026-11-30-tarde-v2-fuentes-como-etiqueta-y-diseño-nuevo)).

## Lo que necesitas

- Una cuenta de Google (la hoja, Apps Script y el correo vienen con ella).
- Una clave gratis de la API de Gemini, sacada en Google AI Studio.
- Una dirección de correo **de prueba** para RR. HH. Ninguna dirección real.

No se instala nada ni se paga nada.

## 1. La hoja y el código

1. Crear una hoja de Google nueva, por ejemplo «Asistente Logística Cayena».
2. Abrir **Extensiones → Apps Script**.
3. Borrar el contenido de `Código.gs` y pegar el de [Code.gs](Code.gs).
4. Crear un archivo HTML: **+ → HTML**, con el nombre `Index` (sin `.html`). Pegar el contenido de [Index.html](Index.html).
5. En **Configuración del proyecto** (el engranaje), poner la zona horaria **(GMT-04:00) Santo Domingo**.
6. Guardar.

## 2. Las propiedades del script (la clave nunca va en el código)

En **Configuración del proyecto → Propiedades del script → Agregar propiedad**:

| Propiedad | Valor | ¿Obligatoria? |
|---|---|---|
| `GEMINI_API_KEY` | La clave de AI Studio | Sí. **Solo aquí**: nunca en el código, en el HTML ni en un chat |
| `CORREO_RRHH_PRUEBA` | La dirección de RR. HH. **de prueba** | Sí, para que salga el correo de los temas de persona. Sin ella, el bot responde igual y anota «correo no enviado» en el Registro |
| `GEMINI_MODEL` | El nombre del modelo, por ejemplo `gemini-3.5-flash-lite` | No. Si falta, se usa `gemini-3.5-flash-lite`, y si está saturado, `gemini-3.5-flash` y luego `gemini-flash-latest` (D20). `gemini-2.5-flash` **ya no sirve**: da 404 para usuarios nuevos (comprobado el 30-11-2026) |

> Los nombres van **exactamente** así, en la columna **Property**, y el valor en la columna **Value**. Si se invierten, el código no encuentra la clave (pasó en el montaje del 30-11-2026).

## 3. Las 4 pestañas

1. En el editor, elegir la función `configurarHoja` y pulsar **Ejecutar**. La primera vez Google pide permisos: revisar que sean la hoja, las conexiones externas y el envío de correo, y aceptar.
2. Se crean **Instrucciones**, **Documentos**, **Decisiones** y **Registro**, con sus encabezados. Si ya existen, no se borra nada.
3. Llenarlas desde la carpeta. En el montaje del 30-11-2026 se hizo con un script temporal (`carga_contenido.gs`, D19), generado desde `Atlas/`, que llamaba a `configurarHoja` y escribía todo; después se borró del proyecto. A mano es así:

| Pestaña | Qué va | De dónde se copia |
|---|---|---|
| Instrucciones | **A1**: el texto del bloque de código de la versión que vayas a medir (hoy está cargada la **V2**), sin las comillas de código. **B1**: su nombre (`V1`, `V2`…) | [Atlas/instrucciones_bot.md](../Atlas/instrucciones_bot.md) |
| Documentos | Una fila por documento: **A** `REG-01`, **B** el título, **C** el texto completo | [Atlas/documentos/](../Atlas/documentos/) `reg_01` a `reg_05`. **No copiar los borradores** (`reg_06`, `reg_07`) hasta que los revises |
| Decisiones | Una fila por palabra: **A** la palabra tal cual (`despid`, `acosa`, `licencia medica`…), **B** el porqué | [Atlas/decisiones_persona.md](../Atlas/decisiones_persona.md) |
| Registro | Nada: lo llena el bot | — |

## 4. Comprobar por bloques (en este orden)

Ejecutar cada función desde el editor y mirar **Ver → Registros de ejecución**.

| # | Función | Listo cuando |
|---|---|---|
| 1 | `probarFeriados` | Aparecen los próximos feriados de RD con su día de la semana; por ejemplo `2026-12-25 (viernes): Navidad` |
| 2 | `probarUnaPregunta` | «¿Cuántos días de vacaciones me tocan después de un año?» → `respondida`, 14 días laborables con `[REG-01]`, y queda una fila en «Registro» |
| 3 | `probarListoCuando` | Los 4 turnos salen `respondida`, `respondida`, `coordinacion` y `persona`; llega **un** correo a la dirección de prueba; hay 4 filas en «Registro» con el mismo id |

Si algo falla, el motivo queda en la columna `motivo` del Registro. Por ejemplo:

| Motivo | Qué significa |
|---|---|
| `error: falta la propiedad GEMINI_API_KEY` | La propiedad no existe o tiene otro nombre |
| `error: Gemini respondió gemini-… 404` | Ese modelo ya no existe o no está disponible para tu clave |
| `error: Gemini respondió gemini-… 503, …` | Todos los modelos de la lista estaban saturados; se vuelve a intentar más tarde |
| `modelo: gemini-3.5-flash (antes: gemini-3.5-flash-lite 503)` | No es un error: el principal estaba saturado y respondió el de respaldo |

## 5. Publicar la página (solo cuando lo decidas tú)

1. **Implementar → Nueva implementación → Aplicación web.**
2. *Ejecutar como:* **Yo**. *Quién tiene acceso:* **Solo yo** mientras pruebas. Ampliar el acceso es una decisión tuya, no del agente.
3. Copiar la URL que termina en `/exec` y abrirla en el celular.
4. Repetir los 4 turnos del «Listo cuando» ([documento §2](../documento_logistica_cayena.md)) en **una sola conversación**.
5. Cada vez que cambies el código: **Implementar → Gestionar implementaciones → Editar → Versión nueva**. Si no, la URL sigue mostrando la versión vieja.

## 6. Correr las pruebas (Clase 7)

- Abrir la URL con `?prueba=P01`, `?prueba=P02`… (por ejemplo `…/exec?prueba=P03`). El id de la conversación empieza entonces con el número de la prueba, y el notebook lo encuentra (D16).
- Una prueba por pestaña del navegador, con los mensajes exactos de [pruebas/pruebas_logistica_cayena.md](../pruebas/pruebas_logistica_cayena.md).
- Al terminar las 10 con **V1**: cambiar solo el texto de A1, poner `V2` en B1 y correrlas de nuevo.
- Exportar «Registro» como CSV (**Archivo → Descargar → CSV**) y guardarlo como `datos/registro_logistica_cayena.csv`. Antes, revisar que no tenga cédulas, teléfonos ni nombres.

## 7. Registro del montaje (2026-11-30)

Lo hizo el agente en el navegador (Edge con la extensión Claude), con permiso del usuario. La clave de Gemini y los permisos de Google los puso el usuario; el agente no leyó los valores de las propiedades.

| # | Paso | Quién | Resultado |
|---|---|---|---|
| 1 | Hoja «Asistente logistica cayena» con el proyecto de Apps Script unido a ella; `Code.gs` e `Index.html` pegados; zona horaria Santo Domingo | Usuario (antes de la sesión) | Comprobado: el código era igual al de `entregables/` salvo 2 líneas de comentario, que se agregaron |
| 2 | Nombre «Oni» en `Index.html` (D18) | Agente | Guardado |
| 3 | Propiedades `GEMINI_API_KEY` y `CORREO_RRHH_PRUEBA` | Usuario | La primera vez quedaron **invertidas** (el valor en «Property»). Se corrigieron; el agente comprobó solo los nombres |
| 4 | Script temporal `carga_contenido.gs` → `cargarContenidoInicial` | Agente; permisos de Google aceptados por el usuario | `Pestañas listas…`; `Carga lista: A1 (1448 caracteres) y V1; 5 documentos; 9 palabras de persona` |
| 5 | `probarFeriados` | Agente | ✅ 13 feriados con su día de la semana; «Viernes Santo» traducido |
| 6 | `probarUnaPregunta` | Agente | ❌ `Gemini respondió 404`: `gemini-2.5-flash` «no longer available to new users». Se listaron los modelos de la clave y se probaron 5: solo `gemini-3.5-flash` respondió (200); los demás dieron 404 o 503 |
| 7 | Cambio a `gemini-3.5-flash` + 1 reintento | Agente | ❌ 503 dos veces (saturado) |
| 8 | Lista de modelos de respaldo (D20) | Agente | ✅ `respondida`: 14 días laborables [REG-01] |
| 9 | `probarListoCuando` | Agente | ✅ las 4 salidas correctas, pero el turno 2 tardó **más de 4 minutos**: el modelo principal se quedó colgado antes de pasar al de respaldo |
| 10 | Principal `gemini-3.5-flash-lite`, y en el Registro qué modelos fallaron antes | Agente | ✅ `probarListoCuando` en **10 segundos**, con las 4 salidas correctas |
| 11 | Borrar `carga_contenido.gs` (con sus funciones temporales `listarModelos` y `probarModelos`) | Agente | El proyecto quedó con `Code.gs` e `Index.html`, idénticos a `entregables/` (comprobado con un hash) |
| 12 | Implementación: aplicación web, *Ejecutar como*: yo, *Acceso*: **solo yo**, «Oni V1 - montaje 2026-11-30» | Agente | ✅ Versión 1. URL: `https://script.google.com/macros/s/AKfycbz5wAx82P7AGnC2RTFAKpUThRz6HNTuaBeIv5tqwmRcLA41kFeFTfCSDK8g69fguLv9/exec` |
| 13 | «Listo cuando» desde la página (`?prueba=P01`) | Agente | ✅ las 4 salidas; la página muestra «Oni» y los bordes de color en coordinación y persona |
| 14 | Pruebas P02 a P10 desde la página | Agente | 28 de 29 turnos acertados en total (ver [pruebas](../pruebas/pruebas_logistica_cayena.md#resultado-de-v1-2026-11-30)) |
| 15 | Exportar el Registro a `datos/registro_logistica_cayena.csv` | Agente | 41 filas; idéntico al de la hoja (hash comparado). Sin cédulas: hay 1 `[DATO OCULTO]` y ningún texto de los mensajes de persona |

**Pendiente de comprobar por el usuario:**
- Que en la bandeja de prueba llegaron los correos de persona (6 en este día) y que no copian el mensaje.
- Que la clave que está en las propiedades **no** es la que se pegó en el chat. Si lo es, hay que revocarla en AI Studio y poner una nueva.

### Continuación (2026-11-30, tarde): V2, fuentes como etiqueta y diseño nuevo

| # | Paso | Resultado |
|---|---|---|
| 16 | Revisar el editor antes de subir | ⚠️ El editor tenía **otra vez el código original** (con «Cayo» y sin respaldo de modelos). Lo más probable es que otra pestaña de Apps Script abierta con el código viejo lo guardara encima. La versión 1 publicada no se afectó |
| 17 | Subir `Code.gs` e `Index.html` nuevos | Con un campo de archivo temporal en la página del editor y la herramienta de subir archivos. Hashes iguales a `entregables/`, comprobados también después de recargar |
| 18 | Cargar la V2 en la hoja | Script temporal `carga_v2.gs` → `V2 cargada: 2045 caracteres; B1 = V2`. Después se borró |
| 19 | Implementación, **versión 2** («Oni V2 - tono natural y diseño nuevo») | ✅ Misma URL, acceso «solo yo». La primera carga mostró la página vieja por la **caché del navegador**; con `&v=2` en la URL apareció la nueva |
| 20 | 10 pruebas con V2 desde la página | **28 de 29**, igual que V1 (ver [pruebas](../pruebas/pruebas_logistica_cayena.md#resultado-de-v2-y-comparación-con-v1-2026-11-30)) |
| 21 | En acoso, la empatía primero; avatar alineado con la burbuja | Implementación **versión 3**. Comprobado en la página con una sugerencia |
| 22 | Registro exportado | 80 filas (41 anteriores + 10 manuales + 29 de V2); idéntico a la hoja (hash). Incluye 10 filas de tus pruebas manuales con V1 (id sin `P0x`, el notebook no las cuenta) |

**Antes de editar en Apps Script:** cierra cualquier otra pestaña del editor de este proyecto. Apps Script se queda con el último guardado, y una pestaña vieja puede pisar el código nuevo (paso 16).

**Para cambiar el código más adelante:** se edita en `entregables/`, se corren las pruebas locales y se pega en Apps Script. Después: **Implementar → Gestionar implementaciones → Editar → Versión nueva**. Si no, la URL sigue mostrando la versión 1.
