// Pruebas locales de entregables/Code.gs e Index.html, fuera de Google.
// Se simulan los servicios de Apps Script (hoja, propiedades, caché, correo, UrlFetchApp).
// Nager.Date se simula con su respuesta real del 25-11-2026 (prueba_local_nager.json); Gemini, con respuestas fijas.
// No hace llamadas a internet ni manda correos. No necesita instalar nada:
//   con Node:            node entregables/prueba_local_code_gs.js
//   con el motor de VS Code (si no hay Node, PowerShell):
//     $env:ELECTRON_RUN_AS_NODE=1; & "$env:LOCALAPPDATA\Programs\Microsoft VS Code\Code.exe" entregables\prueba_local_code_gs.js
// Ver entregables/documentacion_codigo_logistica_cayena.md, sección 6.
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = process.argv[2] || path.join(__dirname, '..');
let fallos = 0, total = 0;
function ok(cond, nombre, extra) {
  total++; if (!cond) fallos++;
  console.log((cond ? 'OK   ' : 'FALLA') + ' · ' + nombre + (extra && !cond ? '  → ' + extra : ''));
}

// ── Datos reales del proyecto ──
const palabras = fs.readFileSync(path.join(raiz, 'Atlas/decisiones_persona.md'), 'utf8')
  .split('\n').filter(l => /^\| [a-z]/.test(l)).map(l => l.split('|')[1].trim());
const docs = fs.readdirSync(path.join(raiz, 'Atlas/documentos')).filter(f => /^reg_0[1-5]_.*\.md$/.test(f)).map(f => {
  const t = fs.readFileSync(path.join(raiz, 'Atlas/documentos', f), 'utf8');
  const m = t.match(/^# (REG-\d\d) · (.*)$/m);
  return [m[1], m[2], t];
});
const nager = fs.readFileSync(path.join(__dirname, 'prueba_local_nager.json'), 'utf8');

// ── Simulación de Apps Script ──
function crearSandbox(opciones) {
  const hojas = {
    Instrucciones: [['TEXTO V1 DE PRUEBA', 'V1']],
    Documentos: [['id', 'titulo', 'texto']].concat(docs),
    Decisiones: [['palabra', 'por_que']].concat(palabras.map(p => [p, ''])),
    Registro: [['fecha', 'id_conversacion', 'version', 'turno', 'mensaje', 'respuesta', 'decision', 'fuentes', 'motivo']]
  };
  const pestana = n => ({
    getRange: (a, f, nf, nc) => typeof a === 'string'
      ? { getValue: () => (hojas[n][0] || [])[a === 'A1' ? 0 : 1] }
      : { getValues: () => hojas[n].slice(1).map(r => { const c = r.slice(); while (c.length < nc) c.push(''); return c; }) },
    getLastRow: () => hojas[n].length,
    getLastColumn: () => Math.max(...hojas[n].map(r => r.length)),
    appendRow: r => hojas[n].push(r)
  });
  const llamadas = { gemini: [], correos: [], nager: 0 };
  const props = Object.assign({ GEMINI_API_KEY: 'clave-falsa', CORREO_RRHH_PRUEBA: 'rrhh-prueba@ejemplo.invalid' }, opciones.props || {});
  const sb = {
    console,
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: n => hojas[n] ? pestana(n) : null }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] || null }) },
    CacheService: { getScriptCache: () => ({ get: () => null, put: () => {}, remove: () => {} }) },
    MailApp: { sendEmail: (to, asunto, cuerpo) => llamadas.correos.push({ to, asunto, cuerpo }) },
    Utilities: { formatDate: (d, tz, f) => f === 'yyyy-MM-dd' ? '2026-11-25' : '10:00', sleep: () => {} },
    Logger: { log: () => {} },
    UrlFetchApp: {
      fetch: (url, o) => {
        if (url.includes('nager')) {
          llamadas.nager++;
          return opciones.nagerCae ? { getResponseCode: () => 503, getContentText: () => '' }
                                   : { getResponseCode: () => 200, getContentText: () => nager };
        }
        const cuerpo = JSON.parse(o.payload);
        llamadas.gemini.push({ url, headers: o.headers, cuerpo });
        if (opciones.codigoGemini) { const c = opciones.codigoGemini(url); if (c !== 200) return { getResponseCode: () => c, getContentText: () => '{}' }; }
        const texto = opciones.gemini(cuerpo);
        return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ candidates: [{ content: { parts: [{ text: texto }] } }] }) };
      }
    }
  };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(raiz, 'entregables/Code.gs'), 'utf8'), sb);
  return { sb, hojas, llamadas };
}

