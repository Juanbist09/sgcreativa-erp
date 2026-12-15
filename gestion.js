// ===== Gestión: Reportes, Configuración e Inicio con datos de la demo =====
const SECCIONES = ["Inicio", "CRM", "Ventas", "Proyectos", "Compras", "Inventario", "Producción", "Tesorería", "Contabilidad", "Activo fijo", "Gerencia financiera", "RR.HH.", "Reportes", "Configuración"];
const ROLES = {
  "Gerencia General": { ini: "GG", sec: SECCIONES },
  "Comercial": { ini: "CO", sec: ["Inicio", "CRM", "Ventas", "Proyectos", "Reportes"] },
  "Jefe de proyectos": { ini: "JP", sec: ["Inicio", "Ventas", "Proyectos", "Compras", "Inventario", "Producción", "RR.HH.", "Reportes"] },
  "Logística": { ini: "LO", sec: ["Inicio", "Compras", "Inventario", "Producción"] },
  "Administración y contabilidad": { ini: "AD", sec: ["Inicio", "Ventas", "Compras", "Tesorería", "Contabilidad", "Activo fijo", "Gerencia financiera", "RR.HH.", "Reportes"] },
  "Jefe de taller": { ini: "JT", sec: ["Inicio", "Inventario", "Producción", "RR.HH."] }
};
if (!DB.cfg) {
  DB.cfg = { razon: EMP.razon, ruc: EMP.ruc, dir: EMP.dir, tel: EMP.tel, web: EMP.web, correo: EMP.correo,
    meta: 30, aprob: 5000, tarifa: 15.5, det: 10, vig: 15, rol: "Gerencia General",
    usuarios: [["Gerencia General", "Gerente General", "gerencia@"], ["Comercial", "Ejecutivo comercial", "ventas@"], ["Jefe de proyectos", "Jefe de proyectos", "proyectos@"], ["Logística", "Asistente de logística", "logistica@"], ["Administración y contabilidad", "Asistente administrativa", "administracion@"], ["Jefe de taller", "Jefe de taller", "taller@"]]
      .map(([rol, nom, mail], i) => ({ id: i + 1, rol, nom, mail: mail + EMP.correo.split("@")[1], activo: true })) };
  save();
}
function aplicaCfg() { META = +DB.cfg.meta; APROB_MAX = +DB.cfg.aprob; TARIFA_HORA = +DB.cfg.tarifa; }
function aplicaRol() {
  const r = ROLES[DB.cfg.rol], u = document.querySelector("header .u");
  u.innerHTML = `<div style="text-align:right"><b>${DB.cfg.rol}</b><br><span style="color:#7F7F7F">${DB.cfg.razon}</span></div><div class="av">${r.ini}</div>`;
  document.querySelectorAll("aside nav a").forEach(a => { const n = SECCIONES.find(s => a.textContent.replace(/^\d+/, "").trim() == s); a.style.display = r.sec.includes(n) ? "" : "none"; });
  document.querySelectorAll("aside .grp").forEach(g => { let x = g.nextElementSibling, vis = false; while (x && x.tagName == "A") { if (x.style.display != "none") vis = true; x = x.nextElementSibling; } g.style.display = vis ? "" : "none"; });
}
aplicaCfg();

