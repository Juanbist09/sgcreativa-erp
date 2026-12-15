// ===== Módulo comercial: CRM + Ventas (demo, datos ficticios en localStorage) =====
const KEY = "sgerp_demo_v1";
const SEED = {
  correlativo: 1684,
  clientes: [
    { id: 1, ruc: "20601234561", razon: "Retail Andino S.A.C.", sig: "RA", rubro: "Retail moda", contacto: "Lucía Paredes", cargo: "Jefa de expansión", tel: "987 111 222", correo: "lparedes@ejemplo.pe", dist: "Miraflores" },
    { id: 2, ruc: "20587654322", razon: "Grupo Lumen S.A.", sig: "GL", rubro: "Oficinas corporativas", contacto: "Andrés Vega", cargo: "Gerente de administración", tel: "986 333 444", correo: "avega@ejemplo.pe", dist: "San Isidro" },
    { id: 3, ruc: "20611112223", razon: "Casa Nórdica E.I.R.L.", sig: "CN", rubro: "Decoración", contacto: "María Soto", cargo: "Dueña", tel: "985 555 666", correo: "msoto@ejemplo.pe", dist: "Surco" },
    { id: 4, ruc: "20599998884", razon: "Farmacias Mía S.A.C.", sig: "FM", rubro: "Farmacias", contacto: "Jorge Ríos", cargo: "Jefe de proyectos", tel: "984 777 888", correo: "jrios@ejemplo.pe", dist: "Los Olivos" },
    { id: 5, ruc: "20622223335", razon: "Óptica Visión Perú S.A.C.", sig: "OV", rubro: "Ópticas", contacto: "Rosa Quispe", cargo: "Coordinadora de tiendas", tel: "983 999 000", correo: "rquispe@ejemplo.pe", dist: "Santiago de Surco" },
    { id: 6, ruc: "20633334446", razon: "Café Altura S.A.C.", sig: "CA", rubro: "Cafeterías", contacto: "Diego Huamán", cargo: "Marketing", tel: "982 121 343", correo: "dhuaman@ejemplo.pe", dist: "Barranco" }
  ],
  ops: [
    { id: 1, cli: 4, titulo: "Remodelación 3 locales Lima Norte", monto: 145000, etapa: "Prospecto", resp: "Ejecutivo comercial" },
    { id: 2, cli: 6, titulo: "Barra y mobiliario local Barranco", monto: 48000, etapa: "Prospecto", resp: "Gerencia" },
    { id: 3, cli: 1, titulo: "Tienda Jockey Plaza", monto: 72400, etapa: "Cotizado", resp: "Ejecutivo comercial" },
    { id: 4, cli: 2, titulo: "Recepción y salas de reunión", monto: 31900, etapa: "Cotizado", resp: "Ejecutivo comercial" },
    { id: 5, cli: 3, titulo: "Showroom Surco – fase 2", monto: 118600, etapa: "Negociación", resp: "Gerencia" },
    { id: 6, cli: 5, titulo: "Isla mall Jockey", monto: 54300, etapa: "Ganado", resp: "Ejecutivo comercial" },
    { id: 7, cli: 6, titulo: "Stand feria Expocafé", monto: 38700, etapa: "Ganado", resp: "Gerencia" },
    { id: 8, cli: 4, titulo: "Góndolas local Comas", monto: 22000, etapa: "Perdido", resp: "Ejecutivo comercial", motivo: "Precio" }
  ],
  cots: []
};
// cotizaciones de ejemplo
const it = (d, c, u, p, mat, mo, ter) => ({ d, c, u, p, mat, mo, ter });
SEED.cots = [
  { num: 1678, cli: 1, obra: "Tienda Jockey Plaza", fecha: "2026-11-25", vig: 15, estado: "Enviada", ver: 1, pago: "50% adelanto · 50% contra entrega", plazo: "25 días útiles", desc: 0,
    items: [it("Mueble de caja en melamina blanca con tablero de cuarzo", 1, "und", 9800, 4200, 1800, 900), it("Góndola perimetral con panel ranurado", 12, "ml", 2450, 1050, 450, 120), it("Probadores con espejo y cortina", 4, "und", 3900, 1700, 650, 200), it("Instalación y obra civil menor", 1, "glb", 12600, 2800, 5200, 1500)] },
  { num: 1681, cli: 2, obra: "Recepción y salas de reunión", fecha: "2026-11-30", vig: 15, estado: "Enviada", ver: 2, pago: "50% adelanto · 50% contra entrega", plazo: "20 días útiles", desc: 3,
    items: [it("Counter de recepción con logo retroiluminado", 1, "und", 14500, 6100, 2400, 1900), it("Mesa de reuniones 10 personas", 2, "und", 6200, 2600, 1000, 300), it("Credenzas bajas", 2, "und", 2650, 1100, 450, 0)] },
  { num: 1683, cli: 3, obra: "Showroom Surco – fase 2", fecha: "2026-12-02", vig: 15, estado: "Enviada", ver: 1, pago: "40% adelanto · 30% avance · 30% entrega", plazo: "35 días útiles", desc: 0,
    items: [it("Exhibidores modulares en MDF lacado", 18, "und", 4100, 1800, 700, 250), it("Iluminación y cableado", 1, "glb", 24800, 9800, 6200, 2200), it("Instalación", 1, "glb", 20000, 3000, 9500, 1800)] },
  { num: 1684, cli: 4, obra: "Local Los Olivos", fecha: "2026-12-03", vig: 15, estado: "Borrador", ver: 1, pago: "50% adelanto · 50% contra entrega", plazo: "15 días útiles", desc: 0,
    items: [it("Mostrador de atención farmacia", 2, "und", 7400, 3300, 1200, 400), it("Estantería metálica con repisas de melamina", 10, "ml", 995, 480, 150, 0)] },
  { num: 1676, cli: 5, obra: "Isla mall Jockey", fecha: "2026-11-10", vig: 15, estado: "Aprobada", ver: 3, pago: "50% adelanto · 50% contra entrega", plazo: "20 días útiles", desc: 0, obraCod: "OB-26-046",
    items: [it("Isla de exhibición de lunas con vitrinas", 1, "und", 38500, 16800, 6200, 3100), it("Instalación nocturna en mall", 1, "glb", 7517, 1200, 4100, 600)] },
  { num: 1672, cli: 4, obra: "Góndolas local Comas", fecha: "2026-10-28", vig: 15, estado: "Perdida", ver: 1, pago: "50% adelanto · 50% contra entrega", plazo: "15 días útiles", desc: 0, motivo: "Precio",
    items: [it("Góndola central doble cara", 8, "ml", 2750, 1300, 400, 0)] }
];

