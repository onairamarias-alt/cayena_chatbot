# Temas que siempre atiende una persona (pestaña «Decisiones»)

Si el mensaje contiene una de estas palabras, el bot responde «Esto lo atiende una persona de RR. HH.», le manda un correo y **no llama a la IA**. El correo dice solo el tema y la hora; no copia el mensaje del empleado.

| Palabra (columna A) | Por qué |
|---|---|
| despid | Atrapa «despido», «me despidieron», «despidos» (D6) |
| despedido | Atrapa «estoy despedido» (no coincide con «despedida»: ver abajo) |
| acoso | Lo más delicado del proyecto: un bot no lo puede manejar (D6) |
| acosa | Atrapa «me acosa», «acosando», «acosado» |
| salario | Lo decide y lo explica una persona (D6) |
| sueldo | Igual que salario |
| aumento | Una solicitud de aumento la recibe una persona (D6) |
| licencia medica | Un tema de salud no lo resuelve un bot (D6) |
| renuncia | **Regla propia (D8):** una renuncia o su liquidación tiene consecuencias legales y la maneja una persona |

**Cómo se compara:** sin mayúsculas y sin tildes. Si no, «Mi supervisor me ACOSA» o «licencia médica» no coinciden al pie de la letra (D7).

**Qué responde en un caso de acoso:** además del aviso, pide que **no cuente detalles por el chat** y le da la hora de atención de RR. HH. (REG-04). No pregunta qué pasó.

**Lo que no está a propósito:**
- «licencia» sola: «licencia de matrimonio» y «licencia por nacimiento» están en REG-02 y el bot sí las responde (D8).
- «pago» y «pagan»: «¿me pagan el feriado si trabajo?» tiene que responderla el bot con REG-03, que dice que el cálculo lo explica RR. HH. Con «pago» como palabra, caería en persona sin respuesta.
- «aumentan»: «¿aumentan los días de vacaciones con los años?» tiene que responderla el bot con REG-01. La palabra es «aumento», que no está dentro de «aumentan».
- «despedida»: «¿hay despedida de fin de año?» no es un tema de persona; va a coordinación.
