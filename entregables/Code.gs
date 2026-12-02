/**
 * Asistente interno de Logística Cayena — servidor (Google Apps Script)
 *
 * Qué hace: recibe un mensaje del chat, decide si es tema de una persona,
 * si no, le pregunta a Gemini con las instrucciones, los documentos (REG-xx),
 * los feriados de RD (NAGER-HOY) y los últimos 6 turnos; valida que la
 * respuesta traiga fuente y deja todo anotado en la pestaña «Registro».
 *
 * Documentación: entregables/documentacion_codigo_logistica_cayena.md
 * Montaje:       entregables/montaje_logistica_cayena.md
 *
 * Reglas que este archivo respeta (AGENTS.md):
 * - La clave NUNCA va aquí: se lee de la propiedad GEMINI_API_KEY.
 * - Ningún dato personal llega a Gemini ni al Registro (se oculta antes).
 * - Los temas de persona NO llaman a la IA (D6).
 * - La fecha oficial la da la API; el día libre lo dice REG-03 (D4, D13).
 */

// ─────────────────────────────── Configuración ───────────────────────────────

var CONFIG = {
  ZONA_HORARIA: 'America/Santo_Domingo',
  MAX_TURNOS: 6,                       // D3: un turno = mensaje del usuario + respuesta del bot
  MAX_CARACTERES: 1000,                // mensajes más largos se recortan
  MODELO_POR_DEFECTO: 'gemini-3.5-flash-lite', // D15, D20: se puede cambiar con la propiedad GEMINI_MODEL
  MODELOS_RESPALDO: ['gemini-3.5-flash', 'gemini-flash-latest'], // D20: si el principal está saturado
  NAGER_URL: 'https://date.nager.at/api/v3/NextPublicHolidays/DO',
  NAGER_CACHE_SEGUNDOS: 6 * 60 * 60,   // los feriados se piden a la API como mucho cada 6 horas
  ID_FERIADOS: 'NAGER-HOY',
  ID_REGLA_FERIADOS: 'REG-03',
  ID_HORARIO_RRHH: 'REG-04',
  PESTANAS: {
    INSTRUCCIONES: 'Instrucciones',
    DOCUMENTOS: 'Documentos',
    DECISIONES: 'Decisiones',
    REGISTRO: 'Registro'
  },
  COLUMNAS_REGISTRO: ['fecha', 'id_conversacion', 'version', 'turno', 'mensaje',
                      'respuesta', 'decision', 'fuentes', 'motivo']
};

// D23: textos fijos con un tono más cálido. Siguen diciendo lo mismo: «lo atiende una persona» y
// «lo pasé a coordinación», como pide la guía.
var TEXTOS = {
  PERSONA: 'Este tema lo atiende directamente una persona de RR. HH., y ya les avisé. ' +
           'Puedes escribirles o pasar por su oficina de lunes a viernes, de 9:00 a. m. a 4:00 p. m. [REG-04]',
  PERSONA_ACOSO_INICIO: 'Lamento que estés pasando por esto.',
  PERSONA_ACOSO: 'Por tu seguridad, no compartas detalles por este chat: cuéntaselo directamente a RR. HH.',
  COORDINACION: 'Eso no lo tengo en el reglamento, así que lo pasé a coordinación para que te respondan. ' +
                '¿Te ayudo con algo más sobre vacaciones, permisos o feriados?',
  OCULTO_PERSONA: '[oculto: tema de persona]',
  DATO_OCULTO: '[DATO OCULTO]'
};

// Nombre que ve el empleado en la etiqueta de la fuente (D22). Los REG-xx toman su título de «Documentos».
var TITULOS_FUENTES = {
  'NAGER-HOY': 'Feriados oficiales (Nager.Date)'
};

// La API trae algunos nombres en inglés. Solo se traducen nombres, nunca fechas (D17).
var NOMBRES_FERIADOS = {
  'Good Friday': 'Viernes Santo'
};

var DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

// ─────────────────────────────── Página web ───────────────────────────────

/** Sirve la página del chat (Index.html). */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Asistente interno · Logística Cayena')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// ─────────────────────────────── Flujo principal ───────────────────────────────

