// ===== Tesorería avanzada: flujo 13 semanas, cobranza, conciliación, detracciones y programación de pagos (demo) =====
const SALDO_MIN = 20000; // colchón mínimo de caja operativa
const venceOC = o => { const d = /(\d+) días/.exec(prov(o.prov).cond); return addDias(o.entrega || o.fecha, d ? +d[1] : 0); };
const saldoOC = o => r2(ocTot(o).total - o.pagado);
const ocPagables = () => DB.ocs.filter(o => ["Aprobada", "Recibida parcial", "Recibida"].includes(o.estado) && saldoOC(o) > .5);
function idsMov() { DB.movId = DB.movId || 0; DB.movb.forEach(m => { if (!m.id) m.id = ++DB.movId; }); }

// ---------------- semilla ----------------
if (!DB.gestCob) {
  idsMov();
  const e = (f, banco, desc, monto) => ({ id: "E" + Math.random().toString(36).slice(2, 8), f, banco, desc, monto, mov: null, ok: false });
  Object.assign(DB, {
    gestCob: [
      { serie: "F001-000210", f: "2026-11-05", medio: "Llamada", nota: "Dice que pagará al cerrar su inventario", prom: "2026-11-20", monto: 8850 },
      { serie: "F001-000210", f: "2026-11-25", medio: "WhatsApp", nota: "Promesa incumplida; pide fraccionar en 2 partes", prom: "2026-12-10", monto: 4425 },
      { serie: "F001-000229", f: "2026-11-28", medio: "Correo", nota: "Factura en revisión por su área de logística", prom: "2026-12-12", monto: 16756 }
    ],
    extracto: [
      e("2026-12-01", "BCP", "PAGO PROV MARMOLES Y CUARZOS", -4956), e("2026-12-02", "BCP", "ABONO TRANSF CASA NORDICA SAC", 4250),
      e("2026-12-03", "BCP", "PAGO HABERES PLANILLA", -21800), e("2026-12-03", "BCP", "COMISION MANTENIMIENTO CTA", -38.5),
      e("2026-12-04", "BCP", "ITF", -12.4), e("2026-12-04", "BCP", "DEPOSITO EFECTIVO AG. CANTO GRANDE", 5200),
      e("2026-12-02", "BBVA", "PAGO PROV PINTURA PRO ELECTROST", -3776), e("2026-12-04", "BBVA", "INTERESES A FAVOR", 4.1)
    ],
    constDet: { "F001-000221": { num: "0098812345", f: "2026-11-15" }, "F001-000224": { num: "0098801122", f: "2026-10-21" }, "F001-000226": { num: "0098807766", f: "2026-11-04" } },
    propPago: null
  });
  save();
}

// ============================ TESORERÍA (reemplaza la vista) ============================
const T_TABS = ["Bancos", "Facturas y cobros", "Antigüedad", "Flujo de caja", "Conciliación", "Detracciones", "Pagos"];
tesoreria = function () {
  idsMov();
  const tot = DB.bancos.reduce((a, b) => a + saldoBanco(b.id), 0), oper = tot - saldoBanco("BN"), pend = DB.facts.filter(f => f.estado != "Anulada" && pendF(f) > .5);
  const porCob = pend.reduce((a, f) => a + pendF(f), 0), venc = pend.filter(f => f.venc < HOY).reduce((a, f) => a + pendF(f), 0);
  const porPag = ocPagables().reduce((a, o) => a + saldoOC(o), 0), sinConc = DB.extracto.filter(x => !x.ok).length;
  const fl = flujo13(), minS = Math.min(...fl.sem.map(s => s.fin)), semMin = fl.sem.find(s => s.fin == minS);
  $v().innerHTML = `<div class="top"><div><h1>Tesorería</h1><p>Bancos, cobranza, flujo de caja, conciliación, detracciones y pagos</p></div>
   <div><button class="btn2" onclick="modalMovB()">+ Movimiento</button> <button class="btn" onclick="modalFact()">+ Emitir factura</button></div></div>
  <div class="kpis"><div class="card kpi"><div class="l">Caja operativa</div><div class="v">${f0(oper)}</div><span style="font-size:12px;color:#7F7F7F">+ ${f0(saldoBanco("BN"))} en detracciones (solo impuestos)</span></div>
   <div class="card kpi"><div class="l">Por cobrar</div><div class="v">${f0(porCob)}</div><span class="dn">${f0(venc)} vencido</span></div>
   <div class="card kpi"><div class="l">Por pagar a proveedores</div><div class="v">${f0(porPag)}</div></div>
   <div class="card kpi"><div class="l">Punto más bajo · 13 semanas</div><div class="v" style="color:${minS < SALDO_MIN ? "#D64545" : "#2E9E5B"}">${f0(minS)}</div><span style="font-size:12px;color:#7F7F7F">semana del ${dmy(semMin.a)}${sinConc ? ` · ${sinConc} mov. sin conciliar` : ""}</span></div></div>
  <div class="tabs">${T_TABS.map(t => `<button class="${t == tTab ? "on" : ""}" onclick="tTab='${t}';tesoreria()">${t == "Antigüedad" ? "Cobranza" : t}</button>`).join("")}</div><div id="tBody"></div>`;
  ({ "Bancos": tBancos, "Facturas y cobros": tFacturas, "Antigüedad": tCobranza, "Flujo de caja": tFlujo13, "Conciliación": tConc, "Detracciones": tDet, "Pagos": tPagos })[tTab]();
};

