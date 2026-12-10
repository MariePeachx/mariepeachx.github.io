/* App de estudio · Auxiliar Administrativo del Estado
   Todo lo que marcas se guarda en este móvil (localStorage). */
"use strict";

const CLAVE = "estudio-age-v1";
const INTERVALOS = [1, 3, 7, 14, 30, 60];
const ESTADOS = ["Sin empezar", "Estudiando", "1ª vuelta hecha", "Repasado", "Dominado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DIAS_LARGOS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

// ---------- estado ----------
function estadoInicial() {
  return { dias: {}, tests: {}, testsExtra: [], repasos: [], temas: {}, practica: {}, vistos: [], pasos: {}, examen: null, ui: { tab: "hoy", sub: "novedades", dia: null } };
}
let S = cargar();
function cargar() {
  try {
    const s = JSON.parse(localStorage.getItem(CLAVE));
    if (s) return Object.assign(estadoInicial(), s, { ui: Object.assign(estadoInicial().ui, s.ui || {}) });
  } catch (e) { /* estado roto: empezamos de cero */ }
  return estadoInicial();
}
function guardar() { localStorage.setItem(CLAVE, JSON.stringify(S)); }

// ---------- utilidades ----------
const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function hoyISO() { return isoDe(new Date()); }
function aFecha(iso) { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); }
function sumarDias(iso, n) { const d = aFecha(iso); d.setDate(d.getDate() + n); return isoDe(d); }
function difDias(a, b) { return Math.round((aFecha(b) - aFecha(a)) / 86400000); }
function fechaLarga(iso) { const d = aFecha(iso); return DIAS_LARGOS[d.getDay()] + " " + d.getDate() + " de " + MESES[d.getMonth()]; }
function fechaCorta(iso) { const d = aFecha(iso); return d.getDate() + "/" + (d.getMonth() + 1); }
function examen() { return S.examen || EXAMEN; }
function aviso(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("ver"); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove("ver"), 2600); }
function num(v) { const n = parseFloat(String(v).replace(",", ".")); return isNaN(n) ? null : n; }

const PLAN_POR_FECHA = {};
for (const d of PLAN) PLAN_POR_FECHA[d.fecha] = d;
const TEMA_POR_ID = {};
for (const t of TODOS_TEMAS) TEMA_POR_ID[t.id] = t;

function diaSel() {
  const h = hoyISO();
  let f = S.ui.dia || h;
  if (f < PLAN[0].fecha) f = PLAN[0].fecha;
  if (f > PLAN[PLAN.length - 1].fecha) f = PLAN[PLAN.length - 1].fecha;
  return f;
}
function regDia(f) { return S.dias[f] || (S.dias[f] = { m: false, t: false, e: false, hecho: false, horas: null, nota: null, notas: "" }); }
function diaHecho(f) { return !!(S.dias[f] && S.dias[f].hecho); }
function esLibre(d) { return !d || d.horas === 0; }

// ---------- tests de la academia ----------
function todosTests() {
  const base = TESTS_ACADEMIA.map((r) => ({ fecha: r[0], materia: r[1], nombre: r[2], donde: r[3], nota: r[4], hechoIni: !!r[5] }));
  return base.concat(S.testsExtra.map((t) => Object.assign({ hechoIni: false, extra: true }, t)));
}
function testHecho(t) { const r = S.tests[t.nombre]; return r ? !!r.hecho : t.hechoIni; }
function testNota(t) { const r = S.tests[t.nombre]; return r ? r.nota : null; }
function testsPendientes() { return todosTests().filter((t) => !testHecho(t)); }

// ---------- temas que aparecen en un texto ----------
function temasDeTexto(txt) {
  const s = (txt || "").toLowerCase();
  const out = new Set();
  const inf = /(informática|excel|kike|word|ofimática)/.test(s);
  for (const m of s.matchAll(/temas? (\d+)(?:\s*(?:a|y|-)\s*(\d+))?/g)) {
    const a = +m[1], b = m[2] ? +m[2] : a;
    for (let n = a; n <= b && n <= 16; n++) out.add((inf && !/belinda|constituci|cortes|tc\b/.test(s) ? "II-" : "I-") + n);
  }
  if (/constituci/.test(s)) out.add("I-1");
  if (/tribunal constitucional|\btc\b|corona|reforma/.test(s)) out.add("I-2");
  if (/cortes|cámaras/.test(s)) out.add("I-3");
  if (/igualdad|3\/2007/.test(s)) out.add("I-16");
  if (/excel/.test(s)) out.add("II-9");
  if (/informática básica|binario/.test(s)) out.add("II-5");
  if (/\bword\b/.test(s)) out.add("II-8");
  if (/informática \(kike\)|tests de informática/.test(s)) out.add("II-5");
  return [...out].filter((id) => TEMA_POR_ID[id]);
}

// ---------- repasos ----------
function programarRepasos(temaId, desde, origen, intervalos = INTERVALOS) {
  let n = 0;
  for (const k of intervalos) {
    const f = sumarDias(desde, k);
    if (f > examen()) continue;
    if (S.repasos.some((r) => r.tema === temaId && r.fecha === f)) continue;
    S.repasos.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tema: temaId, fecha: f, hecho: false, origen, paso: k });
    n++;
  }
  return n;
}
function repasosPara(f) { return S.repasos.filter((r) => !r.hecho && r.fecha <= f).sort((a, b) => a.fecha.localeCompare(b.fecha)); }

// ---------- novedades ----------
function novedadesNuevas() { return NOVEDADES.filter((n) => !S.vistos.includes(n.id)); }

// ---------- pintar ----------
const TITULOS = { hoy: "Hoy", repasos: "Repasos", tests: "Academia", oposicion: "Oposición", progreso: "Progreso" };
function render() {
  const tab = S.ui.tab;
  document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("activa", b.dataset.tab === tab));
  $("#titulo").textContent = TITULOS[tab];
  const faltan = difDias(hoyISO(), examen());
  $("#cuenta").innerHTML = faltan >= 0 ? `<b>${faltan}</b> días<br>para el examen` : "Examen pasado";
  $("#punto-nuevo").hidden = novedadesNuevas().length === 0;
  const v = $("#vista");
  if (tab === "hoy") v.innerHTML = vistaHoy();
  else if (tab === "repasos") v.innerHTML = vistaRepasos();
  else if (tab === "tests") v.innerHTML = vistaTests();
  else if (tab === "oposicion") v.innerHTML = vistaOposicion();
  else v.innerHTML = vistaProgreso();
}

