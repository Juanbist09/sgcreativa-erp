// ===== Gerencia financiera: panel, financiamiento, presupuesto anual y moneda extranjera (demo, datos ficticios) =====
const MESES = ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
const mesCorto = m => new Date(m + "-15T12:00").toLocaleDateString("es-PE", { month: "short" }).replace(".", "");
const tem = tea => Math.pow(1 + tea / 100, 1 / 12) - 1;
const addMes = (f, n) => { const d = new Date(f + "T12:00"); d.setMonth(d.getMonth() + n); return d.toISOString().slice(0, 10); };

if (!DB.prestamos) {
  Object.assign(DB, {
    prestamos: [
      { id: 1, tipo: "Préstamo", ent: "BCP", desc: "Capital de trabajo", monto: 120000, tea: 14.5, plazo: 24, ini: "2026-03-10", pag: 9 },
      { id: 2, tipo: "Leasing", ent: "BBVA Leasing", desc: "Router CNC 1.30 × 2.50 m", monto: 95000, tea: 11.8, plazo: 36, ini: "2025-08-01", pag: 16, opcion: 950 },
      { id: 3, tipo: "Préstamo", ent: "Interbank", desc: "Camioneta furgón", monto: 78000, tea: 12.9, plazo: 36, ini: "2024-09-12", pag: 26 }
    ],
    fianzas: [
      { id: 1, obra: "OB-26-045", tipo: "Fiel cumplimiento", banco: "BCP", monto: 17966, emi: "2026-11-10", vence: "2027-01-10", com: 2.4 },
      { id: 2, obra: "OB-26-045", tipo: "Adelanto", banco: "BCP", monto: 71864, emi: "2026-11-10", vence: "2026-12-20", com: 2.4 },
      { id: 3, obra: "OB-26-043", tipo: "Fiel cumplimiento", banco: "BBVA", monto: 8153, emi: "2026-10-20", vence: "2026-12-12", com: 2.8 }
    ],
    factoring: [],
    histMes: { "2026-01": [98000, 63500], "2026-02": [112000, 74800], "2026-03": [135500, 88900], "2026-04": [126000, 85200], "2026-05": [148000, 97100], "2026-06": [139000, 94600], "2026-07": [161000, 104300], "2026-08": [152500, 101800] },
    pptoAnual: Object.fromEntries(MESES.map((m, i) => [m, [110000, 115000, 125000, 130000, 140000, 140000, 150000, 155000, 150000, 160000, 175000, 190000][i]])),
    tc: { f: HOY, compra: 3.372, venta: 3.381, hist: [["2026-11-03", 3.402], ["2026-11-10", 3.395], ["2026-11-14", 3.391], ["2026-11-20", 3.386], ["2026-11-28", 3.378], ["2026-12-04", 3.381]] },
    docsUSD: [
      { id: 1, tipo: "Por cobrar", doc: "F001-000227", tercero: "Andes Coffee Group LLC (Miami)", concepto: "Exhibidores para tienda en aeropuerto", f: "2026-11-03", usd: 18400, tcReg: 3.402, pag: 0 },
      { id: 2, tipo: "Por pagar", doc: "INV-88213", tercero: "Hettich Group (Alemania)", concepto: "Importación de correderas y bisagras", f: "2026-11-14", usd: 6200, tcReg: 3.391, pag: 0 },
      { id: 3, tipo: "Por pagar", doc: "INV-55102", tercero: "Blum Inc. (Austria)", concepto: "Sistemas de elevación para muebles altos", f: "2026-11-28", usd: 2850, tcReg: 3.378, pag: 0 }
    ],
    usdCaja: 4200
  });
  save();
}

// ---------------- cálculos comunes ----------------
function cronograma(p) {
  const i = tem(p.tea), n = p.plazo, c = p.monto * i / (1 - Math.pow(1 + i, -n)); let s = p.monto; const L = [];
  for (let k = 1; k <= n; k++) { const int = s * i, am = c - int; s -= am; L.push({ k, f: addMes(p.ini, k), cuota: r2(c), int: r2(int), am: r2(am), saldo: r2(Math.max(0, s)) }); }
  return L;
}
const saldoDeuda = p => { const L = cronograma(p); return p.pag ? L[p.pag - 1].saldo : p.monto; };
const ventasMes = m => DB.histMes[m] ? DB.histMes[m][0] : DB.facts.filter(f => f.fecha.startsWith(m) && f.estado != "Anulada").reduce((s, f) => s + f.base, 0);
const costoMes = m => DB.histMes[m] ? DB.histMes[m][1] : DB.obras.reduce((s, o) => s + o.gastos.filter(g => g.f.startsWith(m)).reduce((a, g) => a + g.m, 0), 0);
const fijosMes = () => Object.values(typeof CC_AREAS != "undefined" ? CC_AREAS : { a: 14500 }).reduce((a, b) => a + b, 0);
const cuotasMes = () => DB.prestamos.filter(p => p.pag < p.plazo).reduce((s, p) => s + cronograma(p)[0].cuota, 0);
const tcHoy = () => DB.tc.venta;