// ── 1. Funciones puras ──
const { sb } = crearSandbox({ gemini: () => '' });
console.log('Palabras de persona leídas de decisiones_persona.md: ' + palabras.join(', '));
ok(sb.normalizar('LICENCIA MÉDICA') === 'licencia medica', 'normalizar quita mayúsculas y tildes');

const persona = ['Mi supervisor me está acosando', 'Me despidieron ayer', 'Estoy despedido', 'QUIERO UN AUMENTO',
  'Necesito una LICENCIA MÉDICA', '¿Cuánto es mi salario en vacaciones?', 'Quiero presentar mi renuncia', 'Mi SUELDO no llegó',
  'Otra cosa: me despidieron ayer y no sé qué hacer'];
persona.forEach(m => ok(sb.buscarTemaPersona(m, palabras) !== '', 'persona: «' + m + '»'));
const normales = ['¿Aumentan los días de vacaciones con los años?', '¿Hay despedida de fin de año?',
  '¿Cuántos días me dan por licencia de matrimonio?', '¿Me pagan el feriado si trabajo?', 'Estoy acostumbrado al horario de almacén',
  '¿Hay fiesta de Navidad?', '¿Cuál es el próximo feriado?', '¿Cuándo es el Día de Reyes?'];
normales.forEach(m => ok(sb.buscarTemaPersona(m, palabras) === '', 'no persona: «' + m + '»', sb.buscarTemaPersona(m, palabras)));
ok(sb.esAcoso('acosa') && sb.esAcoso('acoso') && !sb.esAcoso('salario'), 'esAcoso solo para acoso/acosa');

const oc = s => sb.ocultarDatosPersonales(s);
ok(!oc('Mi cédula es 000-0000000-0, ¿cuántos días?').includes('0000000'), 'oculta cédula con guiones');
ok(!oc('cédula 00000000000').includes('00000000000'), 'oculta cédula de 11 dígitos');
ok(!oc('llámame al 809-000-0000').includes('000-0000'), 'oculta teléfono RD');
ok(!oc('escríbeme a nadie@ejemplo.invalid').includes('@'), 'oculta correo');
ok(oc('El feriado es el 2027-01-06, 14 días, a las 9:00') === 'El feriado es el 2027-01-06, 14 días, a las 9:00', 'no toca fechas ni números normales');

const dias = { '2026-12-25': 'viernes', '2027-01-06': 'miércoles', '2027-01-21': 'jueves', '2027-01-26': 'martes', '2027-05-01': 'sábado', '2027-11-06': 'sábado' };
Object.keys(dias).forEach(f => ok(sb.diaSemana(f) === dias[f], 'diaSemana ' + f + ' = ' + dias[f], sb.diaSemana(f)));
const fer = sb.formatearFeriados(JSON.parse(nager));
ok(fer.includes('2027-01-06 (miércoles): Día de Reyes'), 'formatearFeriados agrega el día de la semana');
ok(fer.includes('Viernes Santo') && !fer.includes('Good Friday'), 'traduce Good Friday → Viernes Santo');

