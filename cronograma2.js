// ===== Cronograma de obra estilo MS Project (tabla + Gantt) e importación desde PDF =====
// Cada obra guarda o.crono = { proyecto, fecha, tareas: [{ nombre, nivel, cal, dur, ini, fin, critica, avance }] }
// nivel 0 = resumen del proyecto, 1 = partida (1.00, 2.00…), 2 = subtarea (1.01…). dur 0 = hito.
const CR_DIAS = ["D", "L", "M", "X", "J", "V", "S"], CR_MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "set", "oct", "nov", "dic"];
const crD = s => new Date(s + "T00:00:00"), crIso = d => d.toISOString().slice(0, 10);
const crAdd = (s, n) => { const d = crD(s); d.setDate(d.getDate() + n); return crIso(d); };
const crDif = (a, b) => Math.round((crD(b) - crD(a)) / 864e5);
const crDmy = s => { const [y, m, d] = s.split("-"); return `${+d}/${m}/${y}`; };
const crHab = (a, b) => { let n = 0; for (let s = a; s <= b; s = crAdd(s, 1)) { const w = crD(s).getDay(); if (w && w < 6) n++; } return n; };
const crEsc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// cronograma por defecto: las 4 fases de la obra con sus hitos como tareas
function cronoBase(o) {
  const ini = o.ini, fin = o.fin || crAdd(o.ini, 30), D = Math.max(crDif(ini, fin), 8);
  const fases = [["DISEÑO", 0, .2, [0, 1, 2]], ["FABRICACIÓN", .2, .7, [3, 4, 5]], ["INSTALACIÓN", .7, .95, [6, 7]], ["ENTREGA", .95, 1, [8, 9]]];
  const T = [{ nombre: (o.nombre || "OBRA").toUpperCase(), nivel: 0, ini, fin: crAdd(ini, D) }];
  fases.forEach(([n, a, b, hs], k) => {
    const fi = crAdd(ini, Math.round(D * a)), ff = crAdd(ini, Math.round(D * b));
    T.push({ nombre: `${k + 1}.00 ${n}`, nivel: 1, ini: fi, fin: ff });
    const paso = Math.max(1, Math.floor(crDif(fi, ff) / hs.length));
    hs.forEach((h, j) => { const ti = crAdd(fi, paso * j), tf = j == hs.length - 1 ? ff : crAdd(ti, paso - 1);
      T.push({ nombre: `${k + 1}.0${j + 1} ${HITOS[h]}`, nivel: 2, ini: ti, fin: tf < ti ? ti : tf, avance: (o.hitos[h] || {}).ok ? 100 : 0, critica: k == 1 }); });
  });
  T.push({ nombre: "ENTREGA FINAL DEL SERVICIO", nivel: 1, ini: crAdd(ini, D), fin: crAdd(ini, D), dur: 0, cal: 0 });
  T.forEach(t => { if (t.cal == null) t.cal = crDif(t.ini, t.fin) + 1; if (t.dur == null) t.dur = crHab(t.ini, t.fin); t.avance = t.avance || 0; t.critica = !!t.critica; });
  return { proyecto: "CRONOGRAMA " + (o.nombre || "").toUpperCase(), fecha: o.ini, tareas: T, origen: "Generado por el ERP" };
}
const esResumen = (T, i) => T[i + 1] && T[i + 1].nivel > T[i].nivel;
const crImportado = o => o.crono && /^Importado/.test(o.crono.origen || "");
// Con un cronograma importado, el checklist de hitos = tareas finales del cronograma (subtareas, partidas sin subtareas e hitos).
// Un hito está cumplido cuando su tarea llega al 100 %. Se conserva el enlace del plan de cobro por nombre.
function crSyncHitos(o) {
  if (!crImportado(o)) return;
  const T = o.crono.tareas, viejos = o.hitos.map(h => h.n);
  const nuevos = T.map((t, i) => ({ t, i })).filter(x => !esResumen(T, x.i) && x.t.nivel > 0).map(x => ({ n: x.t.nombre, ok: x.t.avance >= 100, t: x.i }));
  if (!nuevos.length) return;
  (o.plan || []).forEach(l => { if (l.hito < 0) return; const k = nuevos.findIndex(h => h.n == viejos[l.hito]);
    l.hito = k >= 0 ? k : Math.min(nuevos.length - 1, Math.round(l.hito / Math.max(viejos.length - 1, 1) * (nuevos.length - 1))); });
  o.hitos = nuevos; o.hitosPre = nuevos[nuevos.length - 1].t === T.length - 1 && T[T.length - 1].dur === 0 ? nuevos.length - 1 : nuevos.length;
  o.crono.hitosSync = true;
}
function crMarcar(i, ok) {
  const o = OB, h = o.hitos[i]; h.ok = ok;
  if (crImportado(o) && o.crono.tareas[h.t]) { o.crono.tareas[h.t].avance = ok ? 100 : 0; crResumir(o.crono.tareas); }
  save(); obCrono();
}