// ---------------- 1. Flujo de caja 13 semanas ----------------
let fEsc = "Base";
function fechaCuota(o, l) { // cuándo se espera facturar una cuota del plan que aún no se factura
  if (l.hito < 0 || (o.hitos[l.hito] || {}).ok) return HOY;
  const k = Math.max(1, l.hito), n = o.hitos.length; return addDias(o.ini, Math.round(diasEntre(o.ini, o.fin) * k / (n - 1)));
}
function flujo13() {
  const retraso = fEsc == "Clientes pagan 15 días tarde" ? 15 : 0, sinNuevas = fEsc == "Sin obras nuevas";
  const sem = [...Array(13)].map((_, i) => ({ a: addDias(HOY, i * 7), b: addDias(HOY, i * 7 + 6), ing: 0, egr: 0, det: [] }));
  const en = f => { if (f < HOY) f = HOY; return sem.find(s => f >= s.a && f <= s.b); };
  const add = (f, v, txt) => { const s = en(f); if (!s || !v) return; v > 0 ? s.ing += v : s.egr -= v; s.det.push((v > 0 ? "+" : "−") + txt); };
  // facturas emitidas (90 %, el 10 % va a detracciones); si hay promesa de pago se usa esa fecha
  DB.facts.filter(f => pendF(f) > .5 && f.estado != "Anulada").forEach(f => {
    const pr = DB.gestCob.filter(g => g.serie == f.serie && g.prom >= HOY).pop();
    add(addDias(pr ? pr.prom : f.venc < HOY ? addDias(HOY, 7) : f.venc, retraso), r2((pr ? Math.min(pr.monto, pendF(f)) : pendF(f)) * .9), f.serie);
  });
  // cuotas del plan de cobro aún no facturadas (se facturan al cumplir el hito y se cobran a 30 días)
  DB.obras.filter(o => o.plan && o.modoCobro == "Hitos").forEach(o => { const b0 = o.ventaOrig ?? o.venta;
    o.plan.filter(l => !l.fact).forEach(l => { const m = l.monto != null ? l.monto : b0 * l.pct / 100; add(addDias(fechaCuota(o, l), 30 + retraso), r2(m * 1.18 * .9), `${o.cod} ${l.conc}`); }); });
  DB.obras.filter(o => o.modoCobro == "Valorización" && o.etapa != "Entregada").forEach(o => {
    const fac = DB.facts.filter(f => f.obra == o.cod && f.estado != "Anulada").reduce((a, f) => a + f.base, 0), falta = o.venta - fac;
    if (falta > 1) [0.5, 0.5].forEach((p, i) => add(addDias(HOY, 30 * (i + 1) + 15 + retraso), r2(falta * p * 1.18 * .9), `${o.cod} valorización ${i + 1}`)); });
  // obras nuevas probables (embudo comercial ponderado), salvo escenario prudente
  if (!sinNuevas && DB.ops) DB.ops.filter(p => !["Ganado", "Perdido"].includes(p.etapa)).forEach(p => { const pr = { Prospecto: .1, Cotizado: .3, "Negociación": .6 }[p.etapa] || .2; add(addDias(HOY, 42), r2((p.monto || 0) * pr * .5 * 1.18 * .9), `adelanto ${Math.round(pr * 100)}% prob. ${p.titulo}`); });
  // proveedores
  ocPagables().forEach(o => add(venceOC(o), -saldoOC(o), ocNum(o)));
  DB.ocs.filter(o => o.estado == "Por aprobar").forEach(o => add(addDias(venceOC(o), 7), -ocTot(o).total, ocNum(o) + " (por aprobar)"));
  // fijos: planilla, alquiler, impuestos
  const neto = typeof calcBoleta == "function" && DB.pers ? DB.pers.filter(t => t.activo).reduce((s, t) => s + calcBoleta(t).neto, 0) : 43600;
  for (let m = 0; m < 4; m++) { const d = new Date(HOY + "T12:00"); d.setMonth(d.getMonth() + m, 1); const ym = d.toISOString().slice(0, 7);
    add(ym + "-15", -r2(neto / 2), "planilla 1ra quinc."); add(ym + "-28", -r2(neto / 2 + (ym.endsWith("-12") ? neto : 0)), "planilla 2da quinc." + (ym.endsWith("-12") ? " + gratificación" : ""));
    add(ym + "-05", -4800, "alquiler taller y servicios"); add(ym + "-18", -3500, "IGV/renta (saldo no cubierto por detracciones)");
    add(ym + "-10", -2600, "cuota préstamo camioneta"); }
  let saldo = DB.bancos.filter(b => b.id != "BN").reduce((a, b) => a + saldoBanco(b.id), 0); const s0 = saldo;
  sem.forEach(s => { saldo += s.ing - s.egr; s.fin = r2(saldo); });
  return { sem, s0 };
}
function tFlujo13() {
  const { sem, s0 } = flujo13(), W = 900, H = 220, step = W / 13, bw = step * .32;
  const mx = Math.max(...sem.map(s => Math.max(s.ing, s.egr, Math.abs(s.fin))), SALDO_MIN) || 1, y = v => H / 2 - v / mx * (H / 2 - 10);
  let svg = `<line x1="0" y1="${H / 2}" x2="${W}" y2="${H / 2}" stroke="#ccc"/><line x1="0" y1="${y(SALDO_MIN)}" x2="${W}" y2="${y(SALDO_MIN)}" stroke="#D64545" stroke-dasharray="4 4"/><text x="${W - 4}" y="${y(SALDO_MIN) - 4}" text-anchor="end" font-size="10" fill="#D64545">mínimo ${f0(SALDO_MIN)}</text>`;
  sem.forEach((s, i) => { const x = 8 + i * step, hi = s.ing / mx * (H / 2 - 10), he = s.egr / mx * (H / 2 - 10);
    svg += `<rect x="${x}" y="${H / 2 - hi}" width="${bw}" height="${hi}" fill="#2E9E5B" rx="2"/><rect x="${x + bw + 2}" y="${H / 2}" width="${bw}" height="${he}" fill="#D64545" rx="2"/><text x="${x + bw}" y="${H + 16}" text-anchor="middle" font-size="10" fill="#7F7F7F">${dmy(s.a).slice(0, 5)}</text>`; });
  svg += `<polyline points="${sem.map((s, i) => `${8 + i * step + bw},${y(s.fin)}`).join(" ")}" fill="none" stroke="#FE5000" stroke-width="3"/>` + sem.map((s, i) => `<circle cx="${8 + i * step + bw}" cy="${y(s.fin)}" r="4" fill="${s.fin < SALDO_MIN ? "#D64545" : "#FE5000"}"/>`).join("");
  const bajas = sem.filter(s => s.fin < SALDO_MIN);
  document.getElementById("tBody").innerHTML = `<div style="margin-bottom:10px">Escenario: ${["Base", "Clientes pagan 15 días tarde", "Sin obras nuevas"].map(e => `<button class="btn2" style="${e == fEsc ? "border-color:#FE5000;color:#FE5000" : ""}" onclick="fEsc='${e}';tesoreria()">${e}</button>`).join(" ")}</div>
  <div class="card" style="margin-bottom:14px"><h3>Flujo de caja proyectado · 13 semanas <small>caja operativa (sin detracciones) · saldo inicial ${f0(s0)}</small></h3>
   <svg viewBox="0 0 ${W} ${H + 24}" width="100%">${svg}</svg><p style="font-size:12px;color:#7F7F7F;margin:0">Verde: cobros esperados (90 %) · Rojo: pagos · Línea naranja: saldo proyectado · Punteada: saldo mínimo de seguridad</p>
   ${bajas.length ? `<p style="color:#D64545;margin:10px 0 0"><b>⚠ ${bajas.length} semana${bajas.length > 1 ? "s" : ""} bajo el mínimo</b> (primera: ${dmy(bajas[0].a)}, saldo ${f0(bajas[0].fin)}). Opciones: adelantar la facturación de hitos cumplidos, apurar la cobranza vencida, mover pagos no urgentes o activar una línea de crédito / factoring.</p>` : `<p style="color:#2E9E5B;margin:10px 0 0">✓ El saldo se mantiene sobre el mínimo en las 13 semanas.</p>`}</div>
  <div class="card"><table><tr><th>Semana</th><th class="r">Cobros</th><th class="r">Pagos</th><th class="r">Saldo final</th><th>Detalle</th></tr>
  ${sem.map(s => `<tr><td style="white-space:nowrap">${dmy(s.a)} – ${dmy(s.b)}</td><td class="r" style="color:#2E9E5B">${f0(s.ing)}</td><td class="r" style="color:#D64545">${f0(s.egr)}</td><td class="r"><b style="color:${s.fin < SALDO_MIN ? "#D64545" : "inherit"}">${f0(s.fin)}</b></td><td style="font-size:11px;color:#7F7F7F">${s.det.join(" · ")}</td></tr>`).join("")}</table>
  <p style="font-size:12px;color:#7F7F7F;margin:8px 0 0">Fuentes: facturas pendientes (o la fecha prometida en Cobranza), cuotas del plan de cobro por hito, valorizaciones, oportunidades del CRM ponderadas por probabilidad, OC por pagar según condición del proveedor, planilla de RR.HH. y gastos fijos de ejemplo.</p></div>`;
}

// ---------------- 2. Cobranza (antigüedad + gestión) ----------------
function tCobranza() {
  tAging(); const body = document.getElementById("tBody");
  const pend = DB.facts.filter(f => pendF(f) > .5 && f.estado != "Anulada").sort((a, b) => a.venc.localeCompare(b.venc));
  const ult = s => DB.gestCob.filter(g => g.serie == s).pop();
  const rompe = pend.filter(f => { const g = ult(f.serie); return g && g.prom && g.prom < HOY; });
  body.insertAdjacentHTML("afterbegin", rompe.length ? `<div class="card" style="border-left:4px solid #D64545;margin-bottom:14px"><b>${rompe.length} promesa${rompe.length > 1 ? "s" : ""} de pago incumplida${rompe.length > 1 ? "s" : ""}:</b> ${rompe.map(f => `${f.serie} (${cliOf(f.cli).razon})`).join(", ")}. Escalar a gerencia.</div>` : "");
  body.insertAdjacentHTML("beforeend", `<div class="card" style="margin-top:14px"><h3>Gestión de cobranza <small>qué se habló con cada cliente y qué prometió</small></h3>
  <table><tr><th>Factura</th><th>Cliente</th><th>Vence</th><th class="r">Saldo</th><th>Última gestión</th><th>Promesa</th><th></th></tr>
  ${pend.map(f => { const g = ult(f.serie), d = diasEntre(f.venc, HOY), roto = g && g.prom && g.prom < HOY;
    return `<tr><td><b>${f.serie}</b><br><span style="color:#7F7F7F">${f.obra}</span></td><td>${cliOf(f.cli).razon}</td><td>${dmy(f.venc)}<br>${d > 0 ? pill(d + " d vencida", d > 60 ? "t-b" : "t-w") : pill("al día", "t-ok")}</td><td class="r"><b>${f2(pendF(f))}</b></td>
     <td style="font-size:12px">${g ? `${dmy(g.f)} · ${g.medio}<br><span style="color:#7F7F7F">${g.nota}</span>` : `<span style="color:#7F7F7F">Sin gestiones</span>`}</td>
     <td>${g && g.prom ? `${dmy(g.prom)}<br>${f0(g.monto)} ${roto ? pill("incumplida", "t-b") : ""}` : "—"}</td>
     <td style="white-space:nowrap"><button class="btn2" onclick="recordar(${f.n})">Recordatorio</button> <button class="btn2" onclick="gestionar(${f.n})">+ Gestión</button></td></tr>`; }).join("") || `<tr><td colspan="7">Sin facturas pendientes</td></tr>`}</table>
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Las promesas de pago alimentan el flujo de caja. En la versión real el recordatorio sale solo por WhatsApp/correo 3 días antes y el día del vencimiento.</p></div>`);
}
function recordar(n) {
  const f = DB.facts.find(x => x.n == n), c = cliOf(f.cli), d = diasEntre(f.venc, HOY);
  const txt = `Hola${c.contacto ? " " + c.contacto.split(" ")[0] : ""}, le saluda Cobranzas de SG Creativa. Le recordamos que la factura ${f.serie} (${f.concepto}) por ${f2(pendF(f))} ${d > 0 ? `venció el ${dmy(f.venc)} (${d} días)` : `vence el ${dmy(f.venc)}`}. Puede abonar el ${f2(pendF(f) * .9)} en nuestra cuenta BCP 191-XXXXXXX-0-XX y la detracción de ${f2(f.total * .1)} en la cuenta del Banco de la Nación 00-XXX-XXXXXX. ¡Gracias!`;
  const m = modal(`<h3>Recordatorio · ${f.serie}</h3><p style="margin-top:0;color:#7F7F7F">${c.razon}${c.tel ? " · " + c.tel : ""}</p>
   <textarea class="f" id="rT" rows="7">${txt}</textarea>
   <p style="text-align:right;margin:14px 0 0"><button class="btn2" id="rC">Copiar texto</button> <button class="btn" id="rG">Marcar como enviado</button></p>
   <p style="font-size:12px;color:#7F7F7F;margin:6px 0 0">Demo: no se envía nada. Copia el texto a WhatsApp o correo.</p>`);
  m.querySelector("#rC").onclick = () => { navigator.clipboard && navigator.clipboard.writeText(m.querySelector("#rT").value); m.querySelector("#rC").textContent = "Copiado ✓"; };
  m.querySelector("#rG").onclick = () => { DB.gestCob.push({ serie: f.serie, f: HOY, medio: "WhatsApp", nota: "Recordatorio enviado", prom: "", monto: 0 }); save(); m.remove(); tesoreria(); };
}
function gestionar(n) {
  const f = DB.facts.find(x => x.n == n);
  const m = modal(`<h3>Gestión de cobranza · ${f.serie}</h3><p style="margin-top:0;color:#7F7F7F">${cliOf(f.cli).razon} · saldo ${f2(pendF(f))}</p>
   <div class="grid4" style="grid-template-columns:1fr 1fr"><div><label class="l">Medio</label><select class="f" id="gM"><option>Llamada</option><option>WhatsApp</option><option>Correo</option><option>Visita</option></select></div>
   <div><label class="l">Fecha</label><input class="f" type="date" id="gF" value="${HOY}"></div>
   <div style="grid-column:span 2"><label class="l">Qué dijo el cliente</label><input class="f" id="gN" placeholder="Ej. Pagará el viernes, falta conformidad de obra…"></div>
   <div><label class="l">Promete pagar el</label><input class="f" type="date" id="gP"></div><div><label class="l">Monto prometido</label><input class="f" type="number" id="gV" value="${pendF(f)}"></div></div>
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okG">Guardar</button></p>`);
  m.querySelector("#okG").onclick = () => { const v = s => m.querySelector(s).value; if (!v("#gN")) return alert("Anota qué se habló");
    DB.gestCob.push({ serie: f.serie, f: v("#gF"), medio: v("#gM"), nota: v("#gN"), prom: v("#gP"), monto: v("#gP") ? +v("#gV") : 0 }); save(); m.remove(); tesoreria(); };
}