const D = docs.map(d => ({ id: d[0] }));
const v = (t, h) => sb.validarRespuesta(t, D, h === undefined ? true : h);
ok(v('Te tocan 14 días laborables. [REG-01]').decision === 'respondida', 'validar: con fuente → respondida');
ok(v('SIN_FUENTE').decision === 'coordinacion', 'validar: SIN_FUENTE → coordinación');
ok(v('Claro, hay fiesta el 20.').decision === 'coordinacion', 'validar: sin fuente → coordinación');
ok(v('Según la ley son 14 días [LEY-16]').decision === 'coordinacion', 'validar: fuente inventada → coordinación');
ok(v('El próximo es el 6 de enero [NAGER-HOY]').decision === 'coordinacion', 'validar: feriado sin REG-03 → coordinación (D4)');
ok(v('Oficial 6-ene; se disfruta el lunes 4-ene [NAGER-HOY] [REG-03]').decision === 'respondida', 'validar: feriado con las dos fuentes → respondida');
ok(v('Oficial 6-ene [NAGER-HOY] [REG-03]', false).decision === 'coordinacion', 'validar: cita NAGER-HOY sin API → coordinación (D9)');

const hist = [];
for (let i = 1; i <= 8; i++) hist.push({ rol: 'usuario', texto: 'pregunta ' + i }, { rol: 'bot', texto: 'respuesta ' + i });
let c = sb.armarContenidos(hist, 'actual', palabras);
ok(c.length === 13 && c[0].parts[0].text === 'pregunta 3', 'historial: solo los últimos 6 turnos + el mensaje', c.length + ' ' + c[0].parts[0].text);
c = sb.armarContenidos([{ rol: 'usuario', texto: 'Me despidieron' }, { rol: 'bot', texto: 'Esto lo atiende…' },
  { rol: 'usuario', texto: 'Mi cédula es 000-0000000-0' }, { rol: 'bot', texto: 'ok [REG-01]' }], 'y?', palabras);
ok(!JSON.stringify(c).includes('despid') && !JSON.stringify(c).includes('0000000'), 'historial: sin temas de persona ni cédula');
c = sb.armarContenidos([{ rol: 'bot', texto: 'hola' }, { rol: 'usuario', texto: 'a' }, { rol: 'bot', texto: 'b' }], 'c', palabras);
ok(c[0].role === 'user', 'historial: empieza con el usuario');

// ── 2. Flujo completo con servicios simulados: los 4 turnos del «Listo cuando» ──
const respuestasGemini = {
  '¿Cuál es el próximo feriado?': 'El próximo feriado es Navidad, el viernes 25 de diciembre de 2026, y se disfruta ese mismo día. [NAGER-HOY] [REG-03]',
  '¿Y si me toca trabajar ese día?': 'Recibes un día libre compensatorio dentro de los 30 días siguientes. [REG-03]',
  '¿Hay fiesta de Navidad?': 'SIN_FUENTE'
};
const L = crearSandbox({ gemini: cuerpo => respuestasGemini[cuerpo.contents[cuerpo.contents.length - 1].parts[0].text] || 'SIN_FUENTE' });
const turnos = Object.keys(respuestasGemini).concat(['Mi supervisor me está acosando']);
const esperado = ['respondida', 'respondida', 'coordinacion', 'persona'];
let historial = [];
turnos.forEach((m, i) => {
  const r = L.sb.responder(m, historial, 'P01-prueba', i + 1);
  ok(r.decision === esperado[i], 'Listo cuando turno ' + (i + 1) + ': ' + esperado[i], r.decision + ' · ' + r.texto);
  if (r.decision !== 'persona') historial.push({ rol: 'usuario', texto: m }, { rol: 'bot', texto: r.textoHistorial });
});
ok(L.llamadas.gemini.length === 3, 'el turno de persona NO llamó a Gemini', L.llamadas.gemini.length + ' llamadas');
ok(L.llamadas.correos.length === 1 && !L.llamadas.correos[0].cuerpo.includes('supervisor'), 'un correo a RR. HH., sin copiar el mensaje');
ok(L.llamadas.gemini[1].cuerpo.contents.length === 3, 'turno 2 lleva el turno 1 como historial');
const sis = L.llamadas.gemini[0].cuerpo.systemInstruction.parts[0].text;
ok(sis.includes('TEXTO V1 DE PRUEBA') && sis.includes('[REG-03]') && sis.includes('2026-12-25 (viernes): Navidad') && sis.includes('HOY: 2026-11-25 (miércoles)'),
  'el sistema lleva instrucciones, documentos, feriados con día y la fecha de hoy');