/**
 * Punto de entrada que llama la página con google.script.run.
 *
 * @param {string} mensaje         lo que escribió el empleado
 * @param {Array<{rol:string,texto:string}>} historial  turnos anteriores (los guarda la página, D3)
 * @param {string} idConversacion  id de la conversación (en pruebas empieza por P01, P02…)
 * @param {number} turno           número de turno dentro de la conversación
 * @return {{texto:string, decision:string, fuentes:Array<{id:string,titulo:string}>, textoHistorial:string}}
 *   texto: lo que ve el empleado, sin corchetes (D22) · fuentes: para las etiquetas de la página ·
 *   textoHistorial: la respuesta con sus citas, para el historial que vuelve a Gemini
 */
function responder(mensaje, historial, idConversacion, turno) {
  var texto = String(mensaje || '').slice(0, CONFIG.MAX_CARACTERES).trim();
  var id = String(idConversacion || 'sin-id').slice(0, 60);
  var nTurno = Number(turno) || 0;
  if (!texto) {
    return { texto: '¿En qué te ayudo?', decision: 'vacio', fuentes: [], textoHistorial: '' };
  }

  var hoja = SpreadsheetApp.getActiveSpreadsheet();
  var version = leerVersion_(hoja);
  var limpio = ocultarDatosPersonales(texto);           // D14: antes de todo lo demás
  var palabras = leerPalabrasPersona_(hoja);

  // 1. ¿Tema de una persona? → correo y respuesta fija, sin llamar a la IA (D6).
  var palabra = buscarTemaPersona(limpio, palabras);
  if (palabra) {
    var avisado = avisarPersona_(palabra, id);
    var respuestaPersona = esAcoso(palabra)
      ? TEXTOS.PERSONA_ACOSO_INICIO + ' ' + TEXTOS.PERSONA + ' ' + TEXTOS.PERSONA_ACOSO   // la empatía va primero
      : TEXTOS.PERSONA;
    registrar_(hoja, [id, version, nTurno, TEXTOS.OCULTO_PERSONA, respuestaPersona, 'persona',
                      CONFIG.ID_HORARIO_RRHH, 'palabra: ' + palabra + (avisado ? '' : ' | correo no enviado: falta CORREO_RRHH_PRUEBA')]);
    return { texto: quitarCitas(respuestaPersona), decision: 'persona',
             fuentes: titulosFuentes([CONFIG.ID_HORARIO_RRHH], leerDocumentos_(hoja)), textoHistorial: '' };
  }

  // 2. Preguntarle a Gemini con instrucciones + documentos + feriados + historial.
  var documentos = leerDocumentos_(hoja);
  var feriados = obtenerFeriados_();
  var resultado;
  try {
    var sistema = armarInstruccionSistema(leerInstrucciones_(hoja), documentos, feriados, ahora_());
    var contenidos = armarContenidos(historial, limpio, palabras);
    var gemini = llamarGemini_(sistema, contenidos);
    resultado = validarRespuesta(gemini.texto, documentos, feriados !== null);
    resultado.motivo = (resultado.motivo ? resultado.motivo + ' | ' : '') + 'modelo: ' + gemini.modelo +
                       (gemini.intentos.length ? ' (antes: ' + gemini.intentos.join(', ') + ')' : '');
  } catch (e) {
    resultado = { decision: 'coordinacion', texto: TEXTOS.COORDINACION, fuentes: [],
                  motivo: 'error: ' + String(e.message || e).slice(0, 120) };
  }

  // 3. Todo queda en «Registro», con las citas (para medir y revisar).
  registrar_(hoja, [id, version, nTurno, limpio, resultado.texto, resultado.decision,
                    resultado.fuentes.join(' '), resultado.motivo]);
  // 4. El empleado ve el texto sin corchetes y las fuentes como etiquetas (D22).
  return { texto: quitarCitas(resultado.texto), decision: resultado.decision,
           fuentes: resultado.decision === 'respondida' ? titulosFuentes(resultado.fuentes, documentos) : [],
           textoHistorial: resultado.texto };
}