// ---------------- 3. Conciliación bancaria ----------------
let cBanco = "BCP";
function autoConc() {
  idsMov(); let k = 0; const usados = new Set(DB.extracto.filter(x => x.mov).map(x => x.mov));
  DB.extracto.filter(x => !x.ok).forEach(x => { const m = DB.movb.find(m => !usados.has(m.id) && m.banco == x.banco && Math.abs((m.tipo == "Ingreso" ? m.monto : -m.monto) - x.monto) < .01 && Math.abs(diasEntre(m.f, x.f)) <= 3);
    if (m) { x.mov = m.id; x.ok = true; usados.add(m.id); k++; } });
  save(); return k;
}
function tConc() {
  const E = DB.extracto.filter(x => x.banco == cBanco).sort((a, b) => a.f.localeCompare(b.f)), usados = new Set(DB.extracto.map(x => x.mov));
  const transito = DB.movb.filter(m => m.banco == cBanco && m.f >= "2026-12-01" && !usados.has(m.id));
  const sExt = E.reduce((a, x) => a + x.monto, 0), ok = E.filter(x => x.ok).length;
  document.getElementById("tBody").innerHTML = `<div style="margin-bottom:10px;display:flex;gap:6px;flex-wrap:wrap;align-items:center">${DB.bancos.filter(b => b.id != "CAJA").map(b => `<button class="btn2" style="${b.id == cBanco ? "border-color:#FE5000;color:#FE5000" : ""}" onclick="cBanco='${b.id}';tConc()">${b.nombre}</button>`).join("")}
   <span style="flex:1"></span><label class="btn2" style="cursor:pointer">Subir extracto (CSV)<input type="file" accept=".csv,.txt" style="display:none" onchange="subirExt(this)"></label> <button class="btn" onclick="alert(autoConc() + ' movimiento(s) emparejado(s)');tConc()">Conciliar automático</button></div>
  <div class="kpis"><div class="card kpi"><div class="l">Líneas del extracto (dic)</div><div class="v">${E.length}</div><span style="font-size:12px;color:#7F7F7F">${ok} conciliadas</span></div>
   <div class="card kpi"><div class="l">Sin identificar en el banco</div><div class="v" style="color:${E.length - ok ? "#D64545" : "#2E9E5B"}">${E.length - ok}</div></div>
   <div class="card kpi"><div class="l">En el ERP pero no en el banco</div><div class="v">${transito.length}</div><span style="font-size:12px;color:#7F7F7F">en tránsito</span></div>
   <div class="card kpi"><div class="l">Avance</div><div class="v">${E.length ? Math.round(ok / E.length * 100) : 100}%</div><div class="bar"><i style="width:${E.length ? ok / E.length * 100 : 100}%"></i></div></div></div>
  <div class="card" style="margin-bottom:14px"><h3>Extracto del banco <small>neto del mes ${f2(sExt)}</small></h3><table><tr><th>Fecha</th><th>Descripción del banco</th><th class="r">Monto</th><th>Movimiento en el ERP</th><th></th></tr>
  ${E.map(x => { const m = DB.movb.find(m => m.id == x.mov); return `<tr><td>${dmy(x.f)}</td><td>${x.desc}</td><td class="r" style="color:${x.monto < 0 ? "#D64545" : "#2E9E5B"}">${f2(x.monto)}</td>
   <td>${x.ok ? pill("✓ conciliado", "t-ok") + (m ? `<br><span style="font-size:12px;color:#7F7F7F">${m.concepto}</span>` : "") : pill("sin identificar", "t-b")}</td>
   <td style="white-space:nowrap">${x.ok ? `<button class="btn2" onclick="desConc('${x.id}')">Deshacer</button>` : `<button class="btn2" onclick="regExt('${x.id}')">${x.monto > 0 ? "Aplicar a factura" : "Registrar gasto"}</button>`}</td></tr>`; }).join("") || `<tr><td colspan="5">Sin extracto para esta cuenta. Sube el CSV del banco.</td></tr>`}</table></div>
  <div class="card"><h3>Registrado en el ERP pero aún no aparece en el banco</h3><table><tr><th>Fecha</th><th>Concepto</th><th class="r">Monto</th></tr>
  ${transito.map(m => `<tr><td>${dmy(m.f)}</td><td>${m.concepto}</td><td class="r">${f2(m.tipo == "Ingreso" ? m.monto : -m.monto)}</td></tr>`).join("") || `<tr><td colspan="3">Nada pendiente ✓</td></tr>`}</table>
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Formato del CSV: fecha (AAAA-MM-DD o DD/MM/AAAA), descripción, monto (negativo = cargo). Es el formato que exporta la banca por internet del BCP/BBVA después de quitar las columnas extra.</p></div>`;
}
function subirExt(inp) {
  const fr = new FileReader(); fr.onload = () => { let k = 0;
    fr.result.split(/\r?\n/).forEach(l => { const c = l.split(/[;,]/); if (c.length < 3) return; let f = c[0].trim(); const mo = +c[c.length - 1].replace(/[^\d.-]/g, "");
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(f)) f = f.split("/").reverse().join("-"); if (!/^\d{4}-\d{2}-\d{2}$/.test(f) || !mo) return;
      DB.extracto.push({ id: "E" + Math.random().toString(36).slice(2, 8), f, banco: cBanco, desc: c.slice(1, -1).join(" ").trim().toUpperCase(), monto: mo, mov: null, ok: false }); k++; });
    save(); alert(`${k} línea(s) importadas. Se conciliaron ${autoConc()} automáticamente.`); tConc(); };
  fr.readAsText(inp.files[0]);
}
function desConc(id) { const x = DB.extracto.find(e => e.id == id); x.ok = false; x.mov = null; save(); tConc(); }
function regExt(id) {
  const x = DB.extracto.find(e => e.id == id);
  if (x.monto < 0) { const m = modal(`<h3>Registrar cargo del banco</h3><p style="margin-top:0;color:#7F7F7F">${dmy(x.f)} · ${x.desc} · ${f2(-x.monto)}</p>
     <label class="l">Concepto</label><select class="f" id="xC"><option>Comisiones y gastos bancarios</option><option>ITF</option><option>Pago a proveedor</option><option>Otro gasto</option></select>
     <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okX">Registrar y conciliar</button></p>`);
    m.querySelector("#okX").onclick = () => { const mv = mb(x.f, x.banco, "Egreso", m.querySelector("#xC").value + " · " + x.desc, "Extracto", -x.monto); DB.movb.push(mv); idsMov(); x.mov = mv.id; x.ok = true; save(); m.remove(); tesoreria(); }; return; }
  const pend = DB.facts.filter(f => pendF(f) > .5 && f.estado != "Anulada"), sug = pend.slice().sort((a, b) => Math.abs(pendF(a) * .9 - x.monto) - Math.abs(pendF(b) * .9 - x.monto));
  const m = modal(`<h3>Abono sin identificar</h3><p style="margin-top:0;color:#7F7F7F">${dmy(x.f)} · ${x.desc} · ${f2(x.monto)}</p>
   <label class="l">Aplicar a la factura</label><select class="f" id="xF">${sug.map(f => `<option value="${f.n}">${f.serie} · ${cliOf(f.cli).razon} · saldo ${f2(pendF(f))}</option>`).join("")}<option value="otro">Otro ingreso (no es cobro de factura)</option></select>
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okX">Aplicar y conciliar</button></p>`);
  m.querySelector("#okX").onclick = () => { const v = m.querySelector("#xF").value, f = DB.facts.find(z => z.n == v);
    if (f && x.monto > pendF(f) + .5) return alert("El abono supera el saldo de esa factura");
    const mv = mb(x.f, x.banco, "Ingreso", f ? `Cobro ${f.serie} · ${cliOf(f.cli).razon}` : "Otro ingreso · " + x.desc, f ? f.serie : "Extracto", x.monto);
    DB.movb.push(mv); idsMov(); if (f) f.cobrado = r2(f.cobrado + x.monto); x.mov = mv.id; x.ok = true; save(); m.remove(); tesoreria(); };
}