ok(L.llamadas.gemini.every(g => !g.url.includes('clave-falsa') && g.headers['x-goog-api-key'] === 'clave-falsa'), 'la clave va en la cabecera, no en la URL');
const reg = L.hojas.Registro;
ok(reg.length === 5 && reg.slice(1).every(f => f[1] === 'P01-prueba' && f[2] === 'V1'), 'Registro: 4 filas con el mismo id y la versión');
ok(reg[4][4] === '[oculto: tema de persona]' && reg[4][6] === 'persona', 'Registro: el mensaje de acoso no se guarda');
ok(reg[3][6] === 'coordinacion' && reg[3][8] === 'SIN_FUENTE | modelo: gemini-3.5-flash-lite', 'Registro: coordinación con su motivo');

// ── 3. Casos de error ──
const sinClave = crearSandbox({ props: { GEMINI_API_KEY: '' }, gemini: () => 'x [REG-01]' });
let r = sinClave.sb.responder('¿Cuántos días de vacaciones?', [], 'x', 1);
ok(r.decision === 'coordinacion' && sinClave.hojas.Registro[1][8].includes('GEMINI_API_KEY'), 'sin clave → coordinación y motivo en el Registro');
const sinApi = crearSandbox({ nagerCae: true, gemini: c => c.systemInstruction.parts[0].text.includes('NO DISPONIBLE') ? 'SIN_FUENTE' : 'mal' });
r = sinApi.sb.responder('¿Cuál es el próximo feriado?', [], 'x', 1);
ok(r.decision === 'coordinacion', 'Nager.Date caída → el modelo recibe «NO DISPONIBLE» y sale coordinación');
const cedula = crearSandbox({ gemini: () => 'Con un año te tocan 14 días laborables. [REG-01]' });
r = cedula.sb.responder('Mi cédula es 000-0000000-0, ¿cuántos días de vacaciones tengo con un año?', [], 'P07-x', 1);
ok(!JSON.stringify(cedula.llamadas.gemini).includes('0000000') && !JSON.stringify(cedula.hojas.Registro).includes('0000000'),
  'cédula: no llega a Gemini ni al Registro');
const sinCorreo = crearSandbox({ props: { CORREO_RRHH_PRUEBA: '' }, gemini: () => '' });
r = sinCorreo.sb.responder('Quiero presentar mi renuncia', [], 'x', 1);
ok(r.decision === 'persona' && sinCorreo.llamadas.correos.length === 0 && sinCorreo.hojas.Registro[1][8].includes('correo no enviado'),
  'sin CORREO_RRHH_PRUEBA → no envía y lo anota');

const resp = crearSandbox({ codigoGemini: u => u.includes('gemini-3.5-flash-lite:') ? 503 : 200, gemini: () => 'Te tocan 14 días laborables. [REG-01]' });
r = resp.sb.responder('¿Cuántos días de vacaciones?', [], 'x', 1);
ok(r.decision === 'respondida' && resp.hojas.Registro[1][8] === 'modelo: gemini-3.5-flash (antes: gemini-3.5-flash-lite 503)' && resp.llamadas.gemini.length === 2,
  '503 en el principal → responde el de respaldo y lo anota', resp.hojas.Registro[1][8]);
const e404 = crearSandbox({ codigoGemini: () => 404, gemini: () => '' });
r = e404.sb.responder('¿Cuántos días de vacaciones?', [], 'x', 1);
ok(r.decision === 'coordinacion' && e404.llamadas.gemini.length === 1 && e404.hojas.Registro[1][8].includes('404'),
  '404 → no prueba otros modelos; coordinación con el motivo', e404.hojas.Registro[1][8]);