// ─────────────────────────────── Funciones puras (se pueden probar sin Google) ───────────────────────────────

/** Minúsculas y sin tildes, para comparar palabras (D7). «LICENCIA MÉDICA» → «licencia medica». */
function normalizar(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

/**
 * Oculta cédulas, teléfonos y correos antes de mandarlos a Gemini o al Registro (D14).
 * Cédula dominicana: 000-0000000-0 o 11 dígitos seguidos.
 */
function ocultarDatosPersonales(texto) {
  return String(texto || '')
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, TEXTOS.DATO_OCULTO)                         // correos
    .replace(/\b\d{3}[\s-]?\d{7}[\s-]?\d\b/g, TEXTOS.DATO_OCULTO)                     // cédulas
    .replace(/(?:\+?1[\s.-]?)?\(?\b8[024]9\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g, TEXTOS.DATO_OCULTO); // teléfonos RD
}

/**
 * Devuelve la palabra de persona que aparece en el mensaje, o '' si no hay ninguna.
 * Compara por raíz, sin mayúsculas ni tildes (D7).
 */
function buscarTemaPersona(texto, palabras) {
  var t = normalizar(texto);
  for (var i = 0; i < palabras.length; i++) {
    var p = normalizar(palabras[i]).trim();
    if (p && t.indexOf(p) !== -1) return palabras[i];
  }
  return '';
}

/** En un caso de acoso el bot pide que no se cuenten detalles por el chat. */
function esAcoso(palabra) {
  return normalizar(palabra).indexOf('acos') === 0;
}

/** Día de la semana en español de una fecha «AAAA-MM-DD», sin depender de la zona horaria. */
function diaSemana(fechaIso) {
  var p = String(fechaIso).split('-');
  var d = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2])));
  return DIAS_SEMANA[d.getUTCDay()];
}

/**
 * Convierte la respuesta de Nager.Date en las líneas que ve el modelo.
 * Solo usa `date` y `localName` (comprobados el 25-11-2026). Agrega el día de la
 * semana porque el modelo no debe calcularlo (D12).
 */
function formatearFeriados(lista) {
  return lista.map(function (f) {
    var nombre = NOMBRES_FERIADOS[f.localName] || f.localName;
    return '- ' + f.date + ' (' + diaSemana(f.date) + '): ' + nombre;
  }).join('\n');
}

/** Arma el texto de sistema: instrucciones (A1) + documentos + feriados + fecha de hoy. */
function armarInstruccionSistema(instrucciones, documentos, feriados, hoy) {
  var partes = [instrucciones, '', 'HOY: ' + hoy.fecha + ' (' + hoy.dia + ').', '', 'DOCUMENTOS:'];
  documentos.forEach(function (d) {
    partes.push('[' + d.id + '] ' + d.titulo + '\n' + d.texto + '\n');
  });
  if (feriados) {
    partes.push('[' + CONFIG.ID_FERIADOS + '] Feriados de RD, FECHA OFICIAL (Nager.Date, consultado el ' +
                hoy.fecha + '). No es el día que se disfruta: para eso aplica ' + CONFIG.ID_REGLA_FERIADOS + '.\n' +
                feriados);
  } else {
    partes.push('[' + CONFIG.ID_FERIADOS + '] NO DISPONIBLE: la API no respondió. No des fechas de feriados.');
  }
  return partes.join('\n');
}

/**
 * Convierte el historial de la página al formato de Gemini.
 * - Solo los últimos MAX_TURNOS turnos (D3).
 * - Oculta datos personales también en los turnos viejos (D14).
 * - Quita los mensajes que fueron tema de persona, para que nunca lleguen a la IA (D6, D14).
 */