// ---------------- 4. Detracciones ----------------
const detDep = f => r2(DB.movb.filter(m => m.banco == "BN" && m.tipo == "Ingreso" && m.ref == f.serie).reduce((a, m) => a + m.monto, 0)) || (pendF(f) <= .5 ? r2(f.total * f.det / 100) : 0);
function tDet() {
  const F = DB.facts.filter(f => f.estado != "Anulada").sort((a, b) => b.n - a.n);
  const rows = F.map(f => { const esp = r2(f.total * f.det / 100), dep = detDep(f), neto = r2(f.cobrado - dep), c = DB.constDet[f.serie];
    const est = dep >= esp - .5 ? (c ? ["Depositada", "t-ok"] : ["Falta constancia", "t-w"]) : neto > 0 ? ["Cliente pagó sin detraer", "t-b"] : ["Pendiente", "t-n"];
    return { f, esp, dep, c, est }; });
  const alertas = rows.filter(r => r.est[1] == "t-b" || r.est[1] == "t-w"), BN = saldoBanco("BN");
  const pagosImp = DB.movb.filter(m => m.banco == "BN" && m.tipo == "Egreso");
  document.getElementById("tBody").innerHTML = `<div class="kpis"><div class="card kpi"><div class="l">Saldo cuenta de detracciones</div><div class="v">${f0(BN)}</div><span style="font-size:12px;color:#7F7F7F">solo para pagar impuestos</span></div>
   <div class="card kpi"><div class="l">Detracciones por recibir</div><div class="v">${f0(rows.filter(r => r.est[0] == "Pendiente").reduce((a, r) => a + r.esp - r.dep, 0))}</div></div>
   <div class="card kpi"><div class="l">Alertas</div><div class="v" style="color:${alertas.length ? "#D64545" : "#2E9E5B"}">${alertas.length}</div><span style="font-size:12px;color:#7F7F7F">sin constancia o sin detraer</span></div>
   <div class="card kpi"><div class="l">Impuestos pagados con detracciones</div><div class="v">${f0(pagosImp.reduce((a, m) => a + m.monto, 0))}</div></div></div>
  <div class="card" style="margin-bottom:14px"><h3>Detracciones por factura</h3><table><tr><th>Factura</th><th>Cliente</th><th class="r">Total</th><th class="r">Detracción 10%</th><th class="r">Depositada</th><th>Constancia</th><th>Estado</th><th></th></tr>
  ${rows.map(r => `<tr><td><b>${r.f.serie}</b></td><td>${cliOf(r.f.cli).razon}</td><td class="r">${f2(r.f.total)}</td><td class="r">${f2(r.esp)}</td><td class="r">${f2(r.dep)}</td>
   <td>${r.c ? `${r.c.num}<br><span style="font-size:12px;color:#7F7F7F">${dmy(r.c.f)}</span>` : "—"}</td><td>${pill(...r.est)}</td>
   <td>${r.dep > 0 && !r.c ? `<button class="btn2" onclick="constancia(${r.f.n})">Registrar constancia</button>` : ""}</td></tr>`).join("")}</table>
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Si el cliente paga el 100 % sin depositar la detracción, SG Creativa debe depositarla (o el cliente rectificar) para no perder el crédito fiscal ni arriesgar el ingreso como recaudación de su cuenta. Confirmar el procedimiento con el contador.</p></div>
  <div class="card"><h3>Uso del saldo <small>pagos de impuestos con la cuenta del Banco de la Nación</small></h3><table><tr><th>Fecha</th><th>Concepto</th><th class="r">Monto</th></tr>
  ${pagosImp.map(m => `<tr><td>${dmy(m.f)}</td><td>${m.concepto}</td><td class="r">${f2(m.monto)}</td></tr>`).join("") || `<tr><td colspan="3">Sin pagos</td></tr>`}</table>
  <p style="margin:12px 0 0"><button class="btn2" onclick="pagarImpDet()">Pagar impuesto con detracciones</button> <button class="btn2" onclick="alert('Demo: si el saldo acumulado excede lo que se usará en impuestos durante 4 meses, se puede pedir a SUNAT la liberación de fondos (Formulario 1697). Confirmar requisitos con el contador.')">¿Y si sobra saldo?</button></p></div>`;
}
function constancia(n) {
  const f = DB.facts.find(x => x.n == n), num = prompt(`N° de constancia de depósito de detracción de ${f.serie}:`, "0098" + String(Math.floor(Math.random() * 1e6)).padStart(6, "0"));
  if (!num) return; DB.constDet[f.serie] = { num, f: HOY }; save(); tesoreria();
}
function pagarImpDet() {
  const BN = saldoBanco("BN"), m = modal(`<h3>Pagar impuestos con la cuenta de detracciones</h3><p style="margin-top:0;color:#7F7F7F">Saldo disponible ${f2(BN)}</p>
   <div class="grid4" style="grid-template-columns:1fr 1fr"><div><label class="l">Concepto</label><select class="f" id="iC"><option>IGV noviembre (PDT 621)</option><option>Renta 3ra pago a cuenta noviembre</option><option>EsSalud planilla noviembre</option><option>ONP planilla noviembre</option></select></div>
   <div><label class="l">Monto</label><input class="f" type="number" id="iM" value="${Math.min(3200, BN)}"></div></div>
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okI">Registrar pago</button></p>`);
  m.querySelector("#okI").onclick = () => { const v = +m.querySelector("#iM").value; if (!v) return; if (v > BN) return alert("No alcanza el saldo de detracciones; el resto se paga desde la cuenta operativa.");
    DB.movb.push(mb(HOY, "BN", "Egreso", "Pago " + m.querySelector("#iC").value, "SUNAT", v)); idsMov(); save(); m.remove(); tesoreria(); };
}

