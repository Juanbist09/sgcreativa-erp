// ===== Operaciones: Compras, Inventario y Producción (demo, datos ficticios) =====
const HOY = "2026-12-04"; let APROB_MAX = 5000, TARIFA_HORA = 15.5;
const dmy = f => f ? f.split("-").reverse().join("/") : "—";
const f2 = n => fmt(n);
const pill = (t, c) => `<span class="tag ${c}">${t}</span>`;

// ---------------- datos semilla ----------------
const PROVS_SEED = [
  { id: 1, ruc: "20512345671", razon: "Tableros Lima S.A.C.", rubro: "Tableros y cantos", contacto: "Carlos Mena", tel: "981 100 200", banco: "BCP 191-XXXXXXX-0-11", cond: "Crédito 30 días", calif: 5 },
  { id: 2, ruc: "20523456782", razon: "Herrajes del Perú E.I.R.L.", rubro: "Herrajes y accesorios", contacto: "Paola Ruiz", tel: "981 300 400", banco: "BBVA 0011-XXXX-XX", cond: "Contado", calif: 4 },
  { id: 3, ruc: "20534567893", razon: "Aceros Norte S.A.C.", rubro: "Tubos y planchas LAF", contacto: "Raúl Ccori", tel: "981 500 600", banco: "BCP 193-XXXXXXX-0-22", cond: "Crédito 15 días", calif: 4 },
  { id: 4, ruc: "20545678904", razon: "Pintura Pro Electrostática S.A.C.", rubro: "Servicio de pintura", contacto: "Elena Torres", tel: "981 700 800", banco: "Interbank 200-XXXXXXX", cond: "50% adelanto", calif: 3 },
  { id: 5, ruc: "10456789015", razon: "Vidriería San Juan", rubro: "Vidrio y espejos", contacto: "Juan Poma", tel: "981 900 100", banco: "BCP 194-XXXXXXX-0-33", cond: "Contado", calif: 4 },
  { id: 6, ruc: "20567890126", razon: "Mármoles y Cuarzos S.A.C.", rubro: "Cuarzo y piedra", contacto: "Lidia Rojas", tel: "982 200 300", banco: "BBVA 0011-XXXX-YY", cond: "Crédito 30 días", calif: 5 }
];
const INV_SEED = [
  ["MEL-BL18", "Melamina blanca 18 mm 2.44×2.14", "Tableros", "plancha", 14, 40, 175, "A-01"],
  ["MEL-RO18", "Melamina roble 18 mm 2.44×2.14", "Tableros", "plancha", 22, 15, 210, "A-02"],
  ["MDF-15", "MDF crudo 15 mm 2.44×2.14", "Tableros", "plancha", 30, 20, 120, "A-03"],
  ["CAN-BL22", "Canto PVC blanco 22 mm (rollo 100 m)", "Tableros", "rollo", 18, 10, 65, "A-04"],
  ["TUB-4040", "Tubo LAF 40×40×1.5 mm (6 m)", "Metal", "und", 35, 20, 58, "B-01"],
  ["PLA-LAF2", "Plancha LAF 2 mm 1.20×2.40", "Metal", "plancha", 6, 5, 245, "B-02"],
  ["COR-45", "Corredera telescópica 45 cm", "Herrajes", "par", 120, 80, 18, "C-01"],
  ["BIS-35", "Bisagra cazoleta 35 mm cierre lento", "Herrajes", "und", 400, 300, 3.2, "C-02"],
  ["TIR-128", "Tirador aluminio 128 mm", "Herrajes", "und", 85, 100, 6.5, "C-03"],
  ["PIN-NEG", "Pintura electrostática negra mate", "Acabados", "kg", 40, 25, 28, "D-01"],
  ["LED-12", "Cinta LED 12 V luz cálida (5 m)", "Eléctricos", "rollo", 12, 10, 45, "D-02"],
  ["TOR-8", "Tornillo autorroscante 8×1½\" (caja 100)", "Herrajes", "caja", 60, 30, 9, "C-04"]
].map(([sku, d, cat, u, stock, min, costo, ubic]) => ({ sku, d, cat, u, stock, min, costo, ubic }));
const oi = (sku, d, c, u, p, rec = 0) => ({ sku, d, c, u, p, rec });
const OCS_SEED = [
  { num: 155, tipo: "OC", prov: 6, dest: "OB-26-041", fecha: "2026-11-28", entrega: "2026-12-01", estado: "Recibida", igv: true, adel: 0, pagado: 4956, items: [oi("", "Tablero de cuarzo blanco para cajas", 2, "und", 2100, 2)] },
  { num: 156, tipo: "OS", prov: 4, dest: "OB-26-045", fecha: "2026-11-29", entrega: "2026-12-02", estado: "Recibida", igv: true, adel: 50, pagado: 3776, items: [oi("", "Pintura electrostática estructuras showroom", 1, "glb", 6400, 1)] },
  { num: 157, tipo: "OC", prov: 1, dest: "STOCK", fecha: "2026-12-02", entrega: "2026-12-06", estado: "Aprobada", igv: true, adel: 0, pagado: 0, items: [oi("MEL-BL18", "Melamina blanca 18 mm 2.44×2.14", 40, "plancha", 172), oi("CAN-BL22", "Canto PVC blanco 22 mm (rollo 100 m)", 10, "rollo", 64)] },
  { num: 158, tipo: "OC", prov: 5, dest: "OB-26-045", fecha: "2026-12-03", entrega: "2026-12-10", estado: "Por aprobar", igv: true, adel: 0, pagado: 0, items: [oi("", "Vidrio templado 8 mm incoloro para vitrinas", 24, "m2", 350)] },
  { num: 159, tipo: "OC", prov: 3, dest: "OB-26-044", fecha: "2026-12-03", entrega: "2026-12-12", estado: "Por aprobar", igv: true, adel: 0, pagado: 0, items: [oi("TUB-4040", "Tubo LAF 40×40×1.5 mm (6 m)", 60, "und", 57), oi("PLA-LAF2", "Plancha LAF 2 mm 1.20×2.40", 12, "plancha", 240)] },
  { num: 160, tipo: "OC", prov: 2, dest: "STOCK", fecha: "2026-12-04", entrega: "2026-12-08", estado: "Borrador", igv: true, adel: 0, pagado: 0, items: [oi("TIR-128", "Tirador aluminio 128 mm", 100, "und", 6.3)] }
];
const ESTACIONES = ["Pendiente", "Corte", "Enchapado", "Metalmecánica", "Pintura", "Armado", "Control de calidad", "Listo"];
const OTS_SEED = [
  { num: 101, obra: "OB-26-041", d: "Muebles de caja con cuarzo", cant: 2, est: "Armado", resp: "Taller melamina", req: "2026-12-09", prio: "Alta", horas: 46, consumida: true, bom: [["MEL-BL18", 6], ["CAN-BL22", 1], ["BIS-35", 8], ["COR-45", 4]] },
  { num: 102, obra: "OB-26-041", d: "Góndolas perimetrales 12 ml", cant: 12, est: "Enchapado", resp: "Taller melamina", req: "2026-12-12", prio: "Media", horas: 30, consumida: true, bom: [["MEL-BL18", 18], ["CAN-BL22", 2], ["TOR-8", 4]] },
  { num: 103, obra: "OB-26-041", d: "Probadores con espejo", cant: 4, est: "Corte", resp: "Taller melamina", req: "2026-12-14", prio: "Media", horas: 6, consumida: false, bom: [["MEL-RO18", 8], ["CAN-BL22", 1], ["BIS-35", 8]] },
  { num: 104, obra: "OB-26-045", d: "Estructuras metálicas exhibidores", cant: 18, est: "Pintura", resp: "Taller metal", req: "2026-12-11", prio: "Alta", horas: 64, consumida: true, bom: [["TUB-4040", 30], ["PLA-LAF2", 4], ["PIN-NEG", 12]] },
  { num: 105, obra: "OB-26-045", d: "Exhibidores modulares MDF lacado", cant: 18, est: "Metalmecánica", resp: "Taller metal", req: "2026-12-18", prio: "Media", horas: 22, consumida: true, bom: [["MDF-15", 20], ["TOR-8", 6]] },
  { num: 106, obra: "OB-26-043", d: "Credenzas y ajustes finales", cant: 2, est: "Control de calidad", resp: "Taller melamina", req: "2026-12-06", prio: "Alta", horas: 18, consumida: true, bom: [["MEL-RO18", 4], ["TIR-128", 8]] },
  { num: 107, obra: "OB-26-044", d: "Stand: estructura y paneles", cant: 1, est: "Pendiente", resp: "Por asignar", req: "2027-01-05", prio: "Baja", horas: 0, consumida: false, bom: [["TUB-4040", 24], ["MDF-15", 10], ["LED-12", 4]] },
  { num: 100, obra: "OB-26-046", d: "Isla con vitrinas", cant: 1, est: "Listo", resp: "Taller melamina", req: "2026-11-28", prio: "Alta", horas: 52, consumida: true, bom: [["MEL-BL18", 8], ["LED-12", 3]] }
];
if (!DB.provs) {
  Object.assign(DB, { provs: structuredClone(PROVS_SEED), inv: structuredClone(INV_SEED), ocs: structuredClone(OCS_SEED), ots: structuredClone(OTS_SEED), corrOC: 160, corrOT: 107,
    movs: [{ f: "2026-12-01", sku: "MEL-BL18", t: "Salida", c: 6, doc: "OT-101", ref: "OB-26-041" }, { f: "2026-12-02", sku: "TUB-4040", t: "Salida", c: 30, doc: "OT-104", ref: "OB-26-045" }, { f: "2026-11-27", sku: "BIS-35", t: "Entrada", c: 200, doc: "OC SG26-000152", ref: "Stock" }],
    retazos: [{ id: 1, mat: "Melamina blanca 18 mm", med: "120 × 60 cm", ubic: "R-1", origen: "OB-26-041" }, { id: 2, mat: "Melamina roble 18 mm", med: "80 × 45 cm", ubic: "R-1", origen: "OB-26-038" }, { id: 3, mat: "MDF 15 mm", med: "200 × 30 cm", ubic: "R-2", origen: "OB-26-045" }, { id: 4, mat: "Plancha LAF 2 mm", med: "60 × 40 cm", ubic: "R-3", origen: "OB-26-045" }] });
  save();
}
const prov = id => DB.provs.find(p => p.id == id) || {};
const ocNum = o => "SG26-" + String(o.num).padStart(6, "0");
const ocTot = o => { const sub = o.items.reduce((a, i) => a + i.c * i.p, 0), igv = o.igv ? sub * .18 : 0; return { sub, igv, total: sub + igv }; };
const skuOf = s => DB.inv.find(i => i.sku == s);
const obrasAct = () => DB.obras.filter(o => o.etapa != "Entregada");
const destTxt = d => d == "STOCK" ? "Almacén (stock)" : d + " · " + ((DB.obras.find(o => o.cod == d) || {}).nombre || "");
const EST_OC = { "Borrador": "t-n", "Por aprobar": "t-w", "Aprobada": "t-ok", "Recibida parcial": "t-w", "Recibida": "t-ok", "Anulada": "t-b", "Rechazada": "t-b" };
function addGastoObra(cod, tipo, d, doc, m) { const o = DB.obras.find(x => x.cod == cod); if (o) o.gastos.push(g(HOY, tipo, d, doc, Math.round(m * 100) / 100)); }
function movInv(sku, t, c, doc, ref, costo) {
  const it = skuOf(sku); if (!it) return;
  if (t == "Entrada" && costo != null) it.costo = Math.round(((it.stock * it.costo + c * costo) / (it.stock + c)) * 100) / 100; // costo promedio
  it.stock += t == "Salida" ? -c : c;
  DB.movs.push({ f: HOY, sku, t, c, doc, ref });
}

