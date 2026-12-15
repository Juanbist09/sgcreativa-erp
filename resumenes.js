// ===== Resumen financiero (económico + estadísticas de gasto) y Resumen físico (ejecución, lo que falta) de cada obra =====
const RS_HOY = "2026-12-04", RS_MES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Set", "Oct", "Nov", "Dic"];
const pct = (a, b) => b ? a / b * 100 : 0;
const barH = (v, max, col = "#FE5000") => `<div class="bar" style="height:10px"><i style="width:${Math.min(100, pct(v, max))}%;background:${col}"></i></div>`;

// % de ejecución física: del cronograma (tareas finales ponderadas por duración) o, si no hay, el avance declarado
function ejecucion(o) {
  const C = o.crono || cronoBase(o), T = structuredClone(C.tareas); crResumir(T); const H = T.map((t, i) => ({ t, i })).filter(x => !esResumen(T, x.i) && x.t.nivel > 0);
  const peso = x => Math.max(x.t.cal || 1, 1), tot = H.reduce((a, x) => a + peso(x), 0);
  const calc = tot ? Math.round(H.reduce((a, x) => a + x.t.avance * peso(x), 0) / tot) : o.avance;
  return { T, H, calc, fuente: o.crono && /^Importado/.test(o.crono.origen || "") ? "cronograma importado" : o.crono ? "cronograma del ERP" : "cronograma base" };
}
// comparación económico vs. físico, la misma lectura en las dos pestañas
function econFis(o) {
  const p = sumO(o.ppto), rt = sumO(real(o)), g = pct(rt, p), f = o.avance, dif = g - f;
  const lect = dif > 10 ? ["t-b", "El gasto va más rápido que la obra", `Se gastó el ${g.toFixed(0)}% del presupuesto con solo ${f}% de avance: si sigue así la obra costará ${f0(f ? rt / f * 100 : rt)} (presupuesto ${f0(p)}).`]
    : dif < -10 ? ["t-w", "La obra avanza más que el gasto", `Avance ${f}% con ${g.toFixed(0)}% del presupuesto gastado: revisa que no falten gastos por registrar (OC, tareo, caja chica).`]
    : ["t-ok", "Gasto y avance van parejos", `Avance ${f}% y gasto ${g.toFixed(0)}% del presupuesto: diferencia de ${Math.abs(dif).toFixed(0)} puntos.`];
  return `<div class="card" style="margin-top:14px"><h3>Resumen económico vs. resumen físico <span class="tag ${lect[0]}">${lect[1]}</span></h3>
   <div class="row r11" style="gap:24px"><div><div style="display:flex;justify-content:space-between;font-size:13px"><span>💰 Gasto del presupuesto</span><b>${g.toFixed(1)}%</b></div>${barH(g, 100, g > 100 ? "#D64545" : "#454142")}
    <div style="display:flex;justify-content:space-between;font-size:13px;margin-top:12px"><span>🏗️ Ejecución física</span><b>${f}%</b></div>${barH(f, 100)}</div>
    <p style="margin:0;font-size:13px">${lect[2]}</p></div></div>`;
}