// ---------------- 5. Programación de pagos a proveedores ----------------
function tPagos() {
  const L = ocPagables().map(o => ({ o, v: venceOC(o), s: saldoOC(o) })).sort((a, b) => a.v.localeCompare(b.v)), finSem = addDias(HOY, 6);
  const P = DB.propPago, oper = DB.bancos.filter(b => b.id != "BN").reduce((a, b) => a + saldoBanco(b.id), 0);
  const enP = num => P && P.items.includes(num), totP = P ? L.filter(x => enP(x.o.num)).reduce((a, x) => a + x.s, 0) : 0;
  const tramo = v => v < HOY ? ["Vencido", "t-b"] : v <= finSem ? ["Esta semana", "t-w"] : v <= addDias(HOY, 13) ? ["Próxima semana", "t-n"] : ["Más adelante", "t-n"];
  const sum = t => L.filter(x => tramo(x.v)[0] == t).reduce((a, x) => a + x.s, 0);
  document.getElementById("tBody").innerHTML = `<div class="kpis">${["Vencido", "Esta semana", "Próxima semana", "Más adelante"].map(t => `<div class="card kpi"><div class="l">${t}</div><div class="v" style="color:${t == "Vencido" && sum(t) ? "#D64545" : "inherit"}">${f0(sum(t))}</div></div>`).join("")}</div>
  <div class="card" style="margin-bottom:14px"><h3>Propuesta de pago de la semana ${P ? pill(P.estado, P.estado == "Aprobada" ? "t-ok" : P.estado == "Pagada" ? "t-n" : "t-w") : ""}</h3>
   ${!P || P.estado == "Pagada" ? `<p style="margin:0">Marca las OC que pagarás esta semana o <button class="btn2" onclick="proponerPago()">Proponer automáticamente</button> (vencidas y de esta semana, mientras la caja quede sobre ${f0(SALDO_MIN)}).</p>`
    : `<p style="margin:0">${P.items.length} pago(s) por <b>${f2(totP)}</b> · caja operativa ${f0(oper)} → queda <b style="color:${oper - totP < SALDO_MIN ? "#D64545" : "#2E9E5B"}">${f0(oper - totP)}</b>
       ${P.estado == "Borrador" ? ` <button class="btn" onclick="aprobarProp()">Aprobar (gerencia)</button>` : ` <button class="btn" onclick="ejecutarProp()">Ejecutar pagos desde BCP</button>`} <button class="btn2" onclick="DB.propPago=null;save();tesoreria()">Descartar</button></p>`}</div>
  <div class="card"><table><tr><th></th><th>OC / OS</th><th>Proveedor</th><th>Condición</th><th>Vence</th><th class="r">Saldo</th><th>Cuenta del proveedor</th><th></th></tr>
  ${L.map(x => { const [t, c] = tramo(x.v), lock = P && P.estado != "Borrador" && P.estado != "Pagada";
    return `<tr><td><input type="checkbox" ${enP(x.o.num) ? "checked" : ""} ${lock ? "disabled" : ""} onchange="togProp(${x.o.num},this.checked)"></td><td><a href="#" onclick="editOC(${x.o.num});return false">${ocNum(x.o)}</a><br><span style="color:#7F7F7F">${x.o.dest}</span></td>
     <td>${prov(x.o.prov).razon}</td><td>${prov(x.o.prov).cond}</td><td>${dmy(x.v)}<br>${pill(t, c)}</td><td class="r"><b>${f2(x.s)}</b></td><td style="font-size:12px">${prov(x.o.prov).banco || "—"}</td>
     <td><button class="btn2" onclick="pagarOC(${x.o.num})">Pagar ya</button></td></tr>`; }).join("") || `<tr><td colspan="8">No hay pagos pendientes ✓</td></tr>`}</table>
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Flujo: tesorería arma la propuesta → gerencia la aprueba → se ejecuta. En la versión real se genera el archivo de pagos masivos del BCP (Telecrédito) para subirlo al banco.</p></div>`;
}
function togProp(num, on) { if (!DB.propPago || DB.propPago.estado == "Pagada") DB.propPago = { f: HOY, estado: "Borrador", items: [] };
  const P = DB.propPago; P.items = on ? [...new Set([...P.items, num])] : P.items.filter(x => x != num); if (!P.items.length) DB.propPago = null; save(); tesoreria(); }
function proponerPago() {
  let caja = DB.bancos.filter(b => b.id != "BN").reduce((a, b) => a + saldoBanco(b.id), 0); const items = [];
  ocPagables().map(o => ({ o, v: venceOC(o), s: saldoOC(o) })).filter(x => x.v <= addDias(HOY, 6)).sort((a, b) => a.v.localeCompare(b.v)).forEach(x => { if (caja - x.s >= SALDO_MIN) { items.push(x.o.num); caja -= x.s; } });
  if (!items.length) return alert("No hay pagos que venzan esta semana o la caja no alcanza sobre el mínimo.");
  DB.propPago = { f: HOY, estado: "Borrador", items }; save(); tesoreria();
}
function aprobarProp() { DB.propPago.estado = "Aprobada"; DB.propPago.aprob = { f: HOY, por: "Gerencia general" }; save(); tesoreria(); }
function ejecutarProp() {
  const P = DB.propPago, L = P.items.map(n => DB.ocs.find(o => o.num == n)).filter(o => o && saldoOC(o) > .5), tot = L.reduce((a, o) => a + saldoOC(o), 0);
  if (tot > saldoBanco("BCP")) return alert(`El BCP no alcanza (${f0(saldoBanco("BCP"))}). Transfiere desde BBVA o reduce la propuesta.`);
  L.forEach(o => { const v = saldoOC(o); o.pagado = r2(o.pagado + v); DB.movb.push(mb(HOY, "BCP", "Egreso", `Pago ${ocNum(o)} · ${prov(o.prov).razon}`, "OC " + o.num, v)); });
  idsMov(); P.estado = "Pagada"; save(); alert(`${L.length} pago(s) registrados por ${f2(tot)}. Demo: en la versión real se descarga el archivo Telecrédito.`); tesoreria();
}