let gfTab = "Panel";
function gerenciaFin() {
  $v().innerHTML = `<div class="top"><div><h1>Gerencia financiera</h1><p>Indicadores, deudas y garantías, presupuesto anual y moneda extranjera</p></div>
   <div style="font-size:13px;color:#7F7F7F;text-align:right">Tipo de cambio venta<br><b style="font-size:18px;color:#454142">S/ ${tcHoy().toFixed(3)}</b></div></div>
  <div class="tabs">${["Panel", "Financiamiento", "Presupuesto anual", "Moneda extranjera"].map(t => `<button class="${t == gfTab ? "on" : ""}" onclick="gfTab='${t}';gerenciaFin()">${t}</button>`).join("")}</div><div id="gfBody"></div>`;
  ({ "Panel": gfPanel, "Financiamiento": gfFinan, "Presupuesto anual": gfPpto, "Moneda extranjera": gfUSD })[gfTab]();
}

// ---------------- 14. Panel del gerente financiero ----------------
function gfPanel() {
  const caja = DB.bancos.filter(b => b.id != "BN").reduce((a, b) => a + saldoBanco(b.id), 0) + DB.usdCaja * tcHoy();
  const cxc = DB.facts.filter(f => f.estado != "Anulada").reduce((a, f) => a + pendF(f), 0);
  const cxp = DB.ocs.filter(o => ["Aprobada", "Recibida parcial", "Recibida"].includes(o.estado)).reduce((a, o) => a + ocTot(o).total - o.pagado, 0) + DB.docsUSD.filter(d => d.tipo == "Por pagar").reduce((a, d) => a + (d.usd - d.pag) * tcHoy(), 0);
  const deuda = DB.prestamos.reduce((a, p) => a + saldoDeuda(p), 0), deudaCP = DB.prestamos.reduce((a, p) => a + cronograma(p).slice(p.pag, p.pag + 12).reduce((s, c) => s + c.am, 0), 0);
  const u3 = ["2026-09", "2026-10", "2026-11"], v3 = u3.reduce((a, m) => a + ventasMes(m), 0), c3 = u3.reduce((a, m) => a + costoMes(m), 0);
  const dso = Math.round(cxc / (v3 * 1.18) * 90), dpo = Math.round(cxp / (c3 * .6 * 1.18) * 90), ciclo = dso - dpo; // se asume ~60 % del costo de obra comprado a proveedores
  const liq = (caja + cxc) / (cxp + deudaCP + (typeof liquidacion == "function" ? liquidacion("2026-11").total : 0));
  const pasados = MESES.filter(m => m < HOY.slice(0, 7)), vProm = pasados.reduce((a, m) => a + ventasMes(m), 0) / pasados.length; const mc = 1 - DB.obras.reduce((a, o) => a + sumO(o.ppto), 0) / DB.obras.reduce((a, o) => a + o.venta, 0), fijos = fijosMes() + cuotasMes() * .25, pe = fijos / mc, cobertura = caja / (fijosMes() + cuotasMes() + 43600);
  const sem = (v, ok, mid, inv) => { const g = inv ? v <= ok : v >= ok, a = inv ? v <= mid : v >= mid; return g ? "#2E9E5B" : a ? "#E0A800" : "#D64545"; };
  const K = [
    ["Caja disponible", f0(caja), `incluye US$ ${DB.usdCaja.toLocaleString("es-PE")} · sin detracciones`, "#454142"],
    ["Días de cobro (DSO)", dso + " días", "cuánto tardan en pagarte", sem(dso, 45, 60, 1)],
    ["Días de pago (DPO)", dpo + " días", "cuánto tardas en pagar", sem(dpo, 30, 15)],
    ["Ciclo de caja", ciclo + " días", ciclo > 0 ? "financias a tus clientes" : "tus proveedores te financian", sem(ciclo, 15, 35, 1)],
    ["Liquidez corriente", liq.toFixed(2), "(caja + por cobrar) ÷ deudas a 12 meses", sem(liq, 1.5, 1)],
    ["Deuda financiera", f0(deuda), `${(deuda / (vProm * 12) * 100).toFixed(0)}% de las ventas anuales`, sem(deuda / (vProm * 12), .25, .4, 1)],
    ["Punto de equilibrio mensual", f0(pe), `ventas promedio 2026 ${f0(vProm)} · margen de los contratos ${(mc * 100).toFixed(0)}%`, sem(vProm / pe, 1.3, 1)],
    ["Meses de caja", cobertura.toFixed(1), "cuántos meses de gastos fijos y planilla cubre la caja", sem(cobertura, 2, 1)]
  ];
  const V = MESES.map(m => ({ m, v: ventasMes(m), c: costoMes(m), p: DB.pptoAnual[m] })), mx = Math.max(...V.map(x => Math.max(x.v, x.p))), W = 760, H = 170, st = W / 12;
  let svg = V.map((x, i) => `<rect x="${i * st + 8}" y="${H - x.v / mx * H}" width="${st * .55}" height="${x.v / mx * H}" fill="${x.m == "2026-12" ? "#FFC7A8" : "#FE5000"}" rx="3"/><rect x="${i * st + 8}" y="${H - x.c / mx * H}" width="${st * .55}" height="${x.c / mx * H}" fill="#454142" opacity=".35" rx="3"/><text x="${i * st + 8 + st * .27}" y="${H + 14}" font-size="11" text-anchor="middle" fill="#7F7F7F">${mesCorto(x.m)}</text>`).join("");
  svg += `<polyline points="${V.map((x, i) => `${i * st + 8 + st * .27},${H - x.p / mx * H}`).join(" ")}" fill="none" stroke="#2E9E5B" stroke-width="2" stroke-dasharray="5 4"/><line x1="0" x2="${W}" y1="${H - pe / mx * H}" y2="${H - pe / mx * H}" stroke="#D64545" stroke-width="1"/><text x="${W - 4}" y="${H - pe / mx * H - 4}" font-size="10" text-anchor="end" fill="#D64545">punto de equilibrio</text>`;
  const alertas = [];
  DB.fianzas.filter(f => !f.liberada && diasEntre(HOY, f.vence) <= 30).forEach(f => alertas.push(`Carta fianza de ${f.tipo.toLowerCase()} ${f.obra} vence el ${dmy(f.vence)} (${diasEntre(HOY, f.vence)} días): renovar o pedir liberación.`));
  if (dso > 60) alertas.push(`Cobras a ${dso} días en promedio: revisa Tesorería → Cobranza.`);
  const dif = DB.docsUSD.reduce((a, d) => a + (d.tipo == "Por cobrar" ? 1 : -1) * (d.usd - d.pag) * (tcHoy() - d.tcReg), 0);
  if (Math.abs(dif) > 200) alertas.push(`Diferencia de cambio acumulada ${dif >= 0 ? "a favor" : "en contra"}: ${f0(dif)}.`);
  document.getElementById("gfBody").innerHTML = `<div class="kpis" style="grid-template-columns:repeat(4,1fr)">${K.map(([l, v, s, c]) => `<div class="card kpi" style="border-top:4px solid ${c}"><div class="l">${l}</div><div class="v">${v}</div><span style="font-size:12px;color:#7F7F7F">${s}</span></div>`).join("")}</div>
  ${alertas.length ? `<div class="card" style="border-left:4px solid #E0A800;margin-bottom:14px"><b>Atención</b><ul style="margin:6px 0 0;padding-left:18px">${alertas.map(a => `<li>${a}</li>`).join("")}</ul></div>` : ""}
  <div class="card"><h3>Ventas y costo · 2026 <small>naranja ventas · gris costo de obras · verde punteado presupuesto · diciembre en curso</small></h3><svg viewBox="0 0 ${W} ${H + 20}" width="100%">${svg}</svg>
  <p style="font-size:12px;color:#7F7F7F;margin:6px 0 0">Verde: sano · amarillo: vigilar · rojo: actuar. De enero a agosto son cifras históricas de ejemplo; desde septiembre salen de las facturas y gastos de la demo. DPO supone que ~60 % del costo de obra se compra a proveedores.</p></div>`;
}