// ============================ RESUMEN FINANCIERO ============================
obResumen = function () {
  const o = OB, r = real(o), p = sumO(o.ppto), rt = sumO(r), proy = Math.max(rt, p), eac = o.avance ? Math.max(rt / o.avance * 100, rt) : p;
  const mPpto = pct(o.venta - p, o.venta), mProy = pct(o.venta - proy, o.venta), base0 = o.ventaOrig ?? o.venta;
  // estadísticas de gasto
  const porMes = {}; o.gastos.forEach(x => { const k = x.f.slice(0, 7); porMes[k] = (porMes[k] || 0) + x.m; });
  const meses = Object.keys(porMes).sort(), maxMes = Math.max(...Object.values(porMes), 1);
  let acum = 0;
  const tipoDoc = d => /^OC|^OS/.test(d) ? "Órdenes de compra / servicio" : /tareo/i.test(d) ? "Tareo (mano de obra)" : /caja/i.test(d) ? "Caja chica" : /RxH/i.test(d) ? "Recibos por honorarios" : "Facturas / otros";
  const porDoc = {}; o.gastos.forEach(x => { const k = tipoDoc(x.doc); porDoc[k] = porDoc[k] || [0, 0]; porDoc[k][0] += x.m; porDoc[k][1]++; });
  const top = [...o.gastos].sort((a, b) => b.m - a.m).slice(0, 5);
  const dias = Math.max(1, Math.round((new Date(RS_HOY) - new Date(o.ini)) / 864e5)), n = o.gastos.length;
  const cpi = rt ? (o.avance / 100 * p) / rt : 1;
  const filas = CATS.map(c => { const pp = o.ppto[c], rr = r[c], u = pct(rr, pp);
    return `<tr><td>${c}</td><td class="r">${f0(pp)}</td><td class="r">${f0(rr)}</td><td class="r" style="color:${rr > pp ? "#D64545" : "#2E9E5B"}">${f0(pp - rr)}</td>
     <td class="r">${pct(rr, rt).toFixed(1)}%</td><td class="r">${pct(rr, o.venta).toFixed(1)}%</td>
     <td style="width:160px">${barH(u, 100, u > 100 ? "#D64545" : "#FE5000")}<small>${u.toFixed(0)}% usado</small></td></tr>`; }).join("");
  document.getElementById("obBody").innerHTML = `<div class="kpis">
   <div class="card kpi"><div class="l">Venta (sin IGV)</div><div class="v">${f0(o.venta)}</div><span style="font-size:12px;color:#7F7F7F">${o.venta != base0 ? `contrato ${f0(base0)} + adicionales ${f0(o.venta - base0)}` : "contrato original"}</span></div>
   <div class="card kpi"><div class="l">Costo presupuestado</div><div class="v">${f0(p)}</div><span style="font-size:12px;color:#7F7F7F">margen previsto ${mPpto.toFixed(1)}%</span></div>
   <div class="card kpi"><div class="l">Gastado</div><div class="v">${f0(rt)}</div><span style="font-size:12px;color:#7F7F7F">${pct(rt, p).toFixed(0)}% del presupuesto · ${pct(rt, o.venta).toFixed(0)}% de la venta</span></div>
   <div class="card kpi"><div class="l">Margen proyectado</div><div class="v" style="color:${mProy >= 30 ? "#2E9E5B" : mProy >= 20 ? "#9a7400" : "#D64545"}">${mProy.toFixed(1)}%</div><span style="font-size:12px;color:#7F7F7F">utilidad ${f0(o.venta - proy)}</span></div></div>
  ${graficosFin(o)}
  <div class="row r21"><div class="card"><h3>Presupuesto vs. real por tipo de costo</h3><table><tr><th>Tipo</th><th class="r">Presupuesto</th><th class="r">Real</th><th class="r">Disponible</th><th class="r">% del gasto</th><th class="r">% de la venta</th><th>Uso</th></tr>${filas}
   <tr style="font-weight:bold"><td>Total</td><td class="r">${f0(p)}</td><td class="r">${f0(rt)}</td><td class="r" style="color:${rt > p ? "#D64545" : "#2E9E5B"}">${f0(p - rt)}</td><td class="r">100%</td><td class="r">${pct(rt, o.venta).toFixed(1)}%</td><td></td></tr></table></div>
   <div class="card"><h3>Indicadores de costo</h3><table>
    <tr><td>Costo estimado al terminar <small style="color:#7F7F7F">(gasto ÷ avance)</small></td><td class="r"><b style="color:${eac > p ? "#D64545" : "#2E9E5B"}">${f0(eac)}</b></td></tr>
    <tr><td>Desvío estimado vs. presupuesto</td><td class="r" style="color:${eac > p ? "#D64545" : "#2E9E5B"}">${eac > p ? "+" : ""}${f0(eac - p)}</td></tr>
    <tr><td>Eficiencia de costo <small style="color:#7F7F7F">(valor ganado ÷ gasto)</small></td><td class="r"><span class="tag ${cpi >= 1 ? "t-ok" : cpi >= .9 ? "t-w" : "t-b"}">${cpi.toFixed(2)}</span></td></tr>
    <tr><td>Gasto promedio por día</td><td class="r">${f0(rt / dias)}</td></tr>
    <tr><td>Registros de gasto</td><td class="r">${n} · promedio ${f0(n ? rt / n : 0)}</td></tr>
    <tr><td>Por gastar según presupuesto</td><td class="r">${f0(Math.max(p - rt, 0))}</td></tr></table>
    <p style="font-size:12px;color:#7F7F7F;margin:8px 0 0">Eficiencia 1.00 = se gasta lo que corresponde al avance; menos de 1 = se gasta de más.</p></div></div>
  <div class="row r11" style="margin-top:14px"><div class="card"><h3>Gasto por mes <small>con acumulado</small></h3><table><tr><th>Mes</th><th class="r">Gasto</th><th class="r">%</th><th class="r">Acumulado</th><th style="width:40%"></th></tr>
    ${meses.map(k => { acum += porMes[k]; const [y, m] = k.split("-"); return `<tr><td>${RS_MES[+m - 1]} ${y}</td><td class="r">${f0(porMes[k])}</td><td class="r">${pct(porMes[k], rt).toFixed(1)}%</td><td class="r">${f0(acum)}</td><td>${barH(porMes[k], maxMes, "#454142")}</td></tr>`; }).join("") || `<tr><td colspan="5">Sin gastos</td></tr>`}</table></div>
   <div class="card"><h3>Gasto por tipo de documento</h3><table><tr><th>Origen</th><th class="r">N°</th><th class="r">Monto</th><th class="r">%</th></tr>
    ${Object.entries(porDoc).sort((a, b) => b[1][0] - a[1][0]).map(([k, [m, c]]) => `<tr><td>${k}</td><td class="r">${c}</td><td class="r">${f0(m)}</td><td class="r">${pct(m, rt).toFixed(1)}%</td></tr>`).join("") || `<tr><td colspan="4">Sin gastos</td></tr>`}</table>
    <h3 style="margin-top:16px">5 gastos más grandes</h3><table>${top.map(x => `<tr><td>${x.f.split("-").reverse().join("/")}</td><td>${x.d}<br><small style="color:#7F7F7F">${x.t} · ${x.doc}</small></td><td class="r">${f0(x.m)}</td><td class="r">${pct(x.m, rt).toFixed(0)}%</td></tr>`).join("")}</table></div></div>
  ${econFis(o)}`;
};

