// ===== RR.HH.: personal, tareo por obra, planilla y seguridad (SST) · demo con datos ficticios =====
// Parámetros de ejemplo: CONFIRMAR con el contador antes de usar datos reales
let RMV = 1130, ASIG_FAM = RMV * .1, ESSALUD = .09, ONP = .13, AFP = .1137, CARGAS = 1.45, HORAS_MES = 192;
const AREAS = ["Taller melamina", "Taller metal", "Instalación", "Oficina"];
const p = (id, nom, dni, cargo, area, sueldo, ingreso, pen, hijos, sctr, emo, epp) => ({ id, nom, dni, cargo, area, sueldo, ingreso, pen, hijos, sctr, emo, epp, vac: 0, activo: true });
const PERS_SEED = [
  p(1, "Carlos Huamán Ríos", "4XXXXX01", "Jefe de taller", "Taller melamina", 3200, "2019-03-01", "AFP", 2, "2027-02-28", "2027-05-10", "2026-09-01"),
  p(2, "Luis Quispe Mamani", "4XXXXX02", "Carpintero melaminero", "Taller melamina", 2100, "2021-07-15", "ONP", 1, "2026-12-15", "2027-01-20", "2026-06-10"),
  p(3, "Jorge Paredes León", "7XXXXX03", "Carpintero melaminero", "Taller melamina", 1900, "2023-02-01", "AFP", 0, "2026-12-15", "2026-11-30", "2026-08-05"),
  p(4, "Miguel Torres Vega", "7XXXXX04", "Ayudante de taller", "Taller melamina", 1300, "2025-04-01", "ONP", 0, "2026-12-15", "2027-04-01", "2026-04-01"),
  p(5, "Raúl Ccori Apaza", "4XXXXX05", "Soldador", "Taller metal", 2400, "2020-09-10", "AFP", 3, "2027-02-28", "2027-03-15", "2026-10-15"),
  p(6, "Pedro Flores Cruz", "7XXXXX06", "Soldador / pintor", "Taller metal", 2000, "2022-05-02", "AFP", 1, "2027-02-28", "2027-06-01", "2026-05-20"),
  p(7, "José Ramos Chávez", "7XXXXX07", "Instalador", "Instalación", 1800, "2022-11-07", "ONP", 1, "2026-12-15", "2027-02-11", "2026-07-01"),
  p(8, "Kevin Salazar Pinto", "7XXXXX08", "Instalador", "Instalación", 1600, "2024-01-15", "AFP", 0, "2026-12-15", "2026-12-20", "2026-03-15"),
  p(9, "Ana Gutiérrez Soto", "4XXXXX09", "Diseñadora de interiores", "Oficina", 2800, "2021-01-10", "AFP", 0, "", "2027-01-05", ""),
  p(10, "Rosa Medina Luna", "4XXXXX10", "Asistente administrativa", "Oficina", 1700, "2023-06-01", "ONP", 1, "", "2027-03-01", ""),
  p(11, "Diego Campos Ruiz", "7XXXXX11", "Ejecutivo comercial", "Oficina", 2500, "2024-08-19", "AFP", 0, "", "2027-07-01", ""),
  p(12, "Marco Villanueva Díaz", "4XXXXX12", "Jefe de proyectos", "Oficina", 3800, "2020-02-03", "AFP", 2, "2027-02-28", "2027-02-01", "2026-11-01")
];
const VAC_SEED = { 1: 12, 2: 30, 3: 8, 4: 15, 5: 0, 6: 22, 7: 30, 8: 15, 9: 5, 10: 18, 11: 15, 12: 10 };
const tz = (f, t, o, h) => ({ f, t, o, h, cargado: true });
if (!DB.pers) {
  const tareo = [], dias = ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03"];
  const asign = { 1: "OB-26-041", 2: "OB-26-041", 3: "OB-26-041", 4: "OB-26-043", 5: "OB-26-045", 6: "OB-26-045", 7: "OB-26-046", 8: "OB-26-043", 12: "OB-26-045" };
  dias.forEach(d => Object.entries(asign).forEach(([t, o]) => tareo.push(tz(d, +t, o, t == 12 ? 4 : 8))));
  DB.pers = structuredClone(PERS_SEED); DB.pers.forEach(x => x.vac = VAC_SEED[x.id]);
  DB.tareo = tareo; DB.planillas = [{ mes: "2026-11", pagada: true, f: "2026-12-03" }];
  DB.sst = [
    { f: "2026-11-18", tipo: "Incidente", d: "Corte leve en mano al manipular canto (sin descanso médico)", trab: 4, obra: "Taller", accion: "Charla de uso de guantes anticorte", cerrado: true },
    { f: "2026-11-26", tipo: "Capacitación", d: "Trabajos en altura y uso de arnés (4 h)", trab: 0, obra: "Taller", accion: "Asistieron 6 instaladores y soldadores", cerrado: true },
    { f: "2026-12-02", tipo: "Inspección", d: "Extintor del área de pintura vencido", trab: 0, obra: "Taller metal", accion: "Recargar extintor PQS 6 kg", cerrado: false }
  ];
  save();
}
const per = id => DB.pers.find(x => x.id == id) || {};
const costoHora = t => r2(t.sueldo * CARGAS / HORAS_MES);
const venceEn = f => f ? diasEntre(HOY, f) : null;
const semaforo = f => { const d = venceEn(f); if (d === null) return `<span style="color:#7F7F7F">No aplica</span>`; return d < 0 ? pill("Vencido " + dmy(f), "t-b") : d <= 15 ? pill("Vence " + dmy(f), "t-w") : `<span>${dmy(f)}</span>`; };
const necesitaSCTR = t => t.area != "Oficina" || t.cargo.includes("proyectos");