obCrono = function () {
  const o = OB; if (!o.crono) { o.crono = cronoBase(o); save(); }
  if (crImportado(o) && !o.crono.hitosSync) { crSyncHitos(o); save(); }
  const C = o.crono, T = C.tareas;
  if (!T.length) { document.getElementById("obBody").innerHTML = `<div class="card"><p>El cronograma está vacío.</p><button class="btn" onclick="crImportar()">Importar PDF de MS Project</button> <button class="btn2" onclick="OB.crono=null;obCrono()">Generar uno base</button></div>`; return; }
  // rango del Gantt: desde el domingo anterior al inicio hasta el sábado posterior al fin
  let a = T.reduce((m, t) => t.ini < m ? t.ini : m, T[0].ini), b = T.reduce((m, t) => t.fin > m ? t.fin : m, T[0].fin);
  a = crAdd(a, -crD(a).getDay()); b = crAdd(b, 6 - crD(b).getDay() + 1);
  const N = crDif(a, b), DW = 22, W = N * DW, x = s => crDif(a, s) * DW;
  let sem = "", dias = "";
  for (let i = 0; i < N; i++) { const s = crAdd(a, i), d = crD(s);
    if (d.getDay() == 0) sem += `<span style="left:${i * DW}px">${d.getDate()} ${CR_MES[d.getMonth()]} '${String(d.getFullYear()).slice(2)}</span>`;
    dias += `<span style="left:${i * DW}px;width:${DW}px">${CR_DIAS[d.getDay()]}</span>`; }
  const hoy = crDif(a, "2026-12-04"), lineaHoy = hoy >= 0 && hoy <= N ? `<i class="crHoy" style="left:${hoy * DW}px"></i>` : "";
  const fondo = `background-image:repeating-linear-gradient(90deg,transparent 0 ${DW * 7 - 1}px,#E3E3E0 ${DW * 7 - 1}px ${DW * 7}px)`;
  const barra = (t, i) => {
    const l = x(t.ini), w = (crDif(t.ini, t.fin) + 1) * DW;
    if (t.dur === 0 || t.ini == t.fin && t.nivel == 1 && /ENTREGA|HITO/i.test(t.nombre)) return `<b class="crHito" style="left:${l + DW / 2 - 6}px">◆</b><span class="crHitoT" style="left:${l + DW / 2 + 10}px">${crDmy(t.fin).split("/").slice(0, 2).join("/")}</span>`;
    if (esResumen(T, i)) return `<div class="crRes" style="left:${l}px;width:${w}px"></div>`;
    return `<div class="crBar ${t.critica ? "crit" : ""}" style="left:${l}px;width:${w}px">${t.avance ? `<i style="width:${t.avance}%"></i>` : ""}</div>`;
  };
  const filas = T.map((t, i) => { const r = esResumen(T, i) || t.nivel == 0 || t.dur === 0;
    return `<tr onclick="crEditar(${i})" title="Clic para editar"><td class="c">${i + 1}</td><td style="padding-left:${8 + t.nivel * 16}px;${r ? "font-weight:bold" : ""}">${crEsc(t.nombre)}</td>
     <td style="${r ? "font-weight:bold" : ""}">${t.cal}días</td><td style="${r ? "font-weight:bold" : ""}">${t.dur} días</td><td style="${r ? "font-weight:bold" : ""}">${crDmy(t.ini)}</td><td style="${r ? "font-weight:bold" : ""}">${crDmy(t.fin)}</td>
     <td class="crG" style="${fondo}"><div style="position:relative;width:${W}px;height:100%;min-height:22px">${barra(t, i)}${lineaHoy}</div></td></tr>`; }).join("");
  const crit = T.filter(t => t.critica).length, hechas = T.filter((t, i) => !esResumen(T, i) && t.avance >= 100).length, hojas = T.filter((t, i) => !esResumen(T, i)).length;
  document.getElementById("obBody").innerHTML = `<style>
   .crWrap{overflow:auto;border:1px solid #BFBFBF;background:#fff}.crT{border-collapse:collapse;font-size:12.5px;min-width:0;width:auto}
   .crT th,.crT td{border:1px solid #D9D9D6;padding:3px 6px;vertical-align:top;color:#222}.crT th{background:#fff;font-weight:normal;text-align:left;vertical-align:bottom;position:sticky;top:0;z-index:2}
   .crT td.c{text-align:center;color:#555;width:34px}.crT td:nth-child(2){width:360px;min-width:260px}.crT td:nth-child(n+3):not(.crG){white-space:nowrap}
   .crT tr:hover td{background:#FFF4EE;cursor:pointer}.crT td.crG{padding:0;border-top:0;border-bottom:0;vertical-align:top}.crT tr:hover td.crG{background-color:#FFF4EE}
   .crH{position:relative;height:36px}.crH span{position:absolute;font-size:10.5px;color:#444;white-space:nowrap}.crH .s span{top:2px}.crH .d span{top:20px;text-align:center;border-left:1px solid #E3E3E0}
   .crBar{position:absolute;top:5px;height:11px;background:#8DB4E2;border:1px solid #6E9BD0}.crBar.crit{background:#F08080;border-color:#E06666}.crBar i{display:block;height:3px;margin-top:4px;background:#1F4E9A}
   .crRes{position:absolute;top:7px;height:3px;background:#404040}.crRes:before,.crRes:after{content:"";position:absolute;top:0;width:3px;height:9px;background:#404040}.crRes:before{left:0}.crRes:after{right:0}
   .crHito{position:absolute;top:2px;font-size:13px;color:#333}.crHitoT{position:absolute;top:3px;font-size:11.5px;font-weight:bold;color:#222}
   .crHoy{position:absolute;top:0;bottom:0;border-left:2px dashed #D64545}
   .crLey{display:flex;flex-wrap:wrap;gap:8px 26px;font-size:12px;color:#444;align-items:center}.crLey span{display:inline-flex;align-items:center;gap:8px}
   @media print{aside,header,.demo,.tabs,.top,.crNo{display:none!important}main{padding:0!important}.crWrap{overflow:visible;border:0}}
  </style>
  <div class="card" style="margin-bottom:14px"><h3><span>${crEsc(C.proyecto)}</span><small>${crEsc(C.origen || "")}</small></h3>
   <div class="crNo" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
    <button class="btn" onclick="crImportar()">📄 Importar PDF de MS Project</button>
    <button class="btn2" onclick="crEditar(-1)">+ Agregar tarea</button>
    <button class="btn2" onclick="crSyncObra()">Usar estas fechas en la obra</button>
    <button class="btn2" onclick="window.print()">Imprimir / PDF</button>
    <button class="btn2" onclick="if(confirm('¿Reemplazar por el cronograma base del ERP?')){OB.crono=null;save();obCrono()}">Restablecer</button>
    <span style="margin-left:auto;font-size:12px;color:#7F7F7F;align-self:center">${hechas} de ${hojas} tareas terminadas · ${crit} críticas · ${crDmy(T[0].ini)} → ${crDmy(T.reduce((m, t) => t.fin > m ? t.fin : m, T[0].fin))}</span></div>
   <div class="crWrap"><table class="crT"><tr><th>Id</th><th>Nombre de tarea</th><th>Días<br>calendario</th><th>Duración</th><th>Comienzo</th><th>Fin</th>
    <th style="padding:0"><div class="crH" style="width:${W}px"><div class="s">${sem}</div><div class="d">${dias}</div></div></th></tr>${filas}</table></div>
   <div style="display:grid;grid-template-columns:220px 1fr;border:1px solid #BFBFBF;border-top:0;font-size:12.5px">
    <div style="padding:10px;border-right:1px solid #BFBFBF">Proyecto: ${crEsc(C.proyecto)}<br>Fecha: ${crDmy(C.fecha || T[0].ini)}</div>
    <div class="crLey" style="padding:10px 14px">
     <span>Tarea <i style="display:inline-block;width:50px;height:10px;background:#8DB4E2;border:1px solid #6E9BD0"></i></span>
     <span>Tarea crítica <i style="display:inline-block;width:50px;height:10px;background:#F08080"></i></span>
     <span>Progreso <i style="display:inline-block;width:50px;height:3px;background:#1F4E9A"></i></span>
     <span>Resumen <i style="display:inline-block;width:50px;height:3px;background:#404040;border-left:3px solid #404040;border-right:3px solid #404040;padding-bottom:4px"></i></span>
     <span>Hito <b>◆</b></span><span>Hoy <i style="display:inline-block;height:14px;border-left:2px dashed #D64545"></i></span></div></div>
   <p class="crNo" style="font-size:12px;color:#7F7F7F;margin:8px 0 0">Haz clic en una fila para cambiar fechas, avance o marcarla como crítica. Las partidas resumen (1.00, 2.00…) se ajustan solas a sus subtareas.</p></div>
  <div class="card crNo"><h3>Hitos de cobro <small>${crImportado(o) ? "salen del cronograma importado · marcar uno pone su tarea al 100 %" : "habilitan las cuotas del plan de cobro (pestaña Cobros)"}</small></h3>
   <div style="columns:2;column-gap:30px">${o.hitos.map((h, i) => `<label style="display:flex;gap:10px;padding:6px 0;border-bottom:1px solid #f0f0ee;cursor:pointer;break-inside:avoid"><input type="checkbox" ${h.ok ? "checked" : ""} onchange="crMarcar(${i},this.checked)"> <span style="${h.ok ? "color:#7F7F7F;text-decoration:line-through" : ""}">${h.n}</span></label>`).join("")}</div></div>`;
};

