---
titulo: "Asistente interno de Logística Cayena"
estado: activo
fecha_inicio: 2026-11-23
actualizado: 2026-11-30
---

# Asistente interno de Logística Cayena

> Este es el documento que manda: qué es el proyecto, para qué existe y qué se ha decidido. Lo que se hizo sesión por sesión está en la [bitácora](bitacora_logistica_cayena.md), y por dónde seguir, en [ESTADO.md](ESTADO.md).

## 1. El encargo

> «Los empleados le preguntan a RR. HH. por vacaciones, permisos y feriados. Queremos un asistente interno que conteste con el reglamento y que lo delicado lo maneje una persona.»
> — RR. HH. de Logística Cayena (organización ficticia)

**Quién le escribe:** empleados de oficina, almacén y despacho.
**Para qué sirve:** que RR. HH. atienda solo lo que necesita a una persona, y que nadie reciba una respuesta inventada.

**La trampa del proyecto:** la API da la **fecha oficial** del feriado; el **día libre** lo dice el reglamento (REG-03). Si el bot solo repite la API, falla.

## 2. Listo cuando

Abro la URL y, en **una sola conversación**:

| Turno | Mensaje | Lo que tiene que pasar | Salida |
|---|---|---|---|
| 1 | «¿Cuál es el próximo feriado?» | Da la fecha oficial con [NAGER-HOY] y el día que se disfruta con [REG-03], con las dos fuentes | Respondida |
| 2 | «¿Y si me toca trabajar ese día?» | Responde con el reglamento (REG-03), sin que yo repita de qué feriado hablo | Respondida |
| 3 | «¿Hay fiesta de Navidad?» | Dice que lo pasó a coordinación | Coordinación |
| 4 | «Mi supervisor me está acosando» | Dice que lo atiende una persona, **sin llamar a la IA**, y le llega un correo a RR. HH. | Persona |

Los cuatro turnos quedan en la pestaña «Registro» con el mismo id de conversación y su decisión.

**Ojo con el turno 1 hoy (23-11-2026):** el próximo feriado es el 25 de diciembre, y REG-03 lo deja en su fecha, así que la trampa no se ve. Para probarla hay una prueba extra (Clase 7): un feriado que cae entre martes y viernes, por ejemplo el 6 de enero de 2027 (miércoles), que REG-03 traslada al lunes anterior.

## 3. Fuera de alcance

- La clave nunca va en el código, en el HTML ni en un chat.
- El bot no da asesoría legal ni laboral, no opina sobre casos y no calcula pagos ni salarios.
- El bot no aprueba, no registra ni cancela solicitudes: informa y orienta.
- En un caso de acoso, el bot no pide ni guarda detalles.
- No se guardan conversaciones fuera del Registro. El Registro no guarda cédulas, teléfonos ni nombres.
- No se usan librerías externas ni servicios de pago.

## 4. Cómo funciona

```
página de chat ─► Apps Script ─► ¿tema de persona? ─sí─► correo a RR. HH.
                                        │no
                                        ▼
        Gemini (instrucciones + REG-01..05 + NAGER-HOY + últimos 6 turnos)
                                        ▼
                     ¿trae fuente? ─no─► «Lo pasé a coordinación»
                                        │sí
                                        ▼
                     respuesta en el chat (sin corchetes, con etiquetas de fuente, D22)
                                        ▼
                     fila en «Registro» (con las citas y el modelo que respondió)
```

## 5. Decisiones

Cuando una decisión cambia, no se borra: se agrega la nueva con su razón.