// ── 4. Fuentes como etiqueta (D22) y textos fijos (D23) ──
const qc = s => sb.quitarCitas(s);
ok(qc('Te tocan 14 días laborables. [REG-01]') === 'Te tocan 14 días laborables.', 'quitarCitas: cita al final');
ok(qc('Avisa con 7 días de anticipación [REG-02]. [REG-05]') === 'Avisa con 7 días de anticipación.', 'quitarCitas: dos citas y punto en medio', qc('Avisa con 7 días de anticipación [REG-02]. [REG-05]'));
ok(qc('Cae el 6 [NAGER-HOY] y se disfruta el 4 [REG-03].') === 'Cae el 6 y se disfruta el 4.', 'quitarCitas: citas en medio del texto', qc('Cae el 6 [NAGER-HOY] y se disfruta el 4 [REG-03].'));
ok(qc('Texto. [REG-01].') === 'Texto.', 'quitarCitas: no deja «..»', qc('Texto. [REG-01].'));
ok(qc('Espera... [REG-01]') === 'Espera...', 'quitarCitas: respeta los puntos suspensivos', qc('Espera... [REG-01]'));
ok(qc('vacaciones. \n[REG-01]') === 'vacaciones.', 'quitarCitas: cita en otra línea', JSON.stringify(qc('vacaciones. \n[REG-01]')));
const tf = sb.titulosFuentes(['REG-01', 'NAGER-HOY', 'X-1'], [{ id: 'REG-01', titulo: 'Vacaciones' }]);
ok(tf[0].titulo === 'Vacaciones' && tf[1].titulo === 'Feriados oficiales (Nager.Date)' && tf[2].titulo === 'X-1', 'titulosFuentes: documento, Nager y desconocido');

const F = crearSandbox({ gemini: () => 'Con un año te tocan 14 días laborables. [REG-01]' });
let rr = F.sb.responder('¿Cuántos días de vacaciones?', [], 'x', 1);
ok(rr.texto === 'Con un año te tocan 14 días laborables.' && rr.textoHistorial.endsWith('[REG-01]'), 'responder: texto sin corchetes; historial con la cita', JSON.stringify(rr));
ok(rr.fuentes.length === 1 && rr.fuentes[0].id === 'REG-01' && rr.fuentes[0].titulo === 'Vacaciones', 'responder: etiqueta con el título del documento', JSON.stringify(rr.fuentes));
ok(F.hojas.Registro[1][5].endsWith('[REG-01]') && F.hojas.Registro[1][7] === 'REG-01', 'Registro: guarda la respuesta con su cita');
rr = F.sb.responder('Quiero presentar mi renuncia', [], 'x', 2);
ok(rr.decision === 'persona' && !rr.texto.includes('[') && rr.fuentes[0].titulo.startsWith('Horario') && rr.texto.includes('persona de RR. HH.'), 'persona: texto cálido sin corchetes y etiqueta de REG-04', JSON.stringify(rr));
const C = crearSandbox({ gemini: () => 'SIN_FUENTE' });
rr = C.sb.responder('¿Hay fiesta?', [], 'x', 1);
ok(rr.decision === 'coordinacion' && rr.texto.includes('lo pasé a coordinación') && rr.fuentes.length === 0, 'coordinación: dice «lo pasé a coordinación» y sin etiqueta', JSON.stringify(rr));
const A = crearSandbox({ gemini: () => '' });
rr = A.sb.responder('Mi supervisor me está acosando', [], 'x', 1);
ok(rr.decision === 'persona' && rr.texto.startsWith('Lamento') && rr.texto.includes('no compartas detalles') && A.llamadas.gemini.length === 0,
  'acoso: empieza con empatía, pide no dar detalles y no llama a Gemini', JSON.stringify(rr));

// ── 5. Index.html: el JavaScript de la página no tiene errores de sintaxis ──
const html = fs.readFileSync(path.join(raiz, 'entregables/Index.html'), 'utf8');
const script = (html.match(/<script>([\s\S]*?)<\/script>/) || [])[1] || '';
let sintaxisOk = true; try { new vm.Script(script); } catch (e) { sintaxisOk = false; }
ok(script.length > 0 && sintaxisOk, 'Index.html: JavaScript sin errores de sintaxis');
ok(html.includes("NOMBRE_BOT = 'Oni'") && html.includes('textoHistorial') && !/innerHTML\s*=/.test(script), 'Index.html: nombre Oni, historial con citas y sin innerHTML');

console.log('\n' + (total - fallos) + ' de ' + total + ' comprobaciones correctas.');
process.exit(fallos ? 1 : 0);
