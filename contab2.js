// ===== Contabilidad ampliada: cierre mensual, impuestos del mes, PLE, resultados comparativos y centros de costo (demo) =====
const RUC_SG = () => (DB.cfg && DB.cfg.ruc) || EMP.ruc;
const mesAnt = m => { const d = new Date(m + "-15T12:00"); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 7); };
const mesSig = m => { const d = new Date(m + "-15T12:00"); d.setMonth(d.getMonth() + 1); return d.toISOString().slice(0, 7); };
const nomMes = m => new Date(m + "-15T12:00").toLocaleDateString("es-PE", { month: "long", year: "numeric" });
const LINEAS = ["Retail", "Oficinas", "Stands y ferias"];
const lineaObra = o => /stand|feria/i.test(o.nombre) ? "Stands y ferias" : /oficina|directorio/i.test(o.nombre) ? "Oficinas" : "Retail";
const CC_AREAS = { "Administración": 8200, "Comercial": 4100, "Taller (indirectos)": 2200 }; // gastos fijos mensuales de ejemplo por área
const mesCerrado = f => !!(DB.cierres && f && DB.cierres[f.slice(0, 7)]);

if (!DB.cierres) {
  Object.assign(DB, {
    cierres: { "2026-09": { f: "2026-10-08", por: "Contador externo" }, "2026-10": { f: "2026-11-09", por: "Contador externo" } },
    chkCierre: { "2026-11": { contador: false } },
    impPag: { "2026-10": { f: "2026-11-18", igv: 5400, renta: 1100, quinta: 380, essalud: 3900 } },
    pptoMes: { ventas: 150000, costo: 96000, adm: 14500 }
  });
  save();
}
// bloqueo: nada nuevo con fecha de un mes cerrado
function candado(arr, campo, nombre) { if (!arr || arr._lock) return; Object.defineProperty(arr, "push", { enumerable: false, value: function (...x) { const c = x.find(e => mesCerrado(e[campo])); if (c) { alert(`${nomMes(c[campo].slice(0, 7))} está cerrado: no se puede registrar ${nombre} con esa fecha. Usa una fecha del mes abierto o pide reabrir el mes.`); return this.length; } return Array.prototype.push.apply(this, x); } }); Object.defineProperty(arr, "_lock", { enumerable: false, value: true }); }
candado(DB.movb, "f", "movimientos bancarios"); candado(DB.facts, "fecha", "facturas");