let DB = JSON.parse(localStorage.getItem(KEY) || "null") || structuredClone(SEED);
const save = () => localStorage.setItem(KEY, JSON.stringify(DB));
const V = document.getElementById("view") || null;
const $v = () => document.getElementById("view");
const cliOf = id => DB.clientes.find(c => c.id == id) || {};
const fmt = n => "S/ " + (Math.round(n * 100) / 100).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const numTxt = c => `${c.num} - ${cliOf(c.cli).sig || "__"} - ${(c.fecha || "2026").slice(0, 4)}`;
let META = 30;
function calc(c) {
  let sub = 0, costo = 0;
  c.items.forEach(i => { sub += i.c * i.p; costo += i.c * (+i.mat + +i.mo + +i.ter); });
  const desc = sub * (c.desc || 0) / 100, base = sub - desc, igv = base * .18, total = base + igv;
  const margen = base ? (base - costo) / base * 100 : 0;
  return { sub, desc, base, igv, total, costo, margen };
}
const margTag = m => `<span class="tag ${m >= META ? "t-ok" : m >= 20 ? "t-w" : "t-b"}">${m.toFixed(1)}%</span>`;
const estTag = e => `<span class="tag ${{ Borrador: "t-n", Enviada: "t-w", Aprobada: "t-ok", Perdida: "t-b" }[e]}">${e}</span>`;
function setMenu(n) { document.querySelectorAll("aside a").forEach(a => a.classList.toggle("on", a.textContent.includes(n))); }
function irVentas(nueva) { setMenu("Ventas"); nueva ? nuevaCot() : ventas(); }