// recalcula las partidas resumen a partir de sus subtareas
function crResumir(T) {
  for (let i = T.length - 1; i >= 0; i--) { if (!esResumen(T, i)) continue;
    const hijos = []; for (let j = i + 1; j < T.length && T[j].nivel > T[i].nivel; j++) if (T[j].nivel == T[i].nivel + 1) hijos.push(T[j]);
    if (!hijos.length) continue;
    T[i].ini = hijos.reduce((m, t) => t.ini < m ? t.ini : m, hijos[0].ini); T[i].fin = hijos.reduce((m, t) => t.fin > m ? t.fin : m, hijos[0].fin);
    T[i].cal = crDif(T[i].ini, T[i].fin) + 1; T[i].dur = crHab(T[i].ini, T[i].fin);
    const pes = hijos.reduce((s, t) => s + Math.max(t.cal, 1), 0); T[i].avance = Math.round(hijos.reduce((s, t) => s + t.avance * Math.max(t.cal, 1), 0) / pes); }
}
function crEditar(i) {
  const T = OB.crono.tareas, nueva = i < 0, t = nueva ? { nombre: "", nivel: 2, ini: "2026-12-04", fin: "2026-12-06", avance: 0, critica: false, dur: 3 } : T[i], res = !nueva && esResumen(T, i);
  const m = modal(`<h3>${nueva ? "Nueva tarea" : "Tarea " + (i + 1)}</h3>
   <label class="l">Nombre de tarea</label><textarea class="f" id="cN" rows="2">${crEsc(t.nombre)}</textarea>
   <div class="grid4" style="margin-top:10px"><div><label class="l">Nivel</label><select class="f" id="cV">${["Proyecto", "Partida", "Subtarea"].map((n, k) => `<option value="${k}" ${k == t.nivel ? "selected" : ""}>${n}</option>`).join("")}</select></div>
    <div><label class="l">Comienzo</label><input class="f" type="date" id="cI" value="${t.ini}" ${res ? "disabled" : ""}></div>
    <div><label class="l">Fin</label><input class="f" type="date" id="cF" value="${t.fin}" ${res ? "disabled" : ""}></div>
    <div><label class="l">Avance %</label><input class="f" type="number" min="0" max="100" id="cA" value="${t.avance}" ${res ? "disabled" : ""}></div></div>
   <label style="display:flex;gap:8px;margin:12px 0"><input type="checkbox" id="cC" ${t.critica ? "checked" : ""}> Tarea crítica (si se atrasa, se atrasa la entrega)</label>
   <label style="display:flex;gap:8px;margin:0 0 12px"><input type="checkbox" id="cH" ${t.dur === 0 ? "checked" : ""}> Es un hito (duración 0)</label>
   ${res ? `<p style="font-size:12px;color:#7F7F7F">Es una partida resumen: sus fechas y avance salen de sus subtareas.</p>` : ""}
   <div style="display:flex;gap:8px"><button class="btn" id="cOk">Guardar</button>${nueva ? "" : `<button class="btn2" id="cDel" style="color:#D64545">Eliminar</button>`}<button class="btn2" onclick="this.closest('.modal').remove()">Cancelar</button></div>`);
  const v = s => m.querySelector(s);
  v("#cOk").onclick = () => {
    const n = v("#cN").value.trim(), ini = v("#cI").value, fin = v("#cH").checked ? ini : v("#cF").value;
    if (!n || !ini || fin < ini) return alert("Revisa el nombre y que el fin no sea antes del comienzo");
    Object.assign(t, { nombre: n, nivel: +v("#cV").value, ini, fin, avance: Math.min(100, +v("#cA").value || 0), critica: v("#cC").checked });
    t.cal = v("#cH").checked ? 0 : crDif(ini, fin) + 1; t.dur = v("#cH").checked ? 0 : crHab(ini, fin);
    if (nueva) { const k = T.findIndex(x => /ENTREGA FINAL/i.test(x.nombre)); k < 0 ? T.push(t) : T.splice(k, 0, t); }
    crResumir(T); OB.crono.origen = OB.crono.origen.replace(/ · editado$/, "") + " · editado"; crSyncHitos(OB); save(); m.remove(); obCrono(); };
  if (!nueva) v("#cDel").onclick = () => { if (confirm("¿Eliminar esta tarea?")) { T.splice(i, 1); crResumir(T); crSyncHitos(OB); save(); m.remove(); obCrono(); } };
}
function crSyncObra() {
  const T = OB.crono.tareas, ini = T.reduce((m, t) => t.ini < m ? t.ini : m, T[0].ini), fin = T.reduce((m, t) => t.fin > m ? t.fin : m, T[0].fin);
  if (!confirm(`La obra quedará del ${crDmy(ini)} al ${crDmy(fin)}. ¿Continuar?`)) return;
  OB.ini = ini; OB.fin = fin; const hoja = T.filter((t, i) => !esResumen(T, i) && t.dur !== 0);
  if (hoja.length) OB.avance = Math.round(hoja.reduce((s, t) => s + t.avance * t.cal, 0) / hoja.reduce((s, t) => s + t.cal, 0));
  save(); obra(OB.cod);
}

