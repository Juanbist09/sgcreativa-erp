// ===== Módulo Proyectos (obras): presupuesto vs. real, gastos, cronograma, entrega =====
const CATS = ["Material", "Mano de obra", "Terceros", "Gastos generales"];
const ETAPAS_OB = ["Diseño", "Fabricación", "Instalación", "Entregada"];
const HITOS = ["Levantamiento en sitio", "Planos aprobados por el cliente", "Adelanto recibido", "Compra de materiales", "Fabricación en taller", "Control de calidad", "Traslado a obra", "Instalación", "Acta de entrega firmada", "Factura de saldo emitida"];
const g = (f, t, d, doc, m) => ({ f, t, d, doc, m });
const hit = n => HITOS.map((h, i) => ({ n: h, ok: i < n }));
const OBRAS_SEED = [
  { cod: "OB-26-041", cli: 1, nombre: "Tienda Plaza Norte", cot: 1655, etapa: "Fabricación", avance: 62, ini: "2026-11-03", fin: "2026-12-18", resp: "Jefe de proyectos A", venta: 125847,
    ppto: { "Material": 52000, "Mano de obra": 24000, "Terceros": 9500, "Gastos generales": 4500 }, hitos: hit(5),
    gastos: [g("2026-11-05", "Material", "Melamina blanca 18 mm × 60 planchas", "OC SG26-000141", 14280), g("2026-11-08", "Material", "Herrajes y correderas", "OC SG26-000143", 6950), g("2026-11-12", "Terceros", "Corte CNC tableros", "OC SG26-000146", 3800), g("2026-11-20", "Mano de obra", "Tareo taller semanas 1-3", "Tareo", 15600), g("2026-11-26", "Material", "Panel ranurado y accesorios", "OC SG26-000151", 9870), g("2026-12-01", "Material", "Cuarzo para cajas", "OC SG26-000155", 4200), g("2026-12-02", "Gastos generales", "Movilidad y viáticos", "Caja chica", 1600)] },
  { cod: "OB-26-043", cli: 2, nombre: "Oficinas San Isidro", cot: 1662, etapa: "Instalación", avance: 88, ini: "2026-10-20", fin: "2026-12-10", resp: "Jefe de proyectos B", venta: 81525,
    ppto: { "Material": 39000, "Mano de obra": 21000, "Terceros": 4800, "Gastos generales": 2600 }, hitos: hit(8),
    gastos: [g("2026-10-22", "Material", "Tableros y cantos", "OC SG26-000131", 21400), g("2026-10-30", "Terceros", "Vidrio templado salas", "OC SG26-000136", 5300), g("2026-11-10", "Material", "Iluminación LED", "OC SG26-000140", 13800), g("2026-11-25", "Mano de obra", "Tareo taller + instalación", "Tareo", 22900), g("2026-12-01", "Gastos generales", "Flete y estacionamiento", "Caja chica", 2400)] },
  { cod: "OB-26-044", cli: 6, nombre: "Stand feria Expocafé", cot: 1670, etapa: "Diseño", avance: 15, ini: "2026-11-28", fin: "2027-01-15", resp: "Jefe de proyectos A", venta: 32797,
    ppto: { "Material": 13500, "Mano de obra": 6800, "Terceros": 1900, "Gastos generales": 900 }, hitos: hit(2),
    gastos: [g("2026-12-01", "Terceros", "Renders 3D", "RxH E001-23", 1600), g("2026-12-03", "Gastos generales", "Visita técnica", "Caja chica", 250)] },
  { cod: "OB-26-045", cli: 3, nombre: "Showroom Surco", cot: 1664, etapa: "Fabricación", avance: 47, ini: "2026-11-10", fin: "2027-01-08", resp: "Jefe de proyectos B", venta: 179661,
    ppto: { "Material": 78000, "Mano de obra": 34000, "Terceros": 11000, "Gastos generales": 5500 }, hitos: hit(5),
    gastos: [g("2026-11-12", "Material", "MDF y laca", "OC SG26-000147", 31200), g("2026-11-18", "Material", "Estructuras metálicas", "OC SG26-000149", 22700), g("2026-11-28", "Mano de obra", "Tareo taller", "Tareo", 19800), g("2026-12-02", "Terceros", "Pintura electrostática", "OC SG26-000156", 6400)] },
  { cod: "OB-26-046", cli: 5, nombre: "Isla mall Jockey", cot: 1676, etapa: "Instalación", avance: 95, ini: "2026-11-14", fin: "2026-12-06", resp: "Jefe de proyectos A", venta: 46017,
    ppto: { "Material": 18000, "Mano de obra": 10300, "Terceros": 3700, "Gastos generales": 1500 }, hitos: hit(8),
    gastos: [g("2026-11-15", "Material", "Vitrinas y vidrio", "OC SG26-000150", 19600), g("2026-11-22", "Mano de obra", "Tareo taller", "Tareo", 8200), g("2026-11-30", "Mano de obra", "Instalación nocturna (horas extra)", "Tareo", 4300), g("2026-12-02", "Terceros", "Permisos e ingreso mall", "Fact. F001-882", 3900), g("2026-12-03", "Gastos generales", "Movilidad noche", "Caja chica", 1100)] },
  { cod: "OB-26-038", cli: 2, nombre: "Sala de directorio", cot: 1640, etapa: "Entregada", avance: 100, ini: "2026-09-15", fin: "2026-10-20", resp: "Jefe de proyectos B", venta: 28400,
    ppto: { "Material": 11200, "Mano de obra": 5600, "Terceros": 1800, "Gastos generales": 700 }, hitos: hit(10),
    gastos: [g("2026-09-18", "Material", "Mesa y credenzas", "OC SG26-000118", 10900), g("2026-10-10", "Mano de obra", "Tareo", "Tareo", 5300), g("2026-10-15", "Terceros", "Tapizado sillas", "OC SG26-000124", 1750), g("2026-10-18", "Gastos generales", "Flete", "Caja chica", 640)] }
];
if (!DB.obras) { DB.obras = structuredClone(OBRAS_SEED); save(); }
const real = o => { const r = Object.fromEntries(CATS.map(c => [c, 0])); o.gastos.forEach(x => r[x.t] += x.m); return r; };
const sumO = o => Object.values(o).reduce((a, b) => a + b, 0);
function estadoOb(o) {
  const p = sumO(o.ppto), r = sumO(real(o)), uso = r / p * 100;
  if (uso > 100) return ["t-b", "Sobrecosto", uso];
  if (uso > o.avance + 10 || uso > 90) return ["t-w", "Al límite", uso];
  return ["t-ok", "En presupuesto", uso];
}
const f0 = n => "S/ " + Math.round(n).toLocaleString("es-PE");