// ============================ COMPRAS ============================
let cTab = "Órdenes", cFil = "Todas";
function compras() {
  const pa = DB.ocs.filter(o => o.estado == "Por aprobar"), porRec = DB.ocs.filter(o => ["Aprobada", "Recibida parcial"].includes(o.estado));
  const comp = DB.ocs.filter(o => o.fecha >= "2026-12-01" && !["Anulada", "Rechazada", "Borrador"].includes(o.estado)).reduce((a, o) => a + ocTot(o).total, 0);
  const porPagar = DB.ocs.filter(o => ["Aprobada", "Recibida parcial", "Recibida"].includes(o.estado)).reduce((a, o) => a + ocTot(o).total - o.pagado, 0);
  $v().innerHTML = `<div class="top"><div><h1>Compras</h1><p>Proveedores, órdenes de compra (OC) y de servicio (OS)</p></div>
   <div><button class="btn2" onclick="modalProv()">+ Proveedor</button> <button class="btn" onclick="nuevaOC()">+ Nueva OC</button></div></div>
  <div class="kpis"><div class="card kpi"><div class="l">Por aprobar</div><div class="v" style="color:${pa.length ? "#9a7400" : "inherit"}">${pa.length}</div><span style="font-size:12px;color:#7F7F7F">${f0(pa.reduce((a, o) => a + ocTot(o).total, 0))} · más de ${f0(APROB_MAX)} requiere gerencia</span></div>
   <div class="card kpi"><div class="l">Comprado en diciembre</div><div class="v">${f0(comp)}</div></div>
   <div class="card kpi"><div class="l">Por recibir</div><div class="v">${porRec.length}</div><span style="font-size:12px;color:#7F7F7F">${porRec.filter(o => o.entrega < HOY).length} con entrega vencida</span></div>
   <div class="card kpi"><div class="l">Por pagar a proveedores</div><div class="v">${f0(porPagar)}</div></div></div>
  <div class="tabs">${["Órdenes", "Proveedores", "Por pagar"].map(t => `<button class="${t == cTab ? "on" : ""}" onclick="cTab='${t}';compras()">${t}</button>`).join("")}</div><div id="cBody"></div>`;
  ({ "Órdenes": listaOC, "Proveedores": listaProv, "Por pagar": porPagarV })[cTab]();
}
function listaOC() {
  const fl = ["Todas", "Borrador", "Por aprobar", "Aprobada", "Recibida parcial", "Recibida", "Anulada"];
  const L = DB.ocs.filter(o => cFil == "Todas" || o.estado == cFil).sort((a, b) => b.num - a.num);
  document.getElementById("cBody").innerHTML = `<div style="margin-bottom:10px">${fl.map(e => `<button class="btn2" style="${e == cFil ? "border-color:#FE5000;color:#FE5000" : ""}" onclick="cFil='${e}';listaOC()">${e}</button>`).join(" ")}</div>
  <div class="card"><table><tr><th>N°</th><th>Tipo</th><th>Proveedor</th><th>Destino</th><th>Emisión</th><th>Entrega</th><th>Estado</th><th class="r">Total</th></tr>
  ${L.map(o => `<tr class="click" onclick="editOC(${o.num})"><td><b>${ocNum(o)}</b></td><td>${o.tipo}</td><td>${prov(o.prov).razon || "—"}</td><td>${destTxt(o.dest)}</td><td>${dmy(o.fecha)}</td>
   <td>${dmy(o.entrega)}${["Aprobada", "Recibida parcial"].includes(o.estado) && o.entrega < HOY ? " " + pill("vencida", "t-b") : ""}</td><td onclick="event.stopPropagation()">${selEst("oc", o.num, o.estado)}</td><td class="r"><b>${f2(ocTot(o).total)}</b></td></tr>`).join("") || `<tr><td colspan="8">Sin órdenes</td></tr>`}</table></div>`;
}
function listaProv() {
  document.getElementById("cBody").innerHTML = `<div class="card"><table><tr><th>Proveedor</th><th>Rubro</th><th>Contacto</th><th>Condición</th><th>Cuenta</th><th class="r">Comprado 2026</th><th>Calificación</th></tr>
  ${DB.provs.map(p => { const t = DB.ocs.filter(o => o.prov == p.id && !["Anulada", "Rechazada", "Borrador"].includes(o.estado)).reduce((a, o) => a + ocTot(o).total, 0);
    return `<tr><td><b>${p.razon}</b><br><span style="color:#7F7F7F">RUC ${p.ruc}</span></td><td>${p.rubro}</td><td>${p.contacto}<br><span style="color:#7F7F7F">${p.tel}</span></td><td>${p.cond}</td><td style="font-size:12px">${p.banco}</td><td class="r">${f0(t)}</td>
    <td><span style="color:#FE5000;letter-spacing:2px;cursor:pointer" title="Clic para calificar">${[1, 2, 3, 4, 5].map(n => `<span onclick="prov(${p.id}).calif=${n};save();listaProv()">${n <= p.calif ? "★" : "☆"}</span>`).join("")}</span></td></tr>`; }).join("")}</table>
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">La calificación (puntualidad, calidad, precio) sirve para elegir proveedor y la pide la ISO 9001.</p></div>`;
}
function porPagarV() {
  const L = DB.ocs.filter(o => ["Aprobada", "Recibida parcial", "Recibida"].includes(o.estado) && ocTot(o).total - o.pagado > .5);
  document.getElementById("cBody").innerHTML = `<div class="card"><table><tr><th>OC</th><th>Proveedor</th><th>Condición</th><th>Estado</th><th class="r">Total</th><th class="r">Pagado</th><th class="r">Saldo</th><th></th></tr>
  ${L.map(o => { const t = ocTot(o).total; return `<tr><td><a href="#" onclick="editOC(${o.num});return false">${ocNum(o)}</a></td><td>${prov(o.prov).razon}</td><td>${prov(o.prov).cond}</td><td>${pill(o.estado, EST_OC[o.estado])}</td><td class="r">${f2(t)}</td><td class="r">${f2(o.pagado)}</td><td class="r"><b>${f2(t - o.pagado)}</b></td><td><button class="btn2" onclick="pagarOC(${o.num})">Registrar pago</button></td></tr>`; }).join("") || `<tr><td colspan="8">No hay saldos pendientes</td></tr>`}</table>
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Los pagos pasarán a Tesorería cuando construyamos Finanzas.</p></div>`;
}
function pagarOC(num) {
  const o = DB.ocs.find(x => x.num == num), saldo = ocTot(o).total - o.pagado;
  const m = prompt(`Monto a pagar a ${prov(o.prov).razon} (saldo ${f2(saldo)}):`, saldo.toFixed(2)); if (m === null) return;
  o.pagado = Math.min(ocTot(o).total, o.pagado + (+m || 0)); save(); cTab == "Por pagar" && $v().querySelector("#cBody") ? compras() : editOC(num);
}
function modalProv() {
  const m = modal(`<h3>Nuevo proveedor</h3><div class="grid4" style="grid-template-columns:1fr 1fr">
   <div><label class="l">RUC</label><input class="f" id="pR" maxlength="11"></div><div><label class="l">Razón social</label><input class="f" id="pN"></div>
   <div><label class="l">Rubro</label><input class="f" id="pRu" placeholder="Tableros, herrajes, vidrio…"></div><div><label class="l">Contacto y teléfono</label><input class="f" id="pC"></div>
   <div><label class="l">Condición de pago</label><select class="f" id="pCo"><option>Contado</option><option>Crédito 15 días</option><option>Crédito 30 días</option><option>50% adelanto</option></select></div><div><label class="l">Banco y cuenta</label><input class="f" id="pB"></div></div>
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okP">Guardar</button></p>`);
  m.querySelector("#okP").onclick = () => { const v = id => m.querySelector(id).value.trim(); if (!v("#pN")) return alert("Falta la razón social");
    DB.provs.push({ id: Date.now(), ruc: v("#pR"), razon: v("#pN"), rubro: v("#pRu"), contacto: v("#pC"), tel: "", banco: v("#pB"), cond: v("#pCo"), calif: 3 }); save(); m.remove(); cTab = "Proveedores"; compras(); };
}
function nuevaOC(dest, items) {
  DB.corrOC++; const o = { num: DB.corrOC, tipo: "OC", prov: "", dest: dest || "STOCK", fecha: HOY, entrega: "", estado: "Borrador", igv: true, adel: 0, pagado: 0, items: items || [oi("", "", 1, "und", 0)] };
  DB.ocs.push(o); save(); setMenu("Compras"); editOC(o.num);
}
let OC = null;
function editOC(num) {
  OC = DB.ocs.find(o => o.num == num); const o = OC, ed = o.estado == "Borrador", dis = ed ? "" : "disabled";
  const btns = [`<button class="btn2" onclick="pdfOC()">Vista PDF</button>`];
  if (ed) btns.push(`<button class="btn2" onclick="save();alert('Guardada')">Guardar</button>`, `<button class="btn" onclick="emitirOC()">Emitir</button>`);
  if (o.estado == "Por aprobar") btns.push(`<button class="btn2" onclick="OC.estado='Rechazada';save();editOC(OC.num)">Rechazar</button>`, `<button class="btn" style="background:#2E9E5B" onclick="OC.estado='Aprobada';OC.aprob='Gerencia General';save();editOC(OC.num)">Aprobar (gerencia)</button>`);
  if (["Aprobada", "Recibida parcial"].includes(o.estado)) btns.push(`<button class="btn" onclick="recibirOC()">Registrar recepción</button>`);
  if (["Aprobada", "Recibida parcial", "Recibida"].includes(o.estado) && ocTot(o).total - o.pagado > .5) btns.push(`<button class="btn2" onclick="pagarOC(${o.num})">Registrar pago</button>`);
  if (!["Recibida", "Anulada", "Recibida parcial"].includes(o.estado)) btns.push(`<button class="btn2" style="color:#D64545" onclick="if(confirm('¿Anular la orden?')){OC.estado='Anulada';save();editOC(OC.num)}">Anular</button>`);
  const t = ocTot(o);
  $v().innerHTML = `<div class="top"><div><p><a href="#" onclick="cTab='Órdenes';compras();return false">← Compras</a></p><h1>${o.tipo == "OS" ? "Orden de servicio" : "Orden de compra"} N° ${ocNum(o)}</h1>
   <p>${pill(o.estado, EST_OC[o.estado])}${o.aprob ? " · aprobada por " + o.aprob : ""} · pagado ${f2(o.pagado)} de ${f2(t.total)}</p></div><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:end">${btns.join("")}</div></div>
  <div class="card" style="margin-bottom:14px"><div class="grid4">
   <div><label class="l">Tipo</label><select class="f" ${dis} onchange="OC.tipo=this.value;editOC(OC.num)"><option value="OC" ${o.tipo == "OC" ? "selected" : ""}>OC · bienes</option><option value="OS" ${o.tipo == "OS" ? "selected" : ""}>OS · servicios</option></select></div>
   <div><label class="l">Proveedor</label><select class="f" ${dis} onchange="OC.prov=+this.value;save();editOC(OC.num)"><option value="">— Elegir —</option>${DB.provs.map(p => `<option value="${p.id}" ${p.id == o.prov ? "selected" : ""}>${p.razon}</option>`).join("")}</select></div>
   <div><label class="l">Destino (se carga el costo a…)</label><select class="f" ${dis} onchange="OC.dest=this.value;save()"><option value="STOCK">Almacén (stock)</option>${obrasAct().map(b => `<option value="${b.cod}" ${b.cod == o.dest ? "selected" : ""}>${b.cod} · ${b.nombre}</option>`).join("")}</select></div>
   <div><label class="l">Condición del proveedor</label><input class="f" disabled value="${prov(o.prov).cond || ""}"></div>
   <div><label class="l">Fecha de emisión</label><input class="f" type="date" ${dis} value="${o.fecha}" onchange="OC.fecha=this.value"></div>
   <div><label class="l">Fecha de entrega</label><input class="f" type="date" ${dis} value="${o.entrega}" onchange="OC.entrega=this.value"></div>
   <div><label class="l">Adelanto %</label><input class="f" type="number" ${dis} value="${o.adel}" onchange="OC.adel=+this.value;totOC()"></div>
   <div><label class="l">Proveedor afecto a IGV</label><select class="f" ${dis} onchange="OC.igv=this.value=='1';totOC()"><option value="1">Sí</option><option value="0" ${o.igv ? "" : "selected"}>No (RUC 10 / no afecto)</option></select></div></div></div>
  <div class="card"><h3>Detalle <small>${o.dest == "STOCK" ? "Al recibir, entra al almacén con su código" : "Al recibir, se carga como gasto a la obra"}</small></h3><table class="it" id="ocIt"></table>
   ${ed ? `<p style="margin:10px 0 0"><button class="btn2" onclick="OC.items.push(oi('','',1,'und',0));pintaOC()">+ Ítem</button></p>` : ""}<div id="ocTot"></div></div>`;
  pintaOC();
}
function pintaOC() {
  const o = OC, dis = o.estado == "Borrador" ? "" : "disabled", rec = o.estado != "Borrador";
  document.getElementById("ocIt").innerHTML = `<tr><th>#</th><th style="width:170px">Código almacén</th><th>Descripción</th><th style="width:70px">Cant.</th><th style="width:70px">Und.</th><th style="width:100px">P. unit.</th><th class="r">Parcial</th>${rec ? "<th class='r'>Recibido</th>" : ""}<th></th></tr>` +
    o.items.map((i, k) => `<tr><td>${k + 1}</td><td><select ${dis} onchange="elegirSku(${k},this.value)"><option value="">— Sin código —</option>${DB.inv.map(s => `<option value="${s.sku}" ${s.sku == i.sku ? "selected" : ""}>${s.sku}</option>`).join("")}</select></td>
     <td><input ${dis} value="${i.d.replace(/"/g, "&quot;")}" oninput="OC.items[${k}].d=this.value"></td><td><input ${dis} type="number" value="${i.c}" oninput="OC.items[${k}].c=+this.value;totOC()"></td>
     <td><input ${dis} value="${i.u}" oninput="OC.items[${k}].u=this.value"></td><td><input ${dis} type="number" value="${i.p}" oninput="OC.items[${k}].p=+this.value;totOC()"></td>
     <td class="r">${f2(i.c * i.p)}</td>${rec ? `<td class="r">${i.rec} / ${i.c}</td>` : ""}<td>${dis ? "" : `<a href="#" onclick="OC.items.splice(${k},1);pintaOC();return false">✕</a>`}</td></tr>`).join("");
  totOC();
}
function elegirSku(k, s) { const i = OC.items[k], it = skuOf(s); i.sku = s; if (it) { i.d = it.d; i.u = it.u; i.p = it.costo; } pintaOC(); }
function totOC() {
  const t = ocTot(OC); save();
  document.getElementById("ocTot").innerHTML = `<table class="tot" style="margin-top:12px"><tr><td>Subtotal</td><td class="r">${f2(t.sub)}</td></tr><tr><td>IGV ${OC.igv ? "18%" : "(no afecto)"}</td><td class="r">${f2(t.igv)}</td></tr>
   <tr style="font-size:16px"><td><b>Total</b></td><td class="r"><b style="color:#FE5000">${f2(t.total)}</b></td></tr>${OC.adel ? `<tr><td>Adelanto ${OC.adel}%</td><td class="r">${f2(t.total * OC.adel / 100)}</td></tr><tr><td>Saldo</td><td class="r">${f2(t.total * (1 - OC.adel / 100))}</td></tr>` : ""}</table>
   ${OC.estado == "Borrador" && t.total > APROB_MAX ? `<p style="color:#9a7400;text-align:right;margin:6px 0 0">Supera ${f0(APROB_MAX)}: al emitirla pasará a aprobación de gerencia.</p>` : ""}`;
}
function emitirOC() {
  if (!OC.prov) return alert("Elige un proveedor"); if (!OC.items.some(i => i.d && i.c && i.p)) return alert("Agrega al menos un ítem con cantidad y precio");
  if (!OC.entrega) return alert("Indica la fecha de entrega");
  OC.estado = ocTot(OC).total > APROB_MAX ? "Por aprobar" : "Aprobada"; if (OC.estado == "Aprobada") OC.aprob = "Automática (monto menor)";
  save(); alert(OC.estado == "Aprobada" ? "OC emitida y aprobada automáticamente. Demo: se enviaría al proveedor por correo." : "OC enviada a gerencia para aprobación."); editOC(OC.num);
}
function recibirOC() {
  const o = OC, m = modal(`<h3>Recepción de ${ocNum(o)}</h3><p style="color:#7F7F7F;margin-top:0">Indica lo que llegó hoy. ${o.dest == "STOCK" ? "Entra al almacén." : "Se carga como gasto a " + o.dest + "."}</p>
   <table><tr><th>Ítem</th><th class="r">Pendiente</th><th style="width:100px">Llegó</th></tr>${o.items.map((i, k) => `<tr><td>${i.d}</td><td class="r">${i.c - i.rec} ${i.u}</td><td><input class="f" type="number" id="rc${k}" value="${i.c - i.rec}" min="0" max="${i.c - i.rec}"></td></tr>`).join("")}</table>
   <label class="l" style="margin-top:10px">Guía de remisión del proveedor</label><input class="f" id="rGuia" placeholder="T001-000123">
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okR">Confirmar recepción</button></p>`);
  m.querySelector("#okR").onclick = () => {
    const guia = m.querySelector("#rGuia").value || "s/guía";
    o.items.forEach((i, k) => { const r = Math.max(0, Math.min(i.c - i.rec, +m.querySelector("#rc" + k).value || 0)); if (!r) return; i.rec += r;
      if (o.dest == "STOCK") { if (i.sku) movInv(i.sku, "Entrada", r, "OC " + ocNum(o) + " · " + guia, "Stock", i.p); }
      else addGastoObra(o.dest, o.tipo == "OS" ? "Terceros" : "Material", i.d, "OC " + ocNum(o), r * i.p); });
    o.estado = o.items.every(i => i.rec >= i.c) ? "Recibida" : "Recibida parcial"; save(); m.remove(); editOC(o.num);
  };
}
function pdfOC() {
  const o = OC, p = prov(o.prov), t = ocTot(o), u = f => new URL("img/" + f, location.href).href;
  verDoc(`Orden ${ocNum(o)}`, `<html><body style="font:12px Calibri,sans-serif;color:#454142;margin:28px 36px">
  <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #FE5000;padding-bottom:10px"><img src="${u("logo_color.png")}" style="height:50px">
   <div style="text-align:right"><b style="font:bold 19px 'Century Gothic';color:#FE5000">${o.tipo == "OS" ? "ORDEN DE SERVICIO" : "ORDEN DE COMPRA"} N° ${ocNum(o)}</b><br>${EMP.razon} · RUC ${EMP.ruc}<br>${EMP.dirCorta} · ${EMP.telFijo}</div></div>
  <div style="background:#F5F5F3;padding:10px;margin:12px 0"><b>Proveedor:</b> ${p.razon || "—"} · RUC ${p.ruc || "—"} · ${p.contacto || ""}<br><b>Obra / destino:</b> ${destTxt(o.dest)}<br><b>Emisión:</b> ${dmy(o.fecha)} · <b>Entrega:</b> ${dmy(o.entrega)} · <b>Condición:</b> ${p.cond || "—"}${o.adel ? " · Adelanto " + o.adel + "%" : ""}</div>
  <div style="border:2px solid #FE5000;padding:8px;margin-bottom:10px;font-weight:bold">ATENCIÓN: Consignar el N° de ${o.tipo} en la guía de remisión y en la factura. Sin este número no se recibirá la mercadería ni se programará el pago.</div>
  <table style="width:100%;border-collapse:collapse"><tr style="background:#454142;color:#fff"><th style="padding:6px;text-align:left">#</th><th style="text-align:left">Descripción</th><th>Cant.</th><th>Und.</th><th style="text-align:right">P. unit.</th><th style="text-align:right;padding-right:6px">Parcial</th></tr>
  ${o.items.map((i, k) => `<tr style="border-bottom:1px solid #ddd"><td style="padding:6px">${k + 1}</td><td>${i.d}</td><td style="text-align:center">${i.c}</td><td style="text-align:center">${i.u}</td><td style="text-align:right">${f2(i.p)}</td><td style="text-align:right;padding-right:6px">${f2(i.c * i.p)}</td></tr>`).join("")}</table>
  <table style="width:260px;margin:10px 0 0 auto"><tr><td>Subtotal</td><td style="text-align:right">${f2(t.sub)}</td></tr><tr><td>IGV</td><td style="text-align:right">${f2(t.igv)}</td></tr><tr><td><b>TOTAL</b></td><td style="text-align:right"><b>${f2(t.total)}</b></td></tr></table>
  <p style="font-size:11px"><b>Términos:</b> penalidad de 1% del monto por día de retraso hasta un máximo de 10%. El proveedor cumple las normas de seguridad y salud en el trabajo y la política antisoborno de SG Creativa (ISO 45001 / ISO 37001).</p>
  <div style="display:flex;justify-content:space-around;margin-top:50px;text-align:center"><div>_____________________<br>Elaborado · Logística</div><div>_____________________<br>Aprobado · ${o.aprob || "Gerencia"}</div></div>
  <p style="text-align:center;color:#999;font-size:10px">Documento de demostración · datos ficticios</p></body></html>`);
}
function verDoc(tit, html) {
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = `<div style="background:#fff;border-radius:12px;width:min(900px,95vw);height:92vh;display:flex;flex-direction:column"><div style="padding:10px 14px;display:flex;gap:8px;justify-content:end;border-bottom:1px solid #E8E8E5"><b style="margin-right:auto;align-self:center">${tit}</b><button class="btn" id="dP">Imprimir / PDF</button><button class="btn2" id="dC">Cerrar</button></div><iframe style="flex:1;border:0"></iframe></div>`;
  document.body.appendChild(m); const f = m.querySelector("iframe"); f.srcdoc = html; m.querySelector("#dC").onclick = () => m.remove(); m.querySelector("#dP").onclick = () => f.contentWindow.print();
}