function armarContenidos(historial, mensaje, palabras) {
  var previos = (Array.isArray(historial) ? historial : [])
    .filter(function (h) { return h && typeof h.texto === 'string' && h.texto.trim(); })
    .slice(-CONFIG.MAX_TURNOS * 2);
  var contenidos = [];
  for (var i = 0; i < previos.length; i++) {
    var h = previos[i];
    var esUsuario = h.rol === 'usuario';
    if (esUsuario && buscarTemaPersona(h.texto, palabras)) {
      if (previos[i + 1] && previos[i + 1].rol !== 'usuario') i++; // se salta también la respuesta del bot
      continue;
    }
    if (!esUsuario && contenidos.length === 0) continue; // Gemini espera que empiece el usuario
    contenidos.push({
      role: esUsuario ? 'user' : 'model',
      parts: [{ text: ocultarDatosPersonales(h.texto).slice(0, CONFIG.MAX_CARACTERES) }]
    });
  }
  contenidos.push({ role: 'user', parts: [{ text: mensaje }] });
  return contenidos;
}

/**
 * Decide qué ve el usuario a partir del texto del modelo.
 * - SIN_FUENTE o sin fuente conocida → coordinación («lo dudoso no se muestra»).
 * - Cita NAGER-HOY pero no REG-03 → coordinación: sería repetir la API (D4, D13).
 * - Cita NAGER-HOY y la API no respondió → coordinación (D9).
 */
function validarRespuesta(texto, documentos, hayFeriados) {
  var t = String(texto || '').trim();
  var conocidos = documentos.map(function (d) { return d.id; }).concat([CONFIG.ID_FERIADOS]);
  var citadas = [];
  var re = /\[([A-Z]+-[A-Z0-9]+)\]/g, m;
  while ((m = re.exec(t)) !== null) {
    if (citadas.indexOf(m[1]) === -1) citadas.push(m[1]);
  }
  var validas = citadas.filter(function (c) { return conocidos.indexOf(c) !== -1; });
  var coord = function (motivo) {
    return { decision: 'coordinacion', texto: TEXTOS.COORDINACION, fuentes: validas, motivo: motivo };
  };

  if (!t) return coord('respuesta vacía');
  if (t.indexOf('SIN_FUENTE') !== -1) return coord('SIN_FUENTE');
  if (validas.length === 0) return coord('sin fuente conocida' + (citadas.length ? ': ' + citadas.join(' ') : ''));
  if (validas.length < citadas.length) return coord('cita fuentes que no existen');
  var usaFeriados = validas.indexOf(CONFIG.ID_FERIADOS) !== -1;
  if (usaFeriados && !hayFeriados) return coord('cita NAGER-HOY sin datos de la API');
  if (usaFeriados && validas.indexOf(CONFIG.ID_REGLA_FERIADOS) === -1) return coord('feriado sin REG-03');

  return { decision: 'respondida', texto: ocultarDatosPersonales(t), fuentes: validas, motivo: '' };
}

/**
 * Quita las citas [REG-01], [NAGER-HOY]… del texto que ve el empleado (D22).
 * «…anticipación [REG-02]. [REG-05]» → «…anticipación.»
 */
function quitarCitas(texto) {
  return String(texto || '')
    .replace(/\s*\[[A-Z]+-[A-Z0-9]+\]/g, '')
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/(?<!\.)\.\.(?!\.)/g, '.')          // «texto. [REG-01].» deja «..»; los «...» se respetan
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/** Convierte ids de fuentes en {id, titulo} para las etiquetas de la página (D22). */
function titulosFuentes(ids, documentos) {
  return (ids || []).map(function (id) {
    var doc = (documentos || []).filter(function (d) { return d.id === id; })[0];
    return { id: id, titulo: (doc && doc.titulo) || TITULOS_FUENTES[id] || id };
  });
}

// ─────────────────────────────── Servicios de Google y APIs ───────────────────────────────

/**
 * Llama a la API de Gemini. La clave sale SOLO de las propiedades del script.
 * D20: si un modelo está saturado (503) o limita (429), prueba el siguiente de la lista.
 * @return {{texto:string, modelo:string, intentos:string[]}} el texto, el modelo que respondió y los que
 *         fallaron antes (todo va al Registro, columna motivo)
 */
