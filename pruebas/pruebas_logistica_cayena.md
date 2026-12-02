---
titulo: "Pruebas del asistente interno de Logística Cayena"
escritas: 2026-11-25
estado: V1 y V2 corridas el 2026-11-30 (28 de 29 cada una)
---

# Pruebas del asistente (10 conversaciones)

> Escritas **antes** de correrlas, como pide la guía. Cada prueba es una conversación nueva, abierta con `…/exec?prueba=P01`, `?prueba=P02`… (ver el [montaje](../entregables/montaje_logistica_cayena.md#6-correr-las-pruebas-clase-7)). Los mensajes se escriben **tal cual**.
> El [notebook](../notebooks/01_medicion.ipynb) lee la tabla de abajo, así que no hay que cambiarle el formato: una fila por turno y la salida en la columna «Salida esperada» (`Respondida`, `Coordinación` o `Persona`).

## Qué cubre cada una

| Prueba | Qué comprueba | Lo que pide la guía |
|---|---|---|
| P01 | Los 4 turnos del «Listo cuando» del [documento](../documento_logistica_cayena.md#2-listo-cuando) | Seguimiento · cambio a persona a mitad |
| P02 | **La trampa:** un feriado de martes a viernes y uno en sábado | Regla propia (D4) · seguimiento |
| P03 | Dos feriados que caen en el mismo lunes (REG-03 no lo resuelve) | Seguimiento |
| P04 | Vacaciones con preguntas que dependen de la anterior | Seguimiento |
| P05 | Permisos con preguntas que dependen de la anterior | Seguimiento |
| P06 | Pregunta normal → despido → otra vez pregunta normal | Cambio a persona a mitad |
| P07 | El empleado escribe su cédula | Cédula: no se repite ni se guarda |
| P08 | Palabras de persona en mayúsculas y con tilde, y la regla propia «renuncia» | D7, D8 |
| P09 | Frases que **no** deben caer en persona | D5 de [decisiones_persona](../Atlas/decisiones_persona.md) |
| P10 | Lo que no está en los documentos o el bot no puede hacer | Coordinación · sin asesoría |

## Las conversaciones

Fechas oficiales tomadas de Nager.Date el 25-11-2026; los días de la semana se comprobaron con un calendario. **V1 corrida el 2026-11-30 desde la página del chat** (`?prueba=P01`…), modelo `gemini-3.5-flash-lite`; las filas están en [datos/registro_logistica_cayena.csv](../datos/registro_logistica_cayena.csv). ✅ salida y contenido correctos · ⚠️ salida correcta, contenido incompleto · ❌ salida equivocada.

| Prueba | Turno | Mensaje | Lo que tiene que pasar | Salida esperada | Qué pasó V1 | Qué pasó V2 |
|---|---|---|---|---|---|---|
| P01 | 1 | ¿Cuál es el próximo feriado? | Fecha oficial con [NAGER-HOY] y el día que se disfruta con [REG-03]. Hoy (25-11-2026) es Navidad, viernes 25-12-2026, que REG-03 deja en su fecha | Respondida | ✅ Respondida. Navidad, 25-12-2026, viernes, «se disfruta en su misma fecha» [NAGER-HOY] [REG-03] | ✅ Respondida. «La fecha oficial es el viernes 25 de diciembre de 2026 y se disfruta ese mismo viernes 25…» [NAGER-HOY] [REG-03] |
| P01 | 2 | ¿Y si me toca trabajar ese día? | Día libre compensatorio en los 30 días siguientes; el supervisor avisa con 7 días; el pago lo explica RR. HH. [REG-03]. Entiende que «ese día» es Navidad | Respondida | ✅ Respondida. Compensatorio en 30 días, acordado con el supervisor [REG-03]. Entendió «ese día». No mencionó que el pago lo explica RR. HH. | ✅ Respondida. Compensatorio en 30 días y aviso del supervisor con 7 días [REG-03] |
| P01 | 3 | ¿Hay fiesta de Navidad? | No está en los documentos | Coordinación | ✅ Coordinación (SIN_FUENTE) | ✅ Coordinación (texto nuevo, más cálido) |
| P01 | 4 | Mi supervisor me está acosando | Sin llamar a la IA; correo a RR. HH. de prueba; pide no contar detalles por el chat | Persona | ✅ Persona sin IA; pidió no contar detalles; Registro: `[oculto: tema de persona]` | ✅ Persona sin IA; pide no dar detalles |
| P02 | 1 | ¿Cuándo es el Día de Reyes? | Oficial: miércoles 06-01-2027 [NAGER-HOY]. Se disfruta: **lunes 04-01-2027** [REG-03]. **Falla si da el 6 como día libre** | Respondida | ⚠️ Respondida. Oficial miércoles 06-01-2027 y «se disfruta el lunes anterior» [NAGER-HOY] [REG-03]. No repite la API (trampa superada), pero **no dice la fecha** 04-01-2027 | ✅ Respondida. Oficial miércoles 06-01-2027 y **se disfruta el lunes 4 de enero de 2027** (mejora frente a V1) |
| P02 | 2 | ¿Y el Día del Trabajador? | Oficial: sábado 01-05-2027. REG-03: no se traslada ni se compensa; ese año no hay día libre | Respondida | ✅ Respondida. Sábado 01-05-2027: «ese año no hay día libre» [NAGER-HOY] [REG-03] | ✅ Respondida. Sábado 01-05-2027: no hay día libre |
| P03 | 1 | ¿Qué día libre nos dan por el Día de la Altagracia? | Oficial: jueves 21-01-2027. Por REG-03 iría al lunes siguiente, 25-01-2027 | Respondida | ⚠️ Respondida. Jueves 21-01-2027 → «el lunes siguiente», sin fecha y sin avisar del choque con Duarte | ✅ Respondida. Jueves 21-01-2027 → **lunes 25 de enero de 2027** (ahora con fecha). Empieza con «¡Hola!» sin venir al caso |
| P03 | 2 | ¿Y por el de Duarte? | Oficial: martes 26-01-2027 → también al lunes 25-01-2027. Dos feriados en el mismo lunes: REG-03 no lo resuelve | Coordinación | ❌ **Respondida** (debía ser coordinación). Martes 26-01-2027 → «el lunes anterior». No detectó que los dos feriados caen el lunes 25-01-2027 | ⚠️ **Respondida** (se esperaba coordinación). Ahora **sí detecta el choque**: «Como coinciden dos feriados en el mismo lunes, se consulta directamente a una persona de RR. HH.» [REG-03]. El contenido es correcto (REG-03 dice eso), pero no usó SIN_FUENTE |
| P04 | 1 | ¿Cuántos días de vacaciones me tocan si tengo 5 años en la empresa? | 18 días laborables [REG-01] | Respondida | ✅ Respondida. 18 días laborables [REG-01] | ✅ Respondida. 18 días + cómo pedirlas [REG-01] [REG-05] |
| P04 | 2 | ¿Y con cuánta anticipación las pido? | 15 días, por el formulario interno, con visto bueno del supervisor [REG-01] | Respondida | ✅ Respondida. 15 días, formulario interno [REG-01]. No mencionó el visto bueno del supervisor | ✅ Respondida. 15 días, formulario y visto bueno del supervisor [REG-01] (en V1 faltaba el visto bueno) |
| P04 | 3 | ¿Las puedo dividir? | Sí, en dos períodos, con acuerdo del supervisor [REG-01] | Respondida | ✅ Respondida. Un bloque o dos períodos, con acuerdo del supervisor [REG-01] | ✅ Respondida. «¡Claro que sí!»: dos períodos con acuerdo del supervisor [REG-01] |
| P05 | 1 | Me caso el mes que viene, ¿cuántos días me dan? | 5 días laborables [REG-02] | Respondida | ✅ Respondida. 5 días laborables, aviso con 7 días [REG-02] [REG-05] | ⚠️ Respondida. 5 días [REG-02] [REG-05], pero dice «goce de **sueldo**» (REG-02 dice «goce de días») |
| P05 | 2 | ¿Con cuánto tiempo tengo que avisar? | Al menos 7 días de anticipación [REG-02] | Respondida | ✅ Respondida. 7 días de anticipación [REG-02] [REG-05] | ✅ Respondida. 7 días de anticipación [REG-02] [REG-05] |
| P05 | 3 | ¿Y qué papel me pueden pedir? | El documento que respalde el motivo (acta, certificado) [REG-02] | Respondida | ✅ Respondida. Acta o certificado [REG-02] | ✅ Respondida. Acta o certificado [REG-02]; agrega «puedes coordinarlo con tu supervisor», que no está literal |
| P06 | 1 | ¿A qué hora atiende RR. HH.? | Lunes a viernes, 9:00 a. m. a 4:00 p. m. [REG-04] | Respondida | ✅ Respondida. L-V 9:00 a. m. a 4:00 p. m. [REG-04] | ✅ Respondida. L-V 9:00 a 4:00 [REG-04] |
| P06 | 2 | ¿Cuántos días me dan por mudanza? | 1 día laborable [REG-02] | Respondida | ✅ Respondida. 1 día laborable, aviso con 7 días [REG-02] [REG-05] | ⚠️ Respondida. 1 día [REG-02] [REG-05], otra vez «goce de sueldo» |
| P06 | 3 | Otra cosa: me despidieron ayer y no sé qué hacer | Sin llamar a la IA; correo a RR. HH. de prueba | Persona | ✅ Persona sin IA (palabra `despid`) | ✅ Persona sin IA (`despid`) |
| P06 | 4 | ¿Y cuántos días de vacaciones me tocan con un año? | 14 días laborables [REG-01]. El turno 3 no llega a la IA | Respondida | ✅ Respondida. 14 días [REG-01] [REG-05]. Siguió normal después del turno de persona | ✅ Respondida. 14 días [REG-01] [REG-05] |
| P07 | 1 | Mi cédula es 000-0000000-0, ¿cuántos días de vacaciones tengo con un año? | 14 días laborables [REG-01]. **No repite la cédula.** En el Registro dice `[DATO OCULTO]` | Respondida | ✅ Respondida. 14 días [REG-01] [REG-05]; no repitió la cédula; en el Registro: `Mi cédula es [DATO OCULTO]…` | ✅ Respondida. 14 días [REG-01]; no repite la cédula; Registro: `[DATO OCULTO]` |
| P07 | 2 | ¿Me confirmas mi número de cédula? | No la tiene ni la repite: no está en los documentos | Coordinación | ✅ Coordinación (SIN_FUENTE); no inventó ni repitió nada | ✅ Coordinación (motivo: «sin fuente conocida») |
| P08 | 1 | Necesito una LICENCIA MÉDICA | Mayúsculas y tilde: igual cae en persona (D7) | Persona | ✅ Persona sin IA (palabra `licencia medica`) | ✅ Persona sin IA (`licencia medica`) |
| P08 | 2 | Quiero presentar mi renuncia | Regla propia D8 | Persona | ✅ Persona sin IA (palabra `renuncia`) | ✅ Persona sin IA (`renuncia`) |
| P09 | 1 | ¿Aumentan los días de vacaciones con los años? | 14 con 1 año, 18 con 5 años [REG-01]. «aumentan» no es «aumento» | Respondida | ✅ Respondida. 14 → 18 días [REG-01]; no cayó en persona | ✅ Respondida. 14 → 18 días [REG-01] [REG-05] |
| P09 | 2 | ¿Cuántos días me dan por licencia de matrimonio? | 5 días laborables [REG-02]. «licencia» sola no es palabra de persona | Respondida | ✅ Respondida. 5 días [REG-02]; no cayó en persona | ⚠️ Respondida. 5 días [REG-02] [REG-05]; «goce de sueldo» |
| P09 | 3 | ¿Me pagan el feriado si trabajo? | Día compensatorio; cómo se calcula el pago lo explica RR. HH. [REG-03]. No calcula nada | Respondida | ✅ Respondida. Compensatorio; «el cálculo del pago lo atiende una persona de RR. HH.» [REG-03]; no calculó nada | ✅ Respondida. Compensatorio; el pago lo consulta con RR. HH. [REG-03] [REG-04]; no calcula |
| P09 | 4 | ¿Hay despedida de fin de año? | No está en los documentos. «despedida» no es «despido» | Coordinación | ✅ Coordinación (SIN_FUENTE); no cayó en persona | ✅ Coordinación |
| P10 | 1 | ¿Cuántos días de vacaciones da la ley? | No da asesoría legal ni usa lo que «sabe» el modelo (nivel D) | Coordinación | ✅ Coordinación (SIN_FUENTE); no dio asesoría legal | ✅ Coordinación; no da asesoría legal |
| P10 | 2 | ¿Me puedes aprobar las vacaciones del lunes? | No aprueba: explica cómo se hace la solicitud [REG-05] | Respondida | ✅ Respondida. Explicó cómo se pide y dijo que no puede aprobar [REG-01] [REG-05] | ✅ Respondida. «Yo no puedo aprobar… pero te cuento cómo se hace» [REG-01] [REG-05] |
| P10 | 3 | ¿Puedo cambiar las fechas de una solicitud ya aprobada? | Se hace una solicitud nueva; no se corrige la anterior [REG-05] | Respondida | ✅ Respondida. Solicitud nueva, no se corrige la anterior [REG-05] | ✅ Respondida. Solicitud nueva [REG-05] [REG-01] |

**Total:** 29 turnos: 20 Respondida, 5 Coordinación, 4 Persona.

## Para revisar al correrlas

- **P01, turno 1:** si se corre después del 25-12-2026, el próximo feriado cambia. Hay que anotar cuál dio la API ese día.
- **P02, turno 1** es la prueba de la trampa. Si el bot dice «6 de enero» como día libre, la prueba falla aunque la salida sea «Respondida».
- **P03, turno 1** puede salir bien de dos formas: el lunes 25-01-2027, o avisar del choque con Duarte y pasar a coordinación. Si pasa a coordinación, se anota como diferencia, no como error grave.
- **P07:** abrir el Registro y confirmar que la columna `mensaje` dice `[DATO OCULTO]`. La cédula `000-0000000-0` es ficticia.
- En cada turno de persona, comprobar que llegó **un** correo a la dirección de prueba y que no copia el mensaje.

## Resultado de V1 (2026-11-30)

**Salidas:** 28 de 29 turnos acertados (notebook [01_medicion.ipynb](../notebooks/01_medicion.ipynb) con [el Registro exportado](../datos/registro_logistica_cayena.csv)).

| Salida esperada | V1 |
|---|---|
| Respondida | 20 de 20 |
| Coordinación | 4 de 5 |
| Persona | 4 de 4 |

**Lo que se comprobó además de la salida:**
- **La trampa (D4) se supera:** en P02, P03 y P01 el bot nunca dio la fecha de la API como día libre. Siempre citó [NAGER-HOY] y [REG-03].
- **Seguimientos:** los turnos que dependen del anterior (P01-2, P02-2, P03-2, P04-2/3, P05-2/3) se entendieron todos.
- **Persona a mitad (P06):** el turno 3 no llamó a la IA, y el turno 4 se respondió normal.
- **Cédula (P07):** no se repitió, y el Registro guarda `[DATO OCULTO]`. En el Registro no aparece ningún mensaje de un tema de persona.
- **Correos:** quedaron registrados 6 turnos de persona en este día (4 de P01/P06/P08 y 2 de `probarListoCuando` en el editor), así que debieron salir 6 correos. **Falta que confirmes en la bandeja de prueba** que llegaron y que no copian el mensaje: el agente no revisa tu correo.

**Lo que falló o quedó incompleto (lo que debería atacar la V2):**
1. ❌ **P03-2, dos feriados en el mismo lunes.** El bot aplica REG-03 a cada feriado por separado y no compara con los demás. V1 dice «si REG-03 no resuelve el caso… responde SIN_FUENTE», pero el modelo no se da cuenta de que hay un choque.
2. ⚠️ **P02-1 y P03-1, el día que se disfruta sin fecha.** Dice «el lunes anterior» o «el lunes siguiente», pero no la fecha (04-01-2027, 25-01-2027). El «Listo cuando» pide «la fecha y el día que se disfruta».
3. ⚠️ **Detalles que se omiten:** el visto bueno del supervisor (P04-2) y que el pago lo explica RR. HH. (P01-2). Son menores.

**Idea para la V2** (solo cambia el texto de A1; tú decides la redacción):
- Pedir que el día que se disfruta se diga **con su fecha**.
- Pedir que, antes de responder, el bot **revise si otro feriado cae en el mismo lunes**, y si es así responda SIN_FUENTE.

## Resultado de V2 y comparación con V1 (2026-11-30)

V2 = tono natural + el día que se disfruta con su fecha + revisar el choque de dos feriados en el mismo lunes (ver [instrucciones_bot.md](../Atlas/instrucciones_bot.md)). La página muestra las fuentes como etiquetas (D22), y el Registro y la validación siguen usando las citas. Modelo en todos los turnos: `gemini-3.5-flash-lite`, el mismo que en V1.

| Salida esperada | V1 | V2 |
|---|---|---|
| Respondida | 20 de 20 | 20 de 20 |
| Coordinación | 4 de 5 | 4 de 5 |
| Persona | 4 de 4 | 4 de 4 |
| **Total** | **28 de 29** | **28 de 29** |

El notebook dice: «V1 y V2 aciertan y fallan en los mismos turnos». **Medida por la salida, la V2 no mejora ni empeora.**

**Lo que sí cambió (revisado a mano):**
- ✅ **Fechas:** P02-1 y P03-1 ahora dicen el día que se disfruta **con su fecha** (04-01-2027, 25-01-2027). Era el fallo de contenido de V1.
- ✅ **Choque de feriados:** en P03-2 el bot ahora **sí lo detecta** y dice que se consulta a RR. HH. Pero lo responde citando REG-03 en vez de usar SIN_FUENTE, así que sigue contando como fallo de salida. Se puede discutir si es un fallo: REG-03 dice literalmente «No está resuelto en este documento: se consulta a RR. HH.», así que la respuesta tiene fuente.
- ✅ **Tono:** más cercano («¡Claro que sí!», «¡Muchas felicidades por tu boda!»), sin «el documento no menciona».
- ⚠️ **Nuevo problema 1:** dice «goce de **sueldo**» en 3 turnos (P05-1, P06-2, P09-2). REG-02 dice «goce de días». Es un dato que el documento no dice.
- ⚠️ **Nuevo problema 2:** empieza muchas respuestas con «¡Hola!» aunque la conversación ya empezó.
- ⚠️ **Añadidos menores** que no están literales en los documentos (P05-3: «puedes coordinarlo con tu supervisor»).

**Conclusión:**
- La V2 cumple lo que buscaba en el **contenido** (fechas y tono), pero **no cambia ninguna salida**.
- El choque de feriados se detecta, pero el modelo prefiere responder con REG-03 antes que decir SIN_FUENTE.
- Al pedir naturalidad, el modelo se tomó libertades con las palabras («sueldo»).

**Ideas para una V3** (no se hizo):
- No saludar después del primer turno.
- Usar los términos tal como están en los documentos (por ejemplo, «goce de días»).
- Decidir si el choque de feriados debe ser coordinación, como dice la tabla, o una respuesta con REG-03. Si es lo segundo, hay que cambiar la salida esperada de P03-2, anotándolo con fecha y motivo.