let hTab = "Personal", hArea = "Todas";
function rrhh() {
  const act = DB.pers.filter(t => t.activo), venc = act.filter(t => necesitaSCTR(t) && [t.sctr, t.emo].some(f => venceEn(f) !== null && venceEn(f) <= 15));
  const pl = act.reduce((s, t) => s + calcBoleta(t).costo, 0), hSem = DB.tareo.filter(x => x.f >= "2026-11-30").reduce((s, x) => s + x.h, 0);
  $v().innerHTML = `<div class="top"><div><h1>RR.HH.</h1><p>Personal, tareo por obra, planilla y seguridad y salud en el trabajo</p></div><button class="btn" onclick="modalPers()">+ Trabajador</button></div>
  <div class="kpis"><div class="card kpi"><div class="l">Trabajadores</div><div class="v">${act.length}</div><span style="font-size:12px;color:#7F7F7F">${AREAS.map(a => act.filter(t => t.area == a).length + " " + a.split(" ").pop().toLowerCase()).join(" · ")}</span></div>
   <div class="card kpi"><div class="l">Costo de planilla mensual</div><div class="v">${f0(pl)}</div><span style="font-size:12px;color:#7F7F7F">sueldos + EsSalud</span></div>
   <div class="card kpi"><div class="l">Horas tareadas esta semana</div><div class="v">${hSem}</div><span style="font-size:12px;color:#7F7F7F">${DB.tareo.filter(x => !x.cargado).length} registros sin cargar a obras</span></div>
   <div class="card kpi"><div class="l">SCTR / examen por vencer</div><div class="v" style="color:${venc.length ? "#D64545" : "#2E9E5B"}">${venc.length}</div><span style="font-size:12px;color:#7F7F7F">en los próximos 15 días</span></div></div>
  <div class="tabs">${["Personal", "Tareo", "Planilla", "Seguridad (SST)", "Estadísticas"].map(t => `<button class="${t == hTab ? "on" : ""}" onclick="hTab='${t}';rrhh()">${t}</button>`).join("")}</div><div id="hBody"></div>`;
  ({ "Personal": hPersonal, "Tareo": hTareo, "Planilla": hPlanilla, "Seguridad (SST)": hSST, "Estadísticas": () => hEstad() })[hTab]();
}
// ---------- Personal ----------
function hPersonal() {
  const L = DB.pers.filter(t => hArea == "Todas" || t.area == hArea);
  document.getElementById("hBody").innerHTML = `<div style="margin-bottom:10px">${["Todas", ...AREAS].map(a => `<button class="btn2" style="${a == hArea ? "border-color:#FE5000;color:#FE5000" : ""}" onclick="hArea='${a}';hPersonal()">${a}</button>`).join(" ")}</div>
  <div class="card"><table><tr><th>Trabajador</th><th>Cargo · área</th><th>Ingreso</th><th class="r">Sueldo</th><th class="r">Costo / hora</th><th>Pensión</th><th class="r">Vacaciones</th><th>SCTR</th><th>Examen médico</th></tr>
  ${L.map(t => `<tr class="click" style="${t.activo ? "" : "opacity:.45"}" onclick="fichaPers(${t.id})"><td><b>${t.nom}</b><br><span style="color:#7F7F7F">DNI ${t.dni}${t.activo ? "" : " · cesado"}</span></td><td>${t.cargo}<br><span style="color:#7F7F7F">${t.area}</span></td>
   <td>${dmy(t.ingreso)}</td><td class="r">${f0(t.sueldo)}</td><td class="r">${f2(costoHora(t))}</td><td>${t.pen}</td><td class="r">${t.vac} d${t.vac >= 30 ? " " + pill("acumuladas", "t-w") : ""}</td>
   <td>${necesitaSCTR(t) ? semaforo(t.sctr) : semaforo("")}</td><td>${semaforo(t.emo)}</td></tr>`).join("")}</table>
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Costo por hora = sueldo × ${CARGAS} (cargas sociales, gratificaciones, CTS y vacaciones aproximadas) ÷ ${HORAS_MES} h. Es lo que se carga a cada obra por hora tareada.</p></div>`;
}
function fichaPers(id) {
  const t = per(id), hs = DB.tareo.filter(x => x.t == id), porObra = {}; hs.forEach(x => porObra[x.o] = (porObra[x.o] || 0) + x.h);
  const m = modal(`<h3>${t.nom}</h3><p style="margin-top:0;color:#7F7F7F">${t.cargo} · ${t.area} · DNI ${t.dni} · desde ${dmy(t.ingreso)} (${Math.floor(diasEntre(t.ingreso, HOY) / 365)} años)</p>
   <div class="grid4" style="grid-template-columns:1fr 1fr 1fr">
    <div><label class="l">Sueldo S/</label><input class="f" type="number" id="eS" value="${t.sueldo}"></div>
    <div><label class="l">Sistema de pensión</label><select class="f" id="eP"><option ${t.pen == "AFP" ? "selected" : ""}>AFP</option><option ${t.pen == "ONP" ? "selected" : ""}>ONP</option></select></div>
    <div><label class="l">Hijos menores (asig. familiar)</label><input class="f" type="number" id="eH" value="${t.hijos}"></div>
    <div><label class="l">SCTR vence</label><input class="f" type="date" id="eSc" value="${t.sctr}"></div>
    <div><label class="l">Examen médico vence</label><input class="f" type="date" id="eE" value="${t.emo}"></div>
    <div><label class="l">Última entrega de EPP</label><input class="f" type="date" id="eEp" value="${t.epp}"></div>
    <div><label class="l">Vacaciones pendientes (días)</label><input class="f" type="number" id="eV" value="${t.vac}"></div></div>
   <h4 style="margin:14px 0 6px">Horas por obra</h4><table>${Object.entries(porObra).map(([o, h]) => `<tr><td>${o}</td><td class="r">${h} h</td><td class="r">${f0(h * costoHora(t))}</td></tr>`).join("") || "<tr><td>Sin horas registradas</td></tr>"}</table>
   <p style="display:flex;gap:6px;justify-content:end;margin:14px 0 0">${t.activo ? `<button class="btn2" style="color:#D64545" id="eC">Registrar cese</button>` : ""}<button class="btn2" id="eB">Ver boleta</button><button class="btn" id="eOk">Guardar</button></p>`);
  const q = s => m.querySelector(s);
  q("#eOk").onclick = () => { Object.assign(t, { sueldo: +q("#eS").value, pen: q("#eP").value, hijos: +q("#eH").value, sctr: q("#eSc").value, emo: q("#eE").value, epp: q("#eEp").value, vac: +q("#eV").value }); save(); m.remove(); rrhh(); };
  q("#eB").onclick = () => boleta(id, "2026-12");
  q("#eC") && (q("#eC").onclick = () => { if (!confirm(`¿Registrar el cese de ${t.nom}? En la versión real se calcula la liquidación (CTS, vacaciones truncas, gratificación trunca).`)) return; t.activo = false; save(); m.remove(); rrhh(); });
}
function modalPers() {
  const m = modal(`<h3>Nuevo trabajador</h3><div class="grid4" style="grid-template-columns:1fr 1fr">
   <div style="grid-column:span 2"><label class="l">Nombres y apellidos</label><input class="f" id="nN"></div>
   <div><label class="l">DNI</label><input class="f" id="nD" maxlength="8"></div><div><label class="l">Cargo</label><input class="f" id="nC"></div>
   <div><label class="l">Área</label><select class="f" id="nA">${AREAS.map(a => `<option>${a}</option>`).join("")}</select></div><div><label class="l">Sueldo S/</label><input class="f" type="number" id="nS" value="${RMV}"></div>
   <div><label class="l">Pensión</label><select class="f" id="nP"><option>AFP</option><option>ONP</option></select></div><div><label class="l">Hijos menores</label><input class="f" type="number" id="nH" value="0"></div></div>
   <p style="font-size:12px;color:#7F7F7F">Al guardarlo, recuerda darle de alta en el T-Registro de SUNAT el mismo día de ingreso, contratar su SCTR si va a taller u obra y hacerle el examen médico de ingreso.</p>
   <p style="text-align:right;margin:10px 0 0"><button class="btn" id="okN">Guardar</button></p>`);
  m.querySelector("#okN").onclick = () => { const v = s => m.querySelector(s).value.trim(); if (!v("#nN") || !v("#nC")) return alert("Completa nombre y cargo"); if (+v("#nS") < RMV) return alert(`El sueldo no puede ser menor a la remuneración mínima (${f0(RMV)})`);
    DB.pers.push({ ...p(Math.max(...DB.pers.map(x => x.id)) + 1, v("#nN"), v("#nD"), v("#nC"), v("#nA"), +v("#nS"), HOY, v("#nP"), +v("#nH"), "", "", ""), vac: 0 }); save(); m.remove(); hTab = "Personal"; rrhh(); };
}
// ---------- Tareo ----------
let semIni = "2026-11-30";
function hTareo() {
  const dias = [...Array(6)].map((_, i) => addDias(semIni, i)), nomD = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"], L = DB.pers.filter(t => t.activo && t.area != "Oficina" || t.cargo.includes("proyectos"));
  const celda = (t, d) => { const xs = DB.tareo.filter(x => x.t == t.id && x.f == d); return xs.length ? xs.map(x => `<div style="font-size:11px;${x.cargado ? "" : "color:#FE5000;font-weight:bold"}">${x.o.slice(-3)} · ${x.h}h</div>`).join("") : `<span style="color:#ccc">—</span>`; };
  const sinCargar = DB.tareo.filter(x => !x.cargado);
  document.getElementById("hBody").innerHTML = `<div class="card" style="margin-bottom:14px"><h3>Registrar horas <small>lo llena el jefe de taller cada día</small></h3>
   <div class="grid4" style="grid-template-columns:1.4fr 150px 1.4fr 90px auto;align-items:end">
    <div><label class="l">Trabajador</label><select class="f" id="tT">${L.map(t => `<option value="${t.id}">${t.nom} · ${t.cargo}</option>`).join("")}</select></div>
    <div><label class="l">Fecha</label><input class="f" type="date" id="tF" value="${HOY}"></div>
    <div><label class="l">Obra</label><select class="f" id="tO">${obrasAct().map(o => `<option value="${o.cod}">${o.cod} · ${o.nombre}</option>`).join("")}</select></div>
    <div><label class="l">Horas</label><input class="f" type="number" id="tH" value="8"></div><div><button class="btn" onclick="addTareo()">Agregar</button></div></div></div>
  <div class="card"><h3><span><button class="btn2" onclick="semIni=addDias(semIni,-7);hTareo()">←</button> Semana del ${dmy(dias[0])} al ${dmy(dias[5])} <button class="btn2" onclick="semIni=addDias(semIni,7);hTareo()">→</button></span>
    <small>${sinCargar.length ? `<button class="btn" onclick="cargarTareo()">Cargar ${sinCargar.reduce((s, x) => s + x.h, 0)} h pendientes a obras</button>` : "Todo cargado a obras ✔"}</small></h3>
   <table><tr><th>Trabajador</th>${dias.map((d, i) => `<th>${nomD[i]} ${d.slice(8)}</th>`).join("")}<th class="r">Total</th><th class="r">Costo</th></tr>
   ${L.map(t => { const h = DB.tareo.filter(x => x.t == t.id && dias.includes(x.f)).reduce((s, x) => s + x.h, 0);
     return `<tr><td>${t.nom}<br><span style="color:#7F7F7F;font-size:11px">${t.cargo}</span></td>${dias.map(d => `<td>${celda(t, d)}</td>`).join("")}<td class="r"><b>${h}</b>${h > 48 ? " " + pill("+48h", "t-b") : ""}</td><td class="r">${f0(h * costoHora(t))}</td></tr>`; }).join("")}</table>
   <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">En naranja: horas aún no cargadas como costo a la obra. Jornada máxima legal: 48 h semanales; lo que pasa se paga como horas extra.</p></div>`;
}
function addTareo() { const v = id => document.getElementById(id).value, h = +v("tH"); if (!h || h > 16) return alert("Horas entre 1 y 16"); DB.tareo.push({ f: v("tF"), t: +v("tT"), o: v("tO"), h, cargado: false }); save(); hTareo(); }
function cargarTareo() {
  const por = {}; DB.tareo.filter(x => !x.cargado).forEach(x => { const k = x.o; por[k] = por[k] || { h: 0, c: 0 }; por[k].h += x.h; por[k].c += x.h * costoHora(per(x.t)); x.cargado = true; });
  Object.entries(por).forEach(([o, v]) => addGastoObra(o, "Mano de obra", `Tareo personal · ${v.h} h`, "Tareo RR.HH.", v.c));
  save(); alert("Cargado a obras:\n" + Object.entries(por).map(([o, v]) => `${o}: ${v.h} h · ${f0(v.c)}`).join("\n")); rrhh();
}
// ---------- Planilla ----------
function calcBoleta(t) {
  const asig = t.hijos > 0 ? ASIG_FAM : 0, bruto = t.sueldo + asig, pen = r2(bruto * (t.pen == "ONP" ? ONP : AFP)), ess = r2(Math.max(bruto, RMV) * ESSALUD);
  const quinta = bruto * 14 > 7 * 5350 ? r2(((bruto * 14 - 7 * 5350) * .08) / 12) : 0; // renta 5ta aproximada (UIT ejemplo 5,350)
  return { asig, bruto, pen, quinta, neto: r2(bruto - pen - quinta), ess, costo: r2(bruto + ess) };
}
let plMes = "2026-12";
function hPlanilla() {
  const act = DB.pers.filter(t => t.activo), B = act.map(t => ({ t, b: calcBoleta(t) })), tot = k => B.reduce((s, x) => s + x.b[k], 0), pag = DB.planillas.find(x => x.mes == plMes);
  const grati = plMes.endsWith("-12") || plMes.endsWith("-07");
  document.getElementById("hBody").innerHTML = `<div class="card"><h3><span>Planilla de <select class="sel" onchange="plMes=this.value;hPlanilla()">${["2026-12", "2026-11"].map(m => `<option value="${m}" ${m == plMes ? "selected" : ""}>${new Date(m + "-15").toLocaleDateString("es-PE", { month: "long", year: "numeric" })}</option>`).join("")}</select></span>
   <small>${pag ? pill("Pagada el " + dmy(pag.f), "t-ok") : `<button class="btn" onclick="pagarPlanilla()">Pagar planilla (${f0(tot("neto"))})</button>`}</small></h3>
  <table><tr><th>Trabajador</th><th class="r">Sueldo</th><th class="r">Asig. familiar</th><th class="r">Bruto</th><th>Pensión</th><th class="r">Descuento</th><th class="r">Renta 5ta</th><th class="r">Neto a pagar</th><th class="r">EsSalud (empresa)</th><th></th></tr>
  ${B.map(({ t, b }) => `<tr><td>${t.nom}<br><span style="color:#7F7F7F;font-size:11px">${t.cargo}</span></td><td class="r">${f2(t.sueldo)}</td><td class="r">${b.asig ? f2(b.asig) : "—"}</td><td class="r">${f2(b.bruto)}</td><td>${t.pen}</td>
   <td class="r">${f2(b.pen)}</td><td class="r">${b.quinta ? f2(b.quinta) : "—"}</td><td class="r"><b>${f2(b.neto)}</b></td><td class="r">${f2(b.ess)}</td><td><a href="#" onclick="boleta(${t.id},'${plMes}');return false">Boleta</a></td></tr>`).join("")}
  <tr style="font-weight:bold"><td>Totales</td><td class="r">${f2(tot("bruto") - tot("asig"))}</td><td class="r">${f2(tot("asig"))}</td><td class="r">${f2(tot("bruto"))}</td><td></td><td class="r">${f2(tot("pen"))}</td><td class="r">${f2(tot("quinta"))}</td><td class="r">${f2(tot("neto"))}</td><td class="r">${f2(tot("ess"))}</td><td></td></tr></table>
  ${grati ? `<p style="background:#FFF7F2;padding:10px;border-radius:8px;margin:12px 0 0"><b>${plMes.endsWith("-12") ? "Diciembre" : "Julio"}: gratificación</b> de un sueldo por trabajador (${f0(tot("bruto"))}) más bonificación extraordinaria del 9% (${f0(tot("bruto") * .09)}). Se paga hasta el 15 del mes.</p>` : ""}
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Parámetros de ejemplo: remuneración mínima ${f0(RMV)}, asignación familiar ${f2(ASIG_FAM)}, ONP 13%, AFP 11.37% aprox., EsSalud 9%, renta de 5ta aproximada. Confirmar con el contador; la versión real genera el PLAME.</p></div>`;
}
function pagarPlanilla() {
  const neto = r2(DB.pers.filter(t => t.activo).reduce((s, t) => s + calcBoleta(t).neto, 0));
  if (neto > saldoBanco("BCP")) return alert(`Saldo insuficiente en BCP (${f0(saldoBanco("BCP"))}) para pagar ${f0(neto)}`);
  if (!confirm(`¿Pagar la planilla de ${plMes} por ${f0(neto)} desde BCP Soles?`)) return;
  DB.movb.push(mb(HOY, "BCP", "Egreso", `Planilla ${plMes} (neto a trabajadores)`, "Planilla", neto)); DB.planillas.push({ mes: plMes, pagada: true, f: HOY }); save(); rrhh();
}
function boleta(id, mes) {
  const t = per(id), b = calcBoleta(t), u = s => new URL("img/" + s, location.href).href, mesTxt = new Date(mes + "-15").toLocaleDateString("es-PE", { month: "long", year: "numeric" });
  const fila = (a, v) => `<tr><td style="padding:4px 6px">${a}</td><td style="text-align:right;padding:4px 6px">${v ? f2(v) : "—"}</td></tr>`;
  verDoc("Boleta de " + t.nom, `<html><body style="font:12px Calibri,sans-serif;color:#454142;margin:30px 40px"><div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #FE5000;padding-bottom:8px">
   <img src="${u("logo_color.png")}" style="height:46px"><div style="text-align:right"><b style="font:bold 17px 'Century Gothic';color:#FE5000">BOLETA DE PAGO</b><br>${mesTxt} · ${EMP.razon} · RUC ${EMP.ruc}</div></div>
   <p><b>Trabajador:</b> ${t.nom} · DNI ${t.dni} · <b>Cargo:</b> ${t.cargo} · <b>Ingreso:</b> ${dmy(t.ingreso)} · <b>Pensión:</b> ${t.pen}</p>
   <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px"><table style="border:1px solid #ddd;width:100%"><tr style="background:#454142;color:#fff"><th colspan="2" style="padding:5px">Ingresos</th></tr>${fila("Sueldo básico", t.sueldo)}${fila("Asignación familiar", b.asig)}<tr><td style="padding:4px 6px"><b>Total</b></td><td style="text-align:right;padding:4px 6px"><b>${f2(b.bruto)}</b></td></tr></table>
   <table style="border:1px solid #ddd;width:100%"><tr style="background:#454142;color:#fff"><th colspan="2" style="padding:5px">Descuentos</th></tr>${fila(t.pen == "ONP" ? "ONP 13%" : "AFP (aporte + prima)", b.pen)}${fila("Renta de 5ta categoría", b.quinta)}<tr><td style="padding:4px 6px"><b>Total</b></td><td style="text-align:right;padding:4px 6px"><b>${f2(b.pen + b.quinta)}</b></td></tr></table>
   <table style="border:1px solid #ddd;width:100%"><tr style="background:#454142;color:#fff"><th colspan="2" style="padding:5px">Aportes del empleador</th></tr>${fila("EsSalud 9%", b.ess)}</table></div>
   <p style="font-size:16px;text-align:right;margin-top:16px"><b>NETO A PAGAR: <span style="color:#FE5000">${f2(b.neto)}</span></b></p>
   <div style="display:flex;justify-content:space-around;margin-top:60px;text-align:center"><div>_____________________<br>Empleador</div><div>_____________________<br>${t.nom}</div></div>
   <p style="text-align:center;color:#999;font-size:10px;margin-top:30px">Documento de demostración · datos ficticios</p></body></html>`);
}
// ---------- SST ----------
function hSST() {
  const campo = DB.pers.filter(t => t.activo && necesitaSCTR(t)), docs = [];
  DB.pers.filter(t => t.activo).forEach(t => { if (necesitaSCTR(t)) docs.push([t, "SCTR", t.sctr]); docs.push([t, "Examen médico ocupacional", t.emo]); if (necesitaSCTR(t)) docs.push([t, "Renovación de EPP (cada 6 meses)", t.epp ? addDias(t.epp, 182) : ""]); });
  const prox = docs.filter(d => d[2] === "" || venceEn(d[2]) <= 30).sort((a, b) => (a[2] || "0").localeCompare(b[2] || "0"));
  const sinSctr = campo.filter(t => !t.sctr || venceEn(t.sctr) < 0);
  const diasSin = diasEntre(DB.sst.filter(x => x.tipo == "Incidente" || x.tipo == "Accidente").map(x => x.f).sort().pop() || "2026-01-01", HOY);
  document.getElementById("hBody").innerHTML = `<div class="kpis"><div class="card kpi"><div class="l">Días sin accidentes</div><div class="v" style="color:#2E9E5B">${diasSin}</div></div>
   <div class="card kpi"><div class="l">Personal de campo con SCTR vigente</div><div class="v">${campo.length - sinSctr.length} / ${campo.length}</div></div>
   <div class="card kpi"><div class="l">Vencimientos en 30 días</div><div class="v" style="color:${prox.length ? "#9a7400" : "#2E9E5B"}">${prox.length}</div></div>
   <div class="card kpi"><div class="l">Acciones abiertas</div><div class="v">${DB.sst.filter(x => !x.cerrado).length}</div></div></div>
  ${sinSctr.length ? `<p style="background:#FBE5E5;color:#D64545;padding:10px;border-radius:8px"><b>No enviar a obra sin SCTR vigente:</b> ${sinSctr.map(t => t.nom).join(", ")}. Los malls y clientes corporativos lo piden para dejar ingresar al personal.</p>` : ""}
  <div class="row r11"><div class="card"><h3>Vencimientos próximos <small>30 días</small></h3><table><tr><th>Trabajador</th><th>Documento</th><th>Vence</th></tr>
   ${prox.map(([t, d, f]) => `<tr><td>${t.nom}</td><td>${d}</td><td>${f ? semaforo(f) : pill("Sin registro", "t-b")}</td></tr>`).join("") || "<tr><td>Nada por vencer ✔</td></tr>"}</table>
   <p style="margin:10px 0 0"><button class="btn2" onclick="renovarSCTR()">Renovar SCTR de todo el personal de campo (+3 meses)</button></p></div>
   <div class="card"><h3>Registro de SST <small>incidentes, inspecciones y capacitaciones · ISO 45001</small></h3><table><tr><th>Fecha</th><th>Tipo</th><th>Descripción</th><th>Acción</th><th></th></tr>
   ${[...DB.sst].reverse().map((x, i, arr) => { const k = arr.length - 1 - i; return `<tr><td>${dmy(x.f)}</td><td>${pill(x.tipo, x.tipo == "Accidente" ? "t-b" : x.tipo == "Incidente" ? "t-w" : "t-n")}</td><td>${x.d}${x.trab ? `<br><span style="color:#7F7F7F;font-size:11px">${per(x.trab).nom}</span>` : ""}</td><td>${x.accion}</td>
    <td>${x.cerrado ? pill("Cerrado", "t-ok") : `<button class="btn2" onclick="DB.sst[${k}].cerrado=true;save();rrhh()">Cerrar</button>`}</td></tr>`; }).join("")}</table>
   <p style="margin:10px 0 0"><button class="btn2" onclick="modalSST()">+ Registrar</button></p></div></div>`;
}
function renovarSCTR() { if (!confirm("Demo: registra la renovación de la póliza SCTR (salud y pensión) por 3 meses para todo el personal de campo. ¿Continuar?")) return; DB.pers.filter(t => t.activo && necesitaSCTR(t)).forEach(t => t.sctr = addDias(HOY, 90)); save(); rrhh(); }
function modalSST() {
  const m = modal(`<h3>Registro de SST</h3><div class="grid4" style="grid-template-columns:1fr 1fr">
   <div><label class="l">Tipo</label><select class="f" id="sT"><option>Incidente</option><option>Accidente</option><option>Inspección</option><option>Capacitación</option></select></div>
   <div><label class="l">Fecha</label><input class="f" type="date" id="sF" value="${HOY}"></div>
   <div><label class="l">Trabajador (si aplica)</label><select class="f" id="sW"><option value="0">—</option>${DB.pers.filter(t => t.activo).map(t => `<option value="${t.id}">${t.nom}</option>`).join("")}</select></div>
   <div><label class="l">Lugar</label><select class="f" id="sL"><option>Taller</option><option>Taller metal</option>${obrasAct().map(o => `<option>${o.cod}</option>`).join("")}</select></div>
   <div style="grid-column:span 2"><label class="l">Qué pasó</label><input class="f" id="sD"></div><div style="grid-column:span 2"><label class="l">Acción correctiva</label><input class="f" id="sA"></div></div>
   <p style="font-size:12px;color:#7F7F7F">Un accidente con descanso médico se notifica al Ministerio de Trabajo dentro del plazo legal. Confirmar el procedimiento con el responsable de SST.</p>
   <p style="text-align:right;margin:10px 0 0"><button class="btn" id="okS">Guardar</button></p>`);
  m.querySelector("#okS").onclick = () => { const v = s => m.querySelector(s).value; if (!v("#sD")) return alert("Describe lo ocurrido");
    DB.sst.push({ f: v("#sF"), tipo: v("#sT"), d: v("#sD"), trab: +v("#sW"), obra: v("#sL"), accion: v("#sA") || "Por definir", cerrado: false }); save(); m.remove(); hTab = "Seguridad (SST)"; rrhh(); };
}