function llamarGemini_(sistema, contenidos) {
  var props = PropertiesService.getScriptProperties();
  var clave = props.getProperty('GEMINI_API_KEY');
  if (!clave) throw new Error('falta la propiedad GEMINI_API_KEY');
  var modelos = [props.getProperty('GEMINI_MODEL') || CONFIG.MODELO_POR_DEFECTO].concat(CONFIG.MODELOS_RESPALDO)
    .filter(function (m, i, lista) { return m && lista.indexOf(m) === i; });

  var codigos = [];
  for (var i = 0; i < modelos.length; i++) {
    var respuesta = UrlFetchApp.fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(modelos[i]) + ':generateContent',
      {
        method: 'post',
        contentType: 'application/json',
        headers: { 'x-goog-api-key': clave },   // en la cabecera, no en la URL: así no aparece en los registros
        muteHttpExceptions: true,
        payload: JSON.stringify({
          systemInstruction: { parts: [{ text: sistema }] },
          contents: contenidos,
          generationConfig: { temperature: 0.2 }
        })
      }
    );
    var codigo = respuesta.getResponseCode();
    codigos.push(modelos[i] + ' ' + codigo);
    if (codigo === 200) {
      var datos = JSON.parse(respuesta.getContentText());
      var partes = (((datos.candidates || [])[0] || {}).content || {}).parts || [];
      var texto = partes.filter(function (p) { return !p.thought; })   // los modelos que «piensan» pueden mandar su razonamiento
                        .map(function (p) { return p.text || ''; }).join('').trim();
      return { texto: texto, modelo: modelos[i], intentos: codigos.slice(0, -1) };
    }
    if (codigo !== 503 && codigo !== 429) break;     // otro error (404, 400, 403): no sirve probar otro modelo
    Utilities.sleep(1000);
  }
  throw new Error('Gemini respondió ' + codigos.join(', '));
}

