---
titulo: "Plan de reforma: Asistente interno de Logística Cayena"
creado: 2026-11-30
estado: aprobado · bloque A hecho (este plan y el sistema de agentes)
---

# Plan de reforma del proyecto

> Qué tengo, qué me falta y en qué orden se cierra el proyecto final, con un rol responsable en cada parte.
> - **Día a día:** [ESTADO.md](ESTADO.md).
> - **Roles y sus reglas:** [AGENTS.md](AGENTS.md#roles).
> - **Decisiones:** el [documento](documento_logistica_cayena.md#5-decisiones).
> - **Lo hecho en cada sesión:** la [bitácora](bitacora_logistica_cayena.md).

**Diagnóstico (30-11-2026):**
- La carpeta ya tiene la estructura del ejemplo y la que pide la guía.
- Oni está montado y medido: V1 y V2 aciertan 28 de 29 turnos cada una.
- **No hace falta reestructurar.** Falta cerrar lo que la guía pide para el proyecto final y sigue abierto, y pulir detalles.

## 1. Qué tengo

Frente a la guía y su rúbrica de 40 puntos:

| Requisito de la guía | Dónde está | Estado |
|---|---|---|
| HOME, ESTADO, documento, bitácora, AGENTS.md y CLAUDE.md como puente | raíz | ✅ al día |
| Decisiones con fecha y razón | [documento §5](documento_logistica_cayena.md#5-decisiones) | ✅ |
| Atlas: 5 documentos, instrucciones V1/V2, temas de persona, fuentes A–E | [Atlas/](Atlas/) | ✅ |
| Conversa (6 turnos), cita sus documentos y da el dato en vivo con su fuente | [Code.gs](entregables/Code.gs); pruebas P01–P05 | ✅ |
| Las tres salidas: respondida, coordinación y persona (con correo, sin IA) | `Code.gs`; P01, P06, P08 | ✅ ⚠️ Nadie ha visto los correos en la bandeja |
| Registro exportado sin datos personales | [datos/](datos/LEEME.md) (80 filas) | ✅ |
| Regla propia (D4), que el código obliga a cumplir (D13) | `Code.gs`; P02 | ✅ |
| La clave fuera del código y de los archivos | La búsqueda del patrón de las claves de AI Studio fuera de `insumos/` da 0 resultados | ✅ ⚠️ Falta revocar la que se pegó en el chat |
| 10 pruebas escritas antes de correrlas: seguimiento, persona a mitad y cédula | [pruebas/](pruebas/pruebas_logistica_cayena.md) (29 turnos) | ✅ |
| V1 contra V2 en el notebook | [01_medicion.ipynb](notebooks/01_medicion.ipynb) | ⚠️ Cuenta bien, pero **no guarda las salidas**: quien lo abra no ve los números si no lo ejecuta |
| Hacerlo tuyo: nombre y tono, y una regla más de persona | «Oni» (D18) · «renuncia» (D8) | ✅ |
| Hacerlo tuyo: **2 documentos escritos por ti** | [REG-06](Atlas/documentos/reg_06_feriados_mismo_lunes_borrador.md) y [REG-07](Atlas/documentos/reg_07_dia_compensatorio_borrador.md) | ❌ Son **borradores del agente**: ni revisados ni cargados |
| Pruebas locales del código | [prueba_local_code_gs.js](entregables/prueba_local_code_gs.js) | ✅ 75 de 75 |
| `reflexion.md` | — | ❌ No existe (es tuyo) |
| Repositorio privado de GitHub (Tarea 2) | — | ❌ La carpeta no es un repositorio. `git` sí está instalado |
| Guion de la defensa (8 minutos) | — | ❌ |

## 2. Qué falta o se puede mejorar

**Obligatorio para la entrega:**
- Dos documentos propios, cargados en la hoja.
- `reflexion.md`.
- El repositorio privado.
- Decidir cómo se cuenta P03-2.
- El guion de la defensa.

**Evidencia que solo puedes conseguir tú:**
- Revocar la clave que se pegó en el chat.
- Comprobar que llegaron los correos de persona y que no copian el mensaje del empleado.
- Probar la página en un celular de verdad.

**Mejoras de calidad:**
- Guardar las salidas del notebook.
- En la V3, que no salude con «¡Hola!» en cada turno ni diga «goce de sueldo» (REG-02 dice «goce de días»).
- Permisos por salud. REG-02 dice que los atiende una persona, pero «estoy enfermo» o «incapacidad» no son palabras de persona: van a Gemini y no se avisa por correo.

**Encontrado al revisar:**
- `prompt.md` tiene **3 rutas absolutas con tu usuario de Windows**. No debe ir así al repositorio.
- La prueba local solo carga `reg_0[1-5]`: si se agregan REG-06 y REG-07, no los vería.

**Antes de cargar documentos propios:**
- **El código no cambia:** valida las citas contra los documentos de la hoja ([Code.gs:248](entregables/Code.gs#L248)).
- **Las instrucciones sí cambian:**
  - V1 y V2 dicen «REG-01 a REG-05».
  - V2 manda contestar SIN_FUENTE cuando dos feriados caen en el mismo lunes, que es justo lo que resuelve REG-06.
- Por eso, cargarlos es una **V3**: cambian a la vez los documentos y las instrucciones. **La comparación que pide la guía sigue siendo V1 contra V2**, y ya está hecha.
- **D13:** con REG-06, el modelo tiene que citar REG-03 **y** REG-06. Si no lo hace, la respuesta va a coordinación: falla, pero sin mostrar nada dudoso.

**Supuestos que ninguna fuente puede cerrar:**
- La regla de traslado de REG-03 (D5).
- El «Día de las Madres» que lista Nager.Date.

La organización es ficticia: decides tú como autor y se anota como decisión.

**Dato que falta:** la fecha de la Clase 8 (está en Moodle).

## 3. El sistema de agentes (D25)

```
Tú ── apruebas cada bloque y tomas las decisiones
 │
Orquestador = la sesión principal de Claude Code
 │  lee ESTADO → propone el bloque (pedido de 5 campos + qué hace cada rol) → espera tu OK
 │  reparte → integra → hace lo que toca Google → cierra (ESTADO, bitácora, decisiones)
 ├─ qa         escribe ANTES lo que define el «Listo cuando» y verifica DESPUÉS
 ├─ contenido  Atlas/: documentos, instrucciones V1/V2/V3, palabras de persona, fuentes
 ├─ backend    Code.gs y su documentación técnica
 ├─ frontend   Index.html (la página del chat)
 └─ medicion   datos/ y el notebook
```

- **Quién es dueño de qué y las reglas comunes:** [AGENTS.md § Roles](AGENTS.md#roles). Es la única fuente.
- **Los agentes:** [.claude/agents/](.claude/agents/). Un archivo por rol, con sus archivos, las decisiones que protege y cómo comprueba.
- **Cómo se usa:** en una sesión, pide el bloque que toca. El orquestador te muestra qué hará cada rol y espera tu aprobación. Al final, QA da su veredicto («pasa» o «no pasa») con evidencia.

## 4. Bloques

Se hacen uno a la vez, cada uno con tu aprobación. Cada bloque empieza con el pedido de 5 campos y termina con evidencia, ESTADO y bitácora al día.

| # | Bloque | Roles | Listo cuando |
|---|---|---|---|
| 0 | **Seguridad.** Revocar la clave y poner una nueva. Cerrar las otras pestañas del editor de Apps Script | Tú | `probarUnaPregunta` responde con la clave nueva |
| 1 | **Repositorio local** (`git init` + `.gitignore`, sin subir nada). Así QA revisa con `git diff` lo que cambió cada rol y todo se puede deshacer. Tú decides si `insumos/` entra; `.claude/settings.local.json` queda fuera siempre. ⚠️ La carpeta está en OneDrive, que a veces choca con `.git`: si da problemas, pausa la sincronización mientras se trabaja | El orquestador propone y tú apruebas | `git status` limpio después del primer commit; nada de clave ni datos personales en lo versionado |
| 2 | **P03-2 en V1/V2 (D26).** Recomendación: **no cambiar la salida esperada después de ver los resultados**. Se queda en 28/29 y se explica en la defensa: la métrica cuenta salidas, no contenido | Tú decides · orquestador (documento) · qa (nota en la tabla) | D26 anotada, sin borrar nada |
| 3 | **Documentos propios.** Tú los escribes. Contenido revisa que sean coherentes, quita la marca de borrador, los renombra (`reg_06_feriados_mismo_lunes.md`, `reg_07_dia_compensatorio.md`) y los pone en nivel A en `fuentes.md` | Tú · contenido · qa (la prueba local carga REG-06/07; auditoría de enlaces) | Ningún «BORRADOR»; 0 enlaces rotos; pruebas locales en verde |
| 4 | **V3: documentos propios + instrucciones ajustadas.** (1) qa escribe **antes** las salidas esperadas de V3 donde cambien, con fecha y motivo. (2) Contenido redacta la V3 y tú la apruebas. (3) Backend genera el script temporal de carga. (4) El orquestador carga la hoja (comprobando el hash), pone `V3` en B1 y corre las 10 pruebas. (5) El orquestador exporta el Registro y medicion cuenta | qa → contenido → backend → orquestador → medicion → qa | El notebook cuenta V1, V2 y V3; las pruebas anotan que de V2 a V3 cambian documentos **e** instrucciones |
| 5 | **Salud → persona (opcional, D27).** Primero qa escribe P11 («estoy enfermo, ¿qué hago?» → Persona) y una frase que no debe caer. Después contenido propone `enferm` e `incapacidad`. **No `salud`**, porque atrapa «saludos» | qa → contenido → qa → orquestador (pestaña «Decisiones») | P11 pasa; ninguna frase normal cae en persona; pruebas locales en verde |
| 6 | **Celular.** Tú pruebas la página. Si algo falla, frontend corrige, qa verifica y el orquestador sube una versión nueva | Tú · frontend · qa · orquestador | Se ve y funciona en el celular; el hash local es igual al del editor |
| 7 | **Notebook con salidas reales**, y la comparación V2 → V3 si hubo V3 | medicion · qa | Al abrir el `.ipynb` se ven los conteos, y coinciden con `pruebas/` |
| 8 | **Orden y auditoría.** Mover `prompt.md` a `relevo/pedido_reestructuracion.md` con **rutas relativas** (sin tu usuario) y una nota del cambio. Revisar enlaces, `snake_case`, clave, cédulas, teléfonos, cifras viejas y que HOME, ESTADO, documento y LEEME digan lo mismo | orquestador · qa | 0 enlaces rotos; 0 claves o datos personales; 0 cifras desactualizadas |
| 9 | **Guion de la defensa** en `entregables/defensa_logistica_cayena.md` (detalle abajo) | El orquestador lo escribe; tú lo ensayas | Cabe en 8 minutos y cada afirmación enlaza su evidencia |
| 10 | **Repositorio privado en GitHub.** Lo creas tú; el push lo haces tú o lo autorizas | Tú · orquestador | Repositorio privado, sin la clave y sin datos personales |
| 11 | **`reflexion.md`.** Ejemplos de la bitácora que te pueden servir: el 404 de `gemini-2.5-flash`, la pestaña vieja que pisó el código, las «82 filas» que eran 80, la V2 que mejoró el contenido sin cambiar la salida, `acosa` frente a `acos` | Tú | Responde las 3 preguntas de la guía con ejemplos |
| 12 | **Cierre.** ESTADO, bitácora, HOME, decisiones y `relevo/` al día. Apps Script igual a `entregables/` (hash) | orquestador · qa (verificación final) | La lista del §5 completa |

**Orden recomendado:** 0 → 1 → 2 → 3 → 4 → 7 → 8 → 9 → 10 → 12.
- El bloque 5 es opcional; si lo haces, va antes del 4.
- El 6 y el 11 pueden ir en cualquier momento.

**Guion de la defensa (bloque 9):**
1. HOME en 30 segundos.
2. ESTADO y dos decisiones:
   - D4/D13: la trampa, que el código obliga a cumplir.
   - D6/D14: lo delicado nunca llega a la IA.
3. Demo: las 3 salidas y el dato en vivo.
4. V1 contra V2, y P03-2.
5. Un error del agente y cómo se detectó: el 404 que apareció en el Registro (D15 → D20), o el código pisado que se vio por el hash.

- **Plan B de la demo:** si el próximo feriado es el 25-dic o el 1-ene, la trampa no se ve. Usa P02: «¿Cuándo es el Día de Reyes?».
- **Ten preparadas dos razones:**
  - Por qué las fuentes salen como etiquetas (D22).
  - Por qué los textos fijos son más largos que «Esto lo atiende una persona» (D23).

## 5. Lista final, por criterio de la guía

- **El chatbot funciona (12):**
  - El «Listo cuando» pasa en una sola conversación.
  - El correo llegó.
  - Se ve bien en el celular.
- **La carpeta y el método (10):**
  - HOME, ESTADO y bitácora al día.
  - Decisiones con fecha y razón.
  - `AGENTS.md` con sus roles.
  - `relevo/` al día.
  - Repositorio privado.
- **Pruebas y medición (8):**
  - Pruebas escritas antes de correrlas.
  - Notebook con salidas: V1 contra V2.
  - D26 tomada.
- **Hacerlo tuyo:** Oni ✅ · renuncia ✅ · 2 documentos tuyos, cargados.
- **Reflexión (4):** con ejemplos de la bitácora.
- **Defensa (6):** guion ensayado, con plan B.
- **Reglas que no se negocian:**
  - Buscar la clave da 0 resultados.
  - 0 datos personales, incluida tu ruta de usuario.
  - Nada publicado sin tu decisión.

## 6. Lo que ningún agente hace

- Escribir tus documentos propios o tu reflexión.
- Decidir por ti P03-2, D5 o el `.gitignore`.
- Revocar la clave, crear el repositorio o subirlo sin que lo pidas.
- Abrir la URL a otras personas o leer tu correo.
- Tocar `insumos/`.
