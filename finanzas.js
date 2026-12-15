// ===== Finanzas: Tesorería, Contabilidad y Activo fijo (demo, datos ficticios) =====
const r2 = n => Math.round(n * 100) / 100;
const addDias = (f, d) => { const x = new Date(f + "T12:00"); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };
const diasEntre = (a, b) => Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 864e5);

// ---------------- semilla ----------------
const fa = (n, cli, obra, fecha, dias, concepto, base, cobrado) => { const igv = r2(base * .18), total = r2(base + igv); return { serie: "F001-" + String(n).padStart(6, "0"), n, cli, obra, fecha, venc: addDias(fecha, dias), concepto, base, igv, total, det: 10, cobrado: cobrado === true ? total : cobrado || 0, estado: "Emitida" }; };
const FACTS_SEED = [
  fa(210, 4, "OB-26-031", "2026-09-20", 30, "Saldo góndolas local Independencia", 7500, 0),
  fa(221, 5, "OB-26-046", "2026-11-14", 0, "Adelanto 50% isla mall Jockey", 23008.5, true),
  fa(224, 2, "OB-26-043", "2026-10-20", 0, "Adelanto 50% oficinas San Isidro", 40762.5, true),
  fa(226, 1, "OB-26-041", "2026-11-03", 0, "Adelanto 50% tienda Plaza Norte", 62923.5, true),
  fa(228, 3, "OB-26-045", "2026-11-10", 0, "Adelanto 40% showroom Surco", 71864.4, true),
  fa(229, 2, "OB-26-038", "2026-10-22", 30, "Saldo sala de directorio", 14200, 0),
  fa(231, 2, "OB-26-043", "2026-11-05", 30, "Avance 30% oficinas San Isidro", 24457.5, 0),
  fa(233, 6, "OB-26-044", "2026-11-28", 15, "Adelanto 50% stand Expocafé", 16398.5, 0),
  fa(235, 5, "OB-26-046", "2026-12-03", 30, "Saldo 50% isla mall Jockey", 23008.5, 0)
];
const mb = (f, banco, tipo, concepto, ref, monto) => ({ f, banco, tipo, concepto, ref, monto });
const ACTIVOS_SEED = [
  ["Seccionadora de tableros", "Maquinaria", "2023-03-15", 68000, 10, "Taller"],
  ["Enchapadora de cantos automática", "Maquinaria", "2024-06-10", 42000, 10, "Taller"],
  ["Router CNC 1.30 × 2.50 m", "Maquinaria", "2025-08-01", 95000, 10, "Taller"],
  ["Equipo de soldadura MIG", "Maquinaria", "2022-11-20", 7800, 10, "Taller metal"],
  ["Cabina y horno de pintura", "Maquinaria", "2024-02-05", 36000, 10, "Taller metal"],
  ["Camioneta furgón", "Vehículos", "2024-09-12", 98000, 20, "Logística"],
  ["Laptops de diseño (3)", "Equipos de cómputo", "2025-03-01", 16500, 25, "Oficina"],
  ["Mobiliario de oficina", "Muebles y enseres", "2021-05-01", 12000, 10, "Oficina"]
].map(([d, cat, f, costo, tasa, area], i) => ({ id: i + 1, cod: "AF-" + String(i + 1).padStart(3, "0"), d, cat, f, costo, tasa, area, baja: "" }));
const TASAS = { "Maquinaria": 10, "Vehículos": 20, "Equipos de cómputo": 25, "Muebles y enseres": 10, "Edificaciones": 5 };
if (!DB.bancos) {
  Object.assign(DB, {
    bancos: [{ id: "BCP", nombre: "BCP Soles", num: "191-XXXXXXX-0-XX", ini: 88200 }, { id: "BBVA", nombre: "BBVA Soles", num: "0011-XXXX-XXXXXXXX", ini: 19800 },
      { id: "BN", nombre: "Banco de la Nación · detracciones", num: "00-XXX-XXXXXX", ini: 15400 }, { id: "CAJA", nombre: "Caja chica", num: "Efectivo", ini: 3000 }],
    facts: structuredClone(FACTS_SEED), corrFact: 235, activos: structuredClone(ACTIVOS_SEED),
    movb: [mb("2026-12-01", "BCP", "Egreso", "Pago OC SG26-000155 · Mármoles y Cuarzos", "OC 155", 4956), mb("2026-12-01", "BN", "Ingreso", "Detracción F001-000228 (Casa Nórdica)", "F001-000228", 8480),
      mb("2026-12-02", "BBVA", "Egreso", "Adelanto OS SG26-000156 · Pintura Pro", "OC 156", 3776), mb("2026-12-02", "BCP", "Ingreso", "Cobro F001-000228 neto de detracción", "F001-000228", 4250),
      mb("2026-12-03", "CAJA", "Egreso", "Movilidad y viáticos OB-26-041", "Caja chica", 200), mb("2026-12-03", "BN", "Egreso", "Pago IGV noviembre con detracciones", "PDT 621", 6150),
      mb("2026-12-03", "BCP", "Egreso", "Planilla noviembre (2da quincena)", "Planilla", 21800), mb("2026-12-04", "BCP", "Ingreso", "Cobro parcial F001-000210", "F001-000210", 0)]
  });
  DB.movb = DB.movb.filter(m => m.monto); save();
}
const saldoBanco = id => { const b = DB.bancos.find(x => x.id == id); return r2(b.ini + DB.movb.filter(m => m.banco == id).reduce((a, m) => a + (m.tipo == "Ingreso" ? m.monto : -m.monto), 0)); };
const pendF = f => r2(f.total - f.cobrado);
const estF = f => f.estado == "Anulada" ? ["Anulada", "t-b"] : pendF(f) <= .5 ? ["Cobrada", "t-ok"] : f.venc < HOY ? ["Vencida " + diasEntre(f.venc, HOY) + " d", "t-b"] : f.cobrado ? ["Cobro parcial", "t-w"] : ["Por cobrar", "t-n"];