// ============================ CRM ============================
let crmTab = "Embudo";
function crm() {
  const tabs = ["Embudo", "Clientes"].map(t => `<button class="${t == crmTab ? "on" : ""}" onclick="crmTab='${t}';crm()">${t}</button>`).join("");
  $v().innerHTML = `<div class="top"><div><h1>CRM</h1><p>Clientes y oportunidades comerciales</p></div>
   <div><button class="btn2" onclick="modalCliente()">+ Cliente</button> <button class="btn" onclick="modalOp()">+ Oportunidad</button></div></div>
   <div class="tabs">${tabs}</div><div id="crmBody"></div>`;
  crmTab == "Embudo" ? embudo() : clientes();
}
const ETAPAS = ["Prospecto", "Cotizado", "Negociación", "Ganado", "Perdido"];
function embudo() {
  const cols = ETAPAS.map(e => {
    const ops = DB.ops.filter(o => o.etapa == e), tot = ops.reduce((a, o) => a + o.monto, 0);
    return `<div class="col" ondragover="event.preventDefault()" ondrop="moverOp(event,'${e}')"><h4>${e} <span>${ops.length}</span></h4>
     <div style="font-size:11px;color:#7F7F7F;margin-bottom:8px">${fmt(tot)}</div>
     ${ops.map(o => `<div class="op" draggable="true" ondragstart="event.dataTransfer.setData('id',${o.id})" style="border-left-color:${e == "Ganado" ? "#2E9E5B" : e == "Perdido" ? "#D64545" : "#FE5000"}">
       <b>${o.titulo}</b>${cliOf(o.cli).razon}<div class="m">${fmt(o.monto)}</div>
       <div style="color:#7F7F7F;margin-top:3px">${o.resp}${o.motivo ? " · Motivo: " + o.motivo : ""}</div></div>`).join("")}</div>`;
  }).join("");
  const act = DB.ops.filter(o => !["Ganado", "Perdido"].includes(o.etapa));
  const gan = DB.ops.filter(o => o.etapa == "Ganado").length, cer = gan + DB.ops.filter(o => o.etapa == "Perdido").length;
  document.getElementById("crmBody").innerHTML = `<div class="kpis">
   <div class="card kpi"><div class="l">Oportunidades abiertas</div><div class="v">${act.length}</div></div>
   <div class="card kpi"><div class="l">Monto en juego</div><div class="v">${fmt(act.reduce((a, o) => a + o.monto, 0))}</div></div>
   <div class="card kpi"><div class="l">Tasa de cierre</div><div class="v">${cer ? Math.round(gan / cer * 100) : 0}%</div></div>
   <div class="card kpi"><div class="l">Clientes</div><div class="v">${DB.clientes.length}</div></div></div>
   <p style="color:#7F7F7F;font-size:12px">Arrastra las tarjetas entre columnas para cambiar la etapa.</p><div class="kan">${cols}</div>`;
}
function moverOp(ev, etapa) {
  const o = DB.ops.find(x => x.id == ev.dataTransfer.getData("id"));
  if (etapa == "Perdido") { const m = prompt("Motivo de pérdida (Precio, Plazo, Competencia, Sin presupuesto):", "Precio"); if (m === null) return; o.motivo = m; } else delete o.motivo;
  o.etapa = etapa; save(); embudo();
}
function clientes() {
  const rows = DB.clientes.map(c => {
    const cs = DB.cots.filter(x => x.cli == c.id), ap = cs.filter(x => x.estado == "Aprobada").reduce((a, x) => a + calc(x).total, 0);
    return `<tr class="click" onclick="fichaCliente(${c.id})"><td><b>${c.razon}</b><br><span style="color:#7F7F7F">RUC ${c.ruc}</span></td><td>${c.rubro}</td><td>${c.contacto}<br><span style="color:#7F7F7F">${c.cargo}</span></td><td>${c.tel}</td><td>${c.dist}</td><td class="r">${cs.length}</td><td class="r">${fmt(ap)}</td></tr>`;
  }).join("");
  document.getElementById("crmBody").innerHTML = `<div class="card"><table><tr><th>Cliente</th><th>Rubro</th><th>Contacto</th><th>Teléfono</th><th>Distrito</th><th class="r">Cotizaciones</th><th class="r">Vendido</th></tr>${rows}</table></div>`;
}
function fichaCliente(id) {
  const c = cliOf(id), cs = DB.cots.filter(x => x.cli == id), ops = DB.ops.filter(o => o.cli == id);
  $v().innerHTML = `<div class="top"><div><p><a href="#" onclick="crmTab='Clientes';crm();return false">← Clientes</a></p><h1>${c.razon}</h1><p>RUC ${c.ruc} · ${c.rubro} · ${c.dist} · Siglas: <b>${c.sig}</b></p></div>
   <div><button class="btn" onclick="nuevaCot(${id})">+ Cotización para este cliente</button></div></div>
   <div class="row r11"><div class="card"><h3>Contacto</h3><p><b>${c.contacto}</b> · ${c.cargo}<br>${c.tel} · ${c.correo}</p>
   <h3 style="margin-top:18px">Oportunidades</h3><table>${ops.map(o => `<tr><td>${o.titulo}</td><td>${o.etapa}</td><td class="r">${fmt(o.monto)}</td></tr>`).join("") || "<tr><td>Sin oportunidades</td></tr>"}</table></div>
   <div class="card"><h3>Cotizaciones</h3><table><tr><th>N°</th><th>Obra</th><th>Estado</th><th class="r">Total</th></tr>
   ${cs.map(x => `<tr class="click" onclick="setMenu('Ventas');editar(${x.num})"><td>${numTxt(x)}</td><td>${x.obra}</td><td>${estTag(x.estado)}</td><td class="r">${fmt(calc(x).total)}</td></tr>`).join("") || "<tr><td>Sin cotizaciones</td></tr>"}</table></div></div>`;
}
function modal(html) { const m = document.createElement("div"); m.className = "modal"; m.innerHTML = `<div class="card">${html}</div>`; m.onclick = e => { if (e.target == m) m.remove(); }; document.body.appendChild(m); return m; }
function modalCliente() {
  const m = modal(`<h3>Nuevo cliente</h3>
   <label class="l">RUC</label><div style="display:flex;gap:6px"><input class="f" id="nRuc" maxlength="11"><button class="btn2" onclick="buscaRuc()">Consultar SUNAT</button></div>
   <label class="l" style="margin-top:8px">Razón social</label><input class="f" id="nRaz">
   <div class="grid4" style="grid-template-columns:1fr 1fr;margin-top:8px"><div><label class="l">Siglas (para el N° de cotización)</label><input class="f" id="nSig" maxlength="3"></div><div><label class="l">Rubro</label><input class="f" id="nRub"></div>
   <div><label class="l">Contacto</label><input class="f" id="nCon"></div><div><label class="l">Teléfono</label><input class="f" id="nTel"></div></div>
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okC">Guardar cliente</button></p>`);
  m.querySelector("#okC").onclick = () => {
    const g = id => m.querySelector(id).value.trim(); if (!g("#nRaz")) return alert("Falta la razón social");
    DB.clientes.push({ id: Date.now(), ruc: g("#nRuc"), razon: g("#nRaz"), sig: (g("#nSig") || g("#nRaz").slice(0, 2)).toUpperCase(), rubro: g("#nRub"), contacto: g("#nCon"), cargo: "", tel: g("#nTel"), correo: "", dist: "" });
    save(); m.remove(); crmTab = "Clientes"; crm();
  };
}
function buscaRuc() { document.getElementById("nRaz").value = "Empresa Demo " + document.getElementById("nRuc").value.slice(-4) + " S.A.C."; alert("En la demo se simula la consulta. En la versión real se conecta a SUNAT."); }
function modalOp() {
  const m = modal(`<h3>Nueva oportunidad</h3><label class="l">Cliente</label><select class="f" id="oCli">${DB.clientes.map(c => `<option value="${c.id}">${c.razon}</option>`).join("")}</select>
   <label class="l" style="margin-top:8px">Proyecto</label><input class="f" id="oTit" placeholder="Ej. Implementación tienda Mega Plaza">
   <label class="l" style="margin-top:8px">Monto estimado (S/)</label><input class="f" id="oMon" type="number">
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okO">Guardar</button></p>`);
  m.querySelector("#okO").onclick = () => {
    DB.ops.push({ id: Date.now(), cli: +m.querySelector("#oCli").value, titulo: m.querySelector("#oTit").value || "Sin título", monto: +m.querySelector("#oMon").value || 0, etapa: "Prospecto", resp: "Gerencia" });
    save(); m.remove(); crmTab = "Embudo"; crm();
  };
}