// ---------------- 7. Impuestos del mes ----------------
const DIA_VENC = { 0: 16, 1: 17, 2: 18, 3: 19, 4: 20, 5: 21, 6: 22, 7: 23, 8: 14, 9: 15 }; // ejemplo; confirmar con el cronograma SUNAT del año
function liquidacion(mes) {
  const vF = DB.facts.filter(f => f.fecha.startsWith(mes) && f.estado != "Anulada"), cO = comprasMes(mes);
  const ventas = vF.reduce((s, f) => s + f.base, 0), debito = vF.reduce((s, f) => s + f.igv, 0), credito = cO.reduce((s, c) => s + c.igv, 0);
  const ant = mes > "2026-09" ? liquidacion(mesAnt(mes)) : { saldoFavor: 0 }, igvRes = debito - credito - ant.saldoFavor;
  const act = DB.pers ? DB.pers.filter(t => t.activo).map(calcBoleta) : [], quinta = r2(act.reduce((s, b) => s + b.quinta, 0)), essalud = r2(act.reduce((s, b) => s + b.ess, 0));
  const renta = r2(ventas * .01);
  const venc = mesSig(mes) + "-" + String(DIA_VENC[+RUC_SG().slice(-1)]).padStart(2, "0");
  return { mes, ventas, debito: r2(debito), credito: r2(credito), saldoAnt: r2(ant.saldoFavor), igv: r2(Math.max(0, igvRes)), saldoFavor: r2(Math.max(0, -igvRes)), renta, quinta, essalud, venc,
    total: r2(Math.max(0, igvRes) + renta + quinta + essalud), nV: vF.length, nC: cO.length };
}
function kImpuestos() {
  const L = liquidacion(kMes), pag = DB.impPag[kMes], BN = saldoBanco("BN"), dV = diasEntre(HOY, L.venc);
  const fila = (n, v, nota, b) => `<tr style="${b ? "font-weight:bold;border-top:2px solid #454142" : ""}"><td>${n}</td><td class="r">${f2(v)}</td><td style="font-size:12px;color:#7F7F7F">${nota || ""}</td></tr>`;
  document.getElementById("kBody").innerHTML = `<div class="kpis"><div class="card kpi"><div class="l">Total a pagar</div><div class="v">${f0(L.total)}</div><span style="font-size:12px;color:#7F7F7F">PDT 621 + PLAME</span></div>
   <div class="card kpi"><div class="l">Vence</div><div class="v" style="font-size:22px">${dmy(L.venc)}</div>${pag ? pill("Pagado " + dmy(pag.f), "t-ok") : dV < 0 ? pill("vencido", "t-b") : pill(`faltan ${dV} días`, dV <= 5 ? "t-w" : "t-n")}</div>
   <div class="card kpi"><div class="l">Saldo de detracciones</div><div class="v">${f0(BN)}</div><span style="font-size:12px;color:#7F7F7F">${BN >= L.total ? "alcanza para todo" : "falta " + f0(L.total - BN) + " de la cuenta operativa"}</span></div>
   <div class="card kpi"><div class="l">IGV saldo a favor para el mes siguiente</div><div class="v">${f0(L.saldoFavor)}</div></div></div>
  <div class="card" style="max-width:820px"><h3>Liquidación de ${nomMes(kMes)} <small>RUC terminado en ${RUC_SG().slice(-1)}</small></h3><table><tr><th>Concepto</th><th class="r">S/</th><th></th></tr>
   ${fila("IGV de ventas (débito fiscal)", L.debito, L.nV + " factura(s) emitidas")}${fila("(−) IGV de compras (crédito fiscal)", -L.credito, L.nC + " comprobante(s) de compra")}${fila("(−) Saldo a favor del mes anterior", -L.saldoAnt)}
   ${fila("IGV a pagar", L.igv, "", 1)}${fila("Renta 3ra · pago a cuenta 1% de ventas", L.renta, "Régimen MYPE Tributario hasta 300 UIT (confirmar régimen)")}
   ${fila("Renta 5ta categoría retenida a trabajadores", L.quinta, "de la planilla de RR.HH.")}${fila("EsSalud 9% (aporte del empleador)", L.essalud, "de la planilla de RR.HH.")}
   ${fila("Total del mes", L.total, "", 1)}</table>
   <p style="margin:14px 0 0">${pag ? `✓ Pagado el ${dmy(pag.f)}.` : `<button class="btn" onclick="pagarImpMes()">Registrar pago (primero con detracciones)</button>`} <button class="btn2" onclick="pdfImp()">Ver resumen para el contador</button></p>
   <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Las retenciones de ONP/AFP se pagan a la AFP o con la PLAME y no salen de esta cuenta. Fechas y tasas son de ejemplo: el contador debe validar el cronograma y el régimen antes de usarlo en real.</p></div>`;
}
function pagarImpMes() {
  const L = liquidacion(kMes), BN = saldoBanco("BN"), deBN = r2(Math.min(BN, L.total)), resto = r2(L.total - deBN);
  if (!confirm(`Se pagará ${f2(L.total)}: ${f2(deBN)} desde detracciones${resto ? ` y ${f2(resto)} desde BCP` : ""}. ¿Registrar?`)) return;
  if (deBN) DB.movb.push(mb(HOY, "BN", "Egreso", `Pago impuestos ${kMes} (IGV, renta, EsSalud) con detracciones`, "SUNAT", deBN));
  if (resto) DB.movb.push(mb(HOY, "BCP", "Egreso", `Pago impuestos ${kMes} (saldo no cubierto por detracciones)`, "SUNAT", resto));
  DB.impPag[kMes] = { f: HOY, igv: L.igv, renta: L.renta, quinta: L.quinta, essalud: L.essalud }; save(); contabilidad();
}
function pdfImp() {
  const L = liquidacion(kMes), r = (n, v) => `<tr><td style="padding:4px 0">${n}</td><td style="text-align:right">${f2(v)}</td></tr>`;
  verDoc("Impuestos " + kMes, `<html><body style="font:13px Calibri,sans-serif;color:#454142;margin:30px 40px"><h2 style="margin:0">Resumen tributario · ${nomMes(kMes)}</h2><p>${(DB.cfg || {}).razon || EMP.razon} · RUC ${RUC_SG()} · vence ${dmy(L.venc)}</p>
   <table style="width:420px">${r("Ventas gravadas", L.ventas)}${r("IGV débito", L.debito)}${r("IGV crédito", L.credito)}${r("Saldo a favor anterior", L.saldoAnt)}${r("IGV a pagar", L.igv)}${r("Renta 3ra (1%)", L.renta)}${r("Renta 5ta retenida", L.quinta)}${r("EsSalud", L.essalud)}<tr><td><b>Total</b></td><td style="text-align:right"><b>${f2(L.total)}</b></td></tr></table>
   <p style="color:#999;font-size:10px;margin-top:30px">Documento de demostración · datos ficticios · no reemplaza la declaración en SUNAT</p></body></html>`);
}

