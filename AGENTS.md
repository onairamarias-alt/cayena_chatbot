# Asistente interno de Logística Cayena — instrucciones para el agente

- Al empezar, lee solo `ESTADO.md` y el archivo que necesite la tarea.
- `documento_logistica_cayena.md` manda sobre el proyecto; `ESTADO.md` dice qué sigue; la bitácora registra lo hecho.
- Trabaja **un bloque a la vez**. Muestra el plan antes de escribir código y espera mi aprobación para pasar al siguiente.
- **La clave nunca va en el código, en el HTML ni en el chat.** Se lee de las propiedades del script (`GEMINI_API_KEY`). Si la ves escrita en un archivo, para y avísame.
- **Nunca envíes nada** a nadie ni publiques nada. Las pruebas de correo van solo a la dirección de RR. HH. de prueba.
- **Ningún dato personal** en documentos, pruebas, Registro ni repositorio: nada de cédulas, teléfonos, nombres reales de empleados ni detalles de una denuncia.
- El bot no da asesoría legal ni laboral, no opina sobre casos y no calcula pagos o salarios. Si un cambio lo permite, es un error.
- **La fecha oficial de un feriado la da la API; el día que se disfruta lo dice REG-03.** Si el bot solo repite la API, es un error (D4).
- No instales paquetes ni uses librerías externas sin preguntar.
- **`insumos/` es solo de lectura** (la guía, el tema y el ZIP del ejemplo). No se modifica, no se renombra y no se borra nada de ahí.
- Los archivos y carpetas **nuevos** van en `snake_case` (minúsculas, números y `_`, sin tildes ni guiones). Los nombres que fija la guía se conservan: `HOME.md`, `ESTADO.md`, `AGENTS.md`, `CLAUDE.md`, `LEEME.md`, `Atlas/`, `Fuentes/`, `Code.gs`, `Index.html` (D10). También `.claude/`, que fija Claude Code (D25).
- No inventes datos de la empresa, resultados ni estadísticas. Lo que no está en una fuente se marca como **pendiente** o **supuesto**.
- No digas «listo» sin evidencia: qué corriste, qué salió y si se cumple el «Listo cuando» del documento.
- Al cerrar una sesión con trabajo hecho, el orquestador actualiza `ESTADO.md` y la bitácora (ver «Roles»). Las correcciones se anotan con fecha y motivo, sin borrar decisiones anteriores.

## Roles

Sistema de agentes por rol (D25). Las reglas de arriba valen para todos. Esta sección es la fuente: los agentes de `.claude/agents/` remiten a ella. **Si cambia la tabla, cambia también el archivo del rol.**

- **Orquestador = la sesión principal.** Lee `ESTADO.md` y propone el bloque con el pedido de 5 campos y lo que hace cada rol. Espera mi aprobación, reparte, integra y cierra la sesión. A cada rol le pasa el pedido ya aprobado y completo, para que no tenga que adivinar.
- **Un dueño por archivo.** Un rol no modifica archivos de otro: lo pide en su informe.
- **Pruebas antes de cambiar.** QA escribe primero la prueba o la salida esperada; después trabajan los demás.
- **Nadie se verifica a sí mismo.** Si QA dice «no pasa», el trabajo vuelve al dueño. Después de 2 vueltas, decido yo.
- **Un subagente recibe un bloque ya aprobado.** Lo ejecuta sin volver a pedir aprobación y no hace nada fuera de él. Si aparece una decisión, se detiene y la devuelve.
- **Solo el orquestador toca Google:** la hoja, el editor de Apps Script, la implementación, el correo, el navegador y la exportación del Registro. Lo hace con mi aprobación y comparando el hash antes de subir. También es el único que escribe `ESTADO.md`, la bitácora y las decisiones.
- **En paralelo, solo roles que tocan archivos distintos.**
- **El archivo de un rol no se edita mientras ese rol trabaja.** Si hay que cambiarlo, se espera a su informe o se le pide que lo vuelva a leer.
- **Informe de cierre** (todos los roles):
  1. qué archivos y secciones cambiaron;
  2. qué se corrió y qué salió;
  3. si se cumple el «Listo cuando», punto por punto;
  4. qué queda para que yo decida o para otro rol.

  Sin evidencia no hay «listo».

| Rol | Modifica solo | Comprueba con |
|---|---|---|
| **orquestador** | `HOME.md`, `ESTADO.md`, el documento, la bitácora, `AGENTS.md`, `plan_reforma_logistica_cayena.md`, `relevo/`, `.claude/agents/`, `entregables/LEEME.md`, `entregables/montaje_logistica_cayena.md`, el guion de la defensa, `.gitignore`. Guarda el CSV de `datos/` desde la exportación real | El informe de QA |
| **contenido** | `Atlas/`: documentos, `instrucciones_bot.md`, `decisiones_persona.md`, `Fuentes/fuentes.md`. Integra mis documentos propios, pero no los escribe | Coherencia entre los REG-xx; días de la semana con Python; nada inventado |
| **backend** | `entregables/Code.gs`; la documentación técnica §1–4 y §7. Los scripts temporales de carga (D19) se escriben fuera del proyecto | Pruebas locales (las corre, no las edita) |
| **frontend** | `entregables/Index.html`; la documentación técnica §5 | Pruebas locales: sintaxis y sin `innerHTML`. Sin librerías ni fuentes externas (D24) |
| **qa** | `pruebas/`, `entregables/prueba_local_code_gs.js`, `entregables/prueba_local_nager.json`; la documentación técnica §6 | Pruebas locales; auditoría de clave, datos personales, enlaces, `snake_case` y cifras; el «Listo cuando». Veredicto: pasa o no pasa |
| **medicion** | `notebooks/`, `datos/LEEME.md`. El CSV no lo toca | Ejecuta el notebook con Python y guarda salidas reales |