// ============================ VENTAS ============================
let ventFil = "Todas";
function ventas() {
  const est = ["Todas", "Borrador", "Enviada", "Aprobada", "Perdida"];
  const lista = DB.cots.filter(c => ventFil == "Todas" || c.estado == ventFil).sort((a, b) => b.num - a.num);
  const sum = e => DB.cots.filter(c => c.estado == e).reduce((a, c) => a + calc(c).total, 0);
  const env = DB.cots.filter(c => c.estado == "Enviada"), ap = DB.cots.filter(c => c.estado == "Aprobada").length, pe = DB.cots.filter(c => c.estado == "Perdida").length;
  $v().innerHTML = `<div class="top"><div><h1>Ventas</h1><p>Cotizaciones · luego: pedidos, facturas y guías</p></div><button class="btn" onclick="nuevaCot()">+ Nueva cotización</button></div>
  <div class="kpis"><div class="card kpi"><div class="l">Enviadas sin respuesta</div><div class="v">${env.length}</div><span style="font-size:12px;color:#7F7F7F">${fmt(sum("Enviada"))}</span></div>
   <div class="card kpi"><div class="l">Aprobadas</div><div class="v">${fmt(sum("Aprobada"))}</div></div>
   <div class="card kpi"><div class="l">Tasa de aprobación</div><div class="v">${ap + pe ? Math.round(ap / (ap + pe) * 100) : 0}%</div></div>
   <div class="card kpi"><div class="l">Margen promedio</div><div class="v">${(DB.cots.reduce((a, c) => a + calc(c).margen, 0) / DB.cots.length || 0).toFixed(1)}%</div><span style="font-size:12px;color:#7F7F7F">meta ${META}%</span></div></div>
  <div class="tabs">${est.map(e => `<button class="${e == ventFil ? "on" : ""}" onclick="ventFil='${e}';ventas()">${e}</button>`).join("")}</div>
  <div class="card"><table><tr><th>N° cotización</th><th>Cliente</th><th>Obra</th><th>Fecha</th><th>Versión</th><th>Estado</th><th class="r">Margen</th><th class="r">Total (inc. IGV)</th></tr>
  ${lista.map(c => { const k = calc(c); const dias = Math.round((new Date("2026-12-04") - new Date(c.fecha)) / 864e5);
    return `<tr class="click" onclick="editar(${c.num})"><td><b>${numTxt(c)}</b></td><td>${cliOf(c.cli).razon}</td><td>${c.obra}</td><td>${c.fecha.split("-").reverse().join("/")}${c.estado == "Enviada" && dias >= 5 ? ` <span class="tag t-b" title="Hacer seguimiento">${dias} d</span>` : ""}</td><td>v${c.ver}</td><td onclick="event.stopPropagation()">${selEst("cot", c.num, c.estado)}${c.obraCod ? ` <small>→ ${c.obraCod}</small>` : ""}</td><td class="r">${margTag(k.margen)}</td><td class="r"><b>${fmt(k.total)}</b></td></tr>`; }).join("")}</table></div>`;
}
function nuevaCot(cli) {
  DB.correlativo++;
  const c = { num: DB.correlativo, cli: cli || "", obra: "", fecha: "2026-12-04", vig: (DB.cfg && DB.cfg.vig) || 15, estado: "Borrador", ver: 1, desc: 0, pago: "50% adelanto · 50% contra entrega", plazo: "20 días útiles", items: [it("", 1, "und", 0, 0, 0, 0)], nueva: true };
  DB.cots.push(c); save(); editar(c.num);
}
const CATALOGO = [
  ["Mueble de caja en melamina con tablero", "und", 4200, 1800, 900], ["Góndola perimetral con panel ranurado", "ml", 1050, 450, 120], ["Góndola central doble cara", "ml", 1300, 400, 0],
  ["Probador con espejo y cortina", "und", 1700, 650, 200], ["Counter de recepción", "und", 6100, 2400, 1900], ["Exhibidor modular en MDF lacado", "und", 1800, 700, 250],
  ["Vitrina con vidrio templado e iluminación LED", "und", 2300, 800, 600], ["Instalación y montaje", "glb", 800, 3000, 500]];