// ============================ INICIO con datos reales de la demo ============================
const HIST = { "2026-07": 182000, "2026-08": 214000, "2026-09": 196000 }; // ventas históricas importadas (antes del ERP)
inicio = function () {
  setMenu("Inicio");
  const mesAct = HOY.slice(0, 7), meses = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
  const vMes = m => (HIST[m] || 0) + DB.facts.filter(f => f.fecha.startsWith(m) && f.estado != "Anulada").reduce((s, f) => s + f.base, 0);
  const vNow = vMes(mesAct), vPrev = vMes("2026-11");
  const act = DB.obras.filter(o => o.etapa != "Entregada"), margenes = act.map(o => (o.venta - Math.max(sumO(o.ppto), sumO(real(o)))) / o.venta * 100), mProm = margenes.reduce((a, b) => a + b, 0) / (margenes.length || 1);
  const pend = DB.facts.filter(f => pendF(f) > .5 && f.estado != "Anulada"), porCob = pend.reduce((s, f) => s + pendF(f), 0), venc = pend.filter(f => f.venc < HOY);
  const bancos = DB.bancos.reduce((s, b) => s + saldoBanco(b.id), 0);
  const mx = Math.max(...meses.map(vMes)) * 1.15 || 1, W = 560, Hh = 190; let bars = "";
  meses.forEach((m, k) => { const v = vMes(m), h = v / mx * Hh, x = 30 + k * 88;
    bars += `<rect x="${x}" y="${Hh - h + 10}" width="46" height="${h}" rx="4" fill="${m == mesAct ? "#FFB48A" : HIST[m] ? "#C9C9C6" : "#FE5000"}"/><text x="${x + 23}" y="${Hh - h + 4}" text-anchor="middle" font-size="11" fill="#454142">${Math.round(v / 1000)}k</text><text x="${x + 23}" y="${Hh + 28}" text-anchor="middle" font-size="12" fill="#7F7F7F">${new Date(m + "-15").toLocaleDateString("es-PE", { month: "short" })}</text>`; });
  const et = ["Prospecto", "Cotizado", "Negociación", "Ganado"], cnt = e => DB.ops.filter(o => o.etapa == e).length, mxF = Math.max(...et.map(cnt), 1);
  const gan = cnt("Ganado"), cer = gan + cnt("Perdido");
  const tr = act.map(o => { const [cl, tx] = estadoOb(o); return `<tr class="click" onclick="setMenu('Proyectos');obra('${o.cod}')"><td><b>${o.cod}</b><br><span style="color:#7F7F7F">${o.nombre} · ${(cliOf(o.cli).razon || "").split(" ")[0]} ${(cliOf(o.cli).razon || "").split(" ")[1] || ""}</span></td><td>${o.etapa}</td><td style="width:120px"><div class="bar"><i style="width:${o.avance}%"></i></div><small>${o.avance}%</small></td><td class="r">${f0(sumO(o.ppto))}</td><td class="r">${f0(sumO(real(o)))}</td><td><span class="tag ${cl}">${tx}</span></td></tr>`; }).join("");
  // alertas reales
  const A = [];
  act.filter(o => estadoOb(o)[1] == "Sobrecosto").forEach(o => A.push(["#D64545", `${o.cod} supera su presupuesto`, `Gasto ${f0(sumO(real(o)))} sobre ${f0(sumO(o.ppto))}`, `setMenu('Proyectos');obra('${o.cod}')`]));
  if (venc.length) A.push(["#D64545", `${venc.length} factura${venc.length > 1 ? "s" : ""} vencida${venc.length > 1 ? "s" : ""}`, `Total ${f0(venc.reduce((s, f) => s + pendF(f), 0))} · más antigua ${Math.max(...venc.map(f => diasEntre(f.venc, HOY)))} días`, `setMenu('Tesorería');tTab='Antigüedad';tesoreria()`]);
  const pa = DB.ocs.filter(o => o.estado == "Por aprobar"); if (pa.length) A.push(["#E0A800", `${pa.length} OC esperan aprobación`, pa.map(ocNum).join(" y "), `setMenu('Compras');cFil='Por aprobar';cTab='Órdenes';compras()`]);
  const sctr = DB.pers.filter(t => t.activo && necesitaSCTR(t) && t.sctr && venceEn(t.sctr) <= 15); if (sctr.length) A.push(["#FE5000", `SCTR de ${sctr.length} trabajadores vence el ${dmy(sctr.map(t => t.sctr).sort()[0])}`, "Renovar antes de enviarlos a obra", `setMenu('RR.HH.');hTab='Seguridad (SST)';rrhh()`]);
  const atr = DB.ots.filter(o => o.est != "Listo" && o.req < HOY); if (atr.length) A.push(["#E0A800", `${atr.length} OT atrasadas en taller`, atr.map(otNum).join(", "), `setMenu('Producción');produccion()`]);
  const cotP = DB.cots.filter(c => c.estado == "Enviada").sort((a, b) => b.num - a.num);
  // flujo 4 semanas
  const sem = [0, 1, 2, 3].map(i => ({ a: addDias(HOY, i * 7), b: addDias(HOY, i * 7 + 6), c: 0, p: 0 }));
  pend.forEach(f => { const d = f.venc < HOY ? HOY : f.venc, s = sem.find(s => d >= s.a && d <= s.b); if (s) s.c += pendF(f) * (1 - f.det / 100); });
  DB.ocs.filter(o => ["Aprobada", "Recibida parcial", "Recibida"].includes(o.estado) && ocTot(o).total - o.pagado > .5).forEach(o => { const d = (/(\d+) días/.exec(prov(o.prov).cond) || [0, 0])[1], f = addDias(o.entrega || HOY, +d), s = sem.find(s => f >= s.a && f <= s.b); if (s) s.p += ocTot(o).total - o.pagado; });
  [[1, 21800], [3, 23500]].forEach(([i, v]) => sem[i].p += v);
  let saldo = DB.bancos.filter(b => b.id != "BN").reduce((s, b) => s + saldoBanco(b.id), 0);
  const delta = vPrev ? (vNow - vPrev) / vPrev * 100 : 0;
  $v().innerHTML = `
  <div class="top"><div><h1>Buenos días 👋</h1><p>Resumen de la empresa al ${new Date(HOY + "T12:00").toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" })} · datos de la demo en vivo</p></div>
   <div>${ROLES[DB.cfg.rol].sec.includes("Ventas") ? `<button class="btn" onclick="irVentas(true)">+ Nueva cotización</button>` : ""}</div></div>
  <div class="kpis">
   <div class="card kpi"><div class="l">Facturado en el mes</div><div class="v">${f0(vNow)}</div><span class="${delta >= 0 ? "up" : "dn"}">${delta >= 0 ? "▲" : "▼"} ${Math.abs(delta).toFixed(0)}% vs. noviembre · mes en curso</span></div>
   <div class="card kpi"><div class="l">Margen proyectado de obras activas</div><div class="v" style="color:${mProm >= META ? "#2E9E5B" : mProm >= 20 ? "#9a7400" : "#D64545"}">${mProm.toFixed(1)}%</div><span style="font-size:12px;color:#7F7F7F">meta ${META}%</span></div>
   <div class="card kpi"><div class="l">Por cobrar</div><div class="v">${f0(porCob)}</div><span class="dn">${f0(venc.reduce((s, f) => s + pendF(f), 0))} vencido</span></div>
   <div class="card kpi"><div class="l">Saldo en bancos</div><div class="v">${f0(bancos)}</div><span class="up">BCP · BBVA · B. Nación · caja</span></div></div>
  <div class="row r21">
   <div class="card"><h3>Ventas facturadas (miles de S/) <small>gris: histórico importado · claro: mes en curso</small></h3><svg viewBox="0 0 ${W} ${Hh + 40}" width="100%">${bars}</svg></div>
   <div class="card"><h3>Embudo comercial <small><a href="#" onclick="setMenu('CRM');crm();return false">ver CRM</a></small></h3><div class="funnel">
    ${et.map(e => `<div><span>${e}</span><em style="width:${Math.max(12, cnt(e) / mxF * 100)}%${e == "Ganado" ? ";background:#2E9E5B" : ""}">${cnt(e)} · ${f0(DB.ops.filter(o => o.etapa == e).reduce((s, o) => s + o.monto, 0))}</em></div>`).join("")}</div>
    <p style="color:#7F7F7F;font-size:12px;margin:12px 0 0">Tasa de cierre: <b style="color:#454142">${cer ? Math.round(gan / cer * 100) : 0}%</b> · Cotizaciones esperando respuesta: <b style="color:#454142">${cotP.length}</b></p></div></div>
  <div class="row r21">
   <div class="card"><h3>Obras activas · presupuesto vs. gasto real <small>${act.length} obras</small></h3><table><tr><th>Obra</th><th>Etapa</th><th>Avance</th><th class="r">Presupuesto</th><th class="r">Gastado</th><th>Estado</th></tr>${tr}</table></div>
   <div class="card"><h3>Alertas <small>${A.length}</small></h3>${A.map(([c, t, d, go], k) => `<div class="alert click" style="cursor:pointer;${k == A.length - 1 ? "border:0" : ""}" onclick="${go}"><span class="dot" style="background:${c}"></span><div><b>${t}</b>${d}</div></div>`).join("") || "<p>Sin alertas ✔</p>"}</div></div>
  <div class="row r11">
   <div class="card"><h3>Cotizaciones pendientes <small>esperando respuesta del cliente</small></h3><table><tr><th>N°</th><th>Cliente</th><th class="r">Total</th><th>Días</th></tr>
    ${cotP.map(c => { const d = diasEntre(c.fecha, HOY); return `<tr class="click" onclick="setMenu('Ventas');editar(${c.num})"><td>${numTxt(c)}</td><td>${cliOf(c.cli).razon}</td><td class="r">${f0(calc(c).total)}</td><td><span class="tag ${d >= 5 ? "t-w" : "t-n"}">${d}</span></td></tr>`; }).join("") || "<tr><td>Ninguna</td></tr>"}</table></div>
   <div class="card"><h3>Flujo de caja próximas 4 semanas <small><a href="#" onclick="setMenu('Tesorería');tTab='Flujo de caja';tesoreria();return false">ver 8 semanas</a></small></h3><table><tr><th>Semana</th><th class="r">Cobros</th><th class="r">Pagos</th><th class="r">Saldo proyectado</th></tr>
    ${sem.map(s => { saldo += s.c - s.p; return `<tr><td>${dmy(s.a).slice(0, 5)} – ${dmy(s.b).slice(0, 5)}</td><td class="r" style="color:#2E9E5B">${f0(s.c)}</td><td class="r" style="color:#D64545">${f0(s.p)}</td><td class="r"><b style="color:${saldo < 0 ? "#D64545" : "inherit"}">${f0(saldo)}</b></td></tr>`; }).join("")}</table>
    <p style="color:#7F7F7F;font-size:12px;margin:10px 0 0">Cobros netos de detracción (va a Banco de la Nación). Sin cuenta de detracciones en el saldo.</p></div></div>`;
};

// ============================ REPORTES ============================
const REPS = {
  "Rentabilidad por obra": () => ({ cols: ["Obra", "Cliente", "Etapa", "Venta", "Costo presup.", "Costo real", "Desviación", "Margen previsto %", "Margen proyectado %"], num: [3, 4, 5, 6, 7, 8],
    rows: DB.obras.map(o => { const p = sumO(o.ppto), r = sumO(real(o)), pr = Math.max(p, r); return [o.cod + " " + o.nombre, cliOf(o.cli).razon, o.etapa, o.venta, p, r, r2(r - p), r2((o.venta - p) / o.venta * 100), r2((o.venta - pr) / o.venta * 100)]; }), graf: [0, 8, "%"] }),
  "Ventas y cobranza por cliente": () => ({ cols: ["Cliente", "Facturas", "Facturado (inc. IGV)", "Cobrado", "Pendiente", "Vencido"], num: [1, 2, 3, 4, 5],
    rows: DB.clientes.map(c => { const F = DB.facts.filter(f => f.cli == c.id && f.estado != "Anulada"); return [c.razon, F.length, r2(F.reduce((s, f) => s + f.total, 0)), r2(F.reduce((s, f) => s + f.cobrado, 0)), r2(F.reduce((s, f) => s + pendF(f), 0)), r2(F.filter(f => f.venc < HOY).reduce((s, f) => s + pendF(f), 0))]; }).filter(r => r[1]).sort((a, b) => b[2] - a[2]), graf: [0, 2, "S/"] }),
  "Cotizaciones y motivos de pérdida": () => { const est = ["Borrador", "Enviada", "Aprobada", "Perdida"];
    return { cols: ["Estado / motivo", "Cantidad", "Monto (inc. IGV)", "Margen promedio %"], num: [1, 2, 3],
      rows: [...est.map(e => { const C = DB.cots.filter(c => c.estado == e); return [e, C.length, r2(C.reduce((s, c) => s + calc(c).total, 0)), C.length ? r2(C.reduce((s, c) => s + calc(c).margen, 0) / C.length) : 0]; }),
        ...[...new Set(DB.ops.filter(o => o.motivo).map(o => o.motivo))].map(m => { const O = DB.ops.filter(o => o.motivo == m); return ["Perdida por: " + m, O.length, O.reduce((s, o) => s + o.monto, 0), 0]; })], graf: [0, 2, "S/"] }; },
  "Compras por proveedor": () => ({ cols: ["Proveedor", "Rubro", "Órdenes", "Comprado (inc. IGV)", "Pagado", "Saldo", "Calificación"], num: [2, 3, 4, 5, 6],
    rows: DB.provs.map(p => { const O = DB.ocs.filter(o => o.prov == p.id && !["Anulada", "Rechazada", "Borrador"].includes(o.estado)); return [p.razon, p.rubro, O.length, r2(O.reduce((s, o) => s + ocTot(o).total, 0)), r2(O.reduce((s, o) => s + o.pagado, 0)), r2(O.reduce((s, o) => s + ocTot(o).total - o.pagado, 0)), p.calif]; }).sort((a, b) => b[3] - a[3]), graf: [0, 3, "S/"] }),
  "Horas por obra y trabajador": () => { const k = {}; DB.tareo.forEach(x => { const id = x.o + "|" + x.t; k[id] = (k[id] || 0) + x.h; });
    return { cols: ["Obra", "Trabajador", "Cargo", "Horas", "Costo"], num: [3, 4], rows: Object.entries(k).map(([id, h]) => { const [o, t] = id.split("|"), w = per(t); return [o, w.nom, w.cargo, h, r2(h * costoHora(w))]; }).sort((a, b) => a[0].localeCompare(b[0]) || b[3] - a[3]), graf: null }; },
  "Valorización de inventario": () => ({ cols: ["Material", "Categoría", "Stock", "Unidad", "Costo promedio", "Valor"], num: [2, 4, 5],
    rows: DB.inv.map(i => [i.d, i.cat, i.stock, i.u, i.costo, r2(i.stock * i.costo)]).sort((a, b) => b[5] - a[5]), graf: [0, 5, "S/"] }),
  "Inventario de herramientas": () => ({ cols: ["Código", "Herramienta", "Marca", "Estado", "Obra", "Valor"], num: [5],
    rows: (DB.herr || []).map(h => [h.cod, h.d, h.marca, h.est, h.obra || "", h.valor]), graf: null }),
  "Gastos de obras por tipo y mes": () => { const meses = [...new Set(DB.obras.flatMap(o => o.gastos.map(g => g.f.slice(0, 7))))].sort();
    return { cols: ["Mes", ...CATS, "Total"], num: [1, 2, 3, 4, 5], rows: meses.map(m => { const v = CATS.map(c => r2(DB.obras.reduce((s, o) => s + o.gastos.filter(g => g.f.startsWith(m) && g.t == c).reduce((a, g) => a + g.m, 0), 0))); return [m, ...v, r2(v.reduce((a, b) => a + b, 0))]; }), graf: [0, 5, "S/"] }; }
};
let repSel = "Rentabilidad por obra";
function reportes() {
  const R = REPS[repSel](), tot = R.num.filter(i => !R.cols[i].includes("%") && R.cols[i] != "Calificación" && R.cols[i] != "Costo promedio").map(i => [i, R.rows.reduce((s, r) => s + (+r[i] || 0), 0)]);
  let graf = "";
  if (R.graf) { const [li, vi, u] = R.graf, mx = Math.max(...R.rows.map(r => Math.abs(r[vi])), 1);
    graf = `<div class="card" style="margin-bottom:14px"><h3>${R.cols[vi]} <small>${R.cols[li]}</small></h3>${R.rows.slice(0, 10).map(r => `<div style="display:flex;align-items:center;gap:10px;margin:6px 0"><span style="width:260px;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r[li]}</span>
     <div style="flex:1;background:#F5F5F3;border-radius:4px;height:20px"><div style="width:${Math.abs(r[vi]) / mx * 100}%;height:100%;border-radius:4px;background:${r[vi] < 0 || (u == "%" && r[vi] < 20) ? "#D64545" : u == "%" && r[vi] < META ? "#E0A800" : "#FE5000"}"></div></div><span style="width:110px;text-align:right;font-size:12px">${u == "%" ? r[vi].toFixed(1) + "%" : f0(r[vi])}</span></div>`).join("")}</div>`; }
  $v().innerHTML = `<div class="top"><div><h1>Reportes</h1><p>Indicadores con los datos del ERP · exportables a Excel</p></div>
   <div style="display:flex;gap:6px"><button class="btn2" onclick="window.print()">Imprimir</button><button class="btn" onclick="expExcel()">Descargar Excel</button></div></div>
  <div style="display:grid;grid-template-columns:240px 1fr;gap:14px;align-items:start"><div class="card" style="padding:8px">${Object.keys(REPS).map(k => `<div onclick="repSel='${k}';reportes()" style="padding:9px 10px;border-radius:8px;cursor:pointer;font-size:13px;${k == repSel ? "background:#FFE9DD;color:#FE5000;font-weight:bold" : ""}">${k}</div>`).join("")}</div>
  <div>${graf}<div class="card"><h3>${repSel} <small>${R.rows.length} filas · al ${dmy(HOY)}</small></h3><div style="overflow-x:auto"><table><tr>${R.cols.map((c, i) => `<th class="${R.num.includes(i) ? "r" : ""}">${c}</th>`).join("")}</tr>
   ${R.rows.map(r => `<tr>${r.map((v, i) => `<td class="${R.num.includes(i) ? "r" : ""}">${R.num.includes(i) ? (R.cols[i].includes("%") ? (+v).toFixed(1) + "%" : ["Horas", "Cantidad", "Facturas", "Órdenes", "Stock", "Calificación"].includes(R.cols[i]) ? v : f2(v)) : v}</td>`).join("")}</tr>`).join("")}
   ${tot.length ? `<tr style="font-weight:bold"><td>Total</td>${R.cols.slice(1).map((c, j) => { const t = tot.find(x => x[0] == j + 1); return `<td class="r">${t ? (["Horas", "Cantidad", "Facturas", "Órdenes", "Stock"].includes(c) ? t[1] : f2(t[1])) : ""}</td>`; }).join("")}</tr>` : ""}</table></div></div></div></div>`;
}
function expExcel() {
  const R = REPS[repSel](), esc = v => `"${String(v).replace(/"/g, '""')}"`;
  const csv = "﻿" + [[repSel + " · SG Creativa · " + dmy(HOY)], R.cols, ...R.rows].map(r => r.map(v => typeof v == "number" ? String(v) : esc(v)).join(";")).join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = repSel.replace(/[^\wáéíóúñ ]/gi, "").replace(/ /g, "_") + "_" + HOY + ".csv"; a.click();
}