// ---------------- 8. PLE: registro de ventas 14.1 y compras 8.1 ----------------
function expPLE(tipo) {
  const per = kMes.replace("-", "") + "00", ruc = RUC_SG(); let L;
  if (tipo == "ventas") L = DB.facts.filter(f => f.fecha.startsWith(kMes) && f.estado != "Anulada").map((f, i) => { const [se, nu] = f.serie.split("-"), c = cliOf(f.cli);
    return [per, "V" + String(i + 1).padStart(5, "0"), "M" + String(i + 1).padStart(4, "0"), dmy(f.fecha), dmy(f.venc), "01", se, nu, "", "6", c.ruc, c.razon, "0.00", f.base.toFixed(2), "0.00", f.igv.toFixed(2), "0.00", "0.00", "0.00", "0.00", "0.00", "0.00", "0.00", f.total.toFixed(2), "PEN", "1.000", "", "", "", "", "", "", "", "1", ""]; });
  else L = comprasMes(kMes).map((c, i) => [per, "C" + String(i + 1).padStart(5, "0"), "M" + String(i + 1).padStart(4, "0"), dmy(c.f), "", c.doc.startsWith("RxH") ? "02" : "01", "F001", String(i + 1).padStart(8, "0"), "", "", "6", c.ruc, c.razon, c.base.toFixed(2), c.igv.toFixed(2), "0.00", "0.00", "0.00", "0.00", "0.00", "0.00", "0.00", r2(c.base + c.igv).toFixed(2), "PEN", "1.000", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "1", ""]);
  const txt = L.map(r => r.join("|")).join("\r\n"), a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain" })); a.download = `LE${ruc}${per}${tipo == "ventas" ? "140100" : "080100"}00${L.length ? 1 : 0}11_demo.txt`; a.click();
}