// ---------- crear obra al aprobar una cotización ----------
function crearObraDesdeCot(c) {
  const max = Math.max(...DB.obras.map(o => +o.cod.slice(-3)));
  const cod = "OB-26-" + String(max + 1).padStart(3, "0"), ppto = Object.fromEntries(CATS.map(k => [k, 0]));
  c.items.forEach(i => { ppto["Material"] += i.c * i.mat; ppto["Mano de obra"] += i.c * i.mo; ppto["Terceros"] += i.c * i.ter; });
  ppto["Gastos generales"] = Math.round(sumO(ppto) * .05);
  DB.obras.push({ cod, cli: c.cli, nombre: c.obra || "Obra sin nombre", cot: c.num, etapa: "Diseño", avance: 0, ini: "2026-12-04", fin: "", resp: "Por asignar", venta: Math.round(calc(c).base), ppto, hitos: hit(0), gastos: [] });
  return cod;
}
aprobar = function () {
  if (!valida()) return;
  CUR.obraCod = crearObraDesdeCot(CUR); CUR.estado = "Aprobada";
  const op = DB.ops.find(o => o.cli == CUR.cli && !["Ganado", "Perdido"].includes(o.etapa)); if (op) op.etapa = "Ganado"; save();
  if (confirm(`Cotización aprobada. Se creó la obra ${CUR.obraCod} con su presupuesto de costos.\n¿Abrir la obra ahora?`)) { setMenu("Proyectos"); obra(CUR.obraCod); } else editar(CUR.num);
};