// ---------------- 11. Financiamiento ----------------
let gfPres = 1;
function gfFinan() {
  const P = DB.prestamos.find(p => p.id == gfPres) || DB.prestamos[0], C = cronograma(P), totD = DB.prestamos.reduce((a, p) => a + saldoDeuda(p), 0);
  const pend = DB.facts.filter(f => pendF(f) > .5 && f.estado != "Anulada" && !f.factor && f.venc > HOY);
  document.getElementById("gfBody").innerHTML = `<div class="kpis"><div class="card kpi"><div class="l">Deuda total</div><div class="v">${f0(totD)}</div></div>
   <div class="card kpi"><div class="l">Cuotas del mes</div><div class="v">${f0(cuotasMes())}</div></div>
   <div class="card kpi"><div class="l">Cartas fianza vigentes</div><div class="v">${f0(DB.fianzas.filter(f => !f.liberada).reduce((a, f) => a + f.monto, 0))}</div><span style="font-size:12px;color:#7F7F7F">${DB.fianzas.filter(f => !f.liberada).length} cartas</span></div>
   <div class="card kpi"><div class="l">Factoring este año</div><div class="v">${f0(DB.factoring.reduce((a, x) => a + x.adelanto, 0))}</div></div></div>
  <div class="card" style="margin-bottom:14px"><h3>Préstamos y leasing <small><button class="btn2" onclick="modalPrestamo()">+ Nuevo</button></small></h3><table><tr><th>Tipo</th><th>Entidad</th><th>Destino</th><th class="r">Monto</th><th class="r">TEA</th><th>Cuotas</th><th class="r">Cuota</th><th class="r">Saldo</th><th></th></tr>
   ${DB.prestamos.map(p => { const c = cronograma(p); return `<tr style="${p.id == P.id ? "background:#FFF4EE" : ""}"><td>${p.tipo}</td><td>${p.ent}</td><td>${p.desc}</td><td class="r">${f0(p.monto)}</td><td class="r">${p.tea}%</td><td>${p.pag}/${p.plazo}<div class="bar"><i style="width:${p.pag / p.plazo * 100}%"></i></div></td><td class="r">${f2(c[0].cuota)}</td><td class="r"><b>${f0(saldoDeuda(p))}</b></td>
    <td style="white-space:nowrap"><button class="btn2" onclick="gfPres=${p.id};gfFinan()">Cronograma</button> ${p.pag < p.plazo ? `<button class="btn2" onclick="pagarCuota(${p.id})">Pagar cuota ${p.pag + 1}</button>` : pill("Cancelado", "t-ok")}</td></tr>`; }).join("")}</table></div>
  <div class="card" style="margin-bottom:14px"><h3>Cronograma · ${P.tipo} ${P.ent} · ${P.desc} <small>cuota fija (método francés) · TEM ${(tem(P.tea) * 100).toFixed(3)}%${P.opcion ? ` · opción de compra ${f0(P.opcion)}` : ""}</small></h3>
   <div style="max-height:260px;overflow:auto"><table><tr><th>N°</th><th>Vence</th><th class="r">Cuota</th><th class="r">Interés</th><th class="r">Capital</th><th class="r">Saldo</th><th></th></tr>
   ${C.map(c => `<tr style="${c.k <= P.pag ? "color:#AAA" : ""}"><td>${c.k}</td><td>${dmy(c.f)}</td><td class="r">${f2(c.cuota)}</td><td class="r">${f2(c.int)}</td><td class="r">${f2(c.am)}</td><td class="r">${f2(c.saldo)}</td><td>${c.k <= P.pag ? pill("pagada", "t-ok") : c.f < HOY ? pill("vencida", "t-b") : ""}</td></tr>`).join("")}</table></div>
   <p style="font-size:12px;color:#7F7F7F;margin:8px 0 0">Intereses totales del crédito: ${f2(C.reduce((a, c) => a + c.int, 0))}. Sin seguro de desgravamen ni comisiones (en real se copian del cronograma del banco).</p></div>
  <div class="card" style="margin-bottom:14px"><h3>Cartas fianza <small>garantías que piden los clientes corporativos</small></h3><table><tr><th>Obra</th><th>Tipo</th><th>Banco</th><th class="r">Monto</th><th>Vence</th><th class="r">Comisión anual</th><th>Estado</th><th></th></tr>
   ${DB.fianzas.map(f => { const d = diasEntre(HOY, f.vence); return `<tr><td>${f.obra}</td><td>${f.tipo}</td><td>${f.banco}</td><td class="r">${f2(f.monto)}</td><td>${dmy(f.vence)}</td><td class="r">${f.com}% · ${f0(f.monto * f.com / 100 * diasEntre(f.emi, f.vence) / 360)}</td>
    <td>${f.liberada ? pill("Liberada", "t-n") : d < 0 ? pill("Vencida", "t-b") : d <= 15 ? pill(`vence en ${d} d`, "t-b") : d <= 30 ? pill(`vence en ${d} d`, "t-w") : pill("Vigente", "t-ok")}</td>
    <td style="white-space:nowrap">${f.liberada ? "" : `<button class="btn2" onclick="renovarFianza(${f.id})">Renovar 30 d</button> <button class="btn2" onclick="DB.fianzas.find(x=>x.id==${f.id}).liberada=true;save();gfFinan()">Liberar</button>`}</td></tr>`; }).join("")}</table>
   <p style="font-size:12px;color:#7F7F7F;margin:8px 0 0">La fianza de adelanto se libera cuando el adelanto queda amortizado con las valorizaciones; la de fiel cumplimiento, con el acta de entrega.</p></div>
  <div class="card"><h3>Simulador de factoring <small>adelantar facturas por vencer</small></h3>
   <div style="display:flex;gap:10px;align-items:end;flex-wrap:wrap;margin-bottom:10px"><div><label class="l">Tasa mensual</label><input class="f" id="fxT" type="number" step=".1" value="1.6" style="width:90px" oninput="simFactoring()"></div>
    <div><label class="l">Anticipo</label><select class="f" id="fxA" style="width:100px" onchange="simFactoring()"><option value="100">100%</option><option value="90">90%</option><option value="80">80%</option></select></div>
    <div><label class="l">Comisión fija por factura</label><input class="f" id="fxC" type="number" value="45" style="width:90px" oninput="simFactoring()"></div></div>
   <table><tr><th></th><th>Factura</th><th>Cliente</th><th>Vence</th><th class="r">Neto sin detracción</th><th class="r">Días</th><th class="r">Costo</th><th class="r">Recibes hoy</th></tr>
   ${pend.map(f => `<tr><td><input type="checkbox" class="fxS" value="${f.n}" onchange="simFactoring()"></td><td>${f.serie}</td><td>${cliOf(f.cli).razon}</td><td>${dmy(f.venc)}</td><td class="r">${f2(pendF(f) - f.total * .1)}</td><td class="r">${diasEntre(HOY, f.venc)}</td><td class="r" id="fxc${f.n}">—</td><td class="r" id="fxr${f.n}">—</td></tr>`).join("") || `<tr><td colspan="8">No hay facturas por vencer</td></tr>`}</table>
   <div id="fxRes" style="margin-top:10px"></div></div>`;
}
function calcFx(f) { const t = +document.getElementById("fxT").value / 100, a = +document.getElementById("fxA").value / 100, com = +document.getElementById("fxC").value, neto = pendF(f) - f.total * .1, d = diasEntre(HOY, f.venc);
  const int = neto * a * t / 30 * d, cost = r2(int + com); return { neto, cost, rec: r2(neto * a - cost), tea: (Math.pow(1 + cost / (neto * a - cost), 360 / Math.max(d, 1)) - 1) * 100 }; }
function simFactoring() {
  const sel = [...document.querySelectorAll(".fxS:checked")].map(x => DB.facts.find(f => f.n == x.value)); let rec = 0, cost = 0;
  document.querySelectorAll(".fxS").forEach(x => { const f = DB.facts.find(z => z.n == x.value), c = calcFx(f); document.getElementById("fxc" + f.n).textContent = x.checked ? f2(c.cost) : "—"; document.getElementById("fxr" + f.n).textContent = x.checked ? f2(c.rec) : "—"; if (x.checked) { rec += c.rec; cost += c.cost; } });
  document.getElementById("fxRes").innerHTML = sel.length ? `Recibirías hoy <b>${f2(rec)}</b> pagando <b style="color:#D64545">${f2(cost)}</b> de costo (≈ ${(cost / (rec + cost) * 100).toFixed(2)}% del monto). <button class="btn" onclick="registrarFactoring()">Registrar operación</button>
    <p style="font-size:12px;color:#7F7F7F;margin:6px 0 0">Compáralo con el costo de quedarte sin caja: si el flujo de 13 semanas muestra un hueco, el factoring suele salir más barato que retrasar a proveedores o pagar moras.</p>` : "";
}
function registrarFactoring() {
  const sel = [...document.querySelectorAll(".fxS:checked")].map(x => DB.facts.find(f => f.n == x.value)); if (!sel.length) return;
  let tot = 0; sel.forEach(f => { const c = calcFx(f), a = +document.getElementById("fxA").value / 100; f.factor = { f: HOY, ent: "Factoring BCP (ejemplo)", costo: c.cost, anticipo: r2(c.neto * a) }; f.cobrado = r2(f.cobrado + c.neto * a); tot += c.rec;
    DB.movb.push(mb(HOY, "BCP", "Ingreso", `Factoring ${f.serie} · neto de costo ${f2(c.cost)}`, f.serie, c.rec)); DB.factoring.push({ serie: f.serie, f: HOY, adelanto: c.rec, costo: c.cost }); });
  save(); alert(`Factoring registrado: ingresan ${f2(tot)} al BCP. El cliente ahora paga al banco; la detracción la sigue depositando a tu cuenta del Banco de la Nación.`); gfFinan();
}
function pagarCuota(id) {
  const p = DB.prestamos.find(x => x.id == id), c = cronograma(p)[p.pag];
  if (!confirm(`Pagar cuota ${c.k} de ${p.ent} por ${f2(c.cuota)} (interés ${f2(c.int)}, capital ${f2(c.am)}) desde BCP?`)) return;
  if (c.cuota > saldoBanco("BCP")) return alert("Saldo insuficiente en BCP");
  DB.movb.push(mb(HOY, "BCP", "Egreso", `Cuota ${c.k}/${p.plazo} ${p.tipo.toLowerCase()} ${p.ent} · ${p.desc}`, p.tipo, c.cuota)); p.pag++; save(); gfFinan();
}
function renovarFianza(id) { const f = DB.fianzas.find(x => x.id == id), cos = r2(f.monto * f.com / 100 * 30 / 360);
  if (!confirm(`Renovar por 30 días con un costo de ${f2(cos)}?`)) return; f.vence = addDias(f.vence, 30); DB.movb.push(mb(HOY, "BCP", "Egreso", `Comisión renovación carta fianza ${f.tipo} ${f.obra}`, "Fianza", cos)); save(); gfFinan(); }
function modalPrestamo() {
  const m = modal(`<h3>Nuevo préstamo o leasing</h3><div class="grid4" style="grid-template-columns:1fr 1fr">
   <div><label class="l">Tipo</label><select class="f" id="pT"><option>Préstamo</option><option>Leasing</option></select></div><div><label class="l">Entidad</label><input class="f" id="pE" value="BCP"></div>
   <div style="grid-column:span 2"><label class="l">Destino</label><input class="f" id="pD" placeholder="Ej. Enchapadora nueva"></div>
   <div><label class="l">Monto</label><input class="f" type="number" id="pM" value="50000"></div><div><label class="l">TEA %</label><input class="f" type="number" id="pTea" value="15"></div>
   <div><label class="l">Plazo (meses)</label><input class="f" type="number" id="pP" value="24"></div><div><label class="l">Desembolso</label><input class="f" type="date" id="pF" value="${HOY}"></div></div>
   <div id="pPrev" class="card" style="margin-top:12px;background:#F5F5F3"></div><p style="text-align:right;margin:14px 0 0"><button class="btn" id="okP">Registrar (ingresa el desembolso al BCP)</button></p>`);
  const v = s => m.querySelector(s).value, prev = () => { const c = cronograma({ monto: +v("#pM"), tea: +v("#pTea"), plazo: +v("#pP"), ini: v("#pF") }); m.querySelector("#pPrev").innerHTML = `Cuota mensual <b>${f2(c[0].cuota)}</b> · intereses totales ${f2(c.reduce((a, x) => a + x.int, 0))}`; };
  ["#pM", "#pTea", "#pP"].forEach(s => m.querySelector(s).oninput = prev); prev();
  m.querySelector("#okP").onclick = () => { if (!v("#pD")) return alert("Indica el destino"); const p = { id: Date.now(), tipo: v("#pT"), ent: v("#pE"), desc: v("#pD"), monto: +v("#pM"), tea: +v("#pTea"), plazo: +v("#pP"), ini: v("#pF"), pag: 0 };
    DB.prestamos.push(p); if (p.tipo == "Préstamo") DB.movb.push(mb(p.ini, "BCP", "Ingreso", `Desembolso préstamo ${p.ent} · ${p.desc}`, "Préstamo", p.monto)); gfPres = p.id; save(); m.remove(); gfFinan(); };
}

// ---------------- 12. Presupuesto anual ----------------
function gfPpto() {
  const R = MESES.map(m => { const v = ventasMes(m), c = costoMes(m), p = DB.pptoAnual[m], fut = m > HOY.slice(0, 7), cur = m == HOY.slice(0, 7); return { m, v, c, p, fut, cur, u: v - c - fijosMes() }; });
  const hasta = R.filter(r => !r.fut && !r.cur), sv = hasta.reduce((a, r) => a + r.v, 0), sp = hasta.reduce((a, r) => a + r.p, 0), anual = R.reduce((a, r) => a + r.p, 0);
  const proy = sv + R.filter(r => r.fut || r.cur).reduce((a, r) => a + Math.max(r.v, r.p * (sv / sp)), 0);
  document.getElementById("gfBody").innerHTML = `<div class="kpis"><div class="card kpi"><div class="l">Presupuesto de ventas 2026</div><div class="v">${f0(anual)}</div></div>
   <div class="card kpi"><div class="l">Real a noviembre</div><div class="v">${f0(sv)}</div><span class="${sv >= sp ? "up" : "dn"}">${((sv / sp - 1) * 100).toFixed(1)}% vs. presupuesto</span></div>
   <div class="card kpi"><div class="l">Cierre proyectado 2026</div><div class="v">${f0(proy)}</div><span style="font-size:12px;color:#7F7F7F">${(proy / anual * 100).toFixed(0)}% de la meta</span></div>
   <div class="card kpi"><div class="l">Meses bajo presupuesto</div><div class="v">${hasta.filter(r => r.v < r.p * .95).length} de ${hasta.length}</div></div></div>
  <div class="card"><h3>Presupuesto vs. real por mes <small>edita la meta de cada mes</small> <button class="btn2" style="float:right" onclick="copiarPpto()">Crear presupuesto 2027 (+12%)</button></h3>
   <table><tr><th>Mes</th><th class="r">Meta de ventas</th><th class="r">Ventas reales</th><th class="r">Diferencia</th><th style="width:18%">Cumplimiento</th><th class="r">Costo de obras</th><th class="r">Margen bruto</th><th class="r">Resultado tras fijos</th></tr>
   ${R.map(r => { const pc = r.p ? r.v / r.p * 100 : 0; return `<tr style="${r.fut ? "color:#AAA" : ""}"><td><b>${mesCorto(r.m)}</b>${r.cur ? " " + pill("en curso", "t-w") : ""}</td><td class="r"><input class="f" style="width:105px;text-align:right" type="number" value="${r.p}" onchange="DB.pptoAnual['${r.m}']=+this.value;save();gfPpto()"></td>
    <td class="r">${r.fut ? "—" : f0(r.v)}</td><td class="r" style="color:${r.v >= r.p ? "#2E9E5B" : "#D64545"}">${r.fut ? "" : f0(r.v - r.p)}</td><td>${r.fut ? "" : `<div class="bar"><i style="width:${Math.min(100, pc)}%;background:${pc >= 95 ? "#2E9E5B" : pc >= 80 ? "#E0A800" : "#D64545"}"></i></div><span style="font-size:11px;color:#7F7F7F">${pc.toFixed(0)}%</span>`}</td>
    <td class="r">${r.fut ? "" : f0(r.c)}</td><td class="r">${r.fut || !r.v ? "" : ((1 - r.c / r.v) * 100).toFixed(1) + "%"}</td><td class="r" style="color:${r.u < 0 ? "#D64545" : "inherit"}">${r.fut ? "" : f0(r.u)}</td></tr>`; }).join("")}
   <tr style="font-weight:bold;border-top:2px solid #454142"><td>Total</td><td class="r">${f0(anual)}</td><td class="r">${f0(R.reduce((a, r) => a + r.v, 0))}</td><td colspan="5"></td></tr></table>
   <p style="font-size:12px;color:#7F7F7F;margin:8px 0 0">Enero–agosto: históricos de ejemplo. El cierre proyectado aplica a los meses que faltan el mismo % de cumplimiento acumulado. Gastos fijos de ${f0(fijosMes())} al mes según Contabilidad → Centros de costo.</p></div>`;
}
function copiarPpto() { const t = MESES.map(m => `${m.replace("2026", "2027")}: ${f0(DB.pptoAnual[m] * 1.12)}`).join("\n"); alert("Propuesta 2027 (+12% sobre 2026):\n\n" + t + "\n\nDemo: en la versión real se guarda como nuevo presupuesto editable por línea de negocio."); }

// ---------------- 13. Moneda extranjera ----------------
function gfUSD() {
  const tc = tcHoy(), D = DB.docsUSD.map(d => { const s = d.usd - d.pag; return { ...d, s, solReg: s * d.tcReg, solHoy: s * tc, dif: (d.tipo == "Por cobrar" ? 1 : -1) * s * (tc - d.tcReg) }; });
  const cob = D.filter(d => d.tipo == "Por cobrar").reduce((a, d) => a + d.s, 0), pag = D.filter(d => d.tipo == "Por pagar").reduce((a, d) => a + d.s, 0), pos = DB.usdCaja + cob - pag;
  const H = DB.tc.hist, mn = Math.min(...H.map(h => h[1])) - .005, mx = Math.max(...H.map(h => h[1])) + .005, W = 360, HH = 90;
  const svg = `<polyline points="${H.map((h, i) => `${i * W / (H.length - 1)},${HH - (h[1] - mn) / (mx - mn) * HH}`).join(" ")}" fill="none" stroke="#FE5000" stroke-width="2.5"/>` + H.map((h, i) => `<text x="${Math.min(W - 18, Math.max(18, i * W / (H.length - 1)))}" y="${HH + 14}" font-size="10" text-anchor="middle" fill="#7F7F7F">${dmy(h[0]).slice(0, 5)}</text>`).join("");
  document.getElementById("gfBody").innerHTML = `<div class="kpis"><div class="card kpi"><div class="l">Tipo de cambio hoy</div><div class="v">${tc.toFixed(3)}</div><span style="font-size:12px;color:#7F7F7F">compra ${DB.tc.compra.toFixed(3)} · venta ${tc.toFixed(3)} <a href="#" onclick="editTC();return false">editar</a></span></div>
   <div class="card kpi"><div class="l">Cuenta BCP dólares</div><div class="v">US$ ${DB.usdCaja.toLocaleString("es-PE")}</div><span style="font-size:12px;color:#7F7F7F">${f0(DB.usdCaja * tc)}</span></div>
   <div class="card kpi"><div class="l">Posición neta en dólares</div><div class="v" style="color:${pos >= 0 ? "#2E9E5B" : "#D64545"}">US$ ${Math.round(pos).toLocaleString("es-PE")}</div><span style="font-size:12px;color:#7F7F7F">${pos >= 0 ? "te conviene que suba el dólar" : "te conviene que baje el dólar"}</span></div>
   <div class="card kpi"><div class="l">Diferencia de cambio no realizada</div><div class="v" style="color:${D.reduce((a, d) => a + d.dif, 0) >= 0 ? "#2E9E5B" : "#D64545"}">${f0(D.reduce((a, d) => a + d.dif, 0))}</div><span style="font-size:12px;color:#7F7F7F">ganancia (+) o pérdida (−) al día de hoy</span></div></div>
  <div class="card" style="margin-bottom:14px"><h3>Documentos en dólares</h3><table><tr><th>Tipo</th><th>Documento</th><th>Tercero</th><th>Fecha</th><th class="r">Saldo US$</th><th class="r">TC registro</th><th class="r">S/ al registrar</th><th class="r">S/ hoy</th><th class="r">Dif. de cambio</th><th></th></tr>
   ${D.map(d => `<tr><td>${pill(d.tipo, d.tipo == "Por cobrar" ? "t-ok" : "t-w")}</td><td><b>${d.doc}</b><br><span style="font-size:12px;color:#7F7F7F">${d.concepto}</span></td><td>${d.tercero}</td><td>${dmy(d.f)}</td><td class="r">${d.s.toLocaleString("es-PE", { minimumFractionDigits: 2 })}</td><td class="r">${d.tcReg.toFixed(3)}</td><td class="r">${f2(d.solReg)}</td><td class="r">${f2(d.solHoy)}</td>
    <td class="r" style="color:${d.dif >= 0 ? "#2E9E5B" : "#D64545"}">${f2(d.dif)}</td><td>${d.s > .5 ? `<button class="btn2" onclick="liquidarUSD(${d.id})">${d.tipo == "Por cobrar" ? "Cobrar" : "Pagar"}</button>` : pill("Liquidado", "t-n")}</td></tr>`).join("")}</table>
   <p style="font-size:12px;color:#7F7F7F;margin:8px 0 0">Al cobrar o pagar, la diferencia entre el TC del registro y el del día se contabiliza como ganancia (776) o pérdida (676) por diferencia de cambio. Las exportaciones de servicios no llevan IGV ni detracción (confirmar con el contador).</p></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px"><div class="card"><h3>Tipo de cambio · últimas semanas</h3><svg viewBox="-4 -4 ${W + 8} ${HH + 22}" width="100%">${svg}</svg><p style="font-size:12px;color:#7F7F7F;margin:4px 0 0">Valores de ejemplo. En real se lee cada día el TC publicado por SUNAT/SBS.</p></div>
   <div class="card"><h3>Convertidor</h3><div style="display:flex;gap:8px;align-items:end"><div><label class="l">US$</label><input class="f" id="cvU" type="number" value="1000" oninput="document.getElementById('cvS').value=(this.value*${tc}).toFixed(2)"></div><div style="padding-bottom:8px">⇄</div><div><label class="l">S/</label><input class="f" id="cvS" type="number" value="${(1000 * tc).toFixed(2)}" oninput="document.getElementById('cvU').value=(this.value/${tc}).toFixed(2)"></div></div>
   <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Útil para cotizar a clientes del extranjero o comparar un proveedor importado con uno local.</p></div></div>`;
}
function editTC() { const v = +prompt("Tipo de cambio venta de hoy:", DB.tc.venta); if (!v || v < 2 || v > 6) return; DB.tc.venta = v; DB.tc.compra = r2(v - .009); DB.tc.hist[DB.tc.hist.length - 1] = [HOY, v]; save(); gerenciaFin(); }
function liquidarUSD(id) {
  const d = DB.docsUSD.find(x => x.id == id), s = d.usd - d.pag, tc = d.tipo == "Por cobrar" ? DB.tc.compra : DB.tc.venta, dif = r2((d.tipo == "Por cobrar" ? 1 : -1) * s * (tc - d.tcReg));
  if (!confirm(`${d.tipo == "Por cobrar" ? "Cobrar" : "Pagar"} US$ ${s.toLocaleString("es-PE")} a TC ${tc.toFixed(3)} (${f2(s * tc)}). Diferencia de cambio: ${f2(dif)} ${dif >= 0 ? "ganancia" : "pérdida"}. ¿Registrar en la cuenta en dólares?`)) return;
  if (d.tipo == "Por pagar" && s > DB.usdCaja) return alert(`La cuenta en dólares tiene US$ ${DB.usdCaja}. Compra dólares primero (transferencia desde BCP soles).`);
  DB.usdCaja = r2(DB.usdCaja + (d.tipo == "Por cobrar" ? s : -s)); d.pag = d.usd; d.liq = { f: HOY, tc, dif }; save(); gfUSD();
}