// ---------------- 9. Resultados comparativos y por línea ----------------
function resultados(mes) {
  const ventas = DB.facts.filter(f => f.fecha.startsWith(mes) && f.estado != "Anulada").reduce((s, f) => s + f.base, 0);
  const costo = DB.obras.reduce((s, o) => s + o.gastos.filter(g => g.f.startsWith(mes)).reduce((a, g) => a + g.m, 0), 0);
  const adm = Object.values(CC_AREAS).reduce((a, b) => a + b, 0), dep = DB.activos.filter(a => !a.baja).reduce((s, a) => s + depAF(a, mes + "-28").mens, 0);
  const op = ventas - costo - adm - dep, ir = Math.max(0, op * .295);
  return { ventas, costo, bruta: ventas - costo, adm, dep, op, ir, neta: op - ir };
}
function kResultados() {
  const A = resultados(kMes), B = resultados(mesAnt(kMes)), P = DB.pptoMes, PB = { ventas: P.ventas, costo: P.costo, bruta: P.ventas - P.costo, adm: P.adm, dep: A.dep, op: P.ventas - P.costo - P.adm - A.dep };
  PB.ir = Math.max(0, PB.op * .295); PB.neta = PB.op - PB.ir;
  const var_ = (a, b, gasto) => { if (!b) return ""; const p = (a - b) / Math.abs(b) * 100, bueno = gasto ? p <= 0 : p >= 0; return `<span style="color:${Math.abs(p) < 5 ? "#7F7F7F" : bueno ? "#2E9E5B" : "#D64545"}">${p > 0 ? "+" : ""}${p.toFixed(0)}%</span>`; };
  const fila = (n, k, gasto, b) => `<tr style="${b ? "font-weight:bold;border-top:2px solid #454142" : ""}"><td>${n}</td><td class="r">${f2((gasto ? -1 : 1) * A[k])}</td><td class="r" style="color:#7F7F7F">${A.ventas ? (A[k] / A.ventas * 100).toFixed(1) + "%" : ""}</td>
   <td class="r">${f2((gasto ? -1 : 1) * B[k])}</td><td class="r">${var_(A[k], B[k], gasto)}</td><td class="r">${f2((gasto ? -1 : 1) * PB[k])}</td><td class="r">${var_(A[k], PB[k], gasto)}</td></tr>`;
  const lin = LINEAS.map(l => { const obs = DB.obras.filter(o => lineaObra(o) == l), v = DB.facts.filter(f => f.fecha.startsWith(kMes) && f.estado != "Anulada" && obs.some(o => o.cod == f.obra)).reduce((s, f) => s + f.base, 0);
    const c = obs.reduce((s, o) => s + o.gastos.filter(g => g.f.startsWith(kMes)).reduce((a, g) => a + g.m, 0), 0);
    const vA = obs.reduce((s, o) => s + o.venta, 0), cA = obs.reduce((s, o) => s + sumO(real(o)), 0), pA = obs.reduce((s, o) => s + sumO(o.ppto), 0);
    return { l, n: obs.length, v, c, vA, cA, pA }; });
  const mxV = Math.max(...lin.map(x => x.vA)) || 1;
  document.getElementById("kBody").innerHTML = `<div class="card" style="margin-bottom:14px"><h3>Estado de resultados · ${nomMes(kMes)} <small>contra el mes anterior y el presupuesto</small></h3>
   <table><tr><th>Concepto</th><th class="r">Este mes</th><th class="r">% ventas</th><th class="r">${nomMes(mesAnt(kMes))}</th><th class="r">Var.</th><th class="r">Presupuesto</th><th class="r">Var.</th></tr>
   ${fila("Ventas facturadas", "ventas")}${fila("(−) Costo de obras", "costo", 1)}${fila("Utilidad bruta", "bruta", 0, 1)}${fila("(−) Gastos de administración y ventas", "adm", 1)}${fila("(−) Depreciación", "dep", 1)}
   ${fila("Utilidad operativa", "op", 0, 1)}${fila("(−) Impuesto a la renta 29.5%", "ir", 1)}${fila("Utilidad neta estimada", "neta", 0, 1)}</table>
   <p style="margin:12px 0 0;font-size:13px">Presupuesto mensual: ventas <input class="f" style="width:110px;display:inline-block" type="number" value="${P.ventas}" onchange="DB.pptoMes.ventas=+this.value;save();contabilidad()"> · costo <input class="f" style="width:110px;display:inline-block" type="number" value="${P.costo}" onchange="DB.pptoMes.costo=+this.value;save();contabilidad()"> · gastos fijos <input class="f" style="width:100px;display:inline-block" type="number" value="${P.adm}" onchange="DB.pptoMes.adm=+this.value;save();contabilidad()"></p>
   <p style="font-size:12px;color:#7F7F7F;margin:8px 0 0">Verde: mejor de lo esperado · rojo: peor (más de 5 % de diferencia). Vista de gestión: ventas por fecha de factura y costo por fecha del gasto.</p></div>
  <div class="card"><h3>Por línea de negocio <small>mes y acumulado de las obras</small></h3><table><tr><th>Línea</th><th class="r">Obras</th><th class="r">Facturado mes</th><th class="r">Costo mes</th><th class="r">Contratos</th><th class="r">Margen presupuestado</th><th class="r">Costo real a la fecha</th><th style="width:22%"></th></tr>
   ${lin.map(x => `<tr><td><b>${x.l}</b></td><td class="r">${x.n}</td><td class="r">${f0(x.v)}</td><td class="r">${f0(x.c)}</td><td class="r">${f0(x.vA)}</td><td class="r">${x.vA ? ((x.vA - x.pA) / x.vA * 100).toFixed(1) + "%" : "—"}</td><td class="r">${f0(x.cA)} <span style="color:#7F7F7F">(${x.pA ? Math.round(x.cA / x.pA * 100) : 0}% del ppto)</span></td>
    <td><div class="bar"><i style="width:${x.vA / mxV * 100}%"></i></div></td></tr>`).join("")}</table></div>`;
}