// ===== HOY =====
function anillo(pct, txt) {
  const r = 32, c = 2 * Math.PI * r;
  return `<svg class="anillo" viewBox="0 0 74 74" aria-label="${esc(txt)}"><circle class="bg" cx="37" cy="37" r="${r}"/><circle class="fg" cx="37" cy="37" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}"/><text x="37" y="37">${Math.round(pct * 100)}%</text></svg>`;
}
function vistaHoy() {
  const f = diaSel(), h = hoyISO();
  const d = PLAN_POR_FECHA[f];
  const r = regDia(f);
  const ini = aFecha(f); ini.setDate(ini.getDate() - ((ini.getDay() + 6) % 7));
  let semana = "";
  for (let i = 0; i < 7; i++) {
    const di = isoDe(ini); ini.setDate(ini.getDate() + 1);
    const pd = PLAN_POR_FECHA[di];
    const est = !pd ? "" : diaHecho(di) ? "hecho" : di < h && !esLibre(pd) ? "falta" : "";
    semana += `<button data-acc="ir-dia" data-f="${di}" class="${di === f ? "sel" : ""} ${di === h ? "hoy" : ""}" ${pd ? "" : "disabled"}>${["L", "M", "X", "J", "V", "S", "D"][i]}<b>${aFecha(di).getDate()}</b><i class="pt ${est}"></i></button>`;
  }
  let html = `<div class="diahead"><button class="flecha" data-acc="mover" data-n="-1" aria-label="Día anterior">‹</button>
    <div class="centro"><div class="fecha">${f === h ? "Hoy, " : ""}${fechaLarga(f)}</div><div class="fase">${esc(d.fase)}${f !== h ? ` · <a href="#" data-acc="ir-dia" data-f="${h}">volver a hoy</a>` : ""}</div></div>
    <button class="flecha" data-acc="mover" data-n="1" aria-label="Día siguiente">›</button></div>
    <div class="semana">${semana}</div>`;

  const nuevas = novedadesNuevas();
  if (nuevas.length) html += `<button class="banner" data-acc="ir-novedades"><span class="ico">📬</span><span><b>${nuevas.length === 1 ? "Hay 1 novedad" : `Hay ${nuevas.length} novedades`} de la academia</b><br><span class="sub">${esc(nuevas[0].titulo)}</span></span></button>`;

  if (d.horas === 0 && d.manana !== "EXAMEN") {
    html += `<div class="carta"><h3>${esc(d.manana)}</h3><p class="tema-dia">Día libre en tu plan. Si te apetece, haz los repasos que tengas pendientes.</p></div>`;
  } else if (d.manana === "EXAMEN") {
    html += `<div class="carta"><h3>🎯 Día del examen</h3><p>DNI original, bolígrafo y a por todas. Primera vuelta: lo que sabes seguro. En blanco no resta; cada fallo quita 1/3.</p></div>`;
  } else {
    const bloques = [["m", "Mañana", d.manana], ["t", "Tarde", d.tarde], ["e", "Entrenamiento", d.entreno]].filter((b) => b[2] && b[2] !== "—");
    const hechos = bloques.filter((b) => r[b[0]]).length;
    html += `<div class="carta resumen-dia">${anillo(bloques.length ? hechos / bloques.length : 0, "Bloques hechos")}<div><h3>${hechos} de ${bloques.length} bloques</h3><div class="tema-dia">${esc(d.tema)}</div><div class="tema-dia">Objetivo: ${String(d.horas).replace(".", ",")} h</div></div></div>`;
    html += `<div class="lista">` + bloques.map((b) => `<label class="fila bloque ${r[b[0]] ? "hecha" : ""} ${/CLASE/.test(b[2]) ? "clase" : ""}"><input type="checkbox" class="chk" data-acc="bloque" data-k="${b[0]}" ${r[b[0]] ? "checked" : ""}><div class="cuerpo"><div class="tipo">${b[1]}</div><div class="tit">${esc(b[2])}</div></div></label>`).join("") + `</div>`;
  }

  // Tests de la academia del día y atrasados
  const tests = todosTests();
  const delDia = tests.filter((t) => t.fecha === f);
  const atras = f === h ? tests.filter((t) => t.fecha < f && !testHecho(t)) : [];
  if (delDia.length) html += `<h2>Tests de la academia <span class="mini">${delDia.filter(testHecho).length}/${delDia.length}</span></h2><div class="lista">${delDia.map(filaTest).join("")}</div>`;
  if (atras.length) {
    const abierto = S.ui.verAtrasados;
    html += `<h2>Atrasados <span class="etq mal">${atras.length}</span></h2>`;
    html += `<div class="lista">${(abierto ? atras : atras.slice(0, 4)).map(filaTest).join("")}</div>`;
    if (atras.length > 4) html += `<button class="btn chico" data-acc="ver-atrasados">${abierto ? "Ver menos" : `Ver los ${atras.length}`}</button>`;
  }

  // Repasos
  const reps = repasosPara(f);
  html += `<h2>Repasos que tocan <span class="mini">${reps.length ? reps.length : ""}</span></h2>`;
  html += reps.length ? `<div class="lista">${reps.map(filaRepaso).join("")}</div>` : `<div class="carta plana vacio-msg">Nada que repasar. Cuando marques un día como hecho, los temas de ese día vuelven aquí al día siguiente, a los 3, 7, 14, 30 y 60 días.</div>`;

  // Registro
  if (d.horas > 0) {
    html += `<h2>Cómo ha ido</h2><div class="carta">
      <div class="rejilla2"><label class="campo">Horas reales<input type="number" inputmode="decimal" step="0.5" min="0" max="16" data-acc="dato" data-k="horas" value="${r.horas ?? ""}" placeholder="${d.horas}"></label>
      <label class="campo">Nota test del día (%)<input type="number" inputmode="numeric" min="0" max="100" data-acc="dato" data-k="nota" value="${r.nota ?? ""}" placeholder="—"></label></div>
      <label class="campo" style="margin-top:10px">Notas<textarea rows="2" data-acc="dato" data-k="notas" placeholder="Dudas para la tutoría, lo que te costó…">${esc(r.notas)}</textarea></label>
      <div class="rejilla2" style="margin-top:10px;grid-template-columns:1fr auto;align-items:end"><label class="campo">¿Qué tema has estudiado?<select class="ent" id="nuevo-repaso">${TODOS_TEMAS.map((t) => `<option value="${t.id}">${esc(nombreTema(t))}</option>`).join("")}</select></label><button class="btn" data-acc="add-repaso">Repasos</button></div>
      <div style="margin-top:12px">${r.hecho ? `<button class="btn ancho" data-acc="deshacer-dia">✓ Día hecho · deshacer</button>` : `<button class="btn pri ancho" data-acc="dia-hecho">Marcar el día como hecho</button>`}</div></div>`;
  }
  return html;
}
function filaTest(t) {
  const h = testHecho(t), n = testNota(t);
  return `<div class="fila ${h ? "hecha" : ""}"><input type="checkbox" class="chk" data-acc="test" data-n="${esc(t.nombre)}" ${h ? "checked" : ""} aria-label="Hecho"><div class="cuerpo"><div class="tit">${esc(t.nombre)}</div><div class="sub">${esc(t.donde)}${t.nota ? " · " + esc(t.nota) : ""}</div></div>
    <input class="ent nota-in" type="number" inputmode="decimal" min="0" max="100" placeholder="%" data-acc="nota-test" data-n="${esc(t.nombre)}" value="${n ?? ""}" aria-label="Nota en %"></div>`;
}
function filaRepaso(r) {
  const t = TEMA_POR_ID[r.tema];
  const tarde = r.fecha < hoyISO();
  return `<div class="fila"><input type="checkbox" class="chk" data-acc="repaso" data-id="${r.id}" aria-label="Repaso hecho"><div class="cuerpo"><div class="tit">${esc(nombreTema(t))}</div><div class="sub">${tarde ? `<span class="etq aviso">desde el ${fechaCorta(r.fecha)}</span> ` : ""}Repaso a los ${r.paso || "?"} día${r.paso === 1 ? "" : "s"} · resumen y 5 preguntas</div></div><button class="btn chico" data-acc="practicar" data-t="${r.tema}">Test</button></div>`;
}
function nombreTema(t) { return t.bloque === "P" ? t.titulo : `Tema ${t.n}${t.bloque === "II" ? " (B. II)" : ""} · ${t.titulo}`; }

