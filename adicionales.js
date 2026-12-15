// ===== Adicionales de obra (órdenes de cambio) y cobro por avance (plan de hitos + valorizaciones) =====
const ai = (d, c, u, p, mat, mo, ter) => ({ d, c, u, p, mat, mo, ter });
const ADIC_SEED = [
  { num: 1, obra: "OB-26-041", fecha: "2026-11-24", tipo: "Adicional", motivo: "Pedido del cliente", d: "Dos probadores adicionales con espejo", estado: "Aprobado", aprobF: "2026-11-26", aprobPor: "Lucía Paredes (correo)",
    items: [ai("Probador con espejo y cortina", 2, "und", 3900, 1700, 650, 200)] },
  { num: 1, obra: "OB-26-043", fecha: "2026-11-18", tipo: "Deductivo", motivo: "Pedido del cliente", d: "Se elimina una credenza baja", estado: "Aprobado", aprobF: "2026-11-19", aprobPor: "Andrés Vega (correo)",
    items: [ai("Credenza baja", -1, "und", 2650, 1100, 450, 0)] },
  { num: 1, obra: "OB-26-045", fecha: "2026-12-02", tipo: "Adicional", motivo: "Cambio de diseño", d: "Cambio de laca blanca a acabado metálico champagne en exhibidores", estado: "Enviado",
    items: [ai("Sobrecosto acabado metálico por exhibidor", 18, "und", 690, 280, 120, 70)] },
  { num: 2, obra: "OB-26-041", fecha: "2026-12-03", tipo: "Adicional", motivo: "Condición de obra", d: "Refuerzo de muro para panel ranurado (muro de drywall no portante)", estado: "Borrador",
    items: [ai("Refuerzo con perfiles y OSB 18 mm", 12, "ml", 185, 70, 45, 0)] }
];
const adicT = a => { let v = 0, c = { Material: 0, "Mano de obra": 0, Terceros: 0 }; a.items.forEach(i => { v += i.c * i.p; c.Material += i.c * i.mat; c["Mano de obra"] += i.c * i.mo; c.Terceros += i.c * i.ter; }); const cost = c.Material + c["Mano de obra"] + c.Terceros; return { venta: r2(v), costo: r2(cost), cats: c, margen: v ? (v - cost) / v * 100 : 0 }; };
const adNum = a => `AD-${a.obra.slice(-3)}-${String(a.num).padStart(2, "0")}`;
function aplicaAdic(a, signo = 1) { const o = DB.obras.find(x => x.cod == a.obra), t = adicT(a); o.venta = r2(o.venta + signo * t.venta); Object.entries(t.cats).forEach(([k, v]) => o.ppto[k] = r2(o.ppto[k] + signo * v)); }
// plan de cobro por obra: líneas con % y hito que la habilita (-1 = al firmar el contrato)
function planBase(o) {
  if (o.cod == "OB-26-045") return [["Adelanto", 40, -1], ["Avance: fabricación terminada", 30, 5], ["Saldo contra entrega", 30, 8]];
  if (o.cod == "OB-26-043") return [["Adelanto", 50, -1], ["Avance", 30, 4], ["Saldo contra entrega", 20, 8]];
  return [["Adelanto", 50, -1], ["Saldo contra entrega", 50, 8]];
}
if (!DB.adics) {
  DB.adics = structuredClone(ADIC_SEED);
  DB.adics.filter(a => a.estado == "Aprobado").forEach(a => aplicaAdic(a));
  DB.obras.forEach(o => {
    o.ventaOrig = o.venta - DB.adics.filter(a => a.obra == o.cod && a.estado == "Aprobado").reduce((s, a) => s + adicT(a).venta, 0);
    const F = DB.facts.filter(f => f.obra == o.cod).sort((a, b) => a.n - b.n);
    o.plan = planBase(o).map(([conc, pct, hito], i) => ({ conc, pct, hito, fact: F[i] ? F[i].serie : "" }));
    o.modoCobro = o.cod == "OB-26-045" ? "Valorización" : "Hitos";
    if (o.modoCobro == "Hitos") DB.adics.filter(x => x.obra == o.cod && x.estado == "Aprobado").forEach(x => o.plan.push({ conc: `${x.tipo} ${adNum(x)}`, pct: 0, monto: adicT(x).venta, hito: -1, fact: "" }));
  });
  save();
}
const factsObra = cod => DB.facts.filter(f => f.obra == cod && f.estado != "Anulada");
const ESTA = { Borrador: "t-n", Enviado: "t-w", Aprobado: "t-ok", Rechazado: "t-b" };