// ---------------- 10. Centros de costo ----------------
function kCentros() {
  const obs = DB.obras.map(o => { const r = sumO(real(o)), p = sumO(o.ppto), mes = o.gastos.filter(g => g.f.startsWith(kMes)).reduce((a, g) => a + g.m, 0), fac = DB.facts.filter(f => f.obra == o.cod && f.estado != "Anulada").reduce((s, f) => s + f.base, 0);
    const proy = o.avance ? Math.max(r, r / (o.avance / 100)) : p; return { o, r, p, mes, fac, proy, mP: (o.venta - p) / o.venta * 100, mR: (o.venta - proy) / o.venta * 100 }; });
  const totMes = obs.reduce((a, x) => a + x.mes, 0) + Object.values(CC_AREAS).reduce((a, b) => a + b, 0);
  document.getElementById("kBody").innerHTML = `<div class="card" style="margin-bottom:14px"><h3>Obras como centro de costo <small>margen presupuestado vs. margen proyectado según avance</small></h3>
   <table><tr><th>Obra</th><th>Línea</th><th class="r">Contrato</th><th class="r">Facturado</th><th class="r">Gasto del mes</th><th class="r">Costo real</th><th class="r">Costo proyectado al cierre</th><th class="r">Margen ppto.</th><th class="r">Margen proyectado</th></tr>
   ${obs.map(x => `<tr><td><b>${x.o.cod}</b><br><span style="color:#7F7F7F">${x.o.nombre} · ${x.o.avance}%</span></td><td>${lineaObra(x.o)}</td><td class="r">${f0(x.o.venta)}</td><td class="r">${f0(x.fac)}</td><td class="r">${f0(x.mes)}</td><td class="r">${f0(x.r)}</td><td class="r">${f0(x.proy)}</td>
    <td class="r">${x.mP.toFixed(1)}%</td><td class="r"><b style="color:${x.mR < x.mP - 3 ? "#D64545" : "#2E9E5B"}">${x.mR.toFixed(1)}%</b>${x.mR < x.mP - 3 ? "<br>" + pill("se come el margen", "t-b") : ""}</td></tr>`).join("")}</table>
   <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Costo proyectado = costo real ÷ % de avance (si el ritmo de gasto sigue igual). Es una alerta temprana, no una cifra contable.</p></div>
  <div class="card" style="max-width:720px"><h3>Gasto del mes por centro <small>${nomMes(kMes)}</small></h3><table><tr><th>Centro de costo</th><th>Tipo</th><th class="r">S/</th><th class="r">%</th></tr>
   ${[...obs.filter(x => x.mes).map(x => [x.o.cod + " " + x.o.nombre, "Obra (costo directo)", x.mes]), ...Object.entries(CC_AREAS).map(([a, v]) => [a, "Área (gasto fijo de ejemplo)", v])].map(([n, t, v]) => `<tr><td>${n}</td><td style="color:#7F7F7F">${t}</td><td class="r">${f2(v)}</td><td class="r">${(v / totMes * 100).toFixed(1)}%</td></tr>`).join("")}
   <tr style="font-weight:bold"><td colspan="2">Total</td><td class="r">${f2(totMes)}</td><td></td></tr></table></div>`;
}

// ---------------- 6. Cierre mensual ----------------
function checklist(mes) {
  const ext = (DB.extracto || []).filter(x => x.f.startsWith(mes)), ck = (DB.chkCierre[mes] = DB.chkCierre[mes] || {});
  const facDet = DB.facts.filter(f => f.fecha.startsWith(mes) && f.cobrado > 0 && !(DB.constDet || {})[f.serie]);
  const ocSinFac = DB.ocs.filter(o => o.fecha.startsWith(mes) && o.estado == "Recibida parcial");
  const A = asientos(mes), d = A.reduce((s, a) => s + a.lineas.reduce((t, l) => t + l[1], 0), 0), h = A.reduce((s, a) => s + a.lineas.reduce((t, l) => t + l[2], 0), 0);
  return [
    ["Bancos conciliados", !ext.length || ext.every(x => x.ok), ext.length ? `${ext.filter(x => x.ok).length} de ${ext.length} líneas del extracto` : "sin extracto cargado para este mes", "tesoreria:Conciliación"],
    ["Compras del mes registradas", !ocSinFac.length, ocSinFac.length ? ocSinFac.map(ocNum).join(", ") + " recibidas a medias" : "todas las OC recibidas tienen factura", "compras"],
    ["Constancias de detracción", !facDet.length, facDet.length ? facDet.map(f => f.serie).join(", ") + " sin constancia" : "completas", "tesoreria:Detracciones"],
    ["Depreciación calculada", true, "automática desde Activo fijo"],
    ["Planilla del mes pagada", !DB.planillas || DB.planillas.some(p => p.mes == mes), DB.planillas && DB.planillas.some(p => p.mes == mes) ? "pagada" : "falta pagar la planilla", "rrhh"],
    ["Asientos cuadrados (Debe = Haber)", Math.abs(d - h) < .05, Math.abs(d - h) < .05 ? A.length + " asientos" : "descuadre " + f2(d - h)],
    ["Impuestos del mes pagados", !!DB.impPag[mes], DB.impPag[mes] ? "pagado " + dmy(DB.impPag[mes].f) : "vence " + dmy(liquidacion(mes).venc), "k:Impuestos"],
    ["Revisión del contador", !!ck.contador, ck.contador ? "visto bueno registrado" : "marcar cuando el contador revise", "manual"]
  ];
}
function kCierre() {
  const meses = ["2026-12", "2026-11", "2026-10", "2026-09"], C = checklist(kMes), ok = C.filter(c => c[1]).length, cer = DB.cierres[kMes];
  const ir = dest => { if (dest == "manual") return `<button class="btn2" onclick="DB.chkCierre['${kMes}'].contador=!DB.chkCierre['${kMes}'].contador;save();contabilidad()">${DB.chkCierre[kMes].contador ? "Quitar" : "Marcar"}</button>`;
    if (!dest) return ""; const [a, b] = dest.split(":"); const js = a == "k" ? `kTab='${b}';contabilidad()` : a == "tesoreria" ? `setMenu('Tesorería');tTab='${b}';tesoreria()` : a == "compras" ? `setMenu('Compras');compras()` : `setMenu('RR.HH.');rrhh()`; return `<button class="btn2" onclick="${js}">Ir</button>`; };
  document.getElementById("kBody").innerHTML = `<div class="kpis">${meses.map(m => `<div class="card kpi" style="cursor:pointer;${m == kMes ? "outline:2px solid #FE5000" : ""}" onclick="kMes='${m}';contabilidad()"><div class="l">${nomMes(m)}</div><div class="v" style="font-size:20px">${DB.cierres[m] ? "🔒 Cerrado" : "Abierto"}</div><span style="font-size:12px;color:#7F7F7F">${DB.cierres[m] ? "el " + dmy(DB.cierres[m].f) : checklist(m).filter(c => c[1]).length + " de 8 listos"}</span></div>`).join("")}</div>
  <div class="card" style="max-width:860px"><h3>Cierre de ${nomMes(kMes)} ${cer ? pill("Cerrado", "t-ok") : pill(`${ok} de ${C.length} listos`, ok == C.length ? "t-ok" : "t-w")}</h3><div class="bar" style="margin-bottom:12px"><i style="width:${ok / C.length * 100}%"></i></div>
   <table>${C.map(c => `<tr><td style="width:28px;font-size:18px">${c[1] ? "✅" : "⬜"}</td><td><b>${c[0]}</b><br><span style="font-size:12px;color:#7F7F7F">${c[2]}</span></td><td style="text-align:right">${cer ? "" : ir(c[3])}</td></tr>`).join("")}</table>
   <p style="margin:14px 0 0">${cer ? `Cerrado el ${dmy(cer.f)} por ${cer.por}. No se pueden registrar facturas ni movimientos con fecha de este mes. <button class="btn2" onclick="reabrir()">Reabrir mes</button>`
     : `<button class="btn" onclick="cerrarMes(${ok == C.length})">Cerrar ${nomMes(kMes)}</button>`}</p>
   <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Al cerrar, el mes queda bloqueado para que los reportes ya enviados al contador y a SUNAT no cambien. Reabrir queda registrado.</p></div>`;
}
function cerrarMes(todo) {
  if (kMes >= HOY.slice(0, 7)) return alert("No se puede cerrar el mes en curso: espera a que termine.");
  if (!todo && !confirm("Hay pasos pendientes en la lista. ¿Cerrar de todas formas? Quedará anotado.")) return;
  DB.cierres[kMes] = { f: HOY, por: "Gerencia general" + (todo ? "" : " (con pendientes)") }; save(); contabilidad();
}
function reabrir() { const m = prompt("Motivo para reabrir " + nomMes(kMes) + ":"); if (!m) return; DB.reaperturas = DB.reaperturas || []; DB.reaperturas.push({ mes: kMes, f: HOY, motivo: m }); delete DB.cierres[kMes]; save(); contabilidad(); }

// ---------------- vista principal (reemplaza la anterior) ----------------
const K_TABS = ["Libro diario", "Registro de ventas", "Registro de compras", "Impuestos", "Estado de resultados", "Centros de costo", "Cierre mensual", "Plan de cuentas"];
const contabilidadBase = contabilidad;
contabilidad = function () {
  const nuevo = { "Impuestos": kImpuestos, "Estado de resultados": kResultados, "Centros de costo": kCentros, "Cierre mensual": kCierre }[kTab];
  const real_ = kTab; if (nuevo) kTab = "Plan de cuentas"; contabilidadBase(); kTab = real_;
  const top = document.querySelector("#view .top p"); if (top) top.textContent = "Asientos automáticos, registros PLE, impuestos del mes, resultados, centros de costo y cierre mensual";
  const sel = document.querySelector("#view .top select"); if (sel && DB.cierres[kMes]) sel.insertAdjacentHTML("afterend", ` ${pill("🔒 mes cerrado", "t-ok")}`);
  document.querySelector("#view .tabs").innerHTML = K_TABS.map(t => `<button class="${t == kTab ? "on" : ""}" onclick="kTab='${t}';contabilidad()">${t}</button>`).join("");
  if (nuevo) nuevo();
  if (kTab == "Registro de ventas" || kTab == "Registro de compras") { const tipo = kTab == "Registro de ventas" ? "ventas" : "compras";
    document.querySelector("#kBody h3 small").insertAdjacentHTML("beforeend", ` <button class="btn" onclick="expPLE('${tipo}')">Descargar PLE ${tipo == "ventas" ? "14.1" : "8.1"}</button>`); }
};