let CUR = null;
function editar(num) {
  CUR = DB.cots.find(c => c.num == num); const c = CUR, lock = ["Aprobada", "Perdida"].includes(c.estado);
  const dis = lock ? "disabled" : "";
  $v().innerHTML = `<div class="top"><div><p><a href="#" onclick="limpiaVacia();ventas();return false">← Cotizaciones</a></p>
   <h1>Cotización N° <span id="hNum">${numTxt(c)}</span></h1><p>${selEst("cot", c.num, c.estado)} · versión ${c.ver}${c.obraCod ? " · convertida en obra <b>" + c.obraCod + "</b>" : ""}${c.motivo ? " · motivo: " + c.motivo : ""}</p></div>
   <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:end">
    ${lock ? "" : `<button class="btn2" onclick="guardar()">Guardar</button>`}
    <button class="btn2" onclick="pdf()">Vista PDF</button>
    <button class="btn2" onclick="duplicar()">Duplicar</button>
    ${c.estado == "Borrador" ? `<button class="btn" onclick="enviar()">Enviar al cliente</button>` : ""}
    ${c.estado == "Enviada" ? `<button class="btn2" onclick="nuevaVersion()">Nueva versión</button><button class="btn2" onclick="perder()">Marcar perdida</button><button class="btn" style="background:#2E9E5B" onclick="aprobar()">Aprobar → crear obra</button>` : ""}
   </div></div>
  <div class="card" style="margin-bottom:14px"><div class="grid4">
   <div><label class="l">Cliente</label><select class="f" id="fCli" ${dis} onchange="CUR.cli=+this.value;refresca()"><option value="">— Elegir —</option>${DB.clientes.map(x => `<option value="${x.id}" ${x.id == c.cli ? "selected" : ""}>${x.razon}</option>`).join("")}</select></div>
   <div><label class="l">Obra / tienda</label><input class="f" ${dis} value="${c.obra}" oninput="CUR.obra=this.value"></div>
   <div><label class="l">Fecha</label><input class="f" type="date" ${dis} value="${c.fecha}" oninput="CUR.fecha=this.value;refresca()"></div>
   <div><label class="l">Vigencia (días)</label><input class="f" type="number" ${dis} value="${c.vig}" oninput="CUR.vig=+this.value"></div>
   <div><label class="l">Forma de pago</label><input class="f" ${dis} value="${c.pago}" oninput="CUR.pago=this.value"></div>
   <div><label class="l">Plazo de entrega</label><input class="f" ${dis} value="${c.plazo}" oninput="CUR.plazo=this.value"></div>
   <div><label class="l">Descuento %</label><input class="f" type="number" ${dis} value="${c.desc}" oninput="CUR.desc=+this.value;totales()"></div>
   <div><label class="l">Contacto</label><input class="f" disabled id="fCon" value="${cliOf(c.cli).contacto || ""}"></div></div></div>
  <div class="card"><h3>Partidas <small>Las filas naranjas (costo interno) no salen en el PDF del cliente</small></h3>
   <table class="it" id="items"></table>
   ${lock ? "" : `<p style="margin:10px 0 0;display:flex;gap:6px"><button class="btn2" onclick="addItem()">+ Partida libre</button>
   <select class="btn2" onchange="if(this.value!==''){addCat(+this.value);this.value=''}"><option value="">+ Desde catálogo…</option>${CATALOGO.map((k, i) => `<option value="${i}">${k[0]}</option>`).join("")}</select></p>`}
   <div id="tot"></div></div>`;
  pintaItems();
}
function pintaItems() {
  const c = CUR, dis = ["Aprobada", "Perdida"].includes(c.estado) ? "disabled" : "";
  let h = `<tr><th style="width:30px">#</th><th>Descripción</th><th style="width:70px">Cant.</th><th style="width:70px">Und.</th><th style="width:110px">P. unit. (S/)</th><th class="r" style="width:120px">Parcial</th><th style="width:30px"></th></tr>`;
  c.items.forEach((i, k) => {
    const cu = +i.mat + +i.mo + +i.ter, sug = cu / (1 - META / 100), m = i.p ? (i.p - cu) / i.p * 100 : 0;
    h += `<tr><td>${k + 1}</td><td><input ${dis} value="${i.d.replace(/"/g, "&quot;")}" oninput="CUR.items[${k}].d=this.value" placeholder="Descripción de la partida"></td>
     <td><input ${dis} type="number" value="${i.c}" oninput="CUR.items[${k}].c=+this.value;fila(${k})"></td><td><input ${dis} value="${i.u}" oninput="CUR.items[${k}].u=this.value"></td>
     <td><input ${dis} type="number" value="${i.p}" oninput="CUR.items[${k}].p=+this.value;fila(${k})"></td><td class="r" id="par${k}">${fmt(i.c * i.p)}</td>
     <td>${dis ? "" : `<a href="#" title="Quitar" onclick="CUR.items.splice(${k},1);pintaItems();return false">✕</a>`}</td></tr>
     <tr class="cost"><td></td><td colspan="6">Costo unit.: material <input ${dis} type="number" value="${i.mat}" oninput="CUR.items[${k}].mat=+this.value;fila(${k})">
      mano de obra <input ${dis} type="number" value="${i.mo}" oninput="CUR.items[${k}].mo=+this.value;fila(${k})">
      terceros <input ${dis} type="number" value="${i.ter}" oninput="CUR.items[${k}].ter=+this.value;fila(${k})">
      &nbsp;→ <span id="inf${k}">costo ${fmt(cu)} · margen ${margTag(m)} · sugerido (${META}%) <a href="#" onclick="${dis ? "" : `CUR.items[${k}].p=${Math.ceil(sug)};pintaItems();`}return false">${fmt(Math.ceil(sug))}</a></span></td></tr>`;
  });
  document.getElementById("items").innerHTML = h; totales();
}
function fila(k) {
  const i = CUR.items[k], cu = +i.mat + +i.mo + +i.ter, m = i.p ? (i.p - cu) / i.p * 100 : 0, sug = Math.ceil(cu / (1 - META / 100));
  document.getElementById("par" + k).textContent = fmt(i.c * i.p);
  document.getElementById("inf" + k).innerHTML = `costo ${fmt(cu)} · margen ${margTag(m)} · sugerido (${META}%) <a href="#" onclick="CUR.items[${k}].p=${sug};pintaItems();return false">${fmt(sug)}</a>`;
  totales();
}
function totales() {
  const k = calc(CUR), ul = k.margen >= META ? "#2E9E5B" : k.margen >= 20 ? "#9a7400" : "#D64545";
  const det = k.total > 700 ? `<p style="font-size:12px;color:#7F7F7F;text-align:right;margin:6px 0 0">Sujeto a detracción 10% (fabricación por encargo): ${fmt(k.total * .1)} a depositar en Banco de la Nación</p>` : "";
  document.getElementById("tot").innerHTML = `<div style="display:flex;gap:20px;align-items:start;margin-top:14px">
   <div class="card" style="flex:1;background:#FFF7F2;border-color:#FFD9C4"><b>Resumen interno (no lo ve el cliente)</b><br>
    Costo total ${fmt(k.costo)} · Utilidad ${fmt(k.base - k.costo)} · Margen <b style="color:${ul}">${k.margen.toFixed(1)}%</b> (meta ${META}%)
    ${k.margen < 20 && k.base ? `<br><span style="color:#D64545">⚠ Margen por debajo del 20%: requiere aprobación de gerencia.</span>` : ""}</div>
   <table class="tot"><tr><td>Subtotal</td><td class="r">${fmt(k.sub)}</td></tr>${k.desc ? `<tr><td>Descuento ${CUR.desc}%</td><td class="r">−${fmt(k.desc)}</td></tr>` : ""}
   <tr><td>Valor venta</td><td class="r">${fmt(k.base)}</td></tr><tr><td>IGV 18%</td><td class="r">${fmt(k.igv)}</td></tr>
   <tr style="font-size:16px"><td><b>Total</b></td><td class="r"><b style="color:#FE5000">${fmt(k.total)}</b></td></tr></table></div>${det}`;
}
function refresca() { document.getElementById("hNum").textContent = numTxt(CUR); document.getElementById("fCon").value = cliOf(CUR.cli).contacto || ""; }
function addItem() { CUR.items.push(it("", 1, "und", 0, 0, 0, 0)); pintaItems(); }
function addCat(i) { const k = CATALOGO[i]; CUR.items = CUR.items.filter(x => x.d || x.p); CUR.items.push(it(k[0], 1, k[1], Math.ceil((k[2] + k[3] + k[4]) / (1 - META / 100)), k[2], k[3], k[4])); pintaItems(); }
function valida() { if (!CUR.cli) { alert("Elige un cliente"); return false; } if (!CUR.items.some(i => i.d && i.p)) { alert("Agrega al menos una partida con precio"); return false; } return true; }
function guardar(silent) { delete CUR.nueva; save(); if (!silent) { alert("Cotización guardada"); } }
function limpiaVacia() { if (CUR && CUR.nueva && !CUR.cli) { DB.cots = DB.cots.filter(c => c != CUR); if (CUR.num == DB.correlativo) DB.correlativo--; save(); } }
function enviar() {
  if (!valida()) return;
  const via = prompt("¿Cómo enviarla? Escribe: correo o whatsapp", "correo"); if (via === null) return;
  CUR.estado = "Enviada"; guardar(true);
  const op = DB.ops.find(o => o.cli == CUR.cli && o.etapa == "Prospecto"); if (op) { op.etapa = "Cotizado"; op.monto = Math.round(calc(CUR).base); save(); }
  alert(`Demo: se enviaría el PDF por ${via} a ${cliOf(CUR.cli).contacto}.${op ? "\nLa oportunidad pasó a 'Cotizado' en el CRM." : ""}`); editar(CUR.num);
}
function nuevaVersion() { CUR.ver++; CUR.estado = "Borrador"; save(); editar(CUR.num); }
function perder() {
  const m = prompt("Motivo de pérdida (Precio, Plazo, Competencia, Sin presupuesto):", "Precio"); if (m === null) return;
  CUR.estado = "Perdida"; CUR.motivo = m; const op = DB.ops.find(o => o.cli == CUR.cli && !["Ganado", "Perdido"].includes(o.etapa)); if (op) { op.etapa = "Perdido"; op.motivo = m; } save(); editar(CUR.num);
}
function aprobar() {
  const n = 47 + DB.cots.filter(c => c.obraCod && c.num != 1676).length; CUR.obraCod = "OB-26-0" + n; CUR.estado = "Aprobada";
  const op = DB.ops.find(o => o.cli == CUR.cli && !["Ganado", "Perdido"].includes(o.etapa)); if (op) op.etapa = "Ganado"; save();
  const k = calc(CUR);
  alert(`Cotización aprobada.\nSe creó la obra ${CUR.obraCod} con presupuesto de costo ${fmt(k.costo)} y venta ${fmt(k.base)}.\n(La sección Proyectos la mostrará cuando la construyamos.)`); editar(CUR.num);
}
function duplicar() { DB.correlativo++; const c = structuredClone(CUR); Object.assign(c, { num: DB.correlativo, estado: "Borrador", ver: 1, fecha: "2026-12-04" }); delete c.obraCod; delete c.motivo; DB.cots.push(c); save(); editar(c.num); }
function pdf() {
  const c = CUR, cl = cliOf(c.cli), k = calc(c), u = f => new URL("img/" + f, location.href).href;
  const venc = new Date(c.fecha); venc.setDate(venc.getDate() + c.vig);
  const html = (`<html><head><title>Cotización ${numTxt(c)}</title><style>body{font:12px Calibri,sans-serif;color:#454142;margin:28px 36px}h1{font:bold 20px "Century Gothic";margin:0;color:#FE5000}
  table{width:100%;border-collapse:collapse}.it th{background:#454142;color:#fff;padding:6px;text-align:left}.it td{padding:6px;border-bottom:1px solid #ddd}.r{text-align:right}
  .hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #FE5000;padding-bottom:10px}.box{background:#F5F5F3;padding:10px;margin:12px 0}
  .ft{margin-top:24px;border-top:1px solid #ccc;padding-top:10px;display:flex;justify-content:space-between;align-items:center}.ft img{height:44px;margin-left:6px}</style></head><body>
  <div class="hd"><img src="${u("logo_color.png")}" style="height:52px"><div class="r"><h1>COTIZACIÓN N° ${numTxt(c)}</h1>${EMP.razon} · RUC ${EMP.ruc}<br>${EMP.dirCorta} · ${EMP.telFijo} · ${EMP.web}</div></div>
  <div class="box"><b>Cliente:</b> ${cl.razon || "—"} · RUC ${cl.ruc || "—"}<br><b>Atención:</b> ${cl.contacto || "—"} · <b>Obra:</b> ${c.obra || "—"}<br><b>Fecha:</b> ${c.fecha.split("-").reverse().join("/")} · <b>Válida hasta:</b> ${venc.toLocaleDateString("es-PE")} · <b>Versión:</b> ${c.ver}</div>
  <table class="it"><tr><th>#</th><th>Descripción</th><th>Cant.</th><th>Und.</th><th class="r">P. unit.</th><th class="r">Parcial</th></tr>
  ${c.items.filter(i => i.d).map((i, n) => `<tr><td>${n + 1}</td><td>${i.d}</td><td>${i.c}</td><td>${i.u}</td><td class="r">${fmt(i.p)}</td><td class="r">${fmt(i.c * i.p)}</td></tr>`).join("")}</table>
  <table style="width:260px;margin:10px 0 0 auto"><tr><td>Subtotal</td><td class="r">${fmt(k.sub)}</td></tr>${k.desc ? `<tr><td>Descuento</td><td class="r">−${fmt(k.desc)}</td></tr>` : ""}<tr><td>IGV 18%</td><td class="r">${fmt(k.igv)}</td></tr><tr><td><b>TOTAL</b></td><td class="r"><b>${fmt(k.total)}</b></td></tr></table>
  <div class="box"><b>Condiciones:</b> Forma de pago: ${c.pago}. Plazo de entrega: ${c.plazo}. Garantía: 12 meses por defectos de fabricación. Operación sujeta a detracción según normativa SUNAT. Precios en soles.<br>
  <b>Cuentas:</b> BBVA Soles 0011-XXXX-XXXXXXXXXX · Detracciones Banco de la Nación 00-XXX-XXXXXX (datos de ejemplo)</div>
  <div class="ft"><div>_________________________<br>Gerencia Comercial · SG Creativa</div><div><img src="${u("ccl_empresa_asociada.png")}">${["9001", "14001", "45001", "37001"].map(n => `<img src="${u("iso_" + n + ".png")}">`).join("")}</div></div>
  <p style="text-align:center;color:#999;font-size:10px">Documento de demostración · datos ficticios</p></body></html>`);
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = `<div style="background:#fff;border-radius:12px;width:min(900px,95vw);height:92vh;display:flex;flex-direction:column">
   <div style="padding:10px 14px;display:flex;gap:8px;justify-content:end;border-bottom:1px solid #E8E8E5"><b style="margin-right:auto;align-self:center">Vista previa · lo que verá el cliente</b>
   <button class="btn" id="pPrint">Imprimir / Guardar PDF</button><button class="btn2" id="pClose">Cerrar</button></div><iframe style="flex:1;border:0"></iframe></div>`;
  document.body.appendChild(m); const f = m.querySelector("iframe"); f.srcdoc = html;
  m.querySelector("#pClose").onclick = () => m.remove(); m.querySelector("#pPrint").onclick = () => f.contentWindow.print();
}