// ===== REPASOS =====
function vistaRepasos() {
  const h = hoyISO();
  const pend = S.repasos.filter((r) => !r.hecho).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const hoyY = pend.filter((r) => r.fecha <= h), prox = pend.filter((r) => r.fecha > h);
  let html = `<div class="carta plana"><p>Los repasos siguen la curva del olvido: <b>1, 3, 7, 14, 30 y 60 días</b> después de estudiar un tema. Se crean solos al marcar un día como hecho, y si un test te sale por debajo del 60 % te lo vuelvo a poner a los 3 días.</p></div>`;
  html += `<h2>Para hoy <span class="mini">${hoyY.length}</span></h2>`;
  html += hoyY.length ? `<div class="lista">${hoyY.map(filaRepaso).join("")}</div>` : `<div class="carta plana vacio-msg">Al día 🎉</div>`;
  html += `<h2>Añadir un tema a repasar</h2><div class="carta"><label class="campo">Tema que has estudiado hoy<select class="ent" id="nuevo-repaso">${TODOS_TEMAS.map((t) => `<option value="${t.id}">${esc(nombreTema(t))}</option>`).join("")}</select></label><div style="margin-top:10px"><button class="btn pri ancho" data-acc="add-repaso">Programar sus 6 repasos</button></div></div>`;
  html += `<h2>Próximos <span class="mini">${prox.length}</span></h2>`;
  if (prox.length) {
    const grupos = {};
    for (const r of prox.slice(0, 60)) (grupos[r.fecha] = grupos[r.fecha] || []).push(r);
    html += `<div class="lista">` + Object.entries(grupos).map(([f, rs]) => `<div class="fila"><div class="num">${fechaCorta(f)}</div><div class="cuerpo"><div class="tit">${rs.map((r) => esc(TEMA_POR_ID[r.tema].bloque === "P" ? "Psicotécnicos" : `T${TEMA_POR_ID[r.tema].n}${TEMA_POR_ID[r.tema].bloque === "II" ? " B.II" : ""}`)).join(", ")}</div><div class="sub">${fechaLarga(f)}</div></div></div>`).join("") + `</div>`;
  } else html += `<div class="carta plana vacio-msg">Todavía no hay repasos programados.</div>`;
  return html;
}

// ===== ACADEMIA (tests del campus) =====
function vistaTests() {
  const tests = todosTests();
  const hechos = tests.filter(testHecho).length;
  const grupos = {};
  for (const t of tests) (grupos[t.donde] = grupos[t.donde] || []).push(t);
  let html = `<div class="carta resumen-dia">${anillo(hechos / tests.length, "Tests hechos")}<div><h3>${hechos} de ${tests.length} tests hechos</h3><div class="tema-dia">Todo lo que tienes en Materiales y Test Online del campus, en el orden de tu plan.</div><div style="margin-top:6px"><a href="${CAMPUS}" target="_blank" rel="noopener">Abrir el campus ↗</a></div></div></div>`;
  for (const [donde, ts] of Object.entries(grupos)) {
    const ok = ts.filter(testHecho).length;
    html += `<h2>${esc(donde)} <span class="etq ${ok === ts.length ? "ok" : ""}">${ok}/${ts.length}</span></h2><div class="lista">${ts.map((t) => filaTest(t).replace('<div class="sub">', `<div class="sub">${fechaCorta(t.fecha)} · `)).join("")}</div>`;
  }
  html += `<h2>¿La academia ha subido algo nuevo?</h2><div class="carta">
    <label class="campo">Nombre del test o material<input class="ent" id="nt-nombre" placeholder="Ej.: 3º Test Tema 3 (PDF)"></label>
    <div class="rejilla2" style="margin-top:10px"><label class="campo">Dónde está<input class="ent" id="nt-donde" list="lugares" placeholder="Materiales › Diciembre"></label>
    <label class="campo">Cuándo hacerlo<input class="ent" id="nt-fecha" type="date" value="${hoyISO()}"></label></div>
    <datalist id="lugares">${Object.keys(grupos).map((g) => `<option value="${esc(g)}">`).join("")}</datalist>
    <div style="margin-top:10px"><button class="btn pri ancho" data-acc="add-test">Añadir</button></div></div>`;
  return html;
}

