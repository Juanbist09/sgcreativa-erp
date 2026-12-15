// ===== Inventario simplificado: sin código visible, categorías Accesorios y Pintura, e inventario de herramientas con código =====
// El código (sku) se mantiene solo por dentro para enlazar OC, OT y movimientos; el usuario no lo ve ni lo escribe.
(function migrarInv() {
  let cambio = false;
  DB.inv.forEach(i => { const n = { Herrajes: "Accesorios", Acabados: "Pintura" }[i.cat]; if (n) { i.cat = n; cambio = true; } });
  const nuevos = [
    ["Tapatornillo adhesivo blanco (plancha 50)", "Accesorios", "plancha", 45, 4.5, "C-05"],
    ["Tapatornillo adhesivo roble (plancha 50)", "Accesorios", "plancha", 30, 4.5, "C-05"],
    ["Corredera oculta cierre suave 50 cm", "Accesorios", "par", 40, 46, "C-01"],
    ["Bisagra recta 35 mm sin cierre lento", "Accesorios", "und", 250, 1.6, "C-02"],
    ["Pistón a gas 100 N para puerta abatible", "Accesorios", "und", 24, 12, "C-06"],
    ["Regatón nivelador 1/4\"", "Accesorios", "und", 160, 1.1, "C-07"],
    ["Laca poliuretano mate (galón)", "Pintura", "gal", 14, 95, "D-03"],
    ["Sellador para madera (galón)", "Pintura", "gal", 10, 62, "D-03"],
    ["Thinner acrílico (galón)", "Pintura", "gal", 18, 28, "D-04"],
    ["Esmalte sintético blanco (galón)", "Pintura", "gal", 8, 58, "D-04"]
  ];
  if (!DB.inv.some(i => i.sku.startsWith("AUT-"))) { nuevos.forEach(([d, cat, u, stock, costo, ubic], k) => DB.inv.push({ sku: "AUT-" + (k + 1), d, cat, u, stock, min: 0, costo, ubic })); cambio = true; }
  if (!DB.herr) { cambio = true;
    DB.herr = [
      ["Taladro percutor 13 mm", "Bosch", "Disponible", "", 420, "2024-03-10"], ["Atornillador inalámbrico 18 V", "Makita", "En obra", "OB-26-041", 690, "2025-01-15"],
      ["Atornillador inalámbrico 18 V", "Makita", "En obra", "OB-26-043", 690, "2025-01-15"], ["Sierra circular 7¼\"", "DeWalt", "Disponible", "", 580, "2023-08-02"],
      ["Ingletadora 10\"", "DeWalt", "Mantenimiento", "", 1450, "2023-08-02"], ["Caladora", "Bosch", "Disponible", "", 380, "2024-06-21"],
      ["Router / fresadora 1/2\"", "Makita", "Disponible", "", 890, "2024-02-05"], ["Lijadora orbital", "Bosch", "En obra", "OB-26-045", 310, "2024-06-21"],
      ["Esmeril angular 4½\"", "Bosch", "Disponible", "", 260, "2024-09-12"], ["Máquina de soldar inverter 200 A", "Lincoln", "Disponible", "", 1200, "2023-11-30"],
      ["Compresora 50 L", "Truper", "Disponible", "", 980, "2023-05-14"], ["Pistola de pintura HVLP", "Truper", "En obra", "OB-26-045", 240, "2024-04-03"],
      ["Nivel láser de líneas", "Bosch", "En obra", "OB-26-046", 750, "2025-02-11"], ["Escalera tijera 8 pasos", "Escalumex", "En obra", "OB-26-046", 520, "2023-05-14"],
      ["Wincha 8 m", "Stanley", "Disponible", "", 45, "2025-06-01"], ["Engrapadora neumática", "Truper", "Baja", "", 180, "2022-10-09"]
    ].map(([d, marca, est, obra, valor, compra], k) => ({ cod: "HER-" + String(k + 1).padStart(3, "0"), d, marca, est, obra, valor, compra, hist: obra ? [{ f: "2026-11-25", t: "Salida", obra }] : [] }));
  }
  if (cambio) save();
})();
const INV_CATS_ORDEN = ["Tableros", "Accesorios", "Metal", "Pintura", "Eléctricos"];
const EST_HERR = { Disponible: "t-ok", "En obra": "t-n", Mantenimiento: "t-w", Baja: "t-b" };