// ============================ RESUMEN FÍSICO ============================
function obFisico() {
  const o = OB, E = ejecucion(o), T = E.T, hoy = RS_HOY;
  const ini = o.ini, fin = o.fin || T.reduce((m, t) => t.fin > m ? t.fin : m, T[0].fin);
  const tot = Math.max(1, Math.round((new Date(fin) - new Date(ini)) / 864e5)), trans = Math.min(tot, Math.max(0, Math.round((new Date(hoy) - new Date(ini)) / 864e5)));
  const esperado = Math.round(pct(trans, tot)), dif = o.avance - esperado, quedan = Math.round((new Date(fin) - new Date(hoy)) / 864e5);
  const est = t => t.avance >= 100 ? "Terminada" : t.fin < hoy ? "Atrasada" : t.ini <= hoy ? "En curso" : "Pendiente";
  const H = E.H.map(x => ({ ...x.t, est: est(x.t) })), cuenta = k => H.filter(t => t.est == k).length;
  const falta = H.filter(t => t.est != "Terminada").sort((a, b) => (a.est == "Atrasada" ? -1 : 0) - (b.est == "Atrasada" ? -1 : 0) || a.fin.localeCompare(b.fin));
  const prox = H.filter(t => t.est != "Terminada" && t.ini > hoy && (new Date(t.ini) - new Date(hoy)) / 864e5 <= 14);
  const partidas = T.map((t, i) => ({ t, i })).filter(x => x.t.nivel == 1 && esResumen(T, x.i));
  const hc = o.hitos.filter(h => h.ok).length, docs = o.docs || {};
  const tagE = { Terminada: "t-ok", "En curso": "t-n", Atrasada: "t-b", Pendiente: "" };
  document.getElementById("obBody").innerHTML = `<div class="kpis">
   <div class="card kpi"><div class="l">Ejecución física</div><div class="v">${o.avance}%</div><span style="font-size:12px;color:#7F7F7F">según el cronograma: ${E.calc}% ${E.calc != o.avance ? `<a href="#" onclick="OB.avance=${E.calc};save();obra(OB.cod);return false">usar</a>` : "✓"}</span></div>
   <div class="card kpi"><div class="l">Avance esperado a hoy</div><div class="v">${esperado}%</div><span style="font-size:12px;color:${dif < -5 ? "#D64545" : dif > 5 ? "#2E9E5B" : "#7F7F7F"}">${dif < -5 ? `▼ ${-dif} puntos atrasada` : dif > 5 ? `▲ ${dif} puntos adelantada` : "al día"}</span></div>
   <div class="card kpi"><div class="l">Plazo</div><div class="v">${trans} / ${tot} días</div><span style="font-size:12px;color:${quedan < 0 ? "#D64545" : "#7F7F7F"}">${quedan < 0 ? `${-quedan} días después de la entrega` : `faltan ${quedan} días · entrega ${fin.split("-").reverse().join("/")}`}</span></div>
   <div class="card kpi"><div class="l">Hitos cumplidos</div><div class="v">${hc} / ${o.hitos.length}</div><span style="font-size:12px;color:#7F7F7F">etapa: ${o.etapa}</span></div></div>
  <div class="row r21"><div class="card"><h3>Qué falta <small>${falta.length} tareas · ${cuenta("Atrasada")} atrasadas · fuente: ${E.fuente}</small></h3>
    <table><tr><th>Tarea</th><th>Fin previsto</th><th>Avance</th><th>Estado</th></tr>
    ${falta.map(t => `<tr><td>${crEsc(t.nombre)}</td><td style="white-space:nowrap">${crDmy(t.fin)}</td><td style="width:110px">${barH(t.avance, 100)}<small>${t.avance}%</small></td><td><span class="tag ${tagE[t.est]}">${t.est}</span></td></tr>`).join("") || `<tr><td colspan="4" style="color:#2E9E5B">✓ No falta nada: todas las tareas están terminadas.</td></tr>`}</table></div>
   <div class="card"><h3>Estado de las tareas</h3><table>
    ${["Terminada", "En curso", "Atrasada", "Pendiente"].map(k => `<tr><td><span class="tag ${tagE[k]}">${k}</span></td><td class="r"><b>${cuenta(k)}</b></td><td style="width:50%">${barH(cuenta(k), H.length, { Terminada: "#2E9E5B", "En curso": "#FE5000", Atrasada: "#D64545", Pendiente: "#C9C9C6" }[k])}</td></tr>`).join("")}
    <tr><td>Total</td><td class="r"><b>${H.length}</b></td><td></td></tr></table>
    <h3 style="margin-top:16px">Próximas 2 semanas</h3>${prox.length ? `<ul style="margin:0;padding-left:18px;font-size:13px">${prox.map(t => `<li>${crDmy(t.ini)} · ${crEsc(t.nombre)}</li>`).join("")}</ul>` : `<p style="font-size:13px;color:#7F7F7F;margin:0">Nada nuevo empieza en los próximos 14 días.</p>`}</div></div>
  <div class="row r11" style="margin-top:14px"><div class="card"><h3>Avance por partida</h3><table>
    ${partidas.map(x => `<tr><td>${crEsc(x.t.nombre.length > 70 ? x.t.nombre.slice(0, 70) + "…" : x.t.nombre)}</td><td style="width:35%">${barH(x.t.avance, 100, x.t.critica ? "#D64545" : "#FE5000")}</td><td class="r"><b>${x.t.avance}%</b></td></tr>`).join("") || `<tr><td>Sin partidas en el cronograma</td></tr>`}</table></div>
   <div class="card"><h3>Hitos pendientes</h3>${o.hitos.filter(h => !h.ok).map(h => `<div style="padding:6px 0;border-bottom:1px solid #f0f0ee;font-size:13px">☐ ${crEsc(h.n)}</div>`).join("") || `<p style="color:#2E9E5B">✓ Todos los hitos cumplidos.</p>`}
    <h3 style="margin-top:16px">Respaldo documental</h3><p style="font-size:13px;margin:0">${DOC_TABS.map(d => `${d.ic} ${d.t}: <b>${(docs[d.t] || []).length}</b>`).join(" · ")}</p>
    ${!(docs["Fotos"] || []).length ? `<p style="font-size:12px;color:#9a7400;margin:6px 0 0">Sin fotos de avance: súbelas en la pestaña Fotos para respaldar el % de ejecución.</p>` : ""}</div></div>
  ${econFis(o)}`;
}