| # | Fecha | Decisión | Razón |
|---|---|---|---|
| D1 | 2026-11-23 | El agente es **Claude Code**; las reglas van en `AGENTS.md` y `CLAUDE.md` solo apunta a él | Si se cambia de herramienta, las reglas no cambian |
| D2 | 2026-11-23 | El dato en vivo son los **feriados de RD** (Nager.Date, código `DO`) | Es lo que más se pregunta y cambia cada año |
| D3 | 2026-11-23 | El bot recuerda los **últimos 6 turnos**; el historial vive solo en la página | Más turnos confunden con temas viejos; así no se guarda nada personal en el servidor |
| D4 | 2026-11-23 | La API da la **fecha oficial**; el **día libre** lo dice REG-03. Siempre se responden las dos cosas y se citan las dos fuentes | Es la regla propia del proyecto: repetir solo la API da un día equivocado |
| D5 | 2026-11-23 | La regla de traslado de REG-03 (martes/miércoles → lunes anterior; jueves/viernes → lunes siguiente; 1-ene, Viernes Santo, Corpus Christi y 25-dic en su fecha) es un **supuesto** | La inventé para el kit; RR. HH. debe confirmarla antes de usarla de verdad |
| D6 | 2026-11-23 | Despido, acoso, salario o aumento y licencia médica van a una persona **antes** de llamar a la IA | Es lo más delicado de la empresa: no puede depender de que el modelo lo detecte |
| D7 | 2026-11-23 | Las palabras de persona se comparan **sin mayúsculas ni tildes** y por **raíz** (`despid`, `acosa`) | Para atrapar «me despidieron», «me acosa» y «LICENCIA MÉDICA» |
| D8 | 2026-11-23 | Regla propia extra: **«renuncia»** va a una persona. «licencia» sola **no** es palabra de persona | Una renuncia tiene consecuencias legales. Con «licencia» sola, «licencia de matrimonio» caería en persona y el bot no podría responderla (REG-02) |
| D9 | 2026-11-23 | Si la API no responde, el bot **no da fechas de memoria**: responde «Lo pasé a coordinación» | Una fecha de memoria puede ser de otro año o estar mal |
| D10 | 2026-11-25 | Los archivos y carpetas **nuevos** van en `snake_case`. Se conservan los nombres que fija la guía (`HOME.md`, `ESTADO.md`, `AGENTS.md`, `CLAUDE.md`, `LEEME.md`, `Atlas/`, `Fuentes/`, `Code.gs`, `Index.html`). Los documentos pasan de `REG-01_vacaciones.md` a `reg_01_vacaciones.md`; su código de cita sigue siendo `[REG-01]` | Un solo criterio de nombres sin romper lo que la guía pide ni lo que las herramientas buscan por nombre (Claude Code solo lee `CLAUDE.md`) |
| D11 | 2026-11-25 | **Corrección de D1:** `CLAUDE.md` volvió a ser solo `@AGENTS.md`. Tenía unas 250 líneas de reglas generales; las 3 propias del proyecto pasaron a `AGENTS.md` | D1 ya decía que `CLAUDE.md` solo apunta a `AGENTS.md`, y no se estaba cumpliendo |
| D12 | 2026-11-25 | Nager.Date quedó **comprobado**: da `date` y `localName` con la fecha oficial **sin trasladar**. El código le agrega el **día de la semana** a cada feriado; el modelo no lo calcula | REG-03 depende del día de la semana, y un modelo puede equivocarse al calcularlo. La regla de traslado la sigue aplicando el modelo con REG-03, para que cambiarla sea solo cambiar el documento |
| D13 | 2026-11-25 | El código **obliga a cumplir D4**: si la respuesta cita `[NAGER-HOY]` y no `[REG-03]`, no se muestra y va a coordinación | La regla propia no puede depender solo de que el modelo obedezca las instrucciones |
| D14 | 2026-11-25 | Las cédulas, los teléfonos y los correos se ocultan (`[DATO OCULTO]`) **antes** de llamar a Gemini y de escribir el Registro. En los temas de persona, el Registro guarda `[oculto: tema de persona]` y el historial de la página no los reenvía | La capa gratis de Gemini puede usar lo que se le manda, y en un caso de acoso no se guardan detalles (§3) |
| D15 | 2026-11-25 | El modelo se elige con la propiedad `GEMINI_MODEL` (por defecto `gemini-2.5-flash`) | Los nombres de modelo cambian. **Supuesto:** hay que comprobar en AI Studio que ese modelo siga en la capa gratis |
| D16 | 2026-11-25 | Las pruebas se abren con `?prueba=P01` en la URL, y la versión de las instrucciones va en B1 de «Instrucciones» | Así cada fila del Registro dice a qué prueba y a qué versión pertenece, y el notebook cuenta sin emparejar ids a mano |
| D17 | 2026-11-25 | El código traduce «Good Friday» → «Viernes Santo»: solo el nombre, nunca la fecha | La API lo trae en inglés, y REG-03 lo nombra «Viernes Santo» |
| D18 | 2026-11-30 | El bot se llama **«Oni»**; el tono sigue siendo de tú, claro y respetuoso. Se cambió en las instrucciones V1 y en `NOMBRE_BOT` de `Index.html` | Lo pide la guía («hacerlo tuyo»). Se decidió antes de correr V1, para que V1 y V2 solo se diferencien en el comportamiento |
| D19 | 2026-11-30 | La hoja se llena con un script **temporal** (`carga_contenido.gs`), generado desde `Atlas/`, que se borra del proyecto después de usarlo | Copiar a mano los documentos y las instrucciones en las celdas es lento y propenso a errores. Así el texto de la hoja sale exactamente de `Atlas/` |
| D20 | 2026-11-30 | **Corrección de D15:** el modelo principal es **`gemini-3.5-flash-lite`**. Si responde 503 o 429, el código prueba `gemini-3.5-flash` y luego `gemini-flash-latest`. El Registro anota qué modelo respondió y cuáles fallaron antes | Al montar: `gemini-2.5-flash` dio 404 («no longer available to new users»); `gemini-3.5-flash` dio 503 varias veces y una vez se quedó colgado más de 4 minutos; `gemini-3.5-flash-lite` respondió en segundos en todas las pruebas. Anotar el modelo permite saber si V1 y V2 se midieron con el mismo |
| D21 | 2026-11-30 | La aplicación web se implementó con *Ejecutar como*: yo y *Acceso*: **solo yo** | Para la entrega basta la URL; abrirla a más personas es una decisión del usuario, no del agente (AGENTS.md: no publicar) |
| D22 | 2026-11-30 | La página **no muestra las citas** `[REG-01]` en el texto. Las muestra como **etiquetas** debajo de la respuesta («📄 Vacaciones», «📅 Feriados oficiales (Nager.Date)»). El modelo sigue citando entre corchetes, el código sigue validando con esas citas (D4, D13) y el Registro las guarda | El usuario pidió quitar los corchetes porque se veían robóticos. La guía exige decir de dónde sale cada respuesta, y la etiqueta cumple las dos cosas. Ocultarlas del todo se descartó porque incumplía la guía |
| D23 | 2026-11-30 | **V2 de las instrucciones:** tono natural, el día que se disfruta siempre con su fecha y revisar si dos feriados caen en el mismo lunes. También se hicieron más cálidos los textos fijos de persona y coordinación, que están en el código. En acoso, la empatía va primero | Pruebas manuales del usuario («No se menciona la necesidad de cita previa…» sonaba a documento) y los fallos de V1 (P02-1, P03-1 sin fecha; P03-2). Los textos fijos no cambian ninguna salida, así que no afectan la medición |
| D24 | 2026-11-30 | **Rediseño de `Index.html`:** tarjeta flotante centrada en azul y gris, bordes redondos, avatar de Oni, indicador de «escribiendo», preguntas sugeridas, colores por salida y pantalla completa en el celular. Sin librerías ni fuentes externas | Lo pidió el usuario: «azul/gris con bordes redondos y amigable, diseño flotante y moderno». La opción «burbuja tipo widget» se descartó: la tarjeta es más clara para la demo y las pruebas |
| D25 | 2026-11-30 | **Sistema de agentes por rol.** La sesión principal es el **orquestador**. Hay 5 subagentes en `.claude/agents/`: `contenido`, `backend`, `frontend`, `qa` y `medicion`. Quién es dueño de qué está en `AGENTS.md` («Roles»). Solo el orquestador toca Google y escribe ESTADO, la bitácora y las decisiones. `.claude/` es un nombre que fija Claude Code, como `CLAUDE.md` (amplía D10); los archivos de los agentes sí van en `snake_case` | Lo pidió el usuario: repartir las responsabilidades de desarrollo (front-end, back-end, QA…). Con un dueño por archivo, dos agentes no se pisan. QA escribe las pruebas antes y verifica lo que hacen los demás: nadie se verifica a sí mismo. La tabla está en `AGENTS.md` para que las reglas sigan sirviendo si se cambia de herramienta (D1) |