// ===== OPOSICIÓN =====
function vistaOposicion() {
  if (QUIZ) return vistaQuiz();
  const sub = S.ui.sub;
  const nuevas = novedadesNuevas().length;
  const subs = [["novedades", "Novedades"], ["temario", "Temario"], ["practicar", "Practicar"], ["convocatoria", "Convocatoria"]];
  let html = `<div class="seg" role="tablist">${subs.map(([k, n]) => `<button role="tab" data-acc="sub" data-s="${k}" class="${sub === k ? "activa" : ""}">${n}${k === "novedades" && nuevas ? '<i class="punto"></i>' : ""}</button>`).join("")}</div>`;
  if (sub === "novedades") html += vistaNovedades();
  else if (sub === "temario") html += vistaTemario();
  else if (sub === "practicar") html += vistaPracticar();
  else html += vistaConvocatoria();
  return html;
}

function vistaNovedades() {
  const h = hoyISO();
  const pend = testsPendientes();
  const atras = pend.filter((t) => t.fecha < h);
  const reps = repasosPara(h);
  const sinEmpezar = TEMARIO.filter((t) => !(S.temas[t.id] > 0)).length;
  const faltanDias = PLAN.filter((d) => d.fecha < h && !esLibre(d) && !diaHecho(d.fecha)).length;
  let html = `<h2>Lo que tienes pendiente</h2><div class="lista">
    ${filaPend("📝", `${pend.length} tests de la academia sin hacer`, atras.length ? `${atras.length} atrasados (los más viejos: ${esc(atras.slice(0, 2).map((t) => t.nombre).join(", "))})` : "Ninguno atrasado", "tests")}
    ${filaPend("🔁", `${reps.length} repasos para hoy`, reps.length ? esc(reps.slice(0, 3).map((r) => nombreTema(TEMA_POR_ID[r.tema])).join(" · ")) : "Al día", "repasos")}
    ${filaPend("📅", `${faltanDias} días pasados sin marcar`, faltanDias ? "Márcalos en Hoy con las horas que hiciste" : "Todo marcado", "hoy")}
    ${filaPend("📚", `${sinEmpezar} de ${TEMARIO.length} temas sin empezar`, "Ponles estado en Temario", "temario")}
    ${CONVOCATORIA.pasos.filter((p) => !pasoHecho(p)).slice(0, 1).map((p) => filaPend("🏛️", "Siguiente paso de la convocatoria", esc(p.texto), "convocatoria")).join("")}
  </div>`;
  const nuevas = novedadesNuevas();
  html += `<h2>Lo nuevo de la academia ${nuevas.length ? `<button class="btn chico" data-acc="todo-visto">Marcar como visto</button>` : ""}</h2>`;
  html += `<div class="lista">${NOVEDADES.map((n) => {
    const nueva = !S.vistos.includes(n.id);
    const ico = n.tipo === "material" ? "📎" : n.tipo === "convocatoria" ? "🏛️" : "📰";
    return `<div class="fila"><div class="num">${ico}</div><div class="cuerpo"><div class="tit">${nueva ? '<span class="etq nuevo">NUEVO</span> ' : ""}${esc(n.titulo)}</div><div class="sub">${fechaCorta(n.fecha)} · ${esc(n.donde)}${n.url ? ` · <a href="${esc(n.url)}" target="_blank" rel="noopener">abrir ↗</a>` : ""}</div></div></div>`;
  }).join("")}</div>`;
  html += `<p class="tema-dia" style="padding:0 4px">Se actualiza con los avisos del campus que te llegan al correo («Nuevo aviso de material» y el foro del curso 421). Si ves algo en el campus que no está, añádelo en Academia.</p>`;
  return html;
}
function filaPend(ico, tit, sub, ir) {
  return `<button class="fila" style="width:100%;border:0;background:none;text-align:left;cursor:pointer" data-acc="ir" data-ir="${ir}"><div class="num">${ico}</div><div class="cuerpo"><div class="tit">${tit}</div><div class="sub">${sub}</div></div><span style="color:var(--suave)">›</span></button>`;
}

function statsTema(id) { return S.practica[id] || { intentos: 0, mejor: null, ultima: null, fallos: [] }; }
function vistaTemario() {
  const cuenta = [0, 0, 0, 0, 0];
  for (const t of TEMARIO) cuenta[S.temas[t.id] || 0]++;
  const avance = TEMARIO.reduce((a, t) => a + (S.temas[t.id] || 0), 0) / (TEMARIO.length * 4);
  let html = `<div class="carta"><div style="display:flex;justify-content:space-between;margin-bottom:6px"><b>Avance del temario</b><span>${Math.round(avance * 100)}%</span></div><div class="barra"><i style="width:${avance * 100}%"></i></div>
    <div class="leyenda" style="margin-top:8px">${ESTADOS.map((e, i) => `<span>${cuenta[i]} ${e.toLowerCase()}</span>`).join(" · ")}</div></div>`;
  for (const [b, nombre] of [["I", "Bloque I · Organización pública"], ["II", "Bloque II · Actividad administrativa y ofimática"], ["P", "Psicotécnicos"]]) {
    html += `<h2>${nombre}</h2>`;
    for (const t of TODOS_TEMAS.filter((x) => x.bloque === b)) {
      const e = S.temas[t.id] || 0, st = statsTema(t.id);
      const proxRep = S.repasos.filter((r) => r.tema === t.id && !r.hecho).sort((a, c) => a.fecha.localeCompare(c.fecha))[0];
      html += `<details class="tema" ${S.ui.abierto === t.id ? "open" : ""} data-id="${t.id}"><summary><div class="num e${e}">${t.bloque === "P" ? "Ψ" : t.n}</div><div class="cuerpo" style="flex:1;min-width:0"><div class="tit">${esc(t.titulo)}</div><div class="sub">${ESTADOS[e]}${st.mejor != null ? ` · mejor test ${st.mejor}%` : ""}${proxRep ? ` · repaso ${fechaCorta(proxRep.fecha)}` : ""}</div></div></summary>
        <div class="dentro"><p class="tema-dia">${esc(t.sub)}</p>
        <label class="campo">Cómo lo llevas<select class="ent" data-acc="estado-tema" data-id="${t.id}">${ESTADOS.map((x, i) => `<option value="${i}" ${i === e ? "selected" : ""}>${x}</option>`).join("")}</select></label>
        <h3 style="margin-top:14px">Lo que más cae</h3><ul>${t.resumen.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
        ${t.apuntes ? `<p class="tema-dia">Tus apuntes: ${t.apuntes.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join(" · ")}</p>` : ""}
        <div class="btns" style="margin-top:10px"><button class="btn pri" data-acc="practicar" data-t="${t.id}">Test de ${t.preguntas.length} preguntas</button>${st.fallos.length ? `<button class="btn" data-acc="practicar-fallos" data-t="${t.id}">Repasar ${st.fallos.length} fallos</button>` : ""}<button class="btn" data-acc="repasos-tema" data-t="${t.id}">Lo he estudiado hoy</button></div></div></details>`;
    }
  }
  return html;
}

