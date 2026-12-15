// ===== Producción simplificada: 3 áreas (Tablero, Corte, Control de calidad), cada una con Pendiente / En proceso / Culminado =====
// Cada tarjeta es una orden de compra (OC) que se sube con su archivo (PDF, foto o Excel). Los nombres de los talleres se agregarán después.
const P_AREAS = ["Tablero", "Corte", "Control de calidad"], P_EST = ["Pendiente", "En proceso", "Culminado"];
const P_COL = { Pendiente: "#C9C9C6", "En proceso": "#FE5000", Culminado: "#2E9E5B" };
if (!DB.prodOC) {
  DB.prodOC = [
    { id: 1, area: "Tablero", est: "En proceso", num: "OC-0101", obra: "OB-26-041", d: "Muebles de caja con cuarzo", fecha: "2026-11-28", req: "2026-12-09", archivos: [] },
    { id: 2, area: "Tablero", est: "Pendiente", num: "OC-0102", obra: "OB-26-044", d: "Mostrador stand Expocafé", fecha: "2026-12-03", req: "2026-12-20", archivos: [] },
    { id: 3, area: "Corte", est: "En proceso", num: "OC-0103", obra: "OB-26-041", d: "Corte de góndolas perimetrales 12 ml", fecha: "2026-11-30", req: "2026-12-06", archivos: [] },
    { id: 4, area: "Corte", est: "Culminado", num: "OC-0098", obra: "OB-26-043", d: "Corte de escritorios operativos", fecha: "2026-11-18", req: "2026-11-25", archivos: [] },
    { id: 5, area: "Control de calidad", est: "Pendiente", num: "OC-0099", obra: "OB-26-045", d: "Vitrinas showroom", fecha: "2026-11-26", req: "2026-12-05", archivos: [] },
    { id: 6, area: "Control de calidad", est: "Culminado", num: "OC-0095", obra: "OB-26-046", d: "Isla mall Jockey", fecha: "2026-11-20", req: "2026-12-02", archivos: [] }
  ]; save();
}
let pArea = "Tablero";
produccion = function () {
  if (!P_AREAS.includes(pArea)) pArea = "Tablero";
  const L = DB.prodOC, cnt = (a, e) => L.filter(o => o.area == a && (!e || o.est == e)).length, atr = L.filter(o => o.est != "Culminado" && o.req < HOY);
  $v().innerHTML = `<div class="top"><div><h1>Producción</h1><p>Órdenes de compra del taller por área: pendiente, en proceso y culminado</p></div><button class="btn" onclick="modalPOC()">+ Subir orden de compra</button></div>
  <div class="kpis">${P_AREAS.map(a => `<div class="card kpi"><div class="l">${a}</div><div class="v">${cnt(a) - cnt(a, "Culminado")}</div><span style="font-size:12px;color:#7F7F7F">${cnt(a, "Pendiente")} pendientes · ${cnt(a, "En proceso")} en proceso · ${cnt(a, "Culminado")} culminadas</span></div>`).join("")}
   <div class="card kpi"><div class="l">Atrasadas</div><div class="v" style="color:${atr.length ? "#D64545" : "#2E9E5B"}">${atr.length}</div><span style="font-size:12px;color:#7F7F7F">fecha requerida vencida</span></div></div>
  <div class="tabs">${P_AREAS.map(a => `<button class="${a == pArea ? "on" : ""}" onclick="pArea='${a}';produccion()">${a} <small style="opacity:.7">${cnt(a) - cnt(a, "Culminado")}</small></button>`).join("")}</div>
  <p style="color:#7F7F7F;font-size:12px;margin-top:0">Arrastra cada orden a su columna o usa las flechas. Clic en la tarjeta para ver o adjuntar archivos.</p>
  <style>@media(max-width:820px){.pKan{grid-template-columns:1fr!important}}</style><div class="pKan" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px">${P_EST.map(e => { const C = L.filter(o => o.area == pArea && o.est == e).sort((a, b) => a.req.localeCompare(b.req));
    return `<div class="card" style="background:#F5F5F3;padding:12px" ondragover="event.preventDefault()" ondrop="pMover(+event.dataTransfer.getData('poc'),'${e}')">
     <h3 style="margin-bottom:10px"><span><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${P_COL[e]};margin-right:6px"></i>${e}</span><small>${C.length}</small></h3>
     ${C.map(o => { const k = P_EST.indexOf(e), tarde = e != "Culminado" && o.req < HOY;
      return `<div class="op" draggable="true" ondragstart="event.dataTransfer.setData('poc',${o.id})" onclick="verPOC(${o.id})" style="border-left-color:${P_COL[e]};cursor:pointer">
       <b>${o.num} · ${o.d}</b>${o.obra}${o.obra ? " · " + ((DB.obras.find(b => b.cod == o.obra) || {}).nombre || "") : ""}
       <div style="margin-top:4px;color:${tarde ? "#D64545" : "#7F7F7F"}">Para ${dmy(o.req)}${tarde ? " · atrasada" : ""} · 📎 ${o.archivos.length}</div>
       <div style="display:flex;justify-content:space-between;margin-top:6px" onclick="event.stopPropagation()">${k > 0 ? `<a href="#" onclick="pMover(${o.id},'${P_EST[k - 1]}');return false">← ${P_EST[k - 1]}</a>` : "<span></span>"}${k < 2 ? `<a href="#" onclick="pMover(${o.id},'${P_EST[k + 1]}');return false">${P_EST[k + 1]} →</a>` : ""}</div></div>`; }).join("") || `<p style="color:#7F7F7F;font-size:12px;text-align:center;margin:20px 0">Sin órdenes</p>`}
    </div>`; }).join("")}</div>`;
};
function pMover(id, e) { const o = DB.prodOC.find(x => x.id == id); if (!o) return; o.est = e; save(); produccion(); }
function modalPOC(id) {
  const nueva = id == null, o = nueva ? { area: pArea, est: "Pendiente", num: "", obra: "", d: "", fecha: HOY, req: "", archivos: [] } : DB.prodOC.find(x => x.id == id);
  const m = modal(`<h3>${nueva ? "Subir orden de compra" : "Orden " + o.num}</h3>
   <div class="grid4" style="grid-template-columns:1fr 1fr">
    <div><label class="l">N° de OC</label><input class="f" id="qN" value="${o.num}" placeholder="OC-0104"></div>
    <div><label class="l">Área</label><select class="f" id="qA">${P_AREAS.map(a => `<option ${a == o.area ? "selected" : ""}>${a}</option>`).join("")}</select></div>
    <div style="grid-column:span 2"><label class="l">Descripción</label><input class="f" id="qD" value="${crEsc(o.d)}" placeholder="Qué se fabrica o se revisa"></div>
    <div><label class="l">Obra</label><select class="f" id="qO"><option value="">Sin obra</option>${DB.obras.map(b => `<option value="${b.cod}" ${b.cod == o.obra ? "selected" : ""}>${b.cod} · ${b.nombre}</option>`).join("")}</select></div>
    <div><label class="l">Estado</label><select class="f" id="qE">${P_EST.map(e => `<option ${e == o.est ? "selected" : ""}>${e}</option>`).join("")}</select></div>
    <div><label class="l">Fecha de la OC</label><input class="f" type="date" id="qF" value="${o.fecha}"></div>
    <div><label class="l">Fecha requerida</label><input class="f" type="date" id="qR" value="${o.req}"></div></div>
   <label class="l" style="margin-top:10px">Archivo de la orden de compra (PDF, foto o Excel; puedes elegir varios)</label><input class="f" type="file" id="qArch" multiple accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls,.doc,.docx">
   ${o.archivos.length ? `<p style="font-size:12px;margin:6px 0 0">Ya adjuntos: ${o.archivos.map(a => crEsc(a.nombre)).join(", ")}</p>` : ""}
   <div style="display:flex;gap:8px;margin-top:14px"><button class="btn" id="qOk">Guardar</button>${nueva ? "" : `<button class="btn2" id="qDel" style="color:#D64545">Eliminar</button>`}<button class="btn2" onclick="this.closest('.modal').remove()">Cancelar</button></div>`);
  const v = s => m.querySelector(s).value.trim();
  m.querySelector("#qOk").onclick = async () => {
    if (!v("#qN") || !v("#qD")) return alert("Completa el N° de OC y la descripción");
    const files = [...m.querySelector("#qArch").files];
    if (nueva && !files.length && !confirm("No adjuntaste el archivo de la OC. ¿Guardar igual?")) return;
    for (const f of files) { const fid = "poc" + Date.now() + Math.random().toString(36).slice(2, 6); await fileSet(fid, f); o.archivos.push({ id: fid, nombre: f.name, tipo: f.type, size: f.size }); }
    Object.assign(o, { num: v("#qN"), area: v("#qA"), d: v("#qD"), obra: v("#qO"), est: v("#qE"), fecha: v("#qF"), req: v("#qR") || v("#qF") });
    if (nueva) { o.id = Math.max(0, ...DB.prodOC.map(x => x.id)) + 1; DB.prodOC.push(o); }
    pArea = o.area; save(); m.remove(); produccion(); };
  if (!nueva) m.querySelector("#qDel").onclick = async () => { if (!confirm("¿Eliminar esta orden y sus archivos?")) return; for (const a of o.archivos) await fileDel(a.id); DB.prodOC.splice(DB.prodOC.indexOf(o), 1); save(); m.remove(); produccion(); };
}
function verPOC(id) {
  const o = DB.prodOC.find(x => x.id == id), ob = DB.obras.find(b => b.cod == o.obra);
  const m = modal(`<h3>${o.num} · ${crEsc(o.d)} <span class="tag" style="background:${P_COL[o.est]}22;color:${o.est == "Pendiente" ? "#454142" : P_COL[o.est]}">${o.est}</span></h3>
   <table><tr><td>Área</td><td>${o.area}</td></tr><tr><td>Obra</td><td>${ob ? `${ob.cod} · ${ob.nombre}` : "—"}</td></tr><tr><td>Fecha de la OC</td><td>${dmy(o.fecha)}</td></tr><tr><td>Fecha requerida</td><td>${dmy(o.req)}</td></tr></table>
   <h3 style="margin-top:14px">Archivos</h3>${o.archivos.map((a, i) => `<p style="margin:0 0 6px"><a href="#" onclick="pAbrir(${o.id},${i});return false">📎 ${crEsc(a.nombre)}</a> <small style="color:#7F7F7F">${docKb(a.size)}</small></p>`).join("") || `<p style="color:#7F7F7F">Sin archivo adjunto.</p>`}
   <div style="display:flex;gap:8px;margin-top:14px"><button class="btn" onclick="this.closest('.modal').remove();modalPOC(${o.id})">Editar / adjuntar</button><button class="btn2" onclick="this.closest('.modal').remove()">Cerrar</button></div>`);
}
async function pAbrir(id, i) {
  const a = DB.prodOC.find(x => x.id == id).archivos[i], b = await fileGet(a.id); if (!b) return alert("El archivo ya no está en este navegador.");
  const url = URL.createObjectURL(b); if (/pdf|image/.test(b.type)) window.open(url, "_blank"); else { const l = document.createElement("a"); l.href = url; l.download = a.nombre; l.click(); }
}