// ============================ GRÁFICOS Y ESTADÍSTICAS DEL RESUMEN FINANCIERO ============================
const CAT_COL = { "Material": "#FE5000", "Mano de obra": "#454142", "Terceros": "#8DB4E2", "Gastos generales": "#E0A800" };
const kS = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + "k" : Math.round(n);
function graficosFin(o) {
  const r = real(o), p = sumO(o.ppto), rt = sumO(r), ini = o.ini, fin = o.fin || RS_HOY, hoy = RS_HOY;
  const dI = new Date(ini), D = Math.max(1, (new Date(fin) - dI) / 864e5), Dx = Math.max(D, (new Date(hoy) - dI) / 864e5);
  // ---- curva S: presupuesto planificado (lineal) vs. gasto acumulado real vs. valor ganado (avance × presupuesto)
  const W = 560, H = 210, L = 46, B = 26, T = 12, R = 12, maxY = Math.max(p, rt, o.venta * 0) * 1.1 || 1;
  const X = d => L + (d / Dx) * (W - L - R), Y = v => H - B - (v / maxY) * (H - B - T);
  const G = [...o.gastos].sort((a, b) => a.f.localeCompare(b.f)); let ac = 0;
  const pts = [[0, 0], ...G.map(g => { ac += g.m; return [Math.max(0, (new Date(g.f) - dI) / 864e5), ac]; })];
  const esc = pts.map(([d, v], i) => (i ? `L${X(d).toFixed(1)},${Y(pts[i - 1][1]).toFixed(1)} ` : "") + `${i ? "L" : "M"}${X(d).toFixed(1)},${Y(v).toFixed(1)}`).join(" ") + ` L${X((new Date(hoy) - dI) / 864e5).toFixed(1)},${Y(ac).toFixed(1)}`;
  const dh = (new Date(hoy) - dI) / 864e5, vg = o.avance / 100 * p;
  const ticks = [0, .25, .5, .75, 1].map(f => `<line x1="${L}" x2="${W - R}" y1="${Y(maxY * f / 1.1)}" y2="${Y(maxY * f / 1.1)}" stroke="#eee"/><text x="${L - 6}" y="${Y(maxY * f / 1.1) + 4}" font-size="10" text-anchor="end" fill="#7F7F7F">${kS(maxY * f / 1.1)}</text>`).join("");
  const curva = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">${ticks}
    <line x1="${X(0)}" y1="${Y(0)}" x2="${X(D)}" y2="${Y(p)}" stroke="#C9C9C6" stroke-width="2" stroke-dasharray="6 4"/>
    <line x1="${L}" x2="${W - R}" y1="${Y(p)}" y2="${Y(p)}" stroke="#2E9E5B" stroke-width="1" stroke-dasharray="2 3"/><text x="${W - R}" y="${Y(p) - 4}" font-size="10" text-anchor="end" fill="#2E9E5B">presupuesto ${kS(p)}</text>
    <path d="${esc}" fill="none" stroke="#FE5000" stroke-width="2.5"/>
    <line x1="${X(dh)}" x2="${X(dh)}" y1="${T}" y2="${H - B}" stroke="#D64545" stroke-dasharray="3 3"/><text x="${X(dh) + 3}" y="${T + 10}" font-size="10" fill="#D64545">hoy</text>
    <circle cx="${X(dh)}" cy="${Y(vg)}" r="5" fill="#454142"/><text x="${X(dh) - 6}" y="${Y(vg) + 14}" font-size="10" text-anchor="end" fill="#454142">valor ganado ${kS(vg)}</text>
    <circle cx="${X(dh)}" cy="${Y(ac)}" r="5" fill="#FE5000"/>
    <text x="${L}" y="${H - 6}" font-size="10" fill="#7F7F7F">${dmy(ini)}</text><text x="${X(D)}" y="${H - 6}" font-size="10" text-anchor="middle" fill="#7F7F7F">${dmy(fin)}</text></svg>
   <div style="display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:#454142"><span><b style="color:#FE5000">━</b> gasto real acumulado</span><span><b style="color:#C9C9C6">╌</b> gasto planificado</span><span><b>●</b> valor ganado (avance × presupuesto)</span></div>`;
  // ---- barras: presupuesto vs real por tipo
  const mx = Math.max(...CATS.map(c => Math.max(o.ppto[c], r[c])), 1);
  const barras = CATS.map(c => `<div style="margin:10px 0"><div style="font-size:12px"><b>${c}</b><br><span style="color:#7F7F7F;white-space:nowrap">${f0(r[c])} de ${f0(o.ppto[c])}</span></div>
     <div style="background:#F5F5F3;height:9px;border-radius:4px;margin-top:4px"><div style="width:${o.ppto[c] / mx * 100}%;height:100%;background:#C9C9C6;border-radius:4px"></div></div>
     <div style="background:#F5F5F3;height:9px;border-radius:4px;margin-top:3px"><div style="width:${Math.min(100, r[c] / mx * 100)}%;height:100%;background:${r[c] > o.ppto[c] ? "#D64545" : CAT_COL[c]};border-radius:4px"></div></div></div>`).join("")
    + `<p style="font-size:12px;color:#7F7F7F;margin:6px 0 0">Gris: presupuesto · color: gastado (rojo si se pasó)</p>`;
  // ---- dona: composición del gasto
  let ang = 0; const C = 2 * Math.PI * 52;
  const dona = rt ? `<svg viewBox="0 0 140 140" style="width:150px;height:150px">${CATS.filter(c => r[c] > 0).map(c => { const f = r[c] / rt, s = `<circle cx="70" cy="70" r="52" fill="none" stroke="${CAT_COL[c]}" stroke-width="22" stroke-dasharray="${f * C} ${C}" stroke-dashoffset="${-ang * C}" transform="rotate(-90 70 70)"/>`; ang += f; return s; }).join("")}
     <text x="70" y="66" font-size="11" text-anchor="middle" fill="#7F7F7F">gastado</text><text x="70" y="82" font-size="15" font-weight="bold" text-anchor="middle" fill="#454142">${kS(rt)}</text></svg>` : `<p style="color:#7F7F7F">Sin gastos</p>`;
  const leyD = CATS.map(c => `<div style="display:flex;gap:8px;align-items:center;font-size:12px;margin:4px 0"><i style="width:10px;height:10px;border-radius:2px;background:${CAT_COL[c]}"></i>${c}<b style="margin-left:auto">${pct(r[c], rt).toFixed(0)}%</b></div>`).join("");
  // ---- tabla estadística de los gastos
  const est = arr => { const v = arr.map(g => g.m).sort((a, b) => a - b), n = v.length; if (!n) return null; const s = v.reduce((a, b) => a + b, 0), m = s / n;
    return { n, s, m, med: n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2, min: v[0], max: v[n - 1], de: Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / n) }; };
  const filaE = (nom, e, pp) => e ? `<tr><td>${nom}</td><td class="r">${e.n}</td><td class="r">${f0(e.s)}</td><td class="r">${f0(e.m)}</td><td class="r">${f0(e.med)}</td><td class="r">${f0(e.min)}</td><td class="r">${f0(e.max)}</td><td class="r">${f0(e.de)}</td><td class="r">${pp ? pct(e.s, pp).toFixed(0) + "%" : "—"}</td></tr>`
    : `<tr><td>${nom}</td><td class="r">0</td><td colspan="7" style="color:#7F7F7F">sin gastos registrados</td></tr>`;
  const tabla = `<table><tr><th>Tipo</th><th class="r">N°</th><th class="r">Total</th><th class="r">Promedio</th><th class="r">Mediana</th><th class="r">Mínimo</th><th class="r">Máximo</th><th class="r">Desv. estándar</th><th class="r">% del ppto</th></tr>
    ${CATS.map(c => filaE(c, est(o.gastos.filter(g => g.t == c)), o.ppto[c])).join("")}<tr style="font-weight:bold">${filaE("Todos", est(o.gastos), p).slice(4)}</table>
    <p style="font-size:12px;color:#7F7F7F;margin:8px 0 0">Mediana = el gasto del medio; si el promedio es mucho mayor, hay pocos gastos grandes que pesan mucho. Desviación alta = gastos muy dispares.</p>`;
  return `<div class="row r21" style="margin-bottom:14px"><div class="card"><h3>Curva de gasto <small>¿se gasta al ritmo planeado?</small></h3>${curva}</div>
    <div class="card"><h3>Composición del gasto</h3><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">${dona}<div style="flex:1;min-width:140px">${leyD}</div></div></div></div>
   <div class="row r21" style="margin-bottom:14px"><div class="card"><h3>Estadísticas de los gastos <small>por tipo de costo</small></h3>${tabla}</div>
    <div class="card"><h3>Presupuesto vs. gastado</h3>${barras}</div></div>`;
}