function vistaPracticar() {
  const totalFallos = TODOS_TEMAS.reduce((a, t) => a + statsTema(t.id).fallos.length, 0);
  const nI = TEMARIO.filter((t) => t.bloque === "I").reduce((a, t) => a + t.preguntas.length, 0);
  const nII = TEMARIO.filter((t) => t.bloque === "II").reduce((a, t) => a + t.preguntas.length, 0);
  let html = `<div class="lista">
    ${filaModo("🎲", "Mini simulacro", "20 preguntas mezcladas de todo, con penalización de 1/3 como en el examen", "simulacro")}
    ${filaModo("🏛️", "Mezcla Bloque I", `15 preguntas al azar de ${nI}`, "bloque-I")}
    ${filaModo("💻", "Mezcla Bloque II", `15 preguntas al azar de ${nII}`, "bloque-II")}
    ${filaModo("🧠", "Psicotécnicos", `${PSICOTECNICOS.preguntas.length} ejercicios`, "tema-PSI")}
    ${filaModo("🎯", "Mis fallos", totalFallos ? `${totalFallos} preguntas que has fallado y aún no has acertado` : "Aún no tienes fallos guardados", "fallos", !totalFallos)}
  </div><h2>Por tema</h2><div class="lista">`;
  for (const t of TODOS_TEMAS) {
    const st = statsTema(t.id);
    html += `<button class="fila" style="width:100%;border:0;background:none;text-align:left;cursor:pointer" data-acc="practicar" data-t="${t.id}"><div class="num e${S.temas[t.id] || 0}">${t.bloque === "P" ? "Ψ" : t.n}</div><div class="cuerpo"><div class="tit">${esc(t.titulo)}</div><div class="sub">${t.bloque === "P" ? "Psicotécnicos" : "Bloque " + t.bloque} · ${t.preguntas.length} preguntas${st.ultima != null ? ` · última ${st.ultima}%` : ""}</div></div>${st.mejor != null ? `<span class="etq ${st.mejor >= 60 ? "ok" : "mal"}">${st.mejor}%</span>` : ""}</button>`;
  }
  html += `</div><p class="tema-dia" style="padding:0 4px">Son preguntas de repaso hechas a partir del temario oficial. Los tests buenos siguen siendo los de la academia: estos son para afianzar en el móvil.</p>`;
  return html;
}
function filaModo(ico, tit, sub, modo, off) {
  return `<button class="fila" style="width:100%;border:0;background:none;text-align:left;cursor:pointer" data-acc="modo" data-m="${modo}" ${off ? "disabled" : ""}><div class="num">${ico}</div><div class="cuerpo"><div class="tit">${tit}</div><div class="sub">${sub}</div></div><span style="color:var(--suave)">›</span></button>`;
}

function pasoHecho(p) { return p.id in S.pasos ? S.pasos[p.id] : !!p.hecho; }
function vistaConvocatoria() {
  const C = CONVOCATORIA;
  let html = `<div class="carta"><h3>${esc(C.cuerpo)}</h3><p class="tema-dia">${esc(C.boe)} · <a href="${C.boeUrl}" target="_blank" rel="noopener">BOE ↗</a></p>
    <table class="tabla">${C.plazas.map(([a, b]) => `<tr><td>${esc(a)}</td><td><b>${b}</b></td></tr>`).join("")}<tr><td>Plazo</td><td>${esc(C.plazo)}</td></tr></table></div>`;
  html += `<h2>Tus pasos</h2><div class="lista">${C.pasos.map((p) => `<label class="fila ${pasoHecho(p) ? "hecha" : ""}"><input type="checkbox" class="chk" data-acc="paso" data-id="${p.id}" ${pasoHecho(p) ? "checked" : ""}><div class="cuerpo"><div class="tit">${esc(p.texto)}</div></div></label>`).join("")}</div>`;
  html += `<h2>El examen</h2><div class="carta"><table class="tabla">${C.examen.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</table>
    <label class="campo" style="margin-top:12px">Fecha del examen (cámbiala cuando salga)<input class="ent" type="date" data-acc="fecha-examen" value="${examen()}"></label></div>`;
  html += `<h2>Cómo se calcula la nota</h2><div class="carta"><p>Nota de cada parte = aciertos − fallos ÷ 3, llevado a 50 puntos. Necesitas 25 en cada una.</p>
    <div class="rejilla2"><label class="campo">Aciertos (1ª parte, de 60)<input class="ent" type="number" min="0" max="60" id="calc-a1" value="40"></label><label class="campo">Fallos<input class="ent" type="number" min="0" max="60" id="calc-f1" value="12"></label>
    <label class="campo">Aciertos (2ª parte, de 50)<input class="ent" type="number" min="0" max="50" id="calc-a2" value="32"></label><label class="campo">Fallos<input class="ent" type="number" min="0" max="50" id="calc-f2" value="10"></label></div>
    <p id="calc-res" style="margin-top:10px"></p></div>`;
  html += `<h2>Enlaces</h2><div class="lista">${C.enlaces.map(([n, u]) => `<a class="fila" href="${u}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><div class="cuerpo"><div class="tit">${esc(n)}</div></div><span>↗</span></a>`).join("")}</div>`;
  html += `<p class="tema-dia" style="padding:0 4px">Datos sacados del aviso de la academia del 26/11. El último día del plazo lo he calculado yo: compruébalo en el BOE.</p>`;
  return html;
}
function calcNota() {
  const g = (id) => Math.max(0, num($("#" + id)?.value) || 0);
  if (!$("#calc-res")) return;
  const p1 = Math.max(0, (g("calc-a1") - g("calc-f1") / 3) / 60 * 50), p2 = Math.max(0, (g("calc-a2") - g("calc-f2") / 3) / 50 * 50);
  const ok = p1 >= 25 && p2 >= 25;
  $("#calc-res").innerHTML = `1ª parte: <b>${p1.toFixed(2).replace(".", ",")}</b> · 2ª parte: <b>${p2.toFixed(2).replace(".", ",")}</b> · Total: <b>${(p1 + p2).toFixed(2).replace(".", ",")}</b> <span class="etq ${ok ? "ok" : "mal"}">${ok ? "aprobarías las dos" : "no llegas a 25 en alguna"}</span>`;
}