// ---------- lista ----------
function entregaTd(o) {
  if (!o.fin) return `<span style="color:#7F7F7F">Sin fecha</span>`;
  const d = Math.round((new Date(o.fin) - new Date("2026-12-04")) / 864e5), f = o.fin.split("-").reverse().join("/");
  if (o.etapa == "Entregada") return `${f}<br><span class="tag t-ok">Entregada</span>`;
  return `<b>${f}</b><br>${d < 0 ? `<span class="tag t-b">${-d} días de atraso</span>` : d <= 7 ? `<span class="tag t-w">faltan ${d} días</span>` : `<small style="color:#7F7F7F">faltan ${d} días</small>`}`;
}
let obFil = "Activas";
function proyectos() {
  const fil = ["Activas", ...ETAPAS_OB, "Todas"];
  const L = DB.obras.filter(o => obFil == "Todas" || (obFil == "Activas" ? o.etapa != "Entregada" : o.etapa == obFil)).sort((a, b) => b.cod.localeCompare(a.cod));
  const act = DB.obras.filter(o => o.etapa != "Entregada");
  const pT = act.reduce((a, o) => a + sumO(o.ppto), 0), rT = act.reduce((a, o) => a + sumO(real(o)), 0), vT = act.reduce((a, o) => a + o.venta, 0);
  const sobre = act.filter(o => estadoOb(o)[1] == "Sobrecosto").length;
  $v().innerHTML = `<div class="top"><div><h1>Proyectos</h1><p>Obras y control de costos: presupuesto vs. gasto real</p></div></div>
  <div class="kpis"><div class="card kpi"><div class="l">Obras activas</div><div class="v">${act.length}</div><span style="font-size:12px;color:#7F7F7F">${f0(vT)} en venta</span></div>
   <div class="card kpi"><div class="l">Presupuesto de costo</div><div class="v">${f0(pT)}</div></div>
   <div class="card kpi"><div class="l">Gastado a la fecha</div><div class="v">${f0(rT)}</div><span style="font-size:12px;color:#7F7F7F">${(rT / pT * 100).toFixed(0)}% del presupuesto</span></div>
   <div class="card kpi"><div class="l">Obras con sobrecosto</div><div class="v" style="color:${sobre ? "#D64545" : "#2E9E5B"}">${sobre}</div></div></div>
  <div class="tabs">${fil.map(e => `<button class="${e == obFil ? "on" : ""}" onclick="obFil='${e}';proyectos()">${e}</button>`).join("")}</div>
  <div class="card"><table><tr><th>Obra</th><th>Cliente</th><th>Etapa</th><th>Entrega</th><th>Avance físico</th><th>Uso del presupuesto</th><th class="r">Presupuesto</th><th class="r">Gastado</th><th class="r">Margen proyectado</th><th>Estado</th></tr>
  ${L.map(o => { const [cl, tx, uso] = estadoOb(o), r = sumO(real(o)), p = sumO(o.ppto), proy = Math.max(r, p), m = (o.venta - proy) / o.venta * 100;
    return `<tr class="click" onclick="obra('${o.cod}')"><td><b>${o.cod}</b><br>${o.nombre}</td><td>${cliOf(o.cli).razon || ""}</td><td onclick="event.stopPropagation()">${selEst("etapa", o.cod, o.etapa)}</td><td style="white-space:nowrap">${entregaTd(o)}</td>
    <td style="width:110px"><div class="bar"><i style="width:${o.avance}%"></i></div><small>${o.avance}%</small></td>
    <td style="width:110px"><div class="bar"><i style="width:${Math.min(uso, 100)}%;background:${uso > 100 ? "#D64545" : "#454142"}"></i></div><small>${uso.toFixed(0)}%</small></td>
    <td class="r">${f0(p)}</td><td class="r">${f0(r)}</td><td class="r">${margTag(m)}</td><td><span class="tag ${cl}">${tx}</span></td></tr>`; }).join("") || `<tr><td colspan="10">No hay obras en este filtro</td></tr>`}</table>
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">"Al límite" = el gasto va más rápido que el avance físico (más de 10 puntos) o supera el 90% del presupuesto.</p></div>`;
}