// ============================ IMPORTAR PDF ============================
// 1) PDF con texto (exportado desde MS Project): se lee con pdf.js.
// 2) PDF escaneado o impreso como imagen: se pasa por OCR (Tesseract, español).
// En ambos casos se toma solo la tabla de la izquierda y se mira el color de cada barra para saber si es crítica (roja).
const crCargar = src => new Promise((ok, mal) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => mal(new Error("No se pudo cargar " + src)); document.head.appendChild(s); });
function crImportar() {
  const m = modal(`<h3>Importar cronograma desde PDF</h3>
   <p style="margin-top:0">Sube el PDF del cronograma (Gantt de MS Project). El ERP lee la lista de tareas de la izquierda —nombre, días, duración, comienzo y fin— y la copia a esta obra. Funciona con PDF exportados y con PDF escaneados o con firma.</p>
   <input type="file" id="crF" accept="application/pdf" class="f"><div id="crE" style="margin:12px 0;font-size:13px;color:#7F7F7F"></div><div id="crP"></div>`);
  m.querySelector("#crF").onchange = async e => { const f = e.target.files[0]; if (!f) return; const est = m.querySelector("#crE");
    try { const r = await crLeerPDF(f, t => est.textContent = t); crPrevia(m, r); } catch (err) { est.innerHTML = `<span style="color:#D64545">${crEsc(err.message)}</span>`; } };
}
async function crLeerPDF(file, aviso) {
  aviso("Cargando lector de PDF…");
  await crCargar("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise, lineas = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    aviso(`Leyendo página ${p} de ${pdf.numPages}…`);
    const pg = await pdf.getPage(p), vp = pg.getViewport({ scale: 2.5 }), cv = document.createElement("canvas");
    cv.width = vp.width; cv.height = vp.height; const cx = cv.getContext("2d", { willReadFrequently: true });
    cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); await pg.render({ canvasContext: cx, viewport: vp }).promise;
    const tc = await pg.getTextContent(), items = tc.items.filter(i => i.str.trim());
    let L = [];
    if (items.length > 20) { // PDF con texto: se agrupan las piezas por altura
      const grupos = {};
      items.forEach(it => { const [px, py] = vp.convertToViewportPoint(it.transform[4], it.transform[5]); const k = Math.round(py / 8); (grupos[k] = grupos[k] || []).push({ x: px, y: py, s: it.str }); });
      L = Object.values(grupos).map(g => ({ y: g[0].y - 10, x0: Math.min(...g.map(z => z.x)), t: g.sort((a, b) => a.x - b.x).map(z => z.s).join(" ").replace(/\s+/g, " ") })).sort((a, b) => a.y - b.y);
    } else { // imagen: OCR de la parte izquierda (tabla)
      aviso(`Página ${p}: reconociendo texto (OCR), puede tardar 20-40 s la primera vez…`);
      await crCargar("https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js");
      const corte = document.createElement("canvas"), wTab = Math.round(cv.width * .56); corte.width = wTab; corte.height = cv.height;
      corte.getContext("2d").drawImage(cv, 0, 0);
      const w = await Tesseract.createWorker("spa"), { data } = await w.recognize(corte); await w.terminate();
      L = data.lines.map(l => ({ y: l.bbox.y0, y1: l.bbox.y1, x0: l.bbox.x0, t: l.text.replace(/\s+/g, " ").trim() }));
    }
    L.forEach(l => { l.rojo = crRojo(cx, cv, l); l.pag = p; lineas.push(l); });
  }
  aviso("Interpretando tareas…");
  return crParsear(lineas);
}
// ¿la barra del Gantt a la altura de esta línea es roja (tarea crítica)?
function crRojo(cx, cv, l) {
  const y0 = Math.max(0, Math.round(l.y)), h = Math.max(6, Math.round((l.y1 || l.y + 30) - l.y)), x0 = Math.round(cv.width * .56), w = Math.round(cv.width * .42);
  const d = cx.getImageData(x0, y0, w, Math.min(h, cv.height - y0)).data; let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 160 && d[i + 2] < 160 && d[i] - d[i + 1] > 70) n++;
  return n > 150;
}
function crParsear(lineas) {
  const fecha = "(\\d{1,2}[\\/\\-.]\\d{1,2}[\\/\\-.]\\d{2,4})", dias = "(\\d+)\\s*d\\S*";
  const reT = new RegExp(`^(?:(\\d{1,3})\\s+)?(?:[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9]{0,6}\\s*)?(.*?)\\s*${dias}\\s+${dias}\\s+${fecha}\\s+${fecha}`);
  const iso = s => { const [d, m, y] = s.split(/[\/\-.]/); return `${y.length == 2 ? "20" + y : y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`; };
  const T = []; let proyecto = "", fechaDoc = "", fin = false;
  for (const l of lineas) {
    const t = l.t.replace(/(^|\s)[OoQ](?=\s*d[ií]as?\b)/g, "$10").replace(/\s+[—–|¦]+(?=\s)/g, ""); let mm;
    if (/Proyecto\s*:/i.test(t)) { proyecto = t.replace(/.*Proyecto\s*:\s*/i, "").replace(/\s+(Tarea|Divisi).*$/i, "").trim(); fin = true; }
    if ((mm = t.match(/Fecha\s*:\s*(\d{1,2}\/\d{1,2}\/\d{2,4})/i))) fechaDoc = iso(mm[1]);
    if (fin) continue;
    if ((mm = t.match(reT))) {
      const nombre = mm[2].replace(/^[|¦\[\]{}()_~=—–-]+\s*/, "").trim();
      T.push({ nombre, cal: +mm[3], dur: +mm[4], ini: iso(mm[5]), fin: iso(mm[6]), critica: l.rojo, avance: 0 });
    } else if (T.length && /[A-Za-zÁÉÍÓÚÑáéíóúñ]{3}/.test(t) && !/\d{1,2}\/\d{1,2}\/\d{2,4}/.test(t) && !/^(Id|Modo|Nombre|Tarea|Hito|Resumen|Divisi|P[aá]gina)\b/i.test(t)) {
      T[T.length - 1].nombre += " " + t.replace(/^\d{1,3}\s+/, "").trim(); // nombre que sigue en la línea de abajo
    }
  }
  if (!T.length) throw new Error("No encontré tareas en el PDF. Debe tener las columnas Nombre de tarea, Días/Duración, Comienzo y Fin.");
  T.forEach((t, i) => {
    t.nombre = t.nombre.replace(/\s+/g, " ").trim()
      .replace(/^.{0,5}?(?=\d+\.\d{2}\s)/, "")         // basura del OCR antes del código 1.00 / 3.01
      .replace(/^\d{1,3}\s+(?=[A-ZÁÉÍÓÚÑ]{3})/, "")    // número de la columna Id pegado al nombre
      .replace(/\s+[A-Za-z]$/, "").trim();              // letra suelta al final (sombra del Gantt)
    t.nivel = /^\d+\.0{1,2}\b/.test(t.nombre) ? 1 : /^\d+\.\d{1,2}\b/.test(t.nombre) ? 2 : i == 0 ? 0 : 1;
    if (t.dur === 0) t.cal = 0;
  });
  return { proyecto: proyecto || "CRONOGRAMA", fecha: fechaDoc || T[0].ini, tareas: T };
}
function crPrevia(m, r) {
  m.querySelector("#crE").innerHTML = `<b style="color:#2E9E5B">✓ ${r.tareas.length} tareas encontradas.</b> Revisa y corrige antes de copiarlas a la obra.`;
  const pinta = () => m.querySelector("#crP").innerHTML = `<label class="l">Proyecto</label><input class="f" id="crPr" value="${crEsc(r.proyecto)}" style="margin-bottom:8px">
   <div style="max-height:46vh;overflow:auto"><table style="font-size:12px;min-width:0"><tr><th>#</th><th>Nombre</th><th>Días</th><th>Dur.</th><th>Comienzo</th><th>Fin</th><th>Crít.</th><th></th></tr>
   ${r.tareas.map((t, i) => `<tr><td>${i + 1}</td><td><textarea class="f" rows="2" data-i="${i}" data-f="nombre" style="font-size:12px;padding-left:${4 + t.nivel * 10}px">${crEsc(t.nombre)}</textarea></td>
    <td>${t.cal}</td><td>${t.dur}</td><td>${crDmy(t.ini)}</td><td>${crDmy(t.fin)}</td><td><input type="checkbox" data-i="${i}" data-f="critica" ${t.critica ? "checked" : ""}></td>
    <td><a href="#" data-q="${i}">✕</a></td></tr>`).join("")}</table></div>
   <div style="display:flex;gap:8px;margin-top:12px"><button class="btn" id="crOk">Copiar al cronograma de ${OB.cod}</button><button class="btn2" onclick="this.closest('.modal').remove()">Cancelar</button></div>`;
  const leer = () => { r.proyecto = m.querySelector("#crPr").value; m.querySelectorAll("[data-f]").forEach(e => r.tareas[e.dataset.i][e.dataset.f] = e.type == "checkbox" ? e.checked : e.value); };
  pinta();
  m.querySelector("#crP").onclick = e => { const q = e.target.dataset.q; if (q != null) { e.preventDefault(); leer(); r.tareas.splice(+q, 1); pinta(); }
    if (e.target.id == "crOk") { leer(); const T = r.tareas.map(t => ({ ...t, nombre: t.nombre.trim() }));
      T.forEach((t, i) => t.nivel = /^\d+\.0{1,2}\b/.test(t.nombre) ? 1 : /^\d+\.\d{1,2}\b/.test(t.nombre) ? 2 : i == 0 ? 0 : 1);
      OB.crono = { proyecto: r.proyecto, fecha: r.fecha, tareas: T, origen: "Importado de PDF el " + crDmy("2026-12-04") };
      crSyncHitos(OB); save(); m.remove(); obTab = "Cronograma"; obra(OB.cod); } };
}