// ============================ INVENTARIO ============================
let iTab = "Stock", iCat = "Todas";
function inventario() {
  const bajo = DB.inv.filter(i => i.stock < i.min), val = DB.inv.reduce((a, i) => a + i.stock * i.costo, 0);
  $v().innerHTML = `<div class="top"><div><h1>Inventario</h1><p>Almacén de materiales, movimientos y retazos</p></div>
   <div><button class="btn2" onclick="modalMov('Salida')">Salida a obra</button> <button class="btn2" onclick="modalMov('Ajuste')">Ajuste</button> <button class="btn" onclick="modalItem()">+ Material</button></div></div>
  <div class="kpis"><div class="card kpi"><div class="l">Valor del inventario</div><div class="v">${f0(val)}</div><span style="font-size:12px;color:#7F7F7F">a costo promedio</span></div>
   <div class="card kpi"><div class="l">Materiales</div><div class="v">${DB.inv.length}</div></div>
   <div class="card kpi"><div class="l">Bajo stock mínimo</div><div class="v" style="color:${bajo.length ? "#D64545" : "#2E9E5B"}">${bajo.length}</div>${bajo.length ? `<a href="#" style="font-size:12px" onclick="reponer();return false">Generar OC de reposición →</a>` : ""}</div>
   <div class="card kpi"><div class="l">Retazos aprovechables</div><div class="v">${DB.retazos.length}</div></div></div>
  <div class="tabs">${["Stock", "Movimientos", "Retazos"].map(t => `<button class="${t == iTab ? "on" : ""}" onclick="iTab='${t}';inventario()">${t}</button>`).join("")}</div><div id="iBody"></div>`;
  ({ Stock: invStock, Movimientos: invMovs, Retazos: invRet })[iTab]();
}
function invStock() {
  const cats = ["Todas", ...new Set(DB.inv.map(i => i.cat))], L = DB.inv.filter(i => iCat == "Todas" || i.cat == iCat);
  const comprometido = s => DB.ots.filter(o => !o.consumida && o.est != "Listo").reduce((a, o) => a + (o.bom.find(b => b[0] == s) || [0, 0])[1], 0);
  const enCamino = s => DB.ocs.filter(o => ["Aprobada", "Recibida parcial"].includes(o.estado) && o.dest == "STOCK").reduce((a, o) => a + o.items.filter(i => i.sku == s).reduce((b, i) => b + i.c - i.rec, 0), 0);
  document.getElementById("iBody").innerHTML = `<div style="margin-bottom:10px">${cats.map(c => `<button class="btn2" style="${c == iCat ? "border-color:#FE5000;color:#FE5000" : ""}" onclick="iCat='${c}';invStock()">${c}</button>`).join(" ")}</div>
  <div class="card"><table><tr><th>Código</th><th>Material</th><th>Ubic.</th><th class="r">Stock</th><th class="r">Reservado OT</th><th class="r">Disponible</th><th class="r">En camino</th><th class="r">Mínimo</th><th class="r">Costo prom.</th><th class="r">Valor</th><th></th></tr>
  ${L.map(i => { const r = comprometido(i.sku), d = i.stock - r, ec = enCamino(i.sku);
    return `<tr><td><b>${i.sku}</b></td><td>${i.d}<br><span style="color:#7F7F7F">${i.cat}</span></td><td>${i.ubic}</td><td class="r"><b>${i.stock}</b> ${i.u}</td><td class="r">${r || "—"}</td>
    <td class="r" style="color:${d < 0 ? "#D64545" : "inherit"}">${d}</td><td class="r">${ec || "—"}</td><td class="r">${i.min}</td><td class="r">${f2(i.costo)}</td><td class="r">${f0(i.stock * i.costo)}</td>
    <td>${i.stock < i.min ? pill("Reponer", "t-b") : i.stock < i.min * 1.2 ? pill("Bajo", "t-w") : pill("OK", "t-ok")}</td></tr>`; }).join("")}</table>
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Reservado = lo que piden las órdenes de trabajo que aún no sacan material. En camino = OC aprobadas al almacén sin recibir.</p></div>`;
}
function invMovs() {
  document.getElementById("iBody").innerHTML = `<div class="card"><table><tr><th>Fecha</th><th>Tipo</th><th>Material</th><th class="r">Cant.</th><th>Documento</th><th>Destino / origen</th></tr>
  ${[...DB.movs].reverse().map(m => `<tr><td>${dmy(m.f)}</td><td>${pill(m.t, m.t == "Entrada" ? "t-ok" : m.t == "Salida" ? "t-n" : "t-w")}</td><td>${(skuOf(m.sku) || {}).d || m.sku}</td><td class="r">${m.t == "Salida" ? "−" : m.t == "Entrada" ? "+" : ""}${m.c}</td><td>${m.doc}</td><td>${m.ref}</td></tr>`).join("")}</table></div>`;
}
function invRet() {
  document.getElementById("iBody").innerHTML = `<div class="card"><h3>Retazos <small>sobrantes de corte que se pueden usar en otra obra</small></h3>
  <table><tr><th>Material</th><th>Medidas</th><th>Ubicación</th><th>Obra de origen</th><th></th></tr>
  ${DB.retazos.map((r, k) => `<tr><td>${r.mat}</td><td>${r.med}</td><td>${r.ubic}</td><td>${r.origen}</td><td><button class="btn2" onclick="usarRet(${k})">Usar</button></td></tr>`).join("") || `<tr><td colspan="5">Sin retazos</td></tr>`}</table>
  <div class="grid4" style="grid-template-columns:1fr 160px 100px 160px auto;align-items:end;margin-top:14px">
   <div><label class="l">Material</label><input class="f" id="rM" placeholder="Melamina blanca 18 mm"></div><div><label class="l">Medidas</label><input class="f" id="rMe" placeholder="100 × 50 cm"></div>
   <div><label class="l">Ubicación</label><input class="f" id="rU" value="R-1"></div><div><label class="l">Obra de origen</label><select class="f" id="rO">${DB.obras.map(o => `<option>${o.cod}</option>`).join("")}</select></div>
   <div><button class="btn" onclick="addRet()">Registrar retazo</button></div></div></div>`;
}
function addRet() { const v = id => document.getElementById(id).value; if (!v("rM") || !v("rMe")) return alert("Completa material y medidas"); DB.retazos.push({ id: Date.now(), mat: v("rM"), med: v("rMe"), ubic: v("rU"), origen: v("rO") }); save(); inventario(); }
function usarRet(k) { const r = DB.retazos[k], ob = prompt(`¿En qué obra se usa el retazo ${r.mat} ${r.med}?`, (obrasAct()[0] || {}).cod); if (ob === null) return; DB.retazos.splice(k, 1); save(); alert(`Retazo asignado a ${ob}. No genera costo nuevo: ese material ya se pagó en ${r.origen}.`); inventario(); }
function modalMov(tipo) {
  const m = modal(`<h3>${tipo == "Salida" ? "Salida de material a obra" : "Ajuste de inventario"}</h3>
   <label class="l">Material</label><select class="f" id="mS">${DB.inv.map(i => `<option value="${i.sku}">${i.d} · ${i.cat} (stock ${i.stock} ${i.u})</option>`).join("")}</select>
   ${tipo == "Salida" ? `<label class="l" style="margin-top:8px">Obra</label><select class="f" id="mO">${obrasAct().map(o => `<option value="${o.cod}">${o.cod} · ${o.nombre}</option>`).join("")}</select>` : `<label class="l" style="margin-top:8px">Motivo</label><input class="f" id="mO" placeholder="Conteo físico, merma, daño…">`}
   <label class="l" style="margin-top:8px">${tipo == "Salida" ? "Cantidad" : "Cantidad (+ suma, − resta)"}</label><input class="f" type="number" id="mC" value="1">
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okM">Registrar</button></p>`);
  m.querySelector("#okM").onclick = () => {
    const s = m.querySelector("#mS").value, c = +m.querySelector("#mC").value, ref = m.querySelector("#mO").value, it = skuOf(s); if (!c) return alert("Indica la cantidad");
    if (tipo == "Salida") { if (c > it.stock) return alert(`Solo hay ${it.stock} ${it.u} en stock`); movInv(s, "Salida", c, "Vale de salida", ref); addGastoObra(ref, "Material", `${it.d} × ${c} (almacén)`, "Vale de salida", c * it.costo); }
    else { it.stock += c; DB.movs.push({ f: HOY, sku: s, t: "Ajuste", c, doc: "Ajuste", ref: ref || "Ajuste" }); }
    save(); m.remove(); iTab = "Movimientos"; inventario();
  };
}
function modalItem() {
  const m = modal(`<h3>Nuevo material</h3><div class="grid4" style="grid-template-columns:1fr 1fr">
   <div><label class="l">Código</label><input class="f" id="nS" placeholder="MEL-GR18"></div><div><label class="l">Categoría</label><select class="f" id="nC">${[...new Set(DB.inv.map(i => i.cat))].map(c => `<option>${c}</option>`).join("")}</select></div>
   <div style="grid-column:span 2"><label class="l">Descripción</label><input class="f" id="nD"></div>
   <div><label class="l">Unidad</label><input class="f" id="nU" value="und"></div><div><label class="l">Ubicación</label><input class="f" id="nUb"></div>
   <div><label class="l">Stock mínimo</label><input class="f" type="number" id="nMi" value="10"></div><div><label class="l">Costo referencial S/</label><input class="f" type="number" id="nCo"></div></div>
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okI">Guardar</button></p>`);
  m.querySelector("#okI").onclick = () => { const v = id => m.querySelector(id).value.trim(); if (!v("#nS") || !v("#nD")) return alert("Completa código y descripción"); if (skuOf(v("#nS").toUpperCase())) return alert("Ese código ya existe");
    DB.inv.push({ sku: v("#nS").toUpperCase(), d: v("#nD"), cat: v("#nC"), u: v("#nU"), stock: 0, min: +v("#nMi"), costo: +v("#nCo") || 0, ubic: v("#nUb") }); save(); m.remove(); inventario(); };
}
function reponer() {
  const bajo = DB.inv.filter(i => i.stock < i.min); if (!bajo.length) return;
  nuevaOC("STOCK", bajo.map(i => oi(i.sku, i.d, Math.ceil(i.min * 1.5 - i.stock), i.u, i.costo)));
  alert("Se creó una OC en borrador con los materiales bajo mínimo (cantidad para llegar a 1.5 × el mínimo). Elige el proveedor y emítela.");
}