inventario = function () {
  const val = DB.inv.reduce((a, i) => a + i.stock * i.costo, 0), enObra = DB.herr.filter(h => h.est == "En obra").length;
  $v().innerHTML = `<div class="top"><div><h1>Inventario</h1><p>Materiales, accesorios, pintura, herramientas, movimientos y retazos</p></div>
   <div>${iTab == "Herramientas" ? `<button class="btn" onclick="modalHerr()">+ Herramienta</button>` : `<button class="btn2" onclick="modalMov('Salida')">Salida a obra</button> <button class="btn2" onclick="modalMov('Ajuste')">Ajuste</button> <button class="btn" onclick="modalItem()">+ Material</button>`}</div></div>
  <div class="kpis"><div class="card kpi"><div class="l">Valor del inventario</div><div class="v">${f0(val)}</div><span style="font-size:12px;color:#7F7F7F">materiales a costo promedio</span></div>
   <div class="card kpi"><div class="l">Materiales y accesorios</div><div class="v">${DB.inv.length}</div><span style="font-size:12px;color:#7F7F7F">${DB.inv.filter(i => i.cat == "Accesorios").length} accesorios · ${DB.inv.filter(i => i.cat == "Pintura").length} pinturas</span></div>
   <div class="card kpi"><div class="l">Herramientas</div><div class="v">${DB.herr.filter(h => h.est != "Baja").length}</div><span style="font-size:12px;color:#7F7F7F">${enObra} en obra · ${DB.herr.filter(h => h.est == "Mantenimiento").length} en mantenimiento</span></div>
   <div class="card kpi"><div class="l">Retazos aprovechables</div><div class="v">${DB.retazos.length}</div></div></div>
  <div class="tabs">${["Stock", "Herramientas", "Movimientos", "Retazos"].map(t => `<button class="${t == iTab ? "on" : ""}" onclick="iTab='${t}';inventario()">${t}</button>`).join("")}</div><div id="iBody"></div>`;
  ({ Stock: invStock, Herramientas: invHerr, Movimientos: invMovs, Retazos: invRet })[iTab]();
};
invStock = function () {
  const presentes = new Set(DB.inv.map(i => i.cat)), cats = ["Todas", ...INV_CATS_ORDEN.filter(c => presentes.has(c)), ...[...presentes].filter(c => !INV_CATS_ORDEN.includes(c))];
  if (!cats.includes(iCat)) iCat = "Todas";
  const L = DB.inv.filter(i => iCat == "Todas" || i.cat == iCat).sort((a, b) => cats.indexOf(a.cat) - cats.indexOf(b.cat) || a.d.localeCompare(b.d));
  const reservado = s => DB.ots.filter(o => !o.consumida && o.est != "Listo").reduce((a, o) => a + (o.bom.find(b => b[0] == s) || [0, 0])[1], 0);
  document.getElementById("iBody").innerHTML = `<div style="margin-bottom:10px">${cats.map(c => `<button class="btn2" style="${c == iCat ? "border-color:#FE5000;color:#FE5000" : ""}" onclick="iCat='${c}';invStock()">${c}</button>`).join(" ")}</div>
  <div class="card"><table><tr><th>Material</th><th>Categoría</th><th>Ubic.</th><th class="r">Stock</th><th class="r">Reservado OT</th><th class="r">Costo prom.</th><th class="r">Valor</th></tr>
  ${L.map(i => { const r = reservado(i.sku);
    return `<tr><td><b>${i.d}</b></td><td>${i.cat}</td><td>${i.ubic || "—"}</td><td class="r"><b>${i.stock}</b> ${i.u}</td><td class="r" style="color:${r > i.stock ? "#D64545" : "inherit"}">${r || "—"}</td><td class="r">${f2(i.costo)}</td><td class="r">${f0(i.stock * i.costo)}</td></tr>`; }).join("")}
   <tr style="font-weight:bold"><td colspan="6">Total ${iCat == "Todas" ? "" : iCat.toLowerCase()}</td><td class="r">${f0(L.reduce((a, i) => a + i.stock * i.costo, 0))}</td></tr></table>
  <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Reservado = lo que piden las órdenes de trabajo que aún no sacan material (en rojo si supera el stock).</p></div>`;
};
modalItem = function () {
  const cats = [...new Set([...INV_CATS_ORDEN, ...DB.inv.map(i => i.cat)])];
  const m = modal(`<h3>Nuevo material</h3><div class="grid4" style="grid-template-columns:1fr 1fr">
   <div style="grid-column:span 2"><label class="l">Descripción</label><input class="f" id="nD" placeholder="Ej. Corredera telescópica 50 cm"></div>
   <div><label class="l">Categoría</label><select class="f" id="nC">${cats.map(c => `<option>${c}</option>`).join("")}</select></div><div><label class="l">Unidad</label><input class="f" id="nU" value="und"></div>
   <div><label class="l">Ubicación</label><input class="f" id="nUb" placeholder="C-01"></div><div><label class="l">Costo referencial S/</label><input class="f" type="number" id="nCo"></div>
   <div><label class="l">Stock inicial</label><input class="f" type="number" id="nSt" value="0"></div></div>
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="okI">Guardar</button></p>`);
  m.querySelector("#okI").onclick = () => { const v = id => m.querySelector(id).value.trim(); if (!v("#nD")) return alert("Escribe la descripción");
    if (DB.inv.some(i => i.d.toLowerCase() == v("#nD").toLowerCase())) return alert("Ese material ya existe");
    DB.inv.push({ sku: "AUT-" + Date.now(), d: v("#nD"), cat: v("#nC"), u: v("#nU") || "und", stock: +v("#nSt") || 0, min: 0, costo: +v("#nCo") || 0, ubic: v("#nUb") }); save(); m.remove(); iCat = v("#nC"); inventario(); };
};

// ============================ HERRAMIENTAS ============================
let hFil = "Todas";
function invHerr() {
  const L = DB.herr.filter(h => hFil == "Todas" || h.est == hFil), val = DB.herr.filter(h => h.est != "Baja").reduce((a, h) => a + h.valor, 0);
  const porObra = {}; DB.herr.filter(h => h.est == "En obra").forEach(h => (porObra[h.obra] = porObra[h.obra] || []).push(h.cod));
  document.getElementById("iBody").innerHTML = `<div style="margin-bottom:10px">${["Todas", ...Object.keys(EST_HERR)].map(c => `<button class="btn2" style="${c == hFil ? "border-color:#FE5000;color:#FE5000" : ""}" onclick="hFil='${c}';invHerr()">${c} (${c == "Todas" ? DB.herr.length : DB.herr.filter(h => h.est == c).length})</button>`).join(" ")}</div>
  <div><div class="card" style="margin-bottom:14px"><table><tr><th>Código</th><th>Herramienta</th><th>Marca</th><th>Estado</th><th>Dónde está</th><th class="r">Valor</th><th></th></tr>
   ${L.map(h => { const k = DB.herr.indexOf(h), ob = DB.obras.find(o => o.cod == h.obra);
    return `<tr><td style="white-space:nowrap"><b>${h.cod}</b></td><td>${h.d}</td><td>${h.marca}</td><td><span class="tag ${EST_HERR[h.est]}">${h.est}</span></td><td>${h.est == "En obra" ? `${h.obra}<br><small style="color:#7F7F7F">${ob ? ob.nombre : ""}</small>` : h.est == "Baja" ? "—" : "Almacén"}</td><td class="r" style="white-space:nowrap">${f0(h.valor)}</td>
     <td style="white-space:nowrap">${h.est == "Disponible" ? `<button class="btn2" onclick="herrSalida(${k})">Enviar a obra</button>` : h.est == "En obra" ? `<button class="btn2" onclick="herrMover(${k},'Disponible','Devolución')">Devolver</button>` : h.est == "Mantenimiento" ? `<button class="btn2" onclick="herrMover(${k},'Disponible','Vuelve de mantenimiento')">Reparada</button>` : ""}
      <a href="#" onclick="modalHerr(${k});return false" style="margin-left:6px">Editar</a></td></tr>`; }).join("") || `<tr><td colspan="7">Sin herramientas en este filtro</td></tr>`}</table></div>
   <div class="card"><h3>Herramientas en obra</h3>${Object.entries(porObra).map(([c, hs]) => `<p style="margin:0 0 8px;font-size:13px"><b>${c}</b> · ${(DB.obras.find(o => o.cod == c) || {}).nombre || ""}<br><span style="color:#7F7F7F">${hs.join(", ")}</span></p>`).join("") || `<p style="color:#7F7F7F">Ninguna herramienta fuera del almacén.</p>`}
    <table style="margin-top:12px"><tr><td>Valor de herramientas activas</td><td class="r"><b>${f0(val)}</b></td></tr><tr><td>Dadas de baja</td><td class="r">${DB.herr.filter(h => h.est == "Baja").length}</td></tr></table>
    <p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">El código (HER-001…) va pegado o grabado en la herramienta para controlar salidas y devoluciones.</p></div></div>`;
}
function herrSalida(k) {
  const h = DB.herr[k], m = modal(`<h3>Enviar ${h.cod} · ${h.d}</h3><label class="l">Obra</label><select class="f" id="hO">${obrasAct().map(o => `<option value="${o.cod}">${o.cod} · ${o.nombre}</option>`).join("")}</select>
   <label class="l" style="margin-top:8px">Responsable</label><input class="f" id="hR" placeholder="Nombre de quien la recibe"><p style="text-align:right;margin:14px 0 0"><button class="btn" id="hOk">Registrar salida</button></p>`);
  m.querySelector("#hOk").onclick = () => { h.est = "En obra"; h.obra = m.querySelector("#hO").value; h.resp = m.querySelector("#hR").value; h.hist.push({ f: HOY, t: "Salida", obra: h.obra, resp: h.resp }); save(); m.remove(); invHerr(); };
}
function herrMover(k, est, t) { const h = DB.herr[k]; h.hist.push({ f: HOY, t, obra: h.obra }); h.est = est; h.obra = ""; save(); invHerr(); }
function modalHerr(k) {
  const nueva = k == null, h = nueva ? { cod: "HER-" + String(Math.max(0, ...DB.herr.map(x => +x.cod.slice(4))) + 1).padStart(3, "0"), d: "", marca: "", est: "Disponible", obra: "", valor: "", compra: HOY, hist: [] } : DB.herr[k];
  const m = modal(`<h3>${nueva ? "Nueva herramienta" : "Editar " + h.cod}</h3><div class="grid4" style="grid-template-columns:1fr 1fr">
   <div><label class="l">Código</label><input class="f" id="hC" value="${h.cod}"></div><div><label class="l">Marca</label><input class="f" id="hM" value="${h.marca}"></div>
   <div style="grid-column:span 2"><label class="l">Herramienta</label><input class="f" id="hD" value="${h.d}" placeholder="Ej. Taladro percutor 13 mm"></div>
   <div><label class="l">Valor S/</label><input class="f" type="number" id="hV" value="${h.valor}"></div><div><label class="l">Fecha de compra</label><input class="f" type="date" id="hF" value="${h.compra}"></div>
   <div><label class="l">Estado</label><select class="f" id="hE">${Object.keys(EST_HERR).map(e => `<option ${e == h.est ? "selected" : ""}>${e}</option>`).join("")}</select></div></div>
   ${h.hist.length ? `<p style="font-size:12px;color:#7F7F7F;margin:10px 0 0">Historial: ${h.hist.map(x => `${dmy(x.f)} ${x.t}${x.obra ? " " + x.obra : ""}`).join(" · ")}</p>` : ""}
   <p style="text-align:right;margin:14px 0 0"><button class="btn" id="hOk">Guardar</button></p>`);
  m.querySelector("#hOk").onclick = () => { const v = id => m.querySelector(id).value.trim(), cod = v("#hC").toUpperCase();
    if (!cod || !v("#hD")) return alert("Completa código y herramienta");
    if (DB.herr.some(x => x.cod == cod && x !== h)) return alert("Ese código ya está usado");
    Object.assign(h, { cod, d: v("#hD"), marca: v("#hM"), valor: +v("#hV") || 0, compra: v("#hF") });
    const e = v("#hE"); if (e != h.est) { if (e != "En obra") h.obra = ""; h.hist.push({ f: HOY, t: e }); h.est = e; if (e == "En obra" && !h.obra) { h.est = "Disponible"; save(); m.remove(); return herrSalida(DB.herr.includes(h) ? DB.herr.indexOf(h) : DB.herr.push(h) - 1); } }
    if (nueva) DB.herr.push(h); save(); m.remove(); hFil = "Todas"; invHerr(); };
}