// ============================ CONFIGURACIÓN ============================
let gTab = "Empresa";
function config() {
  $v().innerHTML = `<div class="top"><div><h1>Configuración</h1><p>Empresa, parámetros, usuarios y permisos, integraciones y datos</p></div></div>
  <div class="tabs">${["Empresa", "Parámetros", "Usuarios y permisos", "Integraciones", "Datos"].map(t => `<button class="${t == gTab ? "on" : ""}" onclick="gTab='${t}';config()">${t}</button>`).join("")}</div><div id="gBody"></div>`;
  const B = document.getElementById("gBody"), c = DB.cfg, inp = (k, l, t = "text") => `<div><label class="l">${l}</label><input class="f" type="${t}" value="${c[k]}" onchange="DB.cfg.${k}=this.type=='number'?+this.value:this.value;save();aplicaCfg();aplicaRol()"></div>`;
  if (gTab == "Empresa") B.innerHTML = `<div class="row r21"><div class="card"><h3>Datos de la empresa <small>se usan en cotizaciones, OC, facturas y boletas</small></h3><div class="grid4" style="grid-template-columns:1fr 1fr">
    ${inp("razon", "Razón social")}${inp("ruc", "RUC")}<div style="grid-column:span 2">${inp("dir", "Dirección fiscal")}</div>${inp("tel", "Teléfonos")}${inp("correo", "Correo")}${inp("web", "Web")}</div>
    <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">⚠ Pendiente: confirmar el RUC. Tu OC propia usa ${EMP.ruc} y la OC de HMY va dirigida a ${EMP.ruc2}.</p></div>
    <div class="card"><h3>Marca</h3><img src="img/logo_color.png" style="height:60px"><p style="margin:12px 0 6px;font-size:12px;color:#7F7F7F">Certificaciones que salen en los documentos</p>
    <div style="display:flex;gap:6px;align-items:center"><img src="img/ccl_empresa_asociada.png" style="height:34px">${["9001", "14001", "45001", "37001"].map(n => `<img src="img/iso_${n}.png" style="height:40px">`).join("")}</div>
    <p style="font-size:12px;color:#7F7F7F">Colores: <span style="display:inline-block;width:14px;height:14px;background:#FE5000;vertical-align:middle;border-radius:3px"></span> #FE5000 · <span style="display:inline-block;width:14px;height:14px;background:#454142;vertical-align:middle;border-radius:3px"></span> #454142</p></div></div>`;
  else if (gTab == "Parámetros") B.innerHTML = `<div class="row r11"><div class="card"><h3>Comercial y compras</h3><div class="grid4" style="grid-template-columns:1fr 1fr">
    ${inp("meta", "Margen meta en cotizaciones (%)", "number")}${inp("vig", "Vigencia de cotización (días)", "number")}${inp("aprob", "OC desde este monto van a gerencia (S/)", "number")}</div></div>
    <div class="card"><h3>Producción y numeración</h3><div class="grid4" style="grid-template-columns:1fr 1fr">${inp("tarifa", "Tarifa hora taller en OT (S/)", "number")}
    <div><label class="l">Próxima cotización</label><input class="f" disabled value="${DB.correlativo + 1}"></div><div><label class="l">Próxima OC</label><input class="f" disabled value="SG26-${String(DB.corrOC + 1).padStart(6, "0")}"></div>
    <div><label class="l">Próxima factura</label><input class="f" disabled value="F001-${String(DB.corrFact + 1).padStart(6, "0")}"></div><div><label class="l">Próxima OT</label><input class="f" disabled value="OT-${DB.corrOT + 1}"></div></div></div></div>
    <p style="font-size:12px;color:#7F7F7F">Los cambios se aplican al instante: prueba subir el margen meta y abre una cotización para ver el nuevo precio sugerido.</p>`;
  else if (gTab == "Usuarios y permisos") B.innerHTML = `<div class="card" style="margin-bottom:14px"><h3>Ver el sistema como… <small>simula qué ve cada rol</small></h3>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${Object.keys(ROLES).map(r => `<button class="btn2" style="${r == c.rol ? "border-color:#FE5000;color:#FE5000;font-weight:bold" : ""}" onclick="DB.cfg.rol='${r}';save();aplicaRol();config()">${r}</button>`).join("")}</div></div>
   <div class="row r11"><div class="card"><h3>Usuarios</h3><table><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Activo</th></tr>
    ${c.usuarios.map((u, k) => `<tr><td>${u.nom}</td><td>${u.mail}</td><td><select class="f" onchange="DB.cfg.usuarios[${k}].rol=this.value;save()">${Object.keys(ROLES).map(r => `<option ${r == u.rol ? "selected" : ""}>${r}</option>`).join("")}</select></td><td><input type="checkbox" ${u.activo ? "checked" : ""} onchange="DB.cfg.usuarios[${k}].activo=this.checked;save()"></td></tr>`).join("")}</table>
    <p style="margin:10px 0 0"><button class="btn2" onclick="addUser()">+ Usuario</button></p><p style="font-size:12px;color:#7F7F7F">En la versión real cada usuario entra con su correo y contraseña; aquí solo se simula.</p></div>
    <div class="card"><h3>Permisos por rol</h3><div style="overflow-x:auto"><table style="font-size:11px"><tr><th></th>${Object.values(ROLES).map(r => `<th style="text-align:center">${r.ini}</th>`).join("")}</tr>
     ${SECCIONES.map(s => `<tr><td>${s}</td>${Object.values(ROLES).map(r => `<td style="text-align:center;color:${r.sec.includes(s) ? "#2E9E5B" : "#ccc"}">${r.sec.includes(s) ? "●" : "·"}</td>`).join("")}</tr>`).join("")}</table></div>
     <p style="font-size:11px;color:#7F7F7F">${Object.entries(ROLES).map(([n, r]) => r.ini + " = " + n).join(" · ")}</p></div></div>`;
  else if (gTab == "Integraciones") B.innerHTML = `<div class="kpis">${[["Nubefact", "Factura, boleta y guía electrónica a SUNAT", "S/ 40–70 al mes"], ["Consulta RUC / DNI", "Autocompleta clientes y proveedores", "API gratuita o de pago"], ["Correo (Gmail / Outlook)", "Envío de cotizaciones y OC en PDF", "Incluido"], ["WhatsApp Business", "Envío de cotizaciones y recordatorios de cobro", "Según proveedor"],
    ["Bancos (BCP / BBVA)", "Importar extracto para conciliar", "Archivo del banco"], ["SIRE / PLE SUNAT", "Registros de ventas y compras", "Archivo"], ["Cotizador automático", "Correo → borrador de cotización", "Proyecto existente"], ["Copias de seguridad", "Respaldo diario de la base de datos", "Incluido en Supabase"]]
    .map(([n, d, p]) => `<div class="card kpi"><div style="display:flex;justify-content:space-between"><b>${n}</b>${pill("No conectado", "t-n")}</div><p style="font-size:12px;color:#7F7F7F;margin:6px 0">${d}</p><span style="font-size:11px">${p}</span></div>`).join("")}</div>
    <p style="font-size:12px;color:#7F7F7F">En la demo ninguna integración está conectada. Se activan al pasar a la versión real (Supabase + Vercel + Nubefact).</p>`;
  else B.innerHTML = `<div class="row r11"><div class="card"><h3>Copia de seguridad</h3><p>Descarga todos los datos de la demo en un archivo, o carga uno guardado antes.</p>
    <p style="display:flex;gap:6px"><button class="btn" onclick="backup()">Descargar copia</button><label class="btn2" style="cursor:pointer">Cargar copia<input type="file" accept=".json" style="display:none" onchange="restaurar(this.files[0])"></label></p></div>
    <div class="card"><h3>Reiniciar la demo</h3><p>Borra todo lo que hiciste y vuelve a los datos de ejemplo.</p><button class="btn2" style="color:#D64545;border-color:#D64545" onclick="if(confirm('¿Borrar todos los cambios y volver a los datos de ejemplo?')){localStorage.removeItem(KEY);location.reload()}">Reiniciar datos de ejemplo</button>
    <p style="font-size:12px;color:#7F7F7F">Tamaño actual: ${(JSON.stringify(DB).length / 1024).toFixed(0)} KB guardados en este navegador.</p></div></div>`;
}
function addUser() { const n = prompt("Nombre del usuario:"); if (!n) return; DB.cfg.usuarios.push({ id: Date.now(), rol: "Comercial", nom: n, mail: n.split(" ")[0].toLowerCase() + "@" + EMP.correo.split("@")[1], activo: true }); save(); config(); }
function backup() { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(DB, null, 1)], { type: "application/json" })); a.download = `sg-erp-demo_${HOY}.json`; a.click(); }
function restaurar(file) { if (!file) return; file.text().then(t => { try { const d = JSON.parse(t); if (!d.clientes || !d.obras) throw 0; localStorage.setItem(KEY, JSON.stringify(d)); location.reload(); } catch (e) { alert("El archivo no es una copia válida del ERP"); } }); }

// arranque: aplicar rol y pintar el Inicio con datos reales
aplicaRol();
if (document.querySelector("aside a.on") && document.querySelector("aside a.on").textContent.includes("Inicio")) inicio();