// ============================ PRODUCCIÓN ============================
let pVista = "Tablero";
const otNum = o => "OT-" + o.num;
function produccion() {
  const act = DB.ots.filter(o => o.est != "Listo"), atr = act.filter(o => o.req < HOY), hrs = DB.ots.reduce((a, o) => a + o.horas, 0);
  $v().innerHTML = `<div class="top"><div><h1>Producción</h1><p>Taller: órdenes de trabajo (OT) por estación</p></div><button class="btn" onclick="modalOT()">+ Orden de trabajo</button></div>
  <div class="kpis"><div class="card kpi"><div class="l">OT en proceso</div><div class="v">${act.length}</div></div>
   <div class="card kpi"><div class="l">Atrasadas</div><div class="v" style="color:${atr.length ? "#D64545" : "#2E9E5B"}">${atr.length}</div></div>
   <div class="card kpi"><div class="l">Horas registradas</div><div class="v">${hrs}</div><span style="font-size:12px;color:#7F7F7F">${f0(hrs * TARIFA_HORA)} cargados a obras (S/ ${TARIFA_HORA}/h)</span></div>
   <div class="card kpi"><div class="l">Sin material entregado</div><div class="v">${act.filter(o => !o.consumida).length}</div></div></div>
  <div class="tabs">${["Tablero", "Lista", "Carga por estación"].map(t => `<button class="${t == pVista ? "on" : ""}" onclick="pVista='${t}';produccion()">${t}</button>`).join("")}</div><div id="pBody"></div>`;
  ({ Tablero: otTablero, Lista: otLista, "Carga por estación": otCarga })[pVista]();
}
const prioC = { Alta: "#D64545", Media: "#E0A800", Baja: "#7F7F7F" };
function otTablero() {
  document.getElementById("pBody").innerHTML = `<p style="color:#7F7F7F;font-size:12px;margin-top:0">Arrastra cada OT a la estación donde está. Clic para ver el detalle.</p><div class="kan2">${ESTACIONES.map(e => { const L = DB.ots.filter(o => o.est == e);
    return `<div class="col" ondragover="event.preventDefault()" ondrop="moverOT(event,'${e}')"><h4>${e} <span>${L.length}</span></h4>${L.map(o => `<div class="op" draggable="true" ondragstart="event.dataTransfer.setData('ot',${o.num})" onclick="verOT(${o.num})" style="border-left-color:${prioC[o.prio]}">
      <b>${otNum(o)} · ${o.d}</b>${o.obra}<div style="margin-top:4px;color:${o.req < HOY && e != "Listo" ? "#D64545" : "#7F7F7F"}">Para ${dmy(o.req)} · ${o.horas} h</div>${!o.consumida && e != "Pendiente" ? `<div style="color:#9a7400">⚠ sin material entregado</div>` : ""}</div>`).join("")}</div>`; }).join("")}</div>`;
}
function moverOT(ev, e) { const o = DB.ots.find(x => x.num == ev.dataTransfer.getData("ot")); if (!o) return; if (e != "Pendiente" && !o.consumida && !confirm("Esta OT aún no tiene material entregado del almacén. ¿Moverla igual?")) return; o.est = e; save(); otTablero(); }
function otLista() {
  document.getElementById("pBody").innerHTML = `<div class="card"><table><tr><th>OT</th><th>Descripción</th><th>Obra</th><th>Estación</th><th>Responsable</th><th>Prioridad</th><th>Requerida</th><th class="r">Horas</th><th>Material</th></tr>
  ${[...DB.ots].sort((a, b) => a.req.localeCompare(b.req)).map(o => `<tr class="click" onclick="verOT(${o.num})"><td><b>${otNum(o)}</b></td><td>${o.d} ×${o.cant}</td><td>${o.obra}</td><td>${o.est}</td><td>${o.resp}</td><td><span style="color:${prioC[o.prio]};font-weight:bold">${o.prio}</span></td>
   <td>${dmy(o.req)}${o.req < HOY && o.est != "Listo" ? " " + pill("atrasada", "t-b") : ""}</td><td class="r">${o.horas}</td><td>${o.consumida ? pill("Entregado", "t-ok") : pill("Pendiente", "t-w")}</td></tr>`).join("")}</table></div>`;
}
function otCarga() {
  const est = ESTACIONES.slice(1, 7), mx = Math.max(1, ...est.map(e => DB.ots.filter(o => o.est == e).length));
  document.getElementById("pBody").innerHTML = `<div class="card"><h3>OT por estación <small>detecta el cuello de botella del taller</small></h3>
  ${est.map(e => { const L = DB.ots.filter(o => o.est == e), n = L.length; return `<div style="display:flex;align-items:center;gap:10px;margin:10px 0"><span style="width:150px">${e}</span>
   <div style="flex:1;background:#F5F5F3;border-radius:4px;height:26px"><div style="width:${n / mx * 100}%;min-width:${n ? 28 : 0}px;height:100%;background:${n == mx && n > 1 ? "#D64545" : "#FE5000"};border-radius:4px;color:#fff;font-size:12px;display:flex;align-items:center;padding-left:8px">${n || ""}</div></div>
   <span style="width:220px;font-size:12px;color:#7F7F7F">${L.map(otNum).join(", ") || "libre"}</span></div>`; }).join("")}</div>`;
}
function verOT(num) {
  const o = DB.ots.find(x => x.num == num), i = ESTACIONES.indexOf(o.est);
  const falta = o.bom.filter(([s, c]) => (skuOf(s) || { stock: 0 }).stock < c);
  const m = modal(`<h3>${otNum(o)} · ${o.d} ×${o.cant} <small>${o.obra}</small></h3>
   <p style="margin-top:0">Estación: <b>${o.est}</b> · Responsable: ${o.resp} · Prioridad: <b style="color:${prioC[o.prio]}">${o.prio}</b> · Requerida: ${dmy(o.req)} · Horas: ${o.horas}</p>
   <h4 style="margin:12px 0 6px">Lista de materiales</h4><table><tr><th>Código</th><th>Material</th><th class="r">Cant.</th><th class="r">Stock</th><th class="r">Costo</th></tr>
   ${o.bom.map(([s, c]) => { const it = skuOf(s) || {}; return `<tr><td>${s}</td><td>${it.d || ""}</td><td class="r">${c} ${it.u || ""}</td><td class="r" style="color:${!o.consumida && it.stock < c ? "#D64545" : "inherit"}">${it.stock}</td><td class="r">${f0(c * (it.costo || 0))}</td></tr>`; }).join("")}</table>
   <p style="margin:12px 0 0;display:flex;gap:6px;flex-wrap:wrap">
    ${o.consumida ? pill("Material ya entregado", "t-ok") : `<button class="btn2" id="bC">Entregar material del almacén</button>`}
    <button class="btn2" id="bH">Registrar horas</button>
    ${i < ESTACIONES.length - 1 ? `<button class="btn" id="bA">Pasar a ${ESTACIONES[i + 1]} →</button>` : ""}</p>
   ${!o.consumida && falta.length ? `<p style="color:#D64545;font-size:12px">Falta stock de ${falta.map(f => f[0]).join(", ")}. <a href="#" id="bR">Crear OC para lo que falta</a></p>` : ""}`);
  const q = s => m.querySelector(s);
  q("#bC") && (q("#bC").onclick = () => {
    if (falta.length) return alert("No alcanza el stock de: " + falta.map(f => f[0]).join(", "));
    o.bom.forEach(([s, c]) => { const it = skuOf(s); movInv(s, "Salida", c, otNum(o), o.obra); addGastoObra(o.obra, "Material", `${it.d} × ${c} (${otNum(o)})`, "Vale " + otNum(o), c * it.costo); });
    o.consumida = true; save(); m.remove(); verOT(num);
  });
  q("#bH").onclick = () => { const h = +prompt("Horas trabajadas hoy en esta OT:", "8"); if (!h) return; o.horas += h; addGastoObra(o.obra, "Mano de obra", `Tareo ${otNum(o)} · ${h} h`, "Tareo", h * TARIFA_HORA); save(); m.remove(); verOT(num); };
  q("#bA") && (q("#bA").onclick = () => { o.est = ESTACIONES[i + 1]; save(); m.remove(); produccion(); });
  q("#bR") && (q("#bR").onclick = e => { e.preventDefault(); m.remove(); nuevaOC(o.obra, falta.map(([s, c]) => { const it = skuOf(s); return oi(s, it.d, c - it.stock, it.u, it.costo); })); });
}
function modalOT(obraCod) {
  const m = modal(`<h3>Nueva orden de trabajo</h3><div class="grid4" style="grid-template-columns:1fr 1fr">
   <div><label class="l">Obra</label><select class="f" id="tO">${obrasAct().map(o => `<option value="${o.cod}" ${o.cod == obraCod ? "selected" : ""}>${o.cod} · ${o.nombre}</option>`).join("")}</select></div>
   <div><label class="l">Fecha requerida</label><input class="f" type="date" id="tF" value="2026-12-15"></div>
   <div style="grid-column:span 2"><label class="l">Qué se fabrica</label><input class="f" id="tD" placeholder="Ej. Mostrador de atención"></div>
   <div><label class="l">Cantidad</label><input class="f" type="number" id="tC" value="1"></div><div><label class="l">Prioridad</label><select class="f" id="tP"><option>Alta</option><option selected>Media</option><option>Baja</option></select></div>
   <div><label class="l">Responsable</label><select class="f" id="tR"><option>Taller melamina</option><option>Taller metal</option><option>Por asignar</option></select></div></div>
   <h4 style="margin:12px 0 6px">Lista de materiales</h4><div id="tB"></div><button class="btn2" id="tAdd">+ Material</button>
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okT">Crear OT</button></p>`);
  const fila = () => { const d = document.createElement("div"); d.style.cssText = "display:flex;gap:6px;margin-bottom:6px"; d.innerHTML = `<select class="f bs">${DB.inv.map(i => `<option value="${i.sku}">${i.d}</option>`).join("")}</select><input class="f bc" type="number" value="1" style="width:90px">`; m.querySelector("#tB").appendChild(d); };
  fila(); m.querySelector("#tAdd").onclick = fila;
  m.querySelector("#okT").onclick = () => { const v = id => m.querySelector(id).value; if (!v("#tD")) return alert("Indica qué se fabrica");
    const bom = [...m.querySelectorAll("#tB > div")].map(d => [d.querySelector(".bs").value, +d.querySelector(".bc").value]).filter(b => b[1] > 0);
    DB.corrOT++; DB.ots.push({ num: DB.corrOT, obra: v("#tO"), d: v("#tD"), cant: +v("#tC"), est: "Pendiente", resp: v("#tR"), req: v("#tF"), prio: v("#tP"), horas: 0, consumida: false, bom }); save(); m.remove(); setMenu("Producción"); pVista = "Tablero"; produccion(); };
}

// ============================ conexión con Proyectos ============================
const _obGastosBase = obGastos;
obGastos = function () {
  _obGastosBase();
  const ocs = DB.ocs.filter(o => o.dest == OB.cod && !["Anulada", "Rechazada"].includes(o.estado)), ots = DB.ots.filter(o => o.obra == OB.cod);
  const comp = ocs.filter(o => ["Por aprobar", "Aprobada", "Recibida parcial"].includes(o.estado)).reduce((a, o) => a + o.items.reduce((b, i) => b + (i.c - i.rec) * i.p, 0), 0);
  document.getElementById("obBody").insertAdjacentHTML("afterbegin", `<div class="row r11"><div class="card"><h3>Órdenes de compra de la obra <small>comprometido sin recibir: ${f0(comp)}</small></h3>
   <table>${ocs.map(o => `<tr class="click" onclick="setMenu('Compras');editOC(${o.num})"><td>${ocNum(o)}</td><td>${prov(o.prov).razon || "—"}</td><td>${pill(o.estado, EST_OC[o.estado])}</td><td class="r">${f2(ocTot(o).sub)}</td></tr>`).join("") || "<tr><td>Sin OC</td></tr>"}</table>
   <p style="margin:10px 0 0"><button class="btn2" onclick="nuevaOC('${OB.cod}')">+ OC para esta obra</button></p></div>
   <div class="card"><h3>Órdenes de trabajo en taller</h3><table>${ots.map(o => `<tr><td>${otNum(o)}</td><td>${o.d}</td><td>${o.est}</td><td class="r">${o.horas} h</td></tr>`).join("") || "<tr><td>Sin OT</td></tr>"}</table>
   <p style="margin:10px 0 0"><button class="btn2" onclick="modalOT('${OB.cod}')">+ OT para esta obra</button></p></div></div>`);
};