// ===== TEST (práctica) =====
let QUIZ = null;
function barajar(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function empezarQuiz(titulo, items, opts = {}) {
  if (!items.length) { aviso("No hay preguntas para este modo"); return; }
  QUIZ = { titulo, items, pos: 0, resp: [], penaliza: !!opts.penaliza, tema: opts.tema || null };
  S.ui.tab = "oposicion"; guardar(); render(); window.scrollTo(0, 0);
}
function itemsDe(t) { return t.preguntas.map((_, i) => ({ t: t.id, i })); }
function modo(m) {
  if (m === "simulacro") return empezarQuiz("Mini simulacro", barajar(TODOS_TEMAS.flatMap(itemsDe)).slice(0, 20), { penaliza: true });
  if (m === "bloque-I" || m === "bloque-II") { const b = m.split("-")[1]; return empezarQuiz("Mezcla Bloque " + b, barajar(TEMARIO.filter((t) => t.bloque === b).flatMap(itemsDe)).slice(0, 15)); }
  if (m === "fallos") return empezarQuiz("Mis fallos", barajar(TODOS_TEMAS.flatMap((t) => statsTema(t.id).fallos.map((i) => ({ t: t.id, i })))).slice(0, 25));
  if (m.startsWith("tema-")) { const t = TEMA_POR_ID[m.slice(5)]; return empezarQuiz(t.titulo, barajar(itemsDe(t)), { tema: t.id }); }
}
function vistaQuiz() {
  const q = QUIZ;
  if (q.pos >= q.items.length) return vistaFinQuiz();
  const it = q.items[q.pos], t = TEMA_POR_ID[it.t], p = t.preguntas[it.i];
  const r = q.resp[q.pos];
  let html = `<div class="progreso-test"><span>${esc(q.titulo)}</span><span>${q.pos + 1} / ${q.items.length}</span></div><div class="barra" style="margin-bottom:14px"><i style="width:${(q.pos / q.items.length) * 100}%"></i></div>
    <div class="carta"><div class="tema-dia">${esc(nombreTema(t))}</div><div class="preg">${esc(p[0])}</div>
    ${p[1].map((o, k) => { let c = ""; if (r !== undefined) { if (k === p[2]) c = "bien"; else if (k === r) c = "mal"; } return `<button class="opc ${c}" data-acc="responder" data-k="${k}" ${r !== undefined ? "disabled" : ""}><b>${"abc"[k]})</b>${esc(o)}</button>`; }).join("")}
    ${r !== undefined ? `<div class="expl">${r === p[2] ? "✅ ¡Bien!" : r === -1 ? "⚪ En blanco." : "❌ Era la " + "abc"[p[2]] + "."} ${esc(p[3])}</div><button class="btn pri ancho" data-acc="siguiente">${q.pos + 1 === q.items.length ? "Ver resultado" : "Siguiente"}</button>` : `<button class="btn ancho" data-acc="responder" data-k="-1">Dejar en blanco</button>`}
    </div><button class="btn chico" data-acc="salir-quiz">Salir del test</button>`;
  return html;
}
function vistaFinQuiz() {
  const q = QUIZ;
  const ac = q.items.filter((it, i) => q.resp[i] === TEMA_POR_ID[it.t].preguntas[it.i][2]).length;
  const bl = q.resp.filter((r) => r === -1).length;
  const fa = q.items.length - ac - bl;
  const neto = q.penaliza ? Math.max(0, ac - fa / 3) : ac;
  const pct = Math.round((neto / q.items.length) * 100);
  let msg = pct >= 80 ? "¡Muy bien! Lo llevas." : pct >= 60 ? "Bien, pero repasa los fallos." : q.tema ? "Toca repasarlo: te lo vuelvo a poner en 3 días." : "Tus fallos quedan guardados en Practicar › Mis fallos.";
  return `<div class="carta" style="text-align:center"><div class="tema-dia">${esc(q.titulo)}</div><div class="gran">${pct}%</div>
    <p>${ac} aciertos · ${fa} fallos · ${bl} en blanco${q.penaliza ? ` · nota neta ${neto.toFixed(2).replace(".", ",")} (fallo = −1/3)` : ""}</p><p><b>${msg}</b></p>
    <div class="btns" style="justify-content:center;margin-top:10px"><button class="btn pri" data-acc="repetir-quiz">Repetir</button><button class="btn" data-acc="salir-quiz">Volver</button></div></div>`;
}
function cerrarQuiz() {
  const q = QUIZ;
  // guarda estadísticas por tema
  const porTema = {};
  q.items.forEach((it, i) => {
    if (q.resp[i] === undefined) return;
    const st = (porTema[it.t] = porTema[it.t] || { ac: 0, n: 0, fa: 0 });
    const bien = q.resp[i] === TEMA_POR_ID[it.t].preguntas[it.i][2];
    st.n++; if (bien) st.ac++; else if (q.resp[i] !== -1) st.fa++;
    const s = (S.practica[it.t] = S.practica[it.t] || { intentos: 0, mejor: null, ultima: null, fallos: [] });
    if (bien) s.fallos = s.fallos.filter((x) => x !== it.i);
    else if (!s.fallos.includes(it.i)) s.fallos.push(it.i);
  });
  for (const [id, st] of Object.entries(porTema)) {
    const s = S.practica[id];
    const pct = Math.round((Math.max(0, q.penaliza ? st.ac - st.fa / 3 : st.ac) / st.n) * 100);
    s.intentos++; s.ultima = pct; s.mejor = s.mejor == null ? pct : Math.max(s.mejor, pct);
    if (q.tema && pct < 60) programarRepasos(id, hoyISO(), "test < 60 %", [3]);
  }
  guardar();
}