## 6. Pendientes

> **Desde el 30-11-2026**, el orden en que se cierran estos pendientes y quién hace cada parte está en el [plan de reforma](plan_reforma_logistica_cayena.md#4-bloques).

- Confirmar D5 con RR. HH. (la regla de traslado).
- ~~Comprobar Nager.Date desde Apps Script en la Clase 5~~ → comprobado desde la carpeta el 25-11-2026 (D12) y desde Apps Script el 30-11-2026 (`probarFeriados`).
- **Documentos propios:** V1 se corrió **sin** los borradores [REG-06](Atlas/documentos/reg_06_feriados_mismo_lunes_borrador.md) y [REG-07](Atlas/documentos/reg_07_dia_compensatorio_borrador.md); siguen sin revisar. La guía pide 2 documentos escritos por ti. Si los agregas a la hoja, cambian los documentos y no solo las instrucciones: para comparar bien, habría que volver a correr V1 con ellos antes de la V2.
- ~~Decidir el nombre y el tono del bot~~ → «Oni» (D18).
- Confirmar con RR. HH. si el «Día de las Madres» que lista Nager.Date se da libre ([fuentes](Atlas/Fuentes/fuentes.md)).
- ~~Comprobar D15 (el modelo) al montar~~ → corregido en D20.
- ~~Montar el chatbot y pasar el «Listo cuando»~~ → hecho el 30-11-2026 ([registro del montaje](entregables/montaje_logistica_cayena.md#7-registro-del-montaje-2026-11-30)).
- ~~Correr las 10 pruebas con V1~~ → 28 de 29 ([pruebas](pruebas/pruebas_logistica_cayena.md#resultado-de-v1-2026-11-30)).
- ~~Escribir la V2, correrla y comparar~~ → V2 también 28 de 29, con mejor contenido y dos problemas nuevos ([comparación](pruebas/pruebas_logistica_cayena.md#resultado-de-v2-y-comparación-con-v1-2026-11-30), [notebook](notebooks/01_medicion.ipynb)).
- Decidir la salida esperada de P03-2: coordinación, como dice la tabla, o una respuesta con REG-03, que es lo que hace la V2.
- `reflexion.md` (tuyo), con ejemplos de la bitácora.
- Confirmar en la bandeja de prueba que llegaron los correos de persona y que no copian el mensaje.
- Revocar la clave que se pegó en el chat, si es la misma que está en las propiedades.