// pagos de Compras ahora salen de un banco
pagarOC = function (num) {
  const o = DB.ocs.find(x => x.num == num), saldo = r2(ocTot(o).total - o.pagado);
  const m = modal(`<h3>Pago a ${prov(o.prov).razon}</h3><p style="margin-top:0;color:#7F7F7F">${ocNum(o)} · saldo ${f2(saldo)}</p>
   <div class="grid4" style="grid-template-columns:1fr 1fr"><div><label class="l">Monto</label><input class="f" type="number" id="pM" value="${saldo}"></div>
   <div><label class="l">Desde</label><select class="f" id="pB">${DB.bancos.filter(b => b.id != "BN").map(b => `<option value="${b.id}">${b.nombre} (${f0(saldoBanco(b.id))})</option>`).join("")}</select></div></div>
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okP">Registrar pago</button></p>`);
  m.querySelector("#okP").onclick = () => { const v = Math.min(saldo, +m.querySelector("#pM").value || 0), b = m.querySelector("#pB").value; if (!v) return;
    if (v > saldoBanco(b)) return alert("Saldo insuficiente en esa cuenta");
    o.pagado = r2(o.pagado + v); DB.movb.push(mb(HOY, b, "Egreso", `Pago ${ocNum(o)} · ${prov(o.prov).razon}`, "OC " + o.num, v)); save(); m.remove();
    document.getElementById("cBody") ? compras() : document.getElementById("tBody") ? tesoreria() : editOC(num); };
};