// ===== PROGRESO =====
function vistaProgreso() {
  const h = hoyISO();
  const pasados = PLAN.filter((d) => d.fecha <= h);
  const objetivo = pasados.reduce((a, d) => a + d.horas, 0);
  const reales = Object.values(S.dias).reduce((a, r) => a + (num(r.horas) || 0), 0);
  const estudio = pasados.filter((d) => !esLibre(d));
  const hechos = estudio.filter((d) => diaHecho(d.fecha)).length;
  let racha = 0;
  for (let i = pasados.length - 1; i >= 0; i--) { const d = pasados[i]; if (esLibre(d)) continue; if (diaHecho(d.fecha)) racha++; else if (d.fecha === h) continue; else break; }
  const tests = todosTests(), th = tests.filter(testHecho).length;
  const notas = [...tests.map(testNota), ...Object.values(S.dias).map((r) => num(r.nota))].filter((n) => n != null && !isNaN(n));
  const media = notas.length ? Math.round(notas.reduce((a, b) => a + b, 0) / notas.length) : null;
  const dominados = TEMARIO.filter((t) => (S.temas[t.id] || 0) >= 3).length;
  const pctH = objetivo ? Math.min(1, reales / objetivo) : 0;

  let html = `<div class="kpis">
    <div class="kpi"><div class="v">${String(reales).replace(".", ",")} h</div><div class="l">de ${objetivo} h objetivo hasta hoy</div><div class="barra ${pctH >= .9 ? "ok" : ""}" style="margin-top:6px"><i style="width:${pctH * 100}%"></i></div></div>
    <div class="kpi"><div class="v">${hechos}/${estudio.length}</div><div class="l">días de estudio hechos</div></div>
    <div class="kpi"><div class="v">🔥 ${racha}</div><div class="l">días seguidos</div></div>
    <div class="kpi"><div class="v">${th}/${tests.length}</div><div class="l">tests de la academia</div></div>
    <div class="kpi"><div class="v">${media != null ? media + "%" : "–"}</div><div class="l">nota media de tus tests</div></div>
    <div class="kpi"><div class="v">${dominados}/${TEMARIO.length}</div><div class="l">temas repasados o dominados</div></div>
  </div>`;
  html += `<h2>Calendario hasta el examen</h2><div class="leyenda"><span><i style="background:var(--ok)"></i>hecho</span><span><i style="background:var(--mal-suave)"></i>sin marcar</span><span><i style="border:1px dashed var(--linea)"></i>descanso</span><span><i style="background:var(--acento)"></i>examen</span></div>`;
  const meses = {};
  for (const d of PLAN) (meses[d.fecha.slice(0, 7)] = meses[d.fecha.slice(0, 7)] || []).push(d);
  for (const [m, ds] of Object.entries(meses)) {
    const pri = aFecha(m + "-01");
    let celdas = "";
    for (let i = 0; i < (pri.getDay() + 6) % 7; i++) celdas += `<span class="d vacio"></span>`;
    const ult = new Date(pri.getFullYear(), pri.getMonth() + 1, 0).getDate();
    for (let n = 1; n <= ult; n++) {
      const f = m + "-" + String(n).padStart(2, "0"), d = PLAN_POR_FECHA[f];
      if (!d) { celdas += `<span class="d vacio">${n}</span>`; continue; }
      const c = f === examen() ? "examen" : diaHecho(f) ? "hecho" : esLibre(d) ? "libre" : f < h ? "falta" : "";
      celdas += `<button class="d ${c} ${f === h ? "hoy" : ""}" data-acc="ir-dia" data-f="${f}" aria-label="${fechaLarga(f)}">${n}</button>`;
    }
    html += `<div class="mes"><div class="nom">${MESES[pri.getMonth()]} ${pri.getFullYear()}</div><div class="cal">${celdas}</div></div>`;
  }
  html += `<h2>Pasar a tu hoja de seguimiento</h2><div class="carta"><p>Lo que marcas aquí se queda en este móvil. Para que tu hoja y el correo de cada noche lo sepan, copia el resumen y pégamelo en Claude.</p><button class="btn pri ancho" data-acc="copiar">Copiar resumen para Claude</button></div>
    <h2>Copia de seguridad</h2><div class="carta"><div class="btns"><button class="btn" data-acc="exportar">Descargar copia</button><label class="btn" style="display:inline-flex;align-items:center">Restaurar copia<input type="file" accept="application/json" data-acc="importar" hidden></label></div></div>`;
  return html;
}
function resumenParaClaude() {
  const lineas = ["Resumen de mi app de estudio (" + hoyISO() + "). Actualiza mi hoja de seguimiento:", "", "Días:"];
  for (const d of PLAN) {
    const r = S.dias[d.fecha];
    if (!r || (!r.hecho && r.horas == null && r.nota == null && !r.notas)) continue;
    lineas.push(`- ${d.fecha}: ${r.hecho ? "hecho" : "no hecho"}${r.horas != null ? `, ${r.horas} h` : ""}${r.nota != null ? `, nota ${r.nota}%` : ""}${r.notas ? `, notas: ${r.notas}` : ""}`);
  }
  lineas.push("", "Tests de la academia hechos:");
  for (const t of todosTests()) if (testHecho(t) !== t.hechoIni || testNota(t) != null || t.extra) lineas.push(`- ${t.nombre} (${t.donde}): ${testHecho(t) ? "hecho" : "pendiente"}${testNota(t) != null ? `, nota ${testNota(t)}%` : ""}${t.extra ? " [nuevo, añadido por mí]" : ""}`);
  lineas.push("", "Temas:");
  for (const t of TEMARIO) if (S.temas[t.id]) lineas.push(`- ${nombreTema(t)}: ${ESTADOS[S.temas[t.id]]}`);
  return lineas.join("\n");
}

// ---------- acciones ----------
function marcarDiaHecho(f) {
  const d = PLAN_POR_FECHA[f], r = regDia(f);
  r.hecho = true; r.m = r.t = r.e = true;
  if (r.horas == null) r.horas = d.horas;
  const temas = temasDeTexto([d.manana, d.tarde, d.entreno].join(" · "));
  let n = 0;
  if (!r.repasos) { for (const id of temas) n += programarRepasos(id, f, "día " + fechaCorta(f)) ? 1 : 0; r.repasos = temas; }
  for (const id of temas) if (!S.temas[id]) S.temas[id] = 1;
  guardar(); render();
  aviso(n ? `¡Día hecho! Repasos programados: ${temas.map((id) => "T" + TEMA_POR_ID[id].n + (TEMA_POR_ID[id].bloque === "II" ? " B.II" : "")).join(", ")}` : "¡Día hecho! Abajo puedes decirme qué tema estudiaste");
}

