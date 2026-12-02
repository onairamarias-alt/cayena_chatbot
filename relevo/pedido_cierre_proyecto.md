# Pedido para seguir en un chat nuevo — cerrar el proyecto final

> Escrito el 30-11-2026, cuando la conversación anterior ya era muy larga. El chatbot «Oni» está montado (versión 3), con V1 y V2 medidas. Copiar el bloque en un chat **nuevo** del agente, abierto en esta carpeta.

```
Tarea:            cerrar el proyecto final de Logística Cayena. Hoy toca:
                  [elige uno: decidir la salida esperada de P03-2 / escribir y
                  medir una V3 / revisar mis documentos propios REG-06 y REG-07 /
                  preparar la defensa].
Para qué:         dejar la carpeta lista para la entrega y la defensa de la Clase 8.
Dónde mirar:      ESTADO.md primero. Después, solo lo que haga falta:
                  documento_logistica_cayena.md (decisiones D1–D24),
                  pruebas/pruebas_logistica_cayena.md (V1 y V2, 28/29 cada una),
                  Atlas/instrucciones_bot.md (V1 y V2),
                  entregables/montaje_logistica_cayena.md (registro del montaje).
Listo cuando:     lo que se pida tiene evidencia (qué se corrió y qué salió),
                  las pruebas locales siguen en 75/75
                  (entregables/prueba_local_code_gs.js) y ESTADO y la bitácora
                  quedan al día.
Fuera de alcance: la clave (vive solo en las propiedades del script; nunca en el
                  chat ni en archivos); publicar o abrir el acceso de la URL;
                  enviar correos a direcciones que no sean la de prueba;
                  escribir reflexion.md (es mía); cambiar insumos/.
```

**Lo que el agente debe saber antes de empezar:**
- **Apps Script:** proyecto unido a la hoja «Asistente logistica cayena». Antes de subir código, comparar el hash del editor con `entregables/`: una pestaña vieja pisó el código una vez. Después de cambiar código, hay que crear una **versión nueva** de la implementación.
- **Modelo:** `gemini-3.5-flash-lite`, con respaldo (D20). `gemini-2.5-flash` ya no existe para la clave.
- **Medición:** abrir la URL con `?prueba=P01`… En B1 de «Instrucciones» va la versión. Exportar el Registro a `datos/` y correr el notebook.
- **Pendientes del usuario:** revocar la clave pegada en el chat si sigue en uso, confirmar los correos de prueba, `reflexion.md` y el repositorio privado.

Antes de dejarlo escribir: pedirle **el plan** y revisarlo contra el «Fuera de alcance».