// ---------- detalle ----------
let OB = null, obTab = "Resumen financiero";
function obra(cod) {
  OB = DB.obras.find(o => o.cod == cod); const o = OB, [cl, tx] = estadoOb(o);
  const tabs = ["Resumen financiero", "Resumen físico", "Gastos", "Adicionales", "Cobros", "Cronograma", "Entrega", ...(typeof DOC_TABS != "undefined" ? DOC_TABS.map(d => d.t) : [])].map(t => `<button class="${t == obTab ? "on" : ""}" onclick="obTab='${t}';obra('${o.cod}')">${t}${typeof docCount != "undefined" && docCount(o, t) ? ` <small style="opacity:.7">${docCount(o, t)}</small>` : ""}</button>`).join("");
  $v().innerHTML = `<div class="top"><div><p><a href="#" onclick="proyectos();return false">← Proyectos</a></p><h1>${o.cod} · ${o.nombre}</h1>
   <p>${cliOf(o.cli).razon || ""} · Cotización ${DB.cots.some(c => c.num == o.cot) ? `<a href="#" onclick="setMenu('Ventas');editar(${o.cot});return false">N° ${o.cot}</a>` : "N° " + o.cot} · Responsable: ${o.resp} · <span class="tag ${cl}">${tx}</span></p></div>
   <div style="display:flex;gap:8px;align-items:end"><div><label class="l">Etapa</label><select class="f" onchange="OB.etapa=this.value;if(this.value=='Entregada')OB.avance=100;save();obra(OB.cod)">${ETAPAS_OB.map(e => `<option ${e == o.etapa ? "selected" : ""}>${e}</option>`).join("")}</select></div>
   <div><label class="l">Avance físico %</label><input class="f" type="number" min="0" max="100" style="width:90px" value="${o.avance}" onchange="OB.avance=Math.min(100,+this.value);save();obra(OB.cod)"></div></div></div>
  <div class="tabs">${tabs}</div><div id="obBody"></div>`;
  (({ "Resumen financiero": obResumen, "Resumen físico": () => obFisico(), Gastos: obGastos, Adicionales: obAdic, Cobros: obCobros, Cronograma: obCrono, Entrega: obEntrega })[obTab] || (() => obDocs(obTab)))();
}
function obResumen() {
  const o = OB, r = real(o), p = sumO(o.ppto), rt = sumO(r), proy = Math.max(rt, p);
  const filas = CATS.map(c => { const pp = o.ppto[c], rr = r[c], u = pp ? rr / pp * 100 : 0;
    return `<tr><td>${c}</td><td class="r">${f0(pp)}</td><td class="r">${f0(rr)}</td><td class="r" style="color:${rr > pp ? "#D64545" : "#2E9E5B"}">${f0(pp - rr)}</td>
     <td style="width:200px"><div class="bar"><i style="width:${Math.min(u, 100)}%;background:${u > 100 ? "#D64545" : "#FE5000"}"></i></div><small>${u.toFixed(0)}%</small></td></tr>`; }).join("");
  const mPpto = (o.venta - p) / o.venta * 100, mProy = (o.venta - proy) / o.venta * 100;
  document.getElementById("obBody").innerHTML = `<div class="kpis">
   <div class="card kpi"><div class="l">Venta (sin IGV)</div><div class="v">${f0(o.venta)}</div></div>
   <div class="card kpi"><div class="l">Costo presupuestado</div><div class="v">${f0(p)}</div><span style="font-size:12px;color:#7F7F7F">margen previsto ${mPpto.toFixed(1)}%</span></div>
   <div class="card kpi"><div class="l">Gastado</div><div class="v">${f0(rt)}</div><span style="font-size:12px;color:#7F7F7F">${(rt / p * 100).toFixed(0)}% del presupuesto · avance ${o.avance}%</span></div>
   <div class="card kpi"><div class="l">Margen proyectado</div><div class="v" style="color:${mProy >= 30 ? "#2E9E5B" : mProy >= 20 ? "#9a7400" : "#D64545"}">${mProy.toFixed(1)}%</div><span style="font-size:12px;color:#7F7F7F">utilidad ${f0(o.venta - proy)}</span></div></div>
  <div class="row r21"><div class="card"><h3>Presupuesto vs. real por tipo de costo</h3><table><tr><th>Tipo</th><th class="r">Presupuesto</th><th class="r">Real</th><th class="r">Disponible</th><th>Uso</th></tr>${filas}
   <tr style="font-weight:bold"><td>Total</td><td class="r">${f0(p)}</td><td class="r">${f0(rt)}</td><td class="r" style="color:${rt > p ? "#D64545" : "#2E9E5B"}">${f0(p - rt)}</td><td></td></tr></table></div>
   <div class="card"><h3>Datos de la obra</h3><table>
    <tr><td>Inicio</td><td><input class="f" type="date" value="${o.ini}" onchange="OB.ini=this.value;save()"></td></tr>
    <tr><td>Entrega prevista</td><td><input class="f" type="date" value="${o.fin}" onchange="OB.fin=this.value;save()"></td></tr>
    <tr><td>Responsable</td><td><select class="f" onchange="OB.resp=this.value;save()">${["Por asignar", "Jefe de proyectos A", "Jefe de proyectos B", "Gerencia"].map(x => `<option ${x == o.resp ? "selected" : ""}>${x}</option>`).join("")}</select></td></tr>
    <tr><td>Hitos cumplidos</td><td>${o.hitos.filter(h => h.ok).length} de ${o.hitos.length}</td></tr></table>
    ${rt > p ? `<p style="color:#D64545;margin:12px 0 0">⚠ La obra superó su presupuesto en ${f0(rt - p)}. Revisa los gastos o conversa un adicional con el cliente.</p>` : ""}</div></div>`;
}
function obGastos() {
  const o = OB, L = [...o.gastos].map((x, i) => ({ ...x, i })).sort((a, b) => b.f.localeCompare(a.f));
  document.getElementById("obBody").innerHTML = `<div class="card" style="margin-bottom:14px"><h3>Registrar gasto <small>En la versión real llegan solos desde Compras (OC), tareo y caja chica</small></h3>
   <div class="grid4" style="grid-template-columns:140px 160px 1fr 160px 120px auto;align-items:end">
    <div><label class="l">Fecha</label><input class="f" type="date" id="gF" value="2026-12-04"></div>
    <div><label class="l">Tipo</label><select class="f" id="gT">${CATS.map(c => `<option>${c}</option>`).join("")}</select></div>
    <div><label class="l">Descripción</label><input class="f" id="gD" placeholder="Ej. Tornillería y pegamento"></div>
    <div><label class="l">Documento</label><input class="f" id="gDoc" placeholder="OC / factura / tareo"></div>
    <div><label class="l">Monto S/ (sin IGV)</label><input class="f" type="number" id="gM"></div>
    <div><button class="btn" onclick="addGasto()">Agregar</button></div></div></div>
  <div class="card"><table><tr><th>Fecha</th><th>Tipo</th><th>Descripción</th><th>Documento</th><th class="r">Monto</th><th></th></tr>
   ${L.map(x => `<tr><td>${x.f.split("-").reverse().join("/")}</td><td>${x.t}</td><td>${x.d}</td><td>${x.doc}</td><td class="r">${f0(x.m)}</td><td><a href="#" onclick="if(confirm('¿Quitar este gasto?')){OB.gastos.splice(${x.i},1);save();obra(OB.cod)}return false">✕</a></td></tr>`).join("") || `<tr><td colspan="6">Sin gastos todavía</td></tr>`}
   <tr style="font-weight:bold"><td colspan="4">Total</td><td class="r">${f0(o.gastos.reduce((a, x) => a + x.m, 0))}</td><td></td></tr></table></div>`;
}
function addGasto() {
  const v = id => document.getElementById(id).value, m = +v("gM");
  if (!v("gD") || !m) return alert("Completa descripción y monto");
  OB.gastos.push(g(v("gF"), v("gT"), v("gD"), v("gDoc") || "—", m)); save(); obra(OB.cod);
}
function obCrono() {
  const o = OB, fases = [["Diseño", 0, 2], ["Fabricación", 3, 6], ["Instalación", 7, 7], ["Entregada", 8, 9]];
  const ini = new Date(o.ini), fin = o.fin ? new Date(o.fin) : new Date(ini.getTime() + 30 * 864e5), dur = (fin - ini) / 864e5 || 1;
  const hoy = (new Date("2026-12-04") - ini) / 864e5 / dur * 100;
  const tramos = [["Diseño", 0, .2], ["Fabricación", .2, .7], ["Instalación", .7, .95], ["Entrega", .95, 1]];
  const actual = ETAPAS_OB.indexOf(o.etapa);
  document.getElementById("obBody").innerHTML = `<div class="row r11"><div class="card"><h3>Cronograma <small>${o.ini.split("-").reverse().join("/")} → ${o.fin ? o.fin.split("-").reverse().join("/") : "sin fecha"}</small></h3>
   <div style="position:relative;margin:20px 0">${tramos.map(([n, a, b], i) => `<div style="display:flex;align-items:center;margin:10px 0"><span style="width:100px;font-size:13px">${n}</span>
    <div style="flex:1;position:relative;height:22px;background:#F5F5F3;border-radius:4px"><div style="position:absolute;left:${a * 100}%;width:${(b - a) * 100}%;height:100%;border-radius:4px;background:${i < actual ? "#2E9E5B" : i == actual ? "#FE5000" : "#C9C9C6"}"></div></div></div>`).join("")}
    ${hoy >= 0 && hoy <= 100 ? `<div style="position:absolute;top:-8px;bottom:-4px;left:calc(100px + (100% - 100px) * ${hoy / 100});border-left:2px dashed #D64545"><span style="position:absolute;top:-14px;left:-14px;font-size:10px;color:#D64545">HOY</span></div>` : ""}</div>
   <p style="font-size:12px;color:#7F7F7F">Verde: terminada · Naranja: etapa actual · Gris: pendiente</p></div>
  <div class="card"><h3>Hitos <small>marca lo que ya se cumplió</small></h3>
   ${o.hitos.map((h, i) => `<label style="display:flex;gap:10px;padding:7px 0;border-bottom:1px solid #f0f0ee;cursor:pointer"><input type="checkbox" ${h.ok ? "checked" : ""} onchange="OB.hitos[${i}].ok=this.checked;save()"> <span style="${h.ok ? "color:#7F7F7F;text-decoration:line-through" : ""}">${h.n}</span></label>`).join("")}</div></div>`;
}
function obEntrega() {
  const o = OB, c = cliOf(o.cli), listo = o.hitos.slice(0, o.hitosPre ?? 8).every(h => h.ok);
  document.getElementById("obBody").innerHTML = `<div class="row r11"><div class="card"><h3>Acta de entrega</h3>
   ${listo ? `<p>Todos los hitos previos están cumplidos. Puedes generar el acta para que la firme el cliente.</p>` : `<p style="color:#9a7400">Faltan hitos antes de la entrega: ${o.hitos.slice(0, o.hitosPre ?? 8).filter(h => !h.ok).map(h => h.n).join(", ")}.</p>`}
   <button class="btn" ${listo ? "" : "disabled style='opacity:.5'"} onclick="acta()">Ver acta de entrega</button></div>
   <div class="card"><h3>Fotos de la obra <small>en la versión real se suben desde el celular</small></h3>
   <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${["Antes", "Taller", "Instalación"].map(t => `<div style="aspect-ratio:4/3;background:#E8E8E5;border-radius:8px;display:grid;place-items:center;color:#7F7F7F;font-size:12px">${t}</div>`).join("")}</div></div></div>`;
}
function acta() {
  const o = OB, c = cliOf(o.cli), u = f => new URL("img/" + f, location.href).href;
  const html = `<html><body style="font:13px Calibri,sans-serif;color:#454142;margin:36px"><div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #FE5000;padding-bottom:10px">
   <img src="${u("logo_color.png")}" style="height:50px"><div style="text-align:right"><b style="font:bold 20px 'Century Gothic';color:#FE5000">ACTA DE ENTREGA</b><br>${o.cod}</div></div>
   <p>En Lima, a la fecha, <b>${EMP.razon}</b> (RUC ${EMP.ruc}) entrega a <b>${c.razon}</b> (RUC ${c.ruc}) la obra <b>${o.nombre}</b>, correspondiente a la cotización N° ${o.cot}.</p>
   <p>El cliente declara recibir los trabajos conformes, sin observaciones, salvo las indicadas abajo. La garantía es de 12 meses por defectos de fabricación desde la fecha de este documento.</p>
   <p><b>Observaciones:</b></p><div style="border:1px solid #ccc;height:90px"></div>
   <div style="display:flex;justify-content:space-between;margin-top:70px"><div style="text-align:center">_________________________<br>${EMP.razon}</div><div style="text-align:center">_________________________<br>${c.contacto} · ${c.razon}</div></div>
   <p style="text-align:center;color:#999;font-size:10px;margin-top:40px">Documento de demostración · datos ficticios</p></body></html>`;
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = `<div style="background:#fff;border-radius:12px;width:min(820px,95vw);height:90vh;display:flex;flex-direction:column"><div style="padding:10px 14px;display:flex;gap:8px;justify-content:end;border-bottom:1px solid #E8E8E5"><b style="margin-right:auto;align-self:center">Acta de entrega</b><button class="btn" id="aP">Imprimir / PDF</button><button class="btn2" id="aC">Cerrar</button></div><iframe style="flex:1;border:0"></iframe></div>`;
  document.body.appendChild(m); const f = m.querySelector("iframe"); f.srcdoc = html; m.querySelector("#aC").onclick = () => m.remove(); m.querySelector("#aP").onclick = () => f.contentWindow.print();
}