document.addEventListener("click", (ev) => {
  const el = ev.target.closest("[data-acc]");
  const tab = ev.target.closest(".tabs button");
  if (tab) { if (QUIZ && tab.dataset.tab !== "oposicion") QUIZ = null; S.ui.tab = tab.dataset.tab; guardar(); render(); window.scrollTo(0, 0); return; }
  if (!el) return;
  const a = el.dataset.acc;
  if (["bloque", "test", "repaso", "paso", "dato", "nota-test", "estado-tema", "fecha-examen", "importar"].includes(a)) return; // los gestiona "change"
  if (el.tagName === "A") ev.preventDefault();
  const f = diaSel();
  switch (a) {
    case "mover": { const nf = sumarDias(f, +el.dataset.n); if (PLAN_POR_FECHA[nf]) { S.ui.dia = nf; guardar(); render(); } break; }
    case "ir-dia": S.ui.dia = el.dataset.f; S.ui.tab = "hoy"; guardar(); render(); window.scrollTo(0, 0); break;
    case "dia-hecho": marcarDiaHecho(f); break;
    case "deshacer-dia": regDia(f).hecho = false; guardar(); render(); break;
    case "ver-atrasados": S.ui.verAtrasados = !S.ui.verAtrasados; guardar(); render(); break;
    case "ir-novedades": S.ui.tab = "oposicion"; S.ui.sub = "novedades"; guardar(); render(); window.scrollTo(0, 0); break;
    case "ir": { const ir = el.dataset.ir; if (["temario", "convocatoria"].includes(ir)) { S.ui.tab = "oposicion"; S.ui.sub = ir; } else S.ui.tab = ir; guardar(); render(); window.scrollTo(0, 0); break; }
    case "sub": S.ui.sub = el.dataset.s; guardar(); render(); break;
    case "todo-visto": S.vistos = [...new Set([...S.vistos, ...NOVEDADES.map((n) => n.id)])]; guardar(); render(); break;
    case "practicar": modo("tema-" + el.dataset.t); break;
    case "practicar-fallos": { const t = TEMA_POR_ID[el.dataset.t]; empezarQuiz("Fallos · " + t.titulo, barajar(statsTema(t.id).fallos.map((i) => ({ t: t.id, i }))), { tema: t.id }); break; }
    case "modo": modo(el.dataset.m); break;
    case "responder": QUIZ.resp[QUIZ.pos] = +el.dataset.k; render(); break;
    case "siguiente": QUIZ.pos++; if (QUIZ.pos >= QUIZ.items.length) cerrarQuiz(); render(); window.scrollTo(0, 0); break;
    case "repetir-quiz": empezarQuiz(QUIZ.titulo, barajar(QUIZ.items), { penaliza: QUIZ.penaliza, tema: QUIZ.tema }); break;
    case "salir-quiz": QUIZ = null; render(); break;
    case "repasos-tema": { const id = el.dataset.t; const n = programarRepasos(id, hoyISO(), "manual"); if (!S.temas[id]) S.temas[id] = 1; S.ui.abierto = id; guardar(); render(); aviso(n ? `Programados ${n} repasos` : "Ya tenía esos repasos"); break; }
    case "add-repaso": { const id = $("#nuevo-repaso").value; const n = programarRepasos(id, hoyISO(), "manual"); guardar(); render(); aviso(n ? `Programados ${n} repasos` : "Ya tenía esos repasos"); break; }
    case "add-test": {
      const nombre = $("#nt-nombre").value.trim();
      if (!nombre) { aviso("Escribe el nombre del test"); return; }
      if (todosTests().some((t) => t.nombre === nombre)) { aviso("Ese test ya está en la lista"); return; }
      S.testsExtra.push({ nombre, donde: $("#nt-donde").value.trim() || "Campus", fecha: $("#nt-fecha").value || hoyISO(), materia: "", nota: "Añadido por ti" });
      guardar(); render(); aviso("Test añadido"); break;
    }
    case "copiar": navigator.clipboard.writeText(resumenParaClaude()).then(() => aviso("Copiado. Pégalo en Claude."), () => aviso("No se pudo copiar")); break;
    case "exportar": {
      const b = new Blob([JSON.stringify(S, null, 1)], { type: "application/json" });
      const u = URL.createObjectURL(b), l = document.createElement("a");
      l.href = u; l.download = "estudio-copia-" + hoyISO() + ".json"; l.click(); URL.revokeObjectURL(u); break;
    }
  }
});

document.addEventListener("change", (ev) => {
  const el = ev.target.closest("[data-acc]");
  if (!el) return;
  const a = el.dataset.acc, f = diaSel();
  if (a === "bloque") { regDia(f)[el.dataset.k] = el.checked; guardar(); render(); }
  else if (a === "test") { const r = S.tests[el.dataset.n] || (S.tests[el.dataset.n] = {}); r.hecho = el.checked; guardar(); render(); }
  else if (a === "nota-test") {
    const r = S.tests[el.dataset.n] || (S.tests[el.dataset.n] = {});
    r.nota = num(el.value); if (r.nota != null) r.hecho = true;
    if (r.nota != null && r.nota < 60) { const ts = temasDeTexto(el.dataset.n); ts.forEach((id) => programarRepasos(id, hoyISO(), "test < 60 %", [3])); if (ts.length) aviso("Menos del 60 %: te lo pongo en repasos dentro de 3 días"); }
    guardar(); render();
  }
  else if (a === "repaso") { const r = S.repasos.find((x) => x.id === el.dataset.id); if (r) r.hecho = true; guardar(); render(); aviso("Repaso hecho"); }
  else if (a === "paso") { S.pasos[el.dataset.id] = el.checked; guardar(); render(); }
  else if (a === "dato") { const k = el.dataset.k; regDia(f)[k] = k === "notas" ? el.value : num(el.value); guardar(); }
  else if (a === "estado-tema") { S.temas[el.dataset.id] = +el.value; S.ui.abierto = el.dataset.id; guardar(); render(); }
  else if (a === "fecha-examen") { if (el.value) { S.examen = el.value; guardar(); render(); aviso("Fecha del examen cambiada"); } }
  else if (a === "importar") {
    const file = el.files[0]; if (!file) return;
    file.text().then((t) => { const s = JSON.parse(t); if (!s.dias) throw 0; S = Object.assign(estadoInicial(), s); guardar(); render(); aviso("Copia restaurada"); }).catch(() => aviso("Ese archivo no es una copia válida"));
  }
});
document.addEventListener("input", (ev) => { if (ev.target.id && ev.target.id.startsWith("calc-")) calcNota(); });
document.addEventListener("toggle", (ev) => { if (ev.target.matches && ev.target.matches("details.tema") && ev.target.open) { S.ui.abierto = ev.target.dataset.id; guardar(); } }, true);

// Al abrir la app, vuelve siempre a hoy
S.ui.dia = null;
render();
new MutationObserver(calcNota).observe($("#vista"), { childList: true });

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
