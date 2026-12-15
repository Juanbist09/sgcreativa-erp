// ===== Registro anual de proyectos en carpetas: Año → Proyecto → Carpeta (OC, cotizaciones, planos, actas, fotos…) =====
// Años anteriores = proyectos históricos (DB.hist). Año actual = obras del ERP + históricos del año. Los archivos usan las mismas
// pestañas de documentos de la obra (documentos.js), así que lo que se sube aquí aparece también dentro de la obra y viceversa.
if (!DOC_TABS.some(d => d.t == "Actas")) DOC_TABS.splice(DOC_TABS.findIndex(d => d.t == "Fotos"), 0,
  { t: "Actas", ic: "✍️", d: "Actas de entrega, conformidad y otros documentos firmados", campos: [["num", "Tipo de acta"], ["fecha", "Fecha", "date"]], acepta: ".pdf,.jpg,.jpeg,.png,.doc,.docx" });

(function sembrarHist() {
  if (DB.hist) return;
  const CLI = ["Retail Andino S.A.C.", "Corporación Textil Norte", "Casa Nórdica E.I.R.L.", "Banco de Servicios del Perú", "Cafés del Sur S.A.C.", "Inmobiliaria Los Olivos", "Farmacias Vida", "Grupo Educa", "Clínica San Lucas", "Ópticas Visión", "Minimarket La Esquina", "Hotel Miraflores Suites"];
  const TIPO = ["Tienda", "Oficinas", "Stand feria", "Showroom", "Isla mall", "Agencia", "Recepción", "Sala de directorio", "Mobiliario aulas", "Counter", "Vitrinas", "Cambio de tapas y planos", "Módulos de atención", "Cocina corporativa"];
  const LUG = ["Plaza Norte", "San Isidro", "Surco", "Jockey Plaza", "Miraflores", "Los Olivos", "La Molina", "Megaplaza", "Arequipa", "Trujillo", "Callao", "San Miguel", "Chorrillos", "Ate"];
  const cuantos = { 2024: 36, 2025: 43, 2026: 22 }, H = []; let s = 7;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  Object.entries(cuantos).forEach(([anio, n]) => { for (let i = 1; i <= n; i++) {
    const mes = Math.min(12, Math.floor((i - 1) / n * (anio == 2026 ? 11 : 12)) + 1), dia = 1 + Math.floor(rnd() * 27);
    H.push({ cod: `OB-${String(anio).slice(2)}-${String(i).padStart(3, "0")}`, anio: +anio, nombre: `${TIPO[Math.floor(rnd() * TIPO.length)]} ${LUG[Math.floor(rnd() * LUG.length)]}`,
      cli: CLI[Math.floor(rnd() * CLI.length)], venta: Math.round((8000 + rnd() * 150000) / 100) * 100, fin: `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`, docs: {} }); } });
  DB.hist = H; save();
})();
const rgAnioDe = o => +("20" + o.cod.slice(3, 5));
// todos los proyectos de un año: históricos + obras del ERP de ese año (sin duplicar códigos)
function rgProyectos(anio) {
  const ob = DB.obras.filter(o => rgAnioDe(o) == anio).map(o => ({ ...o, activa: true, cliTxt: cliOf(o.cli).razon || "" }));
  const cods = new Set(ob.map(o => o.cod));
  return [...ob, ...DB.hist.filter(h => h.anio == anio && !cods.has(h.cod)).map(h => ({ ...h, cliTxt: h.cli }))].sort((a, b) => b.cod.localeCompare(a.cod));
}
const rgAnios = () => [...new Set([...DB.hist.map(h => h.anio), ...DB.obras.map(rgAnioDe)])].sort((a, b) => b - a);
const rgObj = cod => DB.obras.find(o => o.cod == cod) || DB.hist.find(h => h.cod == cod);
const rgArch = o => Object.values(o.docs || {}).reduce((a, L) => a + L.length, 0);
const rgPeso = o => Object.values(o.docs || {}).flat().reduce((a, d) => a + (d.size || 0), 0);