// ============================ TESORERÍA ============================
let tTab = "Bancos", tFil = "Pendientes";
function tesoreria() {
  const tot = DB.bancos.reduce((a, b) => a + saldoBanco(b.id), 0), pend = DB.facts.filter(f => f.estado != "Anulada" && pendF(f) > .5);
  const porCob = pend.reduce((a, f) => a + pendF(f), 0), venc = pend.filter(f => f.venc < HOY).reduce((a, f) => a + pendF(f), 0);
  const porPag = DB.ocs.filter(o => ["Aprobada", "Recibida parcial", "Recibida"].includes(o.estado)).reduce((a, o) => a + ocTot(o).total - o.pagado, 0);
  $v().innerHTML = `<div class="top"><div><h1>Tesorería</h1><p>Bancos, facturas, cobros, pagos y flujo de caja</p></div>
   <div><button class="btn2" onclick="modalMovB()">+ Movimiento</button> <button class="btn" onclick="modalFact()">+ Emitir factura</button></div></div>
  <div class="kpis"><div class="card kpi"><div class="l">Saldo total</div><div class="v">${f0(tot)}</div><span style="font-size:12px;color:#7F7F7F">${f0(saldoBanco("BN"))} en detracciones (solo impuestos)</span></div>
   <div class="card kpi"><div class="l">Por cobrar</div><div class="v">${f0(porCob)}</div><span class="dn">${f0(venc)} vencido</span></div>
   <div class="card kpi"><div class="l">Por pagar a proveedores</div><div class="v">${f0(porPag)}</div></div>
   <div class="card kpi"><div class="l">Posición neta</div><div class="v" style="color:${tot + porCob - porPag >= 0 ? "#2E9E5B" : "#D64545"}">${f0(tot + porCob - porPag)}</div><span style="font-size:12px;color:#7F7F7F">bancos + por cobrar − por pagar</span></div></div>
  <div class="tabs">${["Bancos", "Facturas y cobros", "Antigüedad", "Flujo de caja"].map(t => `<button class="${t == tTab ? "on" : ""}" onclick="tTab='${t}';tesoreria()">${t}</button>`).join("")}</div><div id="tBody"></div>`;
  ({ "Bancos": tBancos, "Facturas y cobros": tFacturas, "Antigüedad": tAging, "Flujo de caja": tFlujo })[tTab]();
}
function tBancos() {
  document.getElementById("tBody").innerHTML = `<div class="kpis">${DB.bancos.map(b => `<div class="card kpi"><div class="l">${b.nombre}</div><div class="v">${f2(saldoBanco(b.id))}</div><span style="font-size:12px;color:#7F7F7F">${b.num}</span></div>`).join("")}</div>
  <div class="card"><h3>Movimientos <small>más recientes primero</small></h3><table><tr><th>Fecha</th><th>Cuenta</th><th>Concepto</th><th>Referencia</th><th class="r">Ingreso</th><th class="r">Egreso</th></tr>
  ${[...DB.movb].map((m, i) => ({ ...m, i })).sort((a, b) => b.f.localeCompare(a.f) || b.i - a.i).map(m => `<tr><td>${dmy(m.f)}</td><td>${DB.bancos.find(b => b.id == m.banco).nombre}</td><td>${m.concepto}</td><td>${m.ref}</td>
   <td class="r" style="color:#2E9E5B">${m.tipo == "Ingreso" ? f2(m.monto) : ""}</td><td class="r" style="color:#D64545">${m.tipo == "Egreso" ? f2(m.monto) : ""}</td></tr>`).join("")}</table>
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">En la versión real se concilia con el extracto del banco (archivo del BCP/BBVA) para marcar qué movimientos ya aparecen.</p></div>`;
}
function tFacturas() {
  const fl = ["Pendientes", "Vencidas", "Cobradas", "Todas"];
  const L = DB.facts.filter(f => tFil == "Todas" || (tFil == "Pendientes" ? pendF(f) > .5 && f.estado != "Anulada" : tFil == "Vencidas" ? pendF(f) > .5 && f.venc < HOY && f.estado != "Anulada" : pendF(f) <= .5)).sort((a, b) => b.n - a.n);
  document.getElementById("tBody").innerHTML = `<div style="margin-bottom:10px">${fl.map(e => `<button class="btn2" style="${e == tFil ? "border-color:#FE5000;color:#FE5000" : ""}" onclick="tFil='${e}';tFacturas()">${e}</button>`).join(" ")}</div>
  <div class="card"><table><tr><th>Factura</th><th>Cliente</th><th>Concepto</th><th>Emisión</th><th>Vence</th><th class="r">Total</th><th class="r">Detracción 10%</th><th class="r">Saldo</th><th>Estado</th><th></th></tr>
  ${L.map(f => { const [t, c] = estF(f); return `<tr><td><b>${f.serie}</b><br><span style="color:#7F7F7F">${f.obra}</span></td><td>${cliOf(f.cli).razon || ""}</td><td>${f.concepto}</td><td>${dmy(f.fecha)}</td><td>${dmy(f.venc)}</td>
   <td class="r">${f2(f.total)}</td><td class="r">${f2(f.total * f.det / 100)}</td><td class="r"><b>${f2(pendF(f))}</b></td><td>${pill(t, c)}</td>
   <td style="white-space:nowrap"><button class="btn2" onclick="verFact(${f.n})">Ver</button> ${pendF(f) > .5 && f.estado != "Anulada" ? `<button class="btn2" onclick="cobrar(${f.n})">Cobrar</button>` : ""}</td></tr>`; }).join("") || `<tr><td colspan="10">Sin facturas</td></tr>`}</table>
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Fabricación por encargo: el cliente deposita el 10% en tu cuenta de detracciones (Banco de la Nación) y te paga el 90% restante. En la versión real la factura se envía a SUNAT por Nubefact.</p></div>`;
}
function modalFact() {
  const obs = DB.obras.filter(o => o.etapa != "Entregada" || true);
  const m = modal(`<h3>Emitir factura</h3><div class="grid4" style="grid-template-columns:1fr 1fr">
   <div style="grid-column:span 2"><label class="l">Obra</label><select class="f" id="fO">${obs.map(o => { const fac = DB.facts.filter(f => f.obra == o.cod && f.estado != "Anulada").reduce((a, f) => a + f.base, 0); return `<option value="${o.cod}" data-v="${o.venta}" data-f="${fac}">${o.cod} · ${o.nombre} (facturado ${Math.round(fac / o.venta * 100)}%)</option>`; }).join("")}</select></div>
   <div><label class="l">Concepto</label><select class="f" id="fC"><option>Adelanto</option><option>Avance</option><option>Saldo</option></select></div>
   <div><label class="l">% de la venta</label><input class="f" type="number" id="fP" value="50"></div>
   <div><label class="l">Fecha</label><input class="f" type="date" id="fF" value="${HOY}"></div><div><label class="l">Crédito (días)</label><input class="f" type="number" id="fD" value="0"></div></div>
   <div id="fPrev" class="card" style="margin-top:12px;background:#F5F5F3"></div>
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okF">Emitir y enviar a SUNAT (simulado)</button></p>`);
  const q = s => m.querySelector(s);
  const prev = () => { const op = q("#fO").selectedOptions[0], v = +op.dataset.v, fac = +op.dataset.f, pct = +q("#fP").value || 0;
    if (q("#fC").value == "Saldo") q("#fP").value = Math.max(0, Math.round((v - fac) / v * 1000) / 10);
    const base = r2(v * (+q("#fP").value) / 100), tot = r2(base * 1.18);
    q("#fPrev").innerHTML = `Valor venta ${f2(base)} · IGV ${f2(base * .18)} · <b>Total ${f2(tot)}</b><br>Detracción 10%: ${f2(tot * .1)} al Banco de la Nación · Neto a recibir ${f2(tot * .9)}${fac + base > v + 1 ? `<br><span style="color:#D64545">⚠ Con esta factura se facturaría más que la venta de la obra.</span>` : ""}`; };
  ["#fO", "#fC", "#fP"].forEach(s => q(s).oninput = prev); prev();
  q("#okF").onclick = () => { const o = DB.obras.find(x => x.cod == q("#fO").value), base = r2(o.venta * (+q("#fP").value) / 100); if (!base) return alert("Indica el porcentaje");
    DB.corrFact++; const f = fa(DB.corrFact, o.cli, o.cod, q("#fF").value, +q("#fD").value, `${q("#fC").value} ${q("#fP").value}% ${o.nombre}`, base, 0);
    DB.facts.push(f); save(); m.remove(); alert(`Factura ${f.serie} emitida. Demo: en la versión real Nubefact la envía a SUNAT y devuelve el PDF y el CDR.`); tTab = "Facturas y cobros"; tFil = "Pendientes"; tesoreria(); };
}
function cobrar(n) {
  const f = DB.facts.find(x => x.n == n), saldo = pendF(f), det = r2(Math.min(saldo, f.total * f.det / 100));
  const m = modal(`<h3>Cobro de ${f.serie}</h3><p style="margin-top:0;color:#7F7F7F">${cliOf(f.cli).razon} · saldo ${f2(saldo)}</p>
   <div class="grid4" style="grid-template-columns:1fr 1fr"><div><label class="l">Depósito en cuenta</label><input class="f" type="number" id="cN" value="${r2(saldo - det)}"></div>
   <div><label class="l">Cuenta</label><select class="f" id="cB">${DB.bancos.filter(b => b.id != "BN" && b.id != "CAJA").map(b => `<option value="${b.id}">${b.nombre}</option>`).join("")}</select></div>
   <div><label class="l">Detracción depositada en B. Nación</label><input class="f" type="number" id="cD" value="${det}"></div><div><label class="l">Fecha</label><input class="f" type="date" id="cF" value="${HOY}"></div></div>
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okC">Registrar cobro</button></p>`);
  m.querySelector("#okC").onclick = () => { const v = id => +m.querySelector(id).value || 0, fe = m.querySelector("#cF").value;
    const tot = r2(v("#cN") + v("#cD")); if (!tot) return; if (tot > saldo + .5) return alert("El cobro supera el saldo de la factura");
    if (v("#cN")) DB.movb.push(mb(fe, m.querySelector("#cB").value, "Ingreso", `Cobro ${f.serie} · ${cliOf(f.cli).razon}`, f.serie, v("#cN")));
    if (v("#cD")) DB.movb.push(mb(fe, "BN", "Ingreso", `Detracción ${f.serie}`, f.serie, v("#cD")));
    f.cobrado = r2(f.cobrado + tot); save(); m.remove(); tesoreria(); };
}
function verFact(n) {
  const f = DB.facts.find(x => x.n == n), c = cliOf(f.cli), u = s => new URL("img/" + s, location.href).href;
  verDoc("Factura " + f.serie, `<html><body style="font:12px Calibri,sans-serif;color:#454142;margin:30px 40px">
  <div style="display:flex;justify-content:space-between;align-items:start"><div><img src="${u("logo_color.png")}" style="height:50px"><br>${EMP.razon}<br>${EMP.dirCorta}, Lima</div>
   <div style="border:2px solid #454142;padding:12px 22px;text-align:center"><b>RUC ${EMP.ruc}</b><br><b style="font-size:15px">FACTURA ELECTRÓNICA</b><br><b>${f.serie}</b></div></div>
  <div style="background:#F5F5F3;padding:10px;margin:14px 0"><b>Cliente:</b> ${c.razon} · RUC ${c.ruc}<br><b>Fecha de emisión:</b> ${dmy(f.fecha)} · <b>Vencimiento:</b> ${dmy(f.venc)} · <b>Moneda:</b> Soles · <b>Forma de pago:</b> ${f.venc > f.fecha ? "Crédito" : "Contado"}</div>
  <table style="width:100%;border-collapse:collapse"><tr style="background:#454142;color:#fff"><th style="padding:6px;text-align:left">Cant.</th><th style="text-align:left">Descripción</th><th style="text-align:right;padding-right:6px">Valor venta</th></tr>
  <tr><td style="padding:6px">1</td><td>${f.concepto} (obra ${f.obra})</td><td style="text-align:right;padding-right:6px">${f2(f.base)}</td></tr></table>
  <table style="width:280px;margin:12px 0 0 auto"><tr><td>Op. gravada</td><td style="text-align:right">${f2(f.base)}</td></tr><tr><td>IGV 18%</td><td style="text-align:right">${f2(f.igv)}</td></tr><tr><td><b>Importe total</b></td><td style="text-align:right"><b>${f2(f.total)}</b></td></tr></table>
  <p style="border:1px solid #FE5000;padding:8px"><b>Operación sujeta al Sistema de Pago de Obligaciones Tributarias (SPOT).</b> Detracción ${f.det}%: ${f2(f.total * f.det / 100)} · Cta. Banco de la Nación 00-XXX-XXXXXX · Código de bien/servicio: 030 (ejemplo, confirmar con el contador).</p>
  <p style="text-align:center;color:#999;font-size:10px;margin-top:30px">Representación impresa de demostración · no es un comprobante válido · datos ficticios</p></body></html>`);
}
function tAging() {
  const tramos = [["Por vencer", -1e9, 0], ["1–30 días", 1, 30], ["31–60 días", 31, 60], ["Más de 60 días", 61, 1e9]];
  const pend = DB.facts.filter(f => pendF(f) > .5 && f.estado != "Anulada"), dias = f => diasEntre(f.venc, HOY);
  const cls = DB.clientes.filter(c => pend.some(f => f.cli == c.id));
  const tot = tramos.map(([, a, b]) => pend.filter(f => dias(f) >= a && dias(f) <= b).reduce((s, f) => s + pendF(f), 0)), all = tot.reduce((a, b) => a + b, 0) || 1;
  document.getElementById("tBody").innerHTML = `<div class="kpis">${tramos.map(([n], i) => `<div class="card kpi"><div class="l">${n}</div><div class="v" style="color:${i >= 2 && tot[i] ? "#D64545" : "inherit"}">${f0(tot[i])}</div><div class="bar"><i style="width:${tot[i] / all * 100}%;background:${["#2E9E5B", "#E0A800", "#FE5000", "#D64545"][i]}"></i></div></div>`).join("")}</div>
  <div class="card"><h3>Por cliente</h3><table><tr><th>Cliente</th>${tramos.map(t => `<th class="r">${t[0]}</th>`).join("")}<th class="r">Total</th></tr>
  ${cls.map(c => { const v = tramos.map(([, a, b]) => pend.filter(f => f.cli == c.id && dias(f) >= a && dias(f) <= b).reduce((s, f) => s + pendF(f), 0));
    return `<tr><td>${c.razon}</td>${v.map((x, i) => `<td class="r" style="color:${i >= 2 && x ? "#D64545" : "inherit"}">${x ? f0(x) : "—"}</td>`).join("")}<td class="r"><b>${f0(v.reduce((a, b) => a + b, 0))}</b></td></tr>`; }).join("")}</table>
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Más de 60 días: llamar al cliente y evaluar no iniciar nuevas obras con él hasta regularizar.</p></div>`;
}
function tFlujo() {
  const sem = [...Array(8)].map((_, i) => { const a = addDias(HOY, i * 7 - 0), b = addDias(HOY, i * 7 + 6); return { a, b, ing: 0, egr: 0, det: [] }; });
  const enSem = f => sem.find(s => f >= s.a && f <= s.b) || (f < HOY ? sem[0] : null);
  DB.facts.filter(f => pendF(f) > .5 && f.estado != "Anulada").forEach(f => { const s = enSem(f.venc < HOY ? addDias(HOY, 7) : f.venc); if (s) { s.ing += pendF(f) * .9; s.det.push("+" + f.serie); } });
  DB.ocs.filter(o => ["Por aprobar", "Aprobada", "Recibida parcial", "Recibida"].includes(o.estado) && ocTot(o).total - o.pagado > .5).forEach(o => { const d = /(\d+) días/.exec(prov(o.prov).cond); const s = enSem(addDias(o.entrega || HOY, d ? +d[1] : 0)); if (s) { s.egr += ocTot(o).total - o.pagado; s.det.push("−" + ocNum(o)); } });
  [[0, 3200, "Caja chica"], [1, 21800, "Planilla 1ra quincena dic"], [2, 4800, "Alquiler taller y servicios"], [3, 23500, "Planilla 2da quincena + gratificación"], [5, 21800, "Planilla 1ra quincena ene"], [6, 4800, "Alquiler taller"], [7, 21800, "Planilla 2da quincena ene"]].forEach(([i, v, d]) => { sem[i].egr += v; sem[i].det.push("−" + d); });
  let saldo = DB.bancos.filter(b => b.id != "BN").reduce((a, b) => a + saldoBanco(b.id), 0); const s0 = saldo;
  sem.forEach(s => { saldo += s.ing - s.egr; s.fin = saldo; });
  const mx = Math.max(...sem.map(s => Math.max(s.ing, s.egr, Math.abs(s.fin)))) || 1, W = 760, H = 200, bw = 34;
  let svg = `<line x1="0" y1="${H / 2}" x2="${W}" y2="${H / 2}" stroke="#ccc"/>`;
  sem.forEach((s, i) => { const x = 20 + i * 92, hi = s.ing / mx * (H / 2 - 10), he = s.egr / mx * (H / 2 - 10);
    svg += `<rect x="${x}" y="${H / 2 - hi}" width="${bw}" height="${hi}" fill="#2E9E5B" rx="3"/><rect x="${x + bw + 4}" y="${H / 2}" width="${bw}" height="${he}" fill="#D64545" rx="3"/><text x="${x + bw}" y="${H + 16}" text-anchor="middle" font-size="11" fill="#7F7F7F">${dmy(s.a).slice(0, 5)}</text>`; });
  const pts = sem.map((s, i) => `${20 + i * 92 + bw + 2},${H / 2 - s.fin / mx * (H / 2 - 10)}`).join(" ");
  svg += `<polyline points="${pts}" fill="none" stroke="#FE5000" stroke-width="3"/>` + sem.map((s, i) => `<circle cx="${20 + i * 92 + bw + 2}" cy="${H / 2 - s.fin / mx * (H / 2 - 10)}" r="4" fill="#FE5000"/>`).join("");
  document.getElementById("tBody").innerHTML = `<div class="card" style="margin-bottom:14px"><h3>Flujo de caja proyectado · 8 semanas <small>sin cuenta de detracciones · saldo inicial ${f0(s0)}</small></h3>
   <svg viewBox="0 0 ${W} ${H + 24}" width="100%">${svg}</svg><p style="font-size:12px;color:#7F7F7F;margin:0">Verde: cobros esperados (90%, sin detracción) · Rojo: pagos · Línea naranja: saldo proyectado</p></div>
  <div class="card"><table><tr><th>Semana</th><th class="r">Cobros</th><th class="r">Pagos</th><th class="r">Saldo final</th><th>Detalle</th></tr>
  ${sem.map(s => `<tr><td>${dmy(s.a)} – ${dmy(s.b)}</td><td class="r" style="color:#2E9E5B">${f0(s.ing)}</td><td class="r" style="color:#D64545">${f0(s.egr)}</td><td class="r"><b style="color:${s.fin < 0 ? "#D64545" : "inherit"}">${f0(s.fin)}</b></td><td style="font-size:11px;color:#7F7F7F">${s.det.join(" · ")}</td></tr>`).join("")}</table>
  ${sem.some(s => s.fin < 0) ? `<p style="color:#D64545;margin:10px 0 0">⚠ El saldo se vuelve negativo: adelanta cobros, negocia plazos con proveedores o prevé una línea de crédito.</p>` : ""}
  <p style="font-size:12px;color:#7F7F7F;margin:8px 0 0">Las facturas vencidas se asumen cobradas la próxima semana. Planilla y alquiler son montos fijos de ejemplo.</p></div>`;
}
function modalMovB() {
  const m = modal(`<h3>Movimiento bancario</h3><div class="grid4" style="grid-template-columns:1fr 1fr">
   <div><label class="l">Tipo</label><select class="f" id="mT"><option>Egreso</option><option>Ingreso</option><option>Transferencia</option></select></div>
   <div><label class="l">Fecha</label><input class="f" type="date" id="mF" value="${HOY}"></div>
   <div><label class="l">Cuenta</label><select class="f" id="mB">${DB.bancos.map(b => `<option value="${b.id}">${b.nombre}</option>`).join("")}</select></div>
   <div><label class="l">Cuenta destino (transferencia)</label><select class="f" id="mB2">${DB.bancos.map(b => `<option value="${b.id}">${b.nombre}</option>`).join("")}</select></div>
   <div style="grid-column:span 2"><label class="l">Concepto</label><input class="f" id="mC" placeholder="Ej. Pago de luz taller, comisión bancaria…"></div>
   <div><label class="l">Monto</label><input class="f" type="number" id="mM"></div></div>
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okM">Registrar</button></p>`);
  m.querySelector("#okM").onclick = () => { const v = s => m.querySelector(s).value, monto = +v("#mM"); if (!monto || !v("#mC")) return alert("Completa concepto y monto");
    if (v("#mT") == "Transferencia") { if (v("#mB") == v("#mB2")) return alert("Elige cuentas distintas"); DB.movb.push(mb(v("#mF"), v("#mB"), "Egreso", "Transferencia: " + v("#mC"), "Transf.", monto), mb(v("#mF"), v("#mB2"), "Ingreso", "Transferencia: " + v("#mC"), "Transf.", monto)); }
    else DB.movb.push(mb(v("#mF"), v("#mB"), v("#mT"), v("#mC"), "Manual", monto));
    save(); m.remove(); tTab = "Bancos"; tesoreria(); };
}

// ============================ ACTIVO FIJO ============================
function depAF(a, hasta = HOY) {
  const fin = a.baja && a.baja < hasta ? a.baja : hasta, meses = Math.max(0, (new Date(fin).getFullYear() - new Date(a.f).getFullYear()) * 12 + new Date(fin).getMonth() - new Date(a.f).getMonth());
  const mens = a.costo * a.tasa / 100 / 12, acum = Math.min(a.costo, mens * meses);
  return { mens: r2(acum >= a.costo ? 0 : mens), acum: r2(acum), neto: r2(a.costo - acum), pct: acum / a.costo * 100 };
}
function activos() {
  const act = DB.activos.filter(a => !a.baja), tot = act.reduce((s, a) => s + a.costo, 0), neto = act.reduce((s, a) => s + depAF(a).neto, 0), mes = act.reduce((s, a) => s + depAF(a).mens, 0);
  $v().innerHTML = `<div class="top"><div><h1>Activo fijo</h1><p>Maquinaria, vehículos y equipos · depreciación en línea recta con tasas máximas SUNAT</p></div><button class="btn" onclick="modalAF()">+ Activo</button></div>
  <div class="kpis"><div class="card kpi"><div class="l">Costo de adquisición</div><div class="v">${f0(tot)}</div><span style="font-size:12px;color:#7F7F7F">${act.length} activos</span></div>
   <div class="card kpi"><div class="l">Depreciación acumulada</div><div class="v">${f0(tot - neto)}</div></div>
   <div class="card kpi"><div class="l">Valor neto en libros</div><div class="v">${f0(neto)}</div></div>
   <div class="card kpi"><div class="l">Depreciación del mes</div><div class="v">${f0(mes)}</div><span style="font-size:12px;color:#7F7F7F">pasa a Contabilidad</span></div></div>
  <div class="card"><table><tr><th>Código</th><th>Activo</th><th>Categoría</th><th>Área</th><th>Compra</th><th class="r">Costo</th><th class="r">Tasa</th><th class="r">Dep. mensual</th><th class="r">Dep. acumulada</th><th style="width:120px">Depreciado</th><th class="r">Valor neto</th><th></th></tr>
  ${DB.activos.map(a => { const d = depAF(a); return `<tr style="${a.baja ? "opacity:.5" : ""}"><td><b>${a.cod}</b></td><td>${a.d}${a.baja ? `<br>${pill("Baja " + dmy(a.baja), "t-b")}` : ""}</td><td>${a.cat}</td><td>${a.area}</td><td>${dmy(a.f)}</td><td class="r">${f0(a.costo)}</td><td class="r">${a.tasa}%</td>
   <td class="r">${f2(d.mens)}</td><td class="r">${f0(d.acum)}</td><td><div class="bar"><i style="width:${d.pct}%;background:#454142"></i></div><small>${d.pct.toFixed(0)}%</small></td><td class="r"><b>${f0(d.neto)}</b></td>
   <td>${a.baja ? "" : `<button class="btn2" onclick="bajaAF(${a.id})">Dar de baja</button>`}</td></tr>`; }).join("")}</table>
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Tasas máximas anuales (Reglamento de la Ley del Impuesto a la Renta, art. 22): maquinaria 10%, vehículos 20%, equipos de cómputo 25%, muebles 10%. Confirmar con el contador.</p></div>`;
}
function modalAF() {
  const m = modal(`<h3>Nuevo activo</h3><div class="grid4" style="grid-template-columns:1fr 1fr">
   <div style="grid-column:span 2"><label class="l">Descripción</label><input class="f" id="aD" placeholder="Ej. Escuadradora industrial"></div>
   <div><label class="l">Categoría</label><select class="f" id="aC">${Object.keys(TASAS).map(c => `<option>${c}</option>`).join("")}</select></div>
   <div><label class="l">Área</label><input class="f" id="aA" value="Taller"></div>
   <div><label class="l">Fecha de compra</label><input class="f" type="date" id="aF" value="${HOY}"></div><div><label class="l">Costo sin IGV (S/)</label><input class="f" type="number" id="aCo"></div></div>
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okA">Guardar</button></p>`);
  m.querySelector("#okA").onclick = () => { const v = s => m.querySelector(s).value; if (!v("#aD") || !+v("#aCo")) return alert("Completa descripción y costo");
    const id = Math.max(...DB.activos.map(a => a.id)) + 1; DB.activos.push({ id, cod: "AF-" + String(id).padStart(3, "0"), d: v("#aD"), cat: v("#aC"), f: v("#aF"), costo: +v("#aCo"), tasa: TASAS[v("#aC")], area: v("#aA"), baja: "" }); save(); m.remove(); activos(); };
}
function bajaAF(id) { const a = DB.activos.find(x => x.id == id); if (!confirm(`¿Dar de baja ${a.d}? Valor neto actual ${f0(depAF(a).neto)}.`)) return; a.baja = HOY; save(); activos(); }

// ============================ CONTABILIDAD ============================
const CTAS = { "1041": "Efectivo y bancos", "1212": "Facturas por cobrar", "2011": "Mercaderías / materiales", "33": "Inmuebles, maquinaria y equipo", "39": "Depreciación acumulada", "40111": "IGV por pagar", "4212": "Facturas por pagar", "6011": "Compras de materiales", "6321": "Servicios de terceros", "681": "Depreciación", "7041": "Ventas · fabricación e instalación" };
let kMes = "2026-12", kTab = "Libro diario";
// compras del mes: OC recibidas + compras históricas ya cargadas a obras (facturas de proveedor)
function comprasMes(mes) {
  const L = DB.ocs.filter(o => o.fecha.startsWith(mes) && ["Recibida", "Recibida parcial"].includes(o.estado)).map(o => { const s = r2(o.items.reduce((a, i) => a + i.rec * i.p, 0)), ig = o.igv ? r2(s * .18) : 0;
    return { f: o.fecha, doc: "Fact. de " + ocNum(o), ruc: prov(o.prov).ruc, razon: prov(o.prov).razon, cta: o.tipo == "OS" ? "6321" : "6011", base: s, igv: ig, ref: ocNum(o) }; });
  const enDB = new Set(DB.ocs.map(ocNum));
  DB.obras.forEach(ob => ob.gastos.filter(g => g.f.startsWith(mes) && /^(OC SG26-|Fact\.|RxH)/.test(g.doc) && !enDB.has(g.doc.replace("OC ", ""))).forEach(g => {
    const rxh = g.doc.startsWith("RxH"), ig = rxh ? 0 : r2(g.m * .18);
    L.push({ f: g.f, doc: g.doc, ruc: "—", razon: "Proveedor (" + ob.cod + ")", cta: g.t == "Material" ? "6011" : "6321", base: g.m, igv: ig, ref: g.d });
  }));
  return L.sort((a, b) => a.f.localeCompare(b.f));
}
function asientos(mes) {
  const A = [], ent = (f, glosa, ref, lineas) => A.push({ f, glosa, ref, lineas });
  DB.facts.filter(f => f.fecha.startsWith(mes) && f.estado != "Anulada").forEach(f => ent(f.fecha, `Venta ${f.serie} · ${cliOf(f.cli).razon}`, f.serie, [["1212", f.total, 0], ["40111", 0, f.igv], ["7041", 0, f.base]]));
  comprasMes(mes).forEach(c => ent(c.f, `Compra ${c.doc} · ${c.razon}`, c.ref, [[c.cta, c.base, 0], ...(c.igv ? [["40111", c.igv, 0]] : []), ["4212", 0, r2(c.base + c.igv)]]));
  DB.movb.filter(m => m.f.startsWith(mes)).forEach(m => {
    if (/^Cobro|^Detracción F/.test(m.concepto)) ent(m.f, m.concepto, m.ref, [["1041", m.monto, 0], ["1212", 0, m.monto]]);
    else if (/^Pago OC|^Pago SG|^Adelanto OS/.test(m.concepto)) ent(m.f, m.concepto, m.ref, [["4212", m.monto, 0], ["1041", 0, m.monto]]);
  });
  const dep = r2(DB.activos.filter(a => !a.baja).reduce((s, a) => s + depAF(a, mes + "-28").mens, 0));
  if (dep) ent(mes + "-28", "Depreciación del mes", "Activo fijo", [["681", dep, 0], ["39", 0, dep]]);
  return A.sort((a, b) => a.f.localeCompare(b.f));
}
function contabilidad() {
  const A = asientos(kMes), d = A.reduce((s, a) => s + a.lineas.reduce((t, l) => t + l[1], 0), 0), h = A.reduce((s, a) => s + a.lineas.reduce((t, l) => t + l[2], 0), 0);
  const vF = DB.facts.filter(f => f.fecha.startsWith(kMes) && f.estado != "Anulada"), cO = comprasMes(kMes);
  const debito = vF.reduce((s, f) => s + f.igv, 0), credito = cO.reduce((s, c) => s + c.igv, 0);
  $v().innerHTML = `<div class="top"><div><h1>Contabilidad</h1><p>Asientos automáticos, registros de ventas y compras (SIRE), IGV y resultados</p></div>
   <div><select class="sel" onchange="kMes=this.value;contabilidad()">${["2026-12", "2026-11", "2026-10", "2026-09"].map(m => `<option value="${m}" ${m == kMes ? "selected" : ""}>${new Date(m + "-15").toLocaleDateString("es-PE", { month: "long", year: "numeric" })}</option>`).join("")}</select></div></div>
  <div class="kpis"><div class="card kpi"><div class="l">Asientos del mes</div><div class="v">${A.length}</div><span class="${Math.abs(d - h) < .05 ? "up" : "dn"}">${Math.abs(d - h) < .05 ? "✔ Debe = Haber" : "Descuadre " + f2(d - h)}</span></div>
   <div class="card kpi"><div class="l">IGV ventas (débito)</div><div class="v">${f0(debito)}</div></div>
   <div class="card kpi"><div class="l">IGV compras (crédito)</div><div class="v">${f0(credito)}</div></div>
   <div class="card kpi"><div class="l">IGV a pagar</div><div class="v">${f0(Math.max(0, debito - credito))}</div><span style="font-size:12px;color:#7F7F7F">${debito < credito ? "saldo a favor " + f0(credito - debito) : "se paga con la cuenta de detracciones"}</span></div></div>
  <div class="tabs">${["Libro diario", "Registro de ventas", "Registro de compras", "Estado de resultados", "Plan de cuentas"].map(t => `<button class="${t == kTab ? "on" : ""}" onclick="kTab='${t}';contabilidad()">${t}</button>`).join("")}</div><div id="kBody"></div>`;
  const B = document.getElementById("kBody");
  if (kTab == "Libro diario") B.innerHTML = `<div class="card"><table><tr><th>Fecha</th><th>Cuenta</th><th>Glosa</th><th class="r">Debe</th><th class="r">Haber</th></tr>
   ${A.map((a, i) => `<tr style="background:#FAFAF8"><td colspan="5"><b>Asiento ${i + 1}</b> · ${dmy(a.f)} · ${a.glosa}</td></tr>` + a.lineas.map(l => `<tr><td></td><td>${l[0]} ${CTAS[l[0]]}</td><td style="color:#7F7F7F">${a.ref}</td><td class="r">${l[1] ? f2(l[1]) : ""}</td><td class="r">${l[2] ? f2(l[2]) : ""}</td></tr>`).join("")).join("") || `<tr><td colspan="5">Sin asientos en este mes</td></tr>`}
   <tr style="font-weight:bold"><td colspan="3">Totales</td><td class="r">${f2(d)}</td><td class="r">${f2(h)}</td></tr></table>
   <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Los asientos se generan solos desde Ventas, Compras, Tesorería y Activo fijo. Cuentas del Plan Contable General Empresarial (resumidas para la demo).</p></div>`;
  else if (kTab == "Registro de ventas") B.innerHTML = regTabla("ventas", ["Fecha", "Comprobante", "RUC", "Cliente", "Base", "IGV", "Total"], vF.map(f => [dmy(f.fecha), f.serie, cliOf(f.cli).ruc, cliOf(f.cli).razon, f.base, f.igv, f.total]));
  else if (kTab == "Registro de compras") B.innerHTML = regTabla("compras", ["Fecha", "Documento", "RUC", "Proveedor", "Base", "IGV", "Total"], cO.map(c => [dmy(c.f), c.doc, c.ruc, c.razon, c.base, c.igv, r2(c.base + c.igv)]));
  else if (kTab == "Estado de resultados") {
    const ventas = vF.reduce((s, f) => s + f.base, 0), costo = DB.obras.reduce((s, o) => s + o.gastos.filter(g => g.f.startsWith(kMes)).reduce((a, g) => a + g.m, 0), 0);
    const adm = 14500, dep = DB.activos.filter(a => !a.baja).reduce((s, a) => s + depAF(a, kMes + "-28").mens, 0), op = ventas - costo - adm - dep, ir = Math.max(0, op * .295);
    const fila = (n, v, b) => `<tr style="${b ? "font-weight:bold;border-top:2px solid #454142" : ""}"><td>${n}</td><td class="r" style="color:${v < 0 ? "#D64545" : "inherit"}">${f2(v)}</td><td class="r">${ventas ? (v / ventas * 100).toFixed(1) + "%" : ""}</td></tr>`;
    B.innerHTML = `<div class="card" style="max-width:720px"><h3>Estado de resultados <small>${kMes}</small></h3><table><tr><th>Concepto</th><th class="r">S/</th><th class="r">% ventas</th></tr>
     ${fila("Ventas facturadas", ventas)}${fila("(−) Costo de obras (gastos cargados a obras)", -costo)}${fila("Utilidad bruta", ventas - costo, 1)}${fila("(−) Gastos administrativos y de ventas (fijo de ejemplo)", -adm)}${fila("(−) Depreciación", -dep)}
     ${fila("Utilidad operativa", op, 1)}${fila("(−) Impuesto a la renta estimado 29.5%", -ir)}${fila("Utilidad neta estimada", op - ir, 1)}</table>
     <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Vista de gestión. El costo se toma por fecha del gasto y las ventas por fecha de factura, así que un mes puede verse con margen bajo o alto según cuándo se factura. El balance oficial lo cierra el contador.</p></div>`;
  } else B.innerHTML = `<div class="card" style="max-width:640px"><table><tr><th>Cuenta</th><th>Nombre</th></tr>${Object.entries(CTAS).map(([c, n]) => `<tr><td><b>${c}</b></td><td>${n}</td></tr>`).join("")}</table></div>`;
}
function regTabla(tipo, cols, rows) {
  const t = [4, 5, 6].map(i => rows.reduce((s, r) => s + r[i], 0));
  window._reg = { tipo, cols, rows };
  return `<div class="card"><h3>Registro de ${tipo} · ${kMes} <small><button class="btn2" onclick="expReg()">Descargar archivo (formato SIRE de ejemplo)</button></small></h3>
   <table><tr>${cols.map((c, i) => `<th class="${i >= 4 ? "r" : ""}">${c}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map((v, i) => `<td class="${i >= 4 ? "r" : ""}">${i >= 4 ? f2(v) : v}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="7">Sin comprobantes este mes</td></tr>`}
   <tr style="font-weight:bold"><td colspan="4">Totales</td>${t.map(v => `<td class="r">${f2(v)}</td>`).join("")}</tr></table>
   <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">En la versión real se compara con la propuesta que SUNAT genera en el SIRE y se acepta o corrige desde aquí.</p></div>`;
}
function expReg() {
  const { tipo, cols, rows } = window._reg, txt = [cols.join("|"), ...rows.map(r => r.map(v => typeof v == "number" ? v.toFixed(2) : v).join("|"))].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain" })); a.download = `SIRE_${tipo}_${kMes.replace("-", "")}_demo.txt`; a.click();
}