// ============================ ADICIONALES ============================
function obAdic() {
  const o = OB, L = DB.adics.filter(a => a.obra == o.cod), apr = L.filter(a => a.estado == "Aprobado"), sumA = apr.reduce((s, a) => s + adicT(a).venta, 0);
  document.getElementById("obBody").innerHTML = `<div class="kpis">
   <div class="card kpi"><div class="l">Contrato original</div><div class="v">${f0(o.ventaOrig ?? o.venta)}</div></div>
   <div class="card kpi"><div class="l">Adicionales aprobados</div><div class="v" style="color:${sumA < 0 ? "#D64545" : "#2E9E5B"}">${sumA >= 0 ? "+" : ""}${f0(sumA)}</div><span style="font-size:12px;color:#7F7F7F">${apr.length} aprobados · ${L.filter(a => a.estado == "Enviado").length} esperando al cliente</span></div>
   <div class="card kpi"><div class="l">Contrato actualizado</div><div class="v">${f0(o.venta)}</div><span style="font-size:12px;color:#7F7F7F">sin IGV</span></div>
   <div class="card kpi"><div class="l">Variación</div><div class="v">${((o.venta / (o.ventaOrig || o.venta) - 1) * 100).toFixed(1)}%</div></div></div>
  <div class="card"><h3>Adicionales y deductivos <small><button class="btn" onclick="nuevoAdic()">+ Adicional / deductivo</button></small></h3>
   <table><tr><th>N°</th><th>Fecha</th><th>Tipo</th><th>Descripción</th><th>Motivo</th><th class="r">Venta</th><th class="r">Costo</th><th class="r">Margen</th><th>Estado</th></tr>
   ${L.map(a => { const t = adicT(a); return `<tr class="click" onclick="editAdic('${a.obra}',${a.num})"><td><b>${adNum(a)}</b></td><td>${dmy(a.fecha)}</td><td>${a.tipo}</td><td>${a.d}</td><td>${a.motivo}</td>
    <td class="r" style="color:${t.venta < 0 ? "#D64545" : "inherit"}">${f2(t.venta)}</td><td class="r">${f2(t.costo)}</td><td class="r">${margTag(t.margen)}</td><td onclick="event.stopPropagation()">${selEst("adic", a.obra + "|" + a.num, a.estado)}</td></tr>`; }).join("") || `<tr><td colspan="9">Sin adicionales. Úsalos cuando el cliente pida algo fuera de la cotización o la obra cambie.</td></tr>`}</table>
   <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Al aprobarse, el adicional suma su venta al contrato y su costo al presupuesto de la obra (por tipo). Luego puedes crear su OC y su OT con un clic.</p></div>`;
}
function nuevoAdic() {
  const n = Math.max(0, ...DB.adics.filter(a => a.obra == OB.cod).map(a => a.num)) + 1;
  DB.adics.push({ num: n, obra: OB.cod, fecha: HOY, tipo: "Adicional", motivo: "Pedido del cliente", d: "", estado: "Borrador", items: [ai("", 1, "und", 0, 0, 0, 0)] }); save(); editAdic(OB.cod, n);
}
let AD = null;
function editAdic(obraCod, num) {
  AD = DB.adics.find(a => a.obra == obraCod && a.num == num); OB = DB.obras.find(o => o.cod == obraCod); setMenu("Proyectos");
  const a = AD, ed = a.estado == "Borrador", dis = ed ? "" : "disabled";
  $v().innerHTML = `<div class="top"><div><p><a href="#" onclick="obTab='Adicionales';obra('${a.obra}');return false">← ${a.obra} · ${OB.nombre}</a></p><h1>${a.tipo} ${adNum(a)}</h1>
   <p>${pill(a.estado, ESTA[a.estado])}${a.aprobPor ? ` · aprobado por ${a.aprobPor} el ${dmy(a.aprobF)}` : ""}${a.rechazo ? " · motivo: " + a.rechazo : ""}</p></div>
   <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:end"><button class="btn2" onclick="pdfAdic()">Vista PDF</button>
    ${ed ? `<button class="btn2" onclick="save();alert('Guardado')">Guardar</button><button class="btn2" style="color:#D64545" onclick="if(confirm('¿Eliminar borrador?')){DB.adics=DB.adics.filter(x=>x!=AD);save();obTab='Adicionales';obra('${a.obra}')}">Eliminar</button><button class="btn" onclick="enviarAdic()">Enviar al cliente</button>` : ""}
    ${a.estado == "Enviado" ? `<button class="btn2" onclick="rechAdic()">Rechazado</button><button class="btn" style="background:#2E9E5B" onclick="aprobAdic()">Aprobado por el cliente</button>` : ""}
    ${a.estado == "Aprobado" && a.tipo == "Adicional" ? `<button class="btn2" onclick="ocAdic()">Crear OC de materiales</button><button class="btn2" onclick="modalOT('${a.obra}')">Crear OT</button>` : ""}</div></div>
  <div class="card" style="margin-bottom:14px"><div class="grid4">
   <div><label class="l">Tipo</label><select class="f" ${dis} onchange="AD.tipo=this.value;AD.items.forEach(i=>i.c=(this.value=='Deductivo'?-1:1)*Math.abs(i.c));save();editAdic(AD.obra,AD.num)"><option ${a.tipo == "Adicional" ? "selected" : ""}>Adicional</option><option ${a.tipo == "Deductivo" ? "selected" : ""}>Deductivo</option></select></div>
   <div><label class="l">Motivo</label><select class="f" ${dis} onchange="AD.motivo=this.value;save()">${["Pedido del cliente", "Cambio de diseño", "Condición de obra", "Error de medición (SG asume)"].map(m => `<option ${m == a.motivo ? "selected" : ""}>${m}</option>`).join("")}</select></div>
   <div style="grid-column:span 2"><label class="l">Descripción para el cliente</label><input class="f" ${dis} value="${a.d.replace(/"/g, "&quot;")}" oninput="AD.d=this.value;save()"></div></div>
   ${a.motivo.includes("SG asume") ? `<p style="color:#9a7400;margin:10px 0 0">Este cambio no se le cobra al cliente: pon precio 0 y solo registra el costo. Bajará el margen de la obra.</p>` : ""}</div>
  <div class="card"><h3>Partidas <small>${a.tipo == "Deductivo" ? "cantidades en negativo: restan venta y costo" : "fila naranja = costo interno, no sale en el PDF"}</small></h3><table class="it" id="adIt"></table>
   ${ed ? `<p style="margin:10px 0 0"><button class="btn2" onclick="AD.items.push(ai('',AD.tipo=='Deductivo'?-1:1,'und',0,0,0,0));pintaAdic()">+ Partida</button></p>` : ""}<div id="adTot"></div></div>`;
  pintaAdic();
}
function pintaAdic() {
  const a = AD, dis = a.estado == "Borrador" ? "" : "disabled";
  document.getElementById("adIt").innerHTML = `<tr><th>#</th><th>Descripción</th><th style="width:80px">Cant.</th><th style="width:70px">Und.</th><th style="width:110px">P. unit.</th><th class="r">Parcial</th><th></th></tr>` + a.items.map((i, k) => `
   <tr><td>${k + 1}</td><td><input ${dis} value="${i.d.replace(/"/g, "&quot;")}" oninput="AD.items[${k}].d=this.value;save()"></td><td><input ${dis} type="number" value="${i.c}" oninput="AD.items[${k}].c=+this.value;totAdic()"></td>
    <td><input ${dis} value="${i.u}" oninput="AD.items[${k}].u=this.value;save()"></td><td><input ${dis} type="number" value="${i.p}" oninput="AD.items[${k}].p=+this.value;totAdic()"></td><td class="r" id="adP${k}">${f2(i.c * i.p)}</td>
    <td>${dis ? "" : `<a href="#" onclick="AD.items.splice(${k},1);pintaAdic();return false">✕</a>`}</td></tr>
   <tr class="cost"><td></td><td colspan="6">Costo unit.: material <input ${dis} type="number" value="${i.mat}" oninput="AD.items[${k}].mat=+this.value;totAdic()"> mano de obra <input ${dis} type="number" value="${i.mo}" oninput="AD.items[${k}].mo=+this.value;totAdic()"> terceros <input ${dis} type="number" value="${i.ter}" oninput="AD.items[${k}].ter=+this.value;totAdic()">
    ${dis ? "" : ` · <a href="#" onclick="AD.items[${k}].p=Math.ceil((AD.items[${k}].mat+AD.items[${k}].mo+AD.items[${k}].ter)/(1-META/100));pintaAdic();return false">precio sugerido al ${META}%</a>`}</td></tr>`).join("");
  totAdic();
}
function totAdic() {
  save(); AD.items.forEach((i, k) => { const e = document.getElementById("adP" + k); if (e) e.textContent = f2(i.c * i.p); });
  const t = adicT(AD), o = OB, nv = o.venta + (AD.estado == "Aprobado" ? 0 : t.venta), np = sumO(o.ppto) + (AD.estado == "Aprobado" ? 0 : t.costo), mAntes = (o.venta - sumO(o.ppto)) / o.venta * 100, mDesp = (nv - np) / nv * 100;
  document.getElementById("adTot").innerHTML = `<div style="display:flex;gap:20px;margin-top:14px;align-items:start"><div class="card" style="flex:1;background:#FFF7F2;border-color:#FFD9C4"><b>Impacto en la obra</b><br>
   Contrato: ${f0(o.venta)} → <b>${f0(nv)}</b> · Presupuesto de costo: ${f0(sumO(o.ppto))} → <b>${f0(np)}</b><br>Margen previsto de la obra: ${mAntes.toFixed(1)}% → <b style="color:${mDesp < mAntes - .05 ? "#D64545" : "#2E9E5B"}">${mDesp.toFixed(1)}%</b> · margen del ${AD.tipo.toLowerCase()} ${margTag(t.margen)}</div>
   <table class="tot"><tr><td>Valor venta</td><td class="r">${f2(t.venta)}</td></tr><tr><td>IGV 18%</td><td class="r">${f2(t.venta * .18)}</td></tr><tr style="font-size:16px"><td><b>Total</b></td><td class="r"><b style="color:#FE5000">${f2(t.venta * 1.18)}</b></td></tr></table></div>`;
}
function enviarAdic() { if (!AD.d || !AD.items.some(i => i.d && i.c)) return alert("Completa la descripción y al menos una partida"); AD.estado = "Enviado"; AD.fecha = HOY; save(); alert("Demo: se enviaría el PDF al cliente para su aprobación por correo."); editAdic(AD.obra, AD.num); }
function aprobAdic() { const q = prompt("¿Quién lo aprobó y por qué medio?", cliOf(OB.cli).contacto + " (correo)"); if (q === null) return; AD.estado = "Aprobado"; AD.aprobF = HOY; AD.aprobPor = q; aplicaAdic(AD); save();
  alert(`${adNum(AD)} aprobado. El contrato de ${AD.obra} pasa a ${f0(OB.venta)} y su presupuesto de costo se actualizó.${OB.modoCobro == "Valorización" ? "" : "\nSe agregó una línea al plan de cobro."}`);
  if (OB.modoCobro != "Valorización") OB.plan.push({ conc: `${AD.tipo} ${adNum(AD)}`, pct: 0, monto: adicT(AD).venta, hito: -1, fact: "" }); save(); editAdic(AD.obra, AD.num); }
function rechAdic() { const m = prompt("Motivo del rechazo:", "Precio"); if (m === null) return; AD.estado = "Rechazado"; AD.rechazo = m; save(); editAdic(AD.obra, AD.num); }
function ocAdic() { nuevaOC(AD.obra, AD.items.filter(i => i.mat > 0).map(i => oi("", i.d + " (" + adNum(AD) + ")", Math.abs(i.c), i.u, i.mat))); }
function pdfAdic() {
  const a = AD, o = OB, c = cliOf(o.cli), t = adicT(a), u = s => new URL("img/" + s, location.href).href;
  verDoc(`${a.tipo} ${adNum(a)}`, `<html><body style="font:12px Calibri,sans-serif;color:#454142;margin:30px 40px"><div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #FE5000;padding-bottom:10px">
  <img src="${u("logo_color.png")}" style="height:50px"><div style="text-align:right"><b style="font:bold 19px 'Century Gothic';color:#FE5000">${a.tipo.toUpperCase()} DE OBRA ${adNum(a)}</b><br>${DB.cfg.razon} · RUC ${DB.cfg.ruc}</div></div>
  <div style="background:#F5F5F3;padding:10px;margin:12px 0"><b>Cliente:</b> ${c.razon} · <b>Atención:</b> ${c.contacto}<br><b>Obra:</b> ${o.cod} · ${o.nombre} · Cotización original N° ${o.cot}<br><b>Fecha:</b> ${dmy(a.fecha)} · <b>Motivo:</b> ${a.motivo}</div>
  <p><b>Descripción:</b> ${a.d}</p>
  <table style="width:100%;border-collapse:collapse"><tr style="background:#454142;color:#fff"><th style="padding:6px;text-align:left">#</th><th style="text-align:left">Partida</th><th>Cant.</th><th>Und.</th><th style="text-align:right">P. unit.</th><th style="text-align:right;padding-right:6px">Parcial</th></tr>
  ${a.items.map((i, k) => `<tr style="border-bottom:1px solid #ddd"><td style="padding:6px">${k + 1}</td><td>${i.d}</td><td style="text-align:center">${i.c}</td><td style="text-align:center">${i.u}</td><td style="text-align:right">${f2(i.p)}</td><td style="text-align:right;padding-right:6px">${f2(i.c * i.p)}</td></tr>`).join("")}</table>
  <table style="width:280px;margin:10px 0 0 auto"><tr><td>Valor venta</td><td style="text-align:right">${f2(t.venta)}</td></tr><tr><td>IGV</td><td style="text-align:right">${f2(t.venta * .18)}</td></tr><tr><td><b>Total</b></td><td style="text-align:right"><b>${f2(t.venta * 1.18)}</b></td></tr></table>
  <div style="background:#FFF7F2;padding:10px;margin-top:12px"><b>Resumen del contrato (sin IGV):</b> contrato vigente ${f2(o.venta - (a.estado == "Aprobado" ? t.venta : 0))} ${a.tipo == "Deductivo" ? "−" : "+"} este ${a.tipo.toLowerCase()} ${f2(Math.abs(t.venta))} = <b>nuevo contrato ${f2(o.venta + (a.estado == "Aprobado" ? 0 : t.venta))}</b>. Plazo de entrega: se mantiene salvo indicación.</div>
  <div style="display:flex;justify-content:space-around;margin-top:60px;text-align:center"><div>_____________________<br>SG Creativa</div><div>_____________________<br>Conformidad del cliente<br>${c.contacto}</div></div>
  <p style="text-align:center;color:#999;font-size:10px;margin-top:30px">Documento de demostración · datos ficticios</p></body></html>`);
}

// ============================ COBROS: hitos y valorizaciones ============================
function obCobros() {
  const o = OB, F = factsObra(o.cod), fact = F.reduce((s, f) => s + f.base, 0), cob = F.reduce((s, f) => s + f.cobrado, 0), tot = F.reduce((s, f) => s + f.total, 0);
  const ganado = o.venta * o.avance / 100, porFact = o.venta - fact;
  let body = "";
  if (o.modoCobro == "Hitos") {
    const base0 = o.ventaOrig ?? o.venta, lin = o.plan.map((l, k) => { const monto = l.monto != null ? l.monto : r2(base0 * l.pct / 100), hitoOk = l.hito < 0 || (o.hitos[l.hito] || {}).ok, f = DB.facts.find(x => x.serie == l.fact);
      const est = f ? (pendF(f) <= .5 ? pill("Cobrado", "t-ok") : pill("Facturado " + f.serie, "t-w")) : hitoOk ? pill("Listo para facturar", "t-n") : pill("Espera hito", "t-b");
      return `<tr><td>${k + 1}</td><td>${l.conc}</td><td class="r">${l.monto != null ? "—" : l.pct + "%"}</td><td>${l.hito < 0 ? "Al firmar" : o.hitos[l.hito].n + (hitoOk ? " ✔" : "")}</td><td class="r">${f2(monto)}</td><td class="r">${f2(monto * 1.18)}</td><td>${est}</td>
       <td>${!f && hitoOk ? `<button class="btn" onclick="facturarLinea(${k})">Facturar</button>` : ""}</td></tr>`; }).join("");
    const pctTot = o.plan.filter(l => l.monto == null).reduce((s, l) => s + l.pct, 0);
    body = `<div class="card"><h3>Plan de cobro por hitos <small>cada cuota se habilita cuando se cumple su hito en el cronograma</small></h3>
     <table><tr><th>#</th><th>Concepto</th><th class="r">% del contrato original</th><th>Se factura cuando…</th><th class="r">Valor venta</th><th class="r">Con IGV</th><th>Estado</th><th></th></tr>${lin}</table>
     ${Math.abs(pctTot - 100) > .1 ? `<p style="color:#D64545">⚠ Los porcentajes del plan suman ${pctTot}%, no 100%.</p>` : ""}
     <p style="margin:10px 0 0;display:flex;gap:6px"><button class="btn2" onclick="editPlan()">Editar plan</button><button class="btn2" onclick="OB.modoCobro='Valorización';save();obra(OB.cod)">Cambiar a valorizaciones por avance</button></p></div>`;
  } else {
    const vals = F.filter(f => /^Valorización/.test(f.concepto)), sug = r2(Math.max(0, ganado - fact));
    body = `<div class="row r21"><div class="card"><h3>Valorización por avance <small>se factura el % ejecutado menos lo ya facturado</small></h3>
     <table><tr><td>Contrato actualizado (con adicionales)</td><td class="r">${f2(o.venta)}</td></tr><tr><td>Avance físico a la fecha</td><td class="r"><b>${o.avance}%</b></td></tr>
      <tr><td>Monto ejecutado (contrato × avance)</td><td class="r">${f2(ganado)}</td></tr><tr><td>(−) Ya facturado (adelantos y valorizaciones anteriores)</td><td class="r">−${f2(fact)}</td></tr>
      <tr style="font-size:16px"><td><b>Valorización N° ${vals.length + 1} sugerida</b></td><td class="r"><b style="color:#FE5000">${f2(sug)}</b></td></tr></table>
     ${sug > 0 ? `<p style="margin:12px 0 0;display:flex;gap:6px"><button class="btn2" onclick="pdfValor()">Ver hoja de valorización</button><button class="btn" onclick="facturarValor()">Facturar valorización N° ${vals.length + 1}</button></p>` : `<p style="color:#7F7F7F">No hay monto por valorizar: lo facturado ya cubre el avance. Actualiza el % de avance físico arriba cuando avance la obra.</p>`}
     <p style="margin:10px 0 0"><button class="btn2" onclick="OB.modoCobro='Hitos';save();obra(OB.cod)">Cambiar a plan por hitos</button></p></div>
     <div class="card"><h3>Ejecutado vs. facturado</h3>${barra("Ejecutado", ganado, o.venta, "#454142")}${barra("Facturado", fact, o.venta, "#FE5000")}${barra("Cobrado (sin IGV)", cob / 1.18, o.venta, "#2E9E5B")}
      <p style="font-size:12px;color:#7F7F7F">${fact > ganado ? "Vas facturando por delante del avance (normal con adelanto)." : "Hay trabajo hecho sin facturar: valorízalo."}</p></div></div>`;
  }
  document.getElementById("obBody").innerHTML = `<div class="kpis">
   <div class="card kpi"><div class="l">Contrato (sin IGV)</div><div class="v">${f0(o.venta)}</div><span style="font-size:12px;color:#7F7F7F">modo: ${o.modoCobro == "Hitos" ? "plan por hitos" : "valorización por avance"}</span></div>
   <div class="card kpi"><div class="l">Facturado</div><div class="v">${f0(fact)}</div><span style="font-size:12px;color:#7F7F7F">${(fact / o.venta * 100).toFixed(0)}% del contrato</span></div>
   <div class="card kpi"><div class="l">Cobrado</div><div class="v">${f0(cob)}</div><span class="${tot - cob > .5 ? "dn" : "up"}">${f0(tot - cob)} pendiente</span></div>
   <div class="card kpi"><div class="l">Por facturar</div><div class="v">${f0(porFact)}</div></div></div>${body}
  <div class="card" style="margin-top:14px"><h3>Facturas de la obra</h3><table><tr><th>Factura</th><th>Fecha</th><th>Concepto</th><th class="r">Valor venta</th><th class="r">Total</th><th>Estado</th></tr>
   ${F.map(f => { const [t, c] = estF(f); return `<tr class="click" onclick="verFact(${f.n})"><td>${f.serie}</td><td>${dmy(f.fecha)}</td><td>${f.concepto}</td><td class="r">${f2(f.base)}</td><td class="r">${f2(f.total)}</td><td>${pill(t, c)}</td></tr>`; }).join("") || "<tr><td>Sin facturas</td></tr>"}</table></div>`;
}
const barra = (n, v, mx, c) => `<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;font-size:12px"><span>${n}</span><b>${f0(v)} · ${(v / mx * 100).toFixed(0)}%</b></div><div class="bar" style="height:12px"><i style="width:${Math.min(100, v / mx * 100)}%;background:${c}"></i></div></div>`;
function emitirFactObra(base, concepto) {
  DB.corrFact++; const f = fa(DB.corrFact, OB.cli, OB.cod, HOY, 30, concepto, r2(base), 0); DB.facts.push(f); save();
  alert(`Factura ${f.serie} emitida por ${f2(f.total)} (con IGV). Demo: en la versión real Nubefact la envía a SUNAT.`); return f;
}
function facturarLinea(k) { const l = OB.plan[k], m = l.monto != null ? l.monto : (OB.ventaOrig ?? OB.venta) * l.pct / 100; if (!confirm(`¿Emitir factura "${l.conc}" por ${f2(m * 1.18)} con IGV?`)) return; l.fact = emitirFactObra(m, `${l.conc} ${OB.nombre}`).serie; save(); obra(OB.cod); }
function facturarValor() {
  const F = factsObra(OB.cod), n = F.filter(f => /^Valorización/.test(f.concepto)).length + 1, sug = r2(OB.venta * OB.avance / 100 - F.reduce((s, f) => s + f.base, 0));
  if (sug <= 0 || !confirm(`¿Emitir la valorización N° ${n} por ${f2(sug * 1.18)} con IGV (avance ${OB.avance}%)?`)) return;
  emitirFactObra(sug, `Valorización N° ${n} · avance ${OB.avance}% · ${OB.nombre}`); obra(OB.cod);
}
function pdfValor() {
  const o = OB, c = cliOf(o.cli), F = factsObra(o.cod), fact = F.reduce((s, f) => s + f.base, 0), n = F.filter(f => /^Valorización/.test(f.concepto)).length + 1, ej = o.venta * o.avance / 100, u = s => new URL("img/" + s, location.href).href;
  const adics = DB.adics.filter(a => a.obra == o.cod && a.estado == "Aprobado");
  const fila = (a, b, bold) => `<tr style="${bold ? "font-weight:bold;background:#F5F5F3" : ""}"><td style="padding:6px;border-bottom:1px solid #ddd">${a}</td><td style="text-align:right;padding:6px;border-bottom:1px solid #ddd">${b}</td></tr>`;
  verDoc(`Valorización N° ${n}`, `<html><body style="font:12px Calibri,sans-serif;color:#454142;margin:30px 40px"><div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #FE5000;padding-bottom:10px">
   <img src="${u("logo_color.png")}" style="height:50px"><div style="text-align:right"><b style="font:bold 19px 'Century Gothic';color:#FE5000">VALORIZACIÓN N° ${n}</b><br>${o.cod} · ${o.nombre} · al ${dmy(HOY)}</div></div>
   <p><b>Cliente:</b> ${c.razon} · RUC ${c.ruc} · <b>Atención:</b> ${c.contacto}</p>
   <table style="width:100%;border-collapse:collapse">${fila("Contrato original (cotización N° " + o.cot + ")", f2(o.ventaOrig ?? o.venta))}
   ${adics.map(a => fila(`${a.tipo} ${adNum(a)}: ${a.d}`, f2(adicT(a).venta))).join("")}${fila("Contrato actualizado", f2(o.venta), 1)}
   ${fila("Avance físico ejecutado", o.avance + "%")}${fila("Monto ejecutado acumulado", f2(ej))}${fila("(−) Facturado anteriormente", "−" + f2(fact))}
   ${fila("Valorización del periodo (valor venta)", f2(ej - fact), 1)}${fila("IGV 18%", f2((ej - fact) * .18))}${fila("Total a facturar", f2((ej - fact) * 1.18), 1)}${fila("Detracción " + DB.cfg.det + "% (Banco de la Nación)", f2((ej - fact) * 1.18 * DB.cfg.det / 100))}</table>
   <p>Se adjunta el sustento del avance: fotos de obra y reporte del jefe de proyectos.</p>
   <div style="display:flex;justify-content:space-around;margin-top:60px;text-align:center"><div>_____________________<br>Jefe de proyectos · SG Creativa</div><div>_____________________<br>Conformidad del cliente</div></div>
   <p style="text-align:center;color:#999;font-size:10px;margin-top:30px">Documento de demostración · datos ficticios</p></body></html>`);
}
function editPlan() {
  const o = OB, m = modal(`<h3>Plan de cobro · ${o.cod}</h3><div id="plL"></div><button class="btn2" id="plA">+ Cuota</button>
   <p style="font-size:12px;color:#7F7F7F">Las cuotas ya facturadas no se pueden cambiar.</p><p style="text-align:right;margin:10px 0 0"><button class="btn" id="plOk">Guardar</button></p>`);
  const pintar = () => { m.querySelector("#plL").innerHTML = o.plan.map((l, k) => `<div style="display:flex;gap:6px;margin-bottom:6px"><input class="f" ${l.fact ? "disabled" : ""} value="${l.conc}" data-k="${k}" data-f="conc">
    <input class="f" style="width:80px" type="number" ${l.fact || l.monto != null ? "disabled" : ""} value="${l.pct}" data-k="${k}" data-f="pct"><select class="f" ${l.fact ? "disabled" : ""} data-k="${k}" data-f="hito"><option value="-1">Al firmar</option>${o.hitos.map((h, i) => `<option value="${i}" ${i == l.hito ? "selected" : ""}>${h.n}</option>`).join("")}</select></div>`).join(""); };
  pintar(); m.querySelector("#plA").onclick = () => { leer(); o.plan.push({ conc: "Avance", pct: 0, hito: 4, fact: "" }); pintar(); };
  const leer = () => m.querySelectorAll("[data-k]").forEach(e => { const l = o.plan[e.dataset.k]; l[e.dataset.f] = e.dataset.f == "conc" ? e.value : +e.value; });
  m.querySelector("#plOk").onclick = () => { leer(); save(); m.remove(); obra(o.cod); };
}