let RG = { anio: null, cod: null, carpeta: null, q: "" }, RG_CTX = false;
// al subir/borrar archivos documentos.js llama obra(cod): si estamos en el registro, se vuelve a pintar el registro
const _obraOrig = obra;
obra = function (cod) { if (RG_CTX && RG.cod == cod) return registro(); RG_CTX = false; return _obraOrig(cod); };
const _proyOrig = proyectos;
proyectos = function () { RG_CTX = false; _proyOrig(); const t = document.querySelector(".top"); if (t && !t.querySelector(".rgBtn")) t.insertAdjacentHTML("beforeend", `<button class="btn rgBtn" onclick="RG={anio:null,cod:null,carpeta:null,q:''};registro()">📁 Registro anual</button>`); };

function registro() {
  RG_CTX = true; const v = $v();
  const miga = [`<a href="#" onclick="RG={anio:null,cod:null,carpeta:null,q:''};registro();return false">📁 Registro anual</a>`];
  if (RG.anio) miga.push(`<a href="#" onclick="RG.cod=null;RG.carpeta=null;registro();return false">${RG.anio}</a>`);
  if (RG.cod) miga.push(`<a href="#" onclick="RG.carpeta=null;registro();return false">${RG.cod}</a>`);
  if (RG.carpeta) miga.push(`<b>${RG.carpeta}</b>`);
  const carta = (ic, tit, sub, click, extra = "") => `<div class="card" style="cursor:pointer;padding:16px" onclick="${click}"><div style="font-size:34px;line-height:1">${ic}</div><b style="display:block;margin-top:8px">${tit}</b><span style="font-size:12px;color:#7F7F7F">${sub}</span>${extra}</div>`;
  const grid = h => `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px">${h}</div>`;
  let cuerpo = "";
  if (!RG.anio && !RG.q) { // ---- raíz: carpetas por año
    const A = rgAnios(), tot = A.reduce((a, y) => a + rgProyectos(y).length, 0);
    cuerpo = `<div class="kpis"><div class="card kpi"><div class="l">Proyectos registrados</div><div class="v">${tot}</div><span style="font-size:12px;color:#7F7F7F">${A.length} años</span></div>
      <div class="card kpi"><div class="l">Venta acumulada</div><div class="v">${f0(A.reduce((a, y) => a + rgProyectos(y).reduce((b, o) => b + o.venta, 0), 0))}</div></div>
      <div class="card kpi"><div class="l">Archivos guardados</div><div class="v">${A.reduce((a, y) => a + rgProyectos(y).reduce((b, o) => b + rgArch(o), 0), 0)}</div></div>
      <div class="card kpi"><div class="l">Año actual</div><div class="v">${rgProyectos(2026).length}</div><span style="font-size:12px;color:#7F7F7F">proyectos en 2026</span></div></div>
     ${grid(A.map(y => { const P = rgProyectos(y); return carta("📁", String(y), `${P.length} proyectos · ${f0(P.reduce((a, o) => a + o.venta, 0))}${y == 2026 ? " · año actual" : ""}`, `RG.anio=${y};registro()`); }).join(""))}`;
  } else if (RG.q && !RG.cod) { // ---- búsqueda en todos los años
    const q = RG.q.toLowerCase(), R = rgAnios().flatMap(rgProyectos).filter(o => (o.cod + " " + o.nombre + " " + o.cliTxt).toLowerCase().includes(q));
    cuerpo = `<div class="card"><h3>${R.length} resultado${R.length == 1 ? "" : "s"} para «${crEsc(RG.q)}»</h3>${rgTabla(R)}</div>`;
  } else if (!RG.cod) { // ---- un año: carpetas de proyectos
    const P = rgProyectos(RG.anio);
    cuerpo = `<p style="margin:0 0 10px;color:#7F7F7F">${P.length} proyectos · venta ${f0(P.reduce((a, o) => a + o.venta, 0))} · ${P.reduce((a, o) => a + rgArch(o), 0)} archivos</p>
     <div style="margin-bottom:10px"><button class="btn2" onclick="RG.vista=RG.vista=='lista'?'':'lista';registro()">${RG.vista == "lista" ? "Ver como carpetas" : "Ver como lista"}</button></div>
     ${RG.vista == "lista" ? `<div class="card">${rgTabla(P)}</div>` : grid(P.map(o => carta(o.activa && o.etapa != "Entregada" ? "📂" : "📁", `${o.cod} · ${crEsc(o.nombre)}`, `${crEsc(o.cliTxt)}<br>${o.fin ? "Entrega " + dmy(o.fin) : ""} · ${rgArch(o)} archivos`, `RG.cod='${o.cod}';registro()`,
       o.activa && o.etapa != "Entregada" ? `<div style="margin-top:6px"><span class="tag t-n">En curso · ${o.avance}%</span></div>` : "")).join(""))}`;
  } else if (!RG.carpeta) { // ---- un proyecto: sus carpetas
    const o = rgObj(RG.cod), act = DB.obras.includes(o);
    cuerpo = `<div class="card" style="margin-bottom:14px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center"><div><h3 style="margin:0">${o.cod} · ${crEsc(o.nombre)}</h3>
      <span style="font-size:13px;color:#7F7F7F">${crEsc(act ? cliOf(o.cli).razon || "" : o.cli)} · venta ${f0(o.venta)} · ${o.fin ? "entrega " + dmy(o.fin) : "sin fecha"} · ${rgArch(o)} archivos (${docKb(rgPeso(o))})</span></div>
      ${act ? `<button class="btn2" onclick="RG_CTX=false;obTab='Resumen financiero';obra('${o.cod}')">Abrir la obra en el ERP →</button>` : `<span class="tag t-ok">Archivado</span>`}</div>
     ${grid(DOC_TABS.map(d => { const n = ((o.docs || {})[d.t] || []).length; return carta(n ? "📂" : "📁", d.t, `${n} archivo${n == 1 ? "" : "s"} · ${d.d}`, `RG.carpeta='${d.t}';registro()`); }).join(""))}`;
  }
  v.innerHTML = `<div class="top"><div><h1>Registro anual</h1><p>${miga.join(" › ")}</p></div>
   <input class="f" style="max-width:280px" placeholder="Buscar proyecto, cliente o código…" value="${crEsc(RG.q)}" onkeydown="if(event.key=='Enter'){RG.q=this.value.trim();RG.cod=null;RG.carpeta=null;if(!RG.q)RG.anio=null;registro()}"></div>
   ${RG.q && !RG.cod ? `<p><a href="#" onclick="RG.q='';registro();return false">✕ Quitar búsqueda</a></p>` : ""}<div id="obBody">${cuerpo}</div>`;
  if (RG.cod && RG.carpeta) { OB = rgObj(RG.cod); OB.docs = OB.docs || {}; obDocs(RG.carpeta); }
}
function rgTabla(P) {
  return `<table><tr><th>Código</th><th>Proyecto</th><th>Cliente</th><th>Entrega</th><th class="r">Venta</th><th class="r">Archivos</th><th>Estado</th></tr>
   ${P.map(o => `<tr class="click" onclick="RG.anio=${rgAnioDe(o)};RG.cod='${o.cod}';RG.carpeta=null;registro()"><td><b>${o.cod}</b></td><td>${crEsc(o.nombre)}</td><td>${crEsc(o.cliTxt)}</td><td>${o.fin ? dmy(o.fin) : "—"}</td><td class="r">${f0(o.venta)}</td><td class="r">${rgArch(o)}</td>
    <td>${o.activa && o.etapa != "Entregada" ? `<span class="tag t-n">En curso</span>` : `<span class="tag t-ok">Entregado</span>`}</td></tr>`).join("") || `<tr><td colspan="7">Sin proyectos</td></tr>`}</table>`;
}
