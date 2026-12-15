// ===== RR.HH. · pestaña Estadísticas: personal, sueldos, planilla, horas por obra, vacaciones y SST =====
function hEstad() {
  const A = DB.pers.filter(t => t.activo), b = t => calcBoleta(t), anios = t => diasEntre(t.ingreso, HOY) / 365.25;
  const stat = v => { const s = [...v].sort((x, y) => x - y), n = s.length; return n ? { n, s: s.reduce((a, x) => a + x, 0), m: s.reduce((a, x) => a + x, 0) / n, med: n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2, min: s[0], max: s[n - 1] } : null; };
  const costoTot = A.reduce((a, t) => a + b(t).costo, 0);
  const AR = AREAS.map(ar => { const T = A.filter(t => t.area == ar), sd = stat(T.map(t => t.sueldo)); return { ar, T, sd, costo: T.reduce((a, t) => a + b(t).costo, 0), ant: T.length ? T.reduce((a, t) => a + anios(t), 0) / T.length : 0 }; });
  const tot = stat(A.map(t => t.sueldo)), mxC = Math.max(...AR.map(x => x.costo), 1);
  // horas del tareo (últimos 30 días) por obra y por trabajador
  const desde = addDias(HOY, -30), TR = DB.tareo.filter(x => x.f >= desde), hObra = {}, hTrab = {};
  TR.forEach(x => { const c = x.h * costoHora(per(x.t)); hObra[x.o] = hObra[x.o] || { h: 0, c: 0 }; hObra[x.o].h += x.h; hObra[x.o].c += c; hTrab[x.t] = (hTrab[x.t] || 0) + x.h; });
  const hTot = TR.reduce((a, x) => a + x.h, 0), mxH = Math.max(...Object.values(hObra).map(x => x.h), 1);
  const topT = Object.entries(hTrab).sort((a, b) => b[1] - a[1]);
  const pens = ["AFP", "ONP"].map(k => [k, A.filter(t => t.pen == k).length]);
  const tipos = ["Accidente", "Incidente", "Inspección", "Capacitación", "Charla"].map(k => [k, DB.sst.filter(x => x.tipo == k).length]).filter(x => x[1]);
  const vacT = A.reduce((a, t) => a + (t.vac || 0), 0), vac30 = A.filter(t => (t.vac || 0) >= 30);
  const barra = (v, mx, col = "#FE5000") => `<div class="bar" style="height:9px"><i style="width:${Math.min(100, v / mx * 100)}%;background:${col}"></i></div>`;
  document.getElementById("hBody").innerHTML = `<style>#hBody td.r{white-space:nowrap}</style><div class="kpis">
   <div class="card kpi"><div class="l">Sueldo promedio</div><div class="v">${f0(tot.m)}</div><span style="font-size:12px;color:#7F7F7F">mediana ${f0(tot.med)} · de ${f0(tot.min)} a ${f0(tot.max)}</span></div>
   <div class="card kpi"><div class="l">Antigüedad promedio</div><div class="v">${(A.reduce((a, t) => a + anios(t), 0) / A.length).toFixed(1)} años</div></div>
   <div class="card kpi"><div class="l">Horas tareadas (30 días)</div><div class="v">${hTot}</div><span style="font-size:12px;color:#7F7F7F">${f0(Object.values(hObra).reduce((a, x) => a + x.c, 0))} de mano de obra</span></div>
   <div class="card kpi"><div class="l">Vacaciones pendientes</div><div class="v">${vacT} días</div><span style="font-size:12px;color:${vac30.length ? "#D64545" : "#7F7F7F"}">${vac30.length} con 30 días o más acumulados</span></div></div>
  <div class="card" style="margin-bottom:14px"><h3>Personal y sueldos por área</h3><table><tr><th>Área</th><th class="r">Personas</th><th class="r">% del personal</th><th class="r">Sueldo promedio</th><th class="r">Mínimo</th><th class="r">Máximo</th><th class="r">Antigüedad prom.</th><th class="r">Costo mensual</th><th class="r">% planilla</th><th style="width:16%"></th></tr>
   ${AR.map(x => `<tr><td>${x.ar}</td><td class="r">${x.T.length}</td><td class="r">${pct(x.T.length, A.length).toFixed(0)}%</td><td class="r">${x.sd ? f0(x.sd.m) : "—"}</td><td class="r">${x.sd ? f0(x.sd.min) : "—"}</td><td class="r">${x.sd ? f0(x.sd.max) : "—"}</td><td class="r">${x.ant.toFixed(1)} años</td><td class="r">${f0(x.costo)}</td><td class="r">${pct(x.costo, costoTot).toFixed(0)}%</td><td>${barra(x.costo, mxC)}</td></tr>`).join("")}
   <tr style="font-weight:bold"><td>Total</td><td class="r">${A.length}</td><td class="r">100%</td><td class="r">${f0(tot.m)}</td><td class="r">${f0(tot.min)}</td><td class="r">${f0(tot.max)}</td><td class="r">${(A.reduce((a, t) => a + anios(t), 0) / A.length).toFixed(1)} años</td><td class="r">${f0(costoTot)}</td><td class="r">100%</td><td></td></tr></table>
   <p style="font-size:12px;color:#7F7F7F;margin:8px 0 0">Costo mensual = sueldo + asignación familiar + EsSalud. Parámetros de ejemplo: validar con el contador.</p></div>
  <div class="row r11" style="margin-bottom:14px"><div class="card"><h3>Horas y costo de mano de obra por obra <small>últimos 30 días</small></h3><table><tr><th>Obra</th><th class="r">Horas</th><th class="r">%</th><th class="r">Costo</th><th style="width:30%"></th></tr>
    ${Object.entries(hObra).sort((a, b) => b[1].h - a[1].h).map(([o, x]) => `<tr><td>${o}<br><small style="color:#7F7F7F">${(DB.obras.find(b => b.cod == o) || {}).nombre || ""}</small></td><td class="r">${x.h}</td><td class="r">${pct(x.h, hTot).toFixed(0)}%</td><td class="r">${f0(x.c)}</td><td>${barra(x.h, mxH, "#454142")}</td></tr>`).join("") || `<tr><td colspan="5">Sin tareo en los últimos 30 días</td></tr>`}</table></div>
   <div class="card"><h3>Horas por trabajador <small>últimos 30 días</small></h3><table><tr><th>Trabajador</th><th>Área</th><th class="r">Horas</th><th style="width:30%"></th></tr>
    ${topT.map(([t, h]) => `<tr><td>${per(t).nom}</td><td>${per(t).area}</td><td class="r">${h}</td><td>${barra(h, topT[0][1])}</td></tr>`).join("") || `<tr><td colspan="4">Sin tareo</td></tr>`}</table></div></div>
  <div class="row r11"><div class="card"><h3>Planilla del mes</h3><table>
    <tr><td>Sueldos brutos (con asignación familiar)</td><td class="r">${f0(A.reduce((a, t) => a + b(t).bruto, 0))}</td></tr>
    <tr><td>Aportes de pensión retenidos (AFP/ONP)</td><td class="r">${f0(A.reduce((a, t) => a + b(t).pen, 0))}</td></tr>
    <tr><td>Renta de 5ta retenida</td><td class="r">${f0(A.reduce((a, t) => a + b(t).quinta, 0))}</td></tr>
    <tr><td>Neto a pagar a trabajadores</td><td class="r"><b>${f0(A.reduce((a, t) => a + b(t).neto, 0))}</b></td></tr>
    <tr><td>EsSalud (a cargo de la empresa)</td><td class="r">${f0(A.reduce((a, t) => a + b(t).ess, 0))}</td></tr>
    <tr style="font-weight:bold"><td>Costo total para la empresa</td><td class="r">${f0(costoTot)}</td></tr></table>
    <p style="font-size:13px;margin:12px 0 0">Sistema de pensiones: ${pens.map(([k, n]) => `<b>${k}</b> ${n} (${pct(n, A.length).toFixed(0)}%)`).join(" · ")} · con hijos (asig. familiar): <b>${A.filter(t => t.hijos > 0).length}</b></p></div>
   <div class="card"><h3>Seguridad y salud en el trabajo</h3><table><tr><th>Registro</th><th class="r">Cantidad</th><th class="r">Abiertos</th></tr>
    ${tipos.map(([k, n]) => `<tr><td>${k}</td><td class="r">${n}</td><td class="r">${DB.sst.filter(x => x.tipo == k && !x.cerrado).length}</td></tr>`).join("") || `<tr><td colspan="3">Sin registros</td></tr>`}</table>
    <table style="margin-top:12px"><tr><td>SCTR vencido o por vencer (15 días)</td><td class="r"><b>${A.filter(t => necesitaSCTR(t) && venceEn(t.sctr) !== null && venceEn(t.sctr) <= 15).length}</b></td></tr>
     <tr><td>Examen médico (EMO) vencido o por vencer</td><td class="r"><b>${A.filter(t => venceEn(t.emo) !== null && venceEn(t.emo) <= 15).length}</b></td></tr>
     <tr><td>EPP entregado hace más de 6 meses</td><td class="r"><b>${A.filter(t => t.epp && diasEntre(t.epp, HOY) > 180).length}</b></td></tr></table></div></div>`;
}