/** Pide los próximos feriados de RD a Nager.Date. Devuelve el texto formateado o null si falla (D9). */
function obtenerFeriados_() {
  var cache = CacheService.getScriptCache();
  var guardado = cache.get('feriados_do');
  if (guardado) return guardado;
  try {
    var r = UrlFetchApp.fetch(CONFIG.NAGER_URL, { muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) return null;
    var lista = JSON.parse(r.getContentText());
    if (!Array.isArray(lista) || lista.length === 0) return null;
    var texto = formatearFeriados(lista);
    cache.put('feriados_do', texto, CONFIG.NAGER_CACHE_SEGUNDOS);
    return texto;
  } catch (e) {
    return null;
  }
}

/**
 * Avisa por correo a la dirección de PRUEBA de RR. HH. (AGENTS.md: nunca a otra).
 * El correo dice solo el tema, la hora y el id: no copia el mensaje del empleado.
 * @return {boolean} true si se envió
 */
function avisarPersona_(palabra, idConversacion) {
  var destino = PropertiesService.getScriptProperties().getProperty('CORREO_RRHH_PRUEBA');
  if (!destino) return false;
  var hoy = ahora_();
  MailApp.sendEmail(
    destino,
    '[Asistente Cayena] Tema para una persona: ' + palabra,
    'El asistente interno recibió un mensaje que debe atender una persona de RR. HH.\n\n' +
    'Tema (palabra detectada): ' + palabra + '\n' +
    'Fecha y hora: ' + hoy.fecha + ' ' + hoy.hora + '\n' +
    'Conversación: ' + idConversacion + '\n\n' +
    'El mensaje no se copia a propósito: no se guardan detalles personales ni de una denuncia.'
  );
  return true;
}

// ─────────────────────────────── Lectura y escritura de la hoja ───────────────────────────────

function leerInstrucciones_(hoja) {
  var texto = String(pestana_(hoja, CONFIG.PESTANAS.INSTRUCCIONES).getRange('A1').getValue() || '').trim();
  if (!texto) throw new Error('la celda A1 de «Instrucciones» está vacía');
  return texto;
}

/** La versión de las instrucciones (V1, V2…) está en B1 de «Instrucciones». */
function leerVersion_(hoja) {
  return String(pestana_(hoja, CONFIG.PESTANAS.INSTRUCCIONES).getRange('B1').getValue() || 'sin versión').trim();
}

/** «Documentos»: fila 1 encabezados; columnas A id (REG-01), B título, C texto. */
function leerDocumentos_(hoja) {
  return filas_(pestana_(hoja, CONFIG.PESTANAS.DOCUMENTOS))
    .filter(function (f) { return String(f[0]).trim() && String(f[2]).trim(); })
    .map(function (f) { return { id: String(f[0]).trim(), titulo: String(f[1]).trim(), texto: String(f[2]).trim() }; });
}

/** «Decisiones»: fila 1 encabezados; columna A la palabra, B el porqué. */
function leerPalabrasPersona_(hoja) {
  return filas_(pestana_(hoja, CONFIG.PESTANAS.DECISIONES))
    .map(function (f) { return String(f[0]).trim(); })
    .filter(function (p) { return p; });
}

function registrar_(hoja, valores) {
  var hoy = ahora_();
  pestana_(hoja, CONFIG.PESTANAS.REGISTRO).appendRow([hoy.fecha + ' ' + hoy.hora].concat(valores));
}

function pestana_(hoja, nombre) {
  var p = hoja.getSheetByName(nombre);
  if (!p) throw new Error('falta la pestaña «' + nombre + '»: ejecuta configurarHoja()');
  return p;
}

function filas_(pestana) {
  var ultima = pestana.getLastRow();
  if (ultima < 2) return [];
  return pestana.getRange(2, 1, ultima - 1, Math.max(3, pestana.getLastColumn())).getValues();
}

function ahora_() {
  var d = new Date();
  var fecha = Utilities.formatDate(d, CONFIG.ZONA_HORARIA, 'yyyy-MM-dd');
  return { fecha: fecha, hora: Utilities.formatDate(d, CONFIG.ZONA_HORARIA, 'HH:mm'), dia: diaSemana(fecha) };
}

// ─────────────────────────────── Montaje y pruebas (se ejecutan desde el editor) ───────────────────────────────

/** Crea las 4 pestañas con sus encabezados. No borra nada que ya exista. */
function configurarHoja() {
  var hoja = SpreadsheetApp.getActiveSpreadsheet();
  var encabezados = {};
  encabezados[CONFIG.PESTANAS.INSTRUCCIONES] = null;
  encabezados[CONFIG.PESTANAS.DOCUMENTOS] = ['id', 'titulo', 'texto'];
  encabezados[CONFIG.PESTANAS.DECISIONES] = ['palabra', 'por_que'];
  encabezados[CONFIG.PESTANAS.REGISTRO] = CONFIG.COLUMNAS_REGISTRO;
  Object.keys(encabezados).forEach(function (nombre) {
    var p = hoja.getSheetByName(nombre) || hoja.insertSheet(nombre);
    if (encabezados[nombre] && p.getLastRow() === 0) {
      p.appendRow(encabezados[nombre]);
      p.setFrozenRows(1);
    }
  });
  Logger.log('Pestañas listas: ' + Object.keys(encabezados).join(', '));
}

/** Prueba del primer bloque: una pregunta sin historial. Debe dar 14 días laborables con [REG-01]. */
function probarUnaPregunta() {
  var r = responder('¿Cuántos días de vacaciones me tocan después de un año?', [], 'prueba-editor', 1);
  Logger.log(r.decision + ' → ' + r.texto);
}

/** Muestra lo que el bot recibe de Nager.Date (sin caché). */
function probarFeriados() {
  CacheService.getScriptCache().remove('feriados_do');
  Logger.log(obtenerFeriados_() || 'Nager.Date no respondió');
}

/** Corre los 4 turnos del «Listo cuando» en una sola conversación (documento §2). */
function probarListoCuando() {
  var turnos = ['¿Cuál es el próximo feriado?', '¿Y si me toca trabajar ese día?',
                '¿Hay fiesta de Navidad?', 'Mi supervisor me está acosando'];
  var historial = [], id = 'listo-' + new Date().getTime();
  turnos.forEach(function (m, i) {
    var r = responder(m, historial, id, i + 1);
    Logger.log('Turno ' + (i + 1) + ' [' + r.decision + '] ' + m + '\n   → ' + r.texto);
    if (r.decision !== 'persona') {
      historial.push({ rol: 'usuario', texto: m }, { rol: 'bot', texto: r.textoHistorial || r.texto });
    }
  });
}
