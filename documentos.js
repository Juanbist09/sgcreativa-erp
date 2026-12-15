// ===== Documentos de la obra: OC del cliente, cotizaciones, planos y 3D, OC Mobilidecor, fotos =====
// Los datos de cada documento (nombre, fecha, nota, N°, monto) van en OB.docs[pestaña] (localStorage).
// Los archivos en sí van en IndexedDB del navegador (aguanta PDF, DWG e imágenes pesadas). En la versión real irían a Supabase Storage.
const DOC_TABS = [
  { t: "OC cliente", ic: "🧾", d: "Orden de compra o contrato que envió el cliente", campos: [["num", "N° de OC"], ["fecha", "Fecha", "date"], ["monto", "Monto S/ (sin IGV)", "number"]], acepta: ".pdf,.jpg,.jpeg,.png,.xlsx,.xls,.doc,.docx" },
  { t: "Cotizaciones", ic: "💼", d: "Presupuestos enviados al cliente (PPTO) y sus versiones", campos: [["num", "N° / versión"], ["fecha", "Fecha", "date"], ["monto", "Monto S/ (sin IGV)", "number"]], acepta: ".pdf,.xlsx,.xls,.doc,.docx,.jpg,.png" },
  { t: "Planos y 3D", ic: "📐", d: "Planimetría, planos de fabricación, renders y vistas 3D", campos: [["num", "Lámina / versión"], ["fecha", "Fecha", "date"]], acepta: ".pdf,.dwg,.dxf,.skp,.jpg,.jpeg,.png,.webp" },
  { t: "OC Mobilidecor", ic: "🏭", d: "Presupuesto y orden de compra a Mobilidecor", campos: [["num", "N° de OC / PPTO"], ["fecha", "Fecha", "date"], ["monto", "Monto S/ (sin IGV)", "number"]], acepta: ".pdf,.xlsx,.xls,.jpg,.png" },
  { t: "Fotos", ic: "📷", d: "Fotos del avance en taller, instalación y obra terminada", campos: [["etapa", "Etapa", ["Levantamiento", "Taller", "Instalación", "Terminada"]], ["fecha", "Fecha", "date"]], acepta: "image/*", fotos: true }
];
const docTab = t => DOC_TABS.find(d => d.t == t);
const docCount = (o, t) => ((o.docs || {})[t] || []).length;
const docKb = n => n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";

// ---------- IndexedDB ----------
let _idb;
const idb = () => _idb || (_idb = new Promise((ok, mal) => { const r = indexedDB.open("sgerp_archivos", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); }));
const idbOp = (modo, fn) => idb().then(db => new Promise((ok, mal) => { const tx = db.transaction("f", modo), r = fn(tx.objectStore("f")); tx.oncomplete = () => ok(r && r.result); tx.onerror = () => mal(tx.error); }));
const fileSet = (id, blob) => idbOp("readwrite", s => s.put(blob, id));
const fileGet = id => idbOp("readonly", s => s.get(id));
const fileDel = id => idbOp("readwrite", s => s.delete(id));

function obDocs(t) {
  const o = OB, T = docTab(t); if (!T) return obResumen();
  o.docs = o.docs || {}; const L = o.docs[t] = o.docs[t] || [];
  const extra = t == "OC cliente" ? `<p style="margin:0 0 10px;font-size:13px">Venta registrada en el ERP: <b>${f0(o.venta)}</b>${L.some(d => d.monto) ? ` · total en OC subidas: <b>${f0(L.reduce((a, d) => a + (+d.monto || 0), 0))}</b>${Math.abs(L.reduce((a, d) => a + (+d.monto || 0), 0) - o.venta) > 1 ? ` <span class="tag t-w">no cuadra con la venta</span>` : ` <span class="tag t-ok">cuadra</span>`}` : ""}</p>`
    : t == "Cotizaciones" ? `<p style="margin:0 0 10px;font-size:13px">Cotización del ERP que originó la obra: ${DB.cots.some(c => c.num == o.cot) ? `<a href="#" onclick="setMenu('Ventas');editar(${o.cot});return false">N° ${o.cot}</a>` : "N° " + o.cot}</p>`
    : t == "OC Mobilidecor" ? `<p style="margin:0 0 10px;font-size:13px">${L.some(d => d.monto) ? `Comprometido con Mobilidecor: <b>${f0(L.reduce((a, d) => a + (+d.monto || 0), 0))}</b> · ${(L.reduce((a, d) => a + (+d.monto || 0), 0) / o.venta * 100).toFixed(1)}% de la venta de la obra` : "Registra aquí el presupuesto y la OC que se le envía a Mobilidecor."}</p>` : "";
  const filas = T.fotos ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px">${L.map((d, i) => `<figure style="margin:0;border:1px solid #E8E8E5;border-radius:10px;overflow:hidden;background:#fff">
      <img data-doc="${d.id}" alt="${crEsc(d.nombre)}" style="width:100%;height:130px;object-fit:cover;background:#F5F5F3;cursor:zoom-in" onclick="docVer('${t}',${i})">
      <figcaption style="padding:7px 9px;font-size:12px"><b>${d.etapa || "—"}</b> · ${d.fecha ? d.fecha.split("-").reverse().join("/") : ""}<br><span style="color:#7F7F7F">${crEsc(d.nota || d.nombre)}</span>
      <a href="#" style="float:right" onclick="docQuitar('${t}',${i});return false">✕</a></figcaption></figure>`).join("")}</div>`
    : `<table><tr><th>Archivo</th>${T.campos.map(c => `<th>${c[1]}</th>`).join("")}<th>Nota</th><th>Tamaño</th><th></th></tr>
      ${L.map((d, i) => `<tr><td><a href="#" onclick="docVer('${t}',${i});return false">${docIcono(d)} ${crEsc(d.nombre)}</a></td>${T.campos.map(c => `<td${c[2] == "number" ? ' class="r"' : ""}>${c[2] == "date" ? (d[c[0]] || "").split("-").reverse().join("/") : c[2] == "number" ? (d[c[0]] ? f0(d[c[0]]) : "—") : crEsc(d[c[0]] || "—")}</td>`).join("")}
       <td style="color:#7F7F7F">${crEsc(d.nota || "")}</td><td>${docKb(d.size)}</td><td style="white-space:nowrap"><a href="#" onclick="docBajar('${t}',${i});return false">Descargar</a> · <a href="#" onclick="docEditar('${t}',${i});return false">Editar</a> · <a href="#" onclick="docQuitar('${t}',${i});return false">✕</a></td></tr>`).join("") || `<tr><td colspan="${T.campos.length + 4}" style="color:#7F7F7F">Todavía no hay archivos en esta pestaña.</td></tr>`}</table>`;
  document.getElementById("obBody").innerHTML = `<div class="card" style="margin-bottom:14px"><h3><span>${T.ic} ${t}</span><small>${T.d}</small></h3>${extra}
   <label id="docZona" style="display:block;border:2px dashed #D9D9D6;border-radius:12px;padding:26px;text-align:center;cursor:pointer;color:#7F7F7F;background:#FAFAF9">
    <input type="file" id="docF" multiple accept="${T.acepta}" style="display:none">
    <b style="color:#454142">Arrastra archivos aquí o haz clic para elegirlos</b><br><span style="font-size:12px">Puedes subir varios a la vez · ${T.acepta.replace(/\./g, "").replace(/,/g, ", ").replace("image/*", "fotos JPG, PNG, HEIC")}</span></label></div>
  <div class="card"><h3><span>${L.length} archivo${L.length == 1 ? "" : "s"}</span><small>se guardan en este navegador (demo)</small></h3>${filas}</div>`;
  const z = document.getElementById("docZona"), inp = document.getElementById("docF");
  inp.onchange = () => docSubir(t, [...inp.files]);
  z.ondragover = e => { e.preventDefault(); z.style.borderColor = "#FE5000"; }; z.ondragleave = () => z.style.borderColor = "#D9D9D6";
  z.ondrop = e => { e.preventDefault(); z.style.borderColor = "#D9D9D6"; docSubir(t, [...e.dataTransfer.files]); };
  if (T.fotos) L.forEach(d => fileGet(d.id).then(b => { const im = document.querySelector(`img[data-doc="${d.id}"]`); if (b && im) im.src = URL.createObjectURL(b); }));
}
const docIcono = d => /pdf/i.test(d.tipo) || /\.pdf$/i.test(d.nombre) ? "📕" : /image/.test(d.tipo) ? "🖼️" : /sheet|excel|\.xlsx?$/i.test(d.tipo + d.nombre) ? "📗" : /\.(dwg|dxf|skp)$/i.test(d.nombre) ? "📐" : "📄";

async function docSubir(t, files) {
  if (!files.length) return; const T = docTab(t), grandes = files.filter(f => f.size > 50 * 1048576);
  if (grandes.length) alert(`Se omiten ${grandes.length} archivo(s) de más de 50 MB: ${grandes.map(f => f.name).join(", ")}`);
  const nuevos = [];
  for (const f of files.filter(f => f.size <= 50 * 1048576)) {
    const id = "doc" + Date.now() + Math.random().toString(36).slice(2, 7);
    await fileSet(id, f);
    const d = { id, nombre: f.name, tipo: f.type, size: f.size, fecha: "2026-12-04", nota: "" };
    if (T.fotos) d.etapa = { Diseño: "Levantamiento", Fabricación: "Taller", Instalación: "Instalación", Entregada: "Terminada" }[OB.etapa] || "Taller";
    nuevos.push(d);
  }
  OB.docs = OB.docs || {}; (OB.docs[t] = OB.docs[t] || []).push(...nuevos); save(); obra(OB.cod);
  if (nuevos.length == 1 && !T.fotos) docEditar(t, OB.docs[t].length - 1); // pide N°, fecha y monto del documento recién subido
}
function docEditar(t, i) {
  const T = docTab(t), d = OB.docs[t][i];
  const m = modal(`<h3>${crEsc(d.nombre)}</h3><div class="grid4" style="grid-template-columns:repeat(${T.campos.length},1fr)">
   ${T.campos.map(([k, n, tp]) => `<div><label class="l">${n}</label>${Array.isArray(tp) ? `<select class="f" data-k="${k}">${tp.map(x => `<option ${x == d[k] ? "selected" : ""}>${x}</option>`).join("")}</select>` : `<input class="f" data-k="${k}" type="${tp || "text"}" value="${crEsc(d[k] || "")}">`}</div>`).join("")}</div>
   <label class="l" style="margin-top:10px">Nota</label><input class="f" data-k="nota" value="${crEsc(d.nota || "")}" placeholder="Ej. versión aprobada por el cliente">
   <div style="display:flex;gap:8px;margin-top:14px"><button class="btn" id="dOk">Guardar</button><button class="btn2" onclick="this.closest('.modal').remove()">Cancelar</button></div>`);
  m.querySelector("#dOk").onclick = () => { m.querySelectorAll("[data-k]").forEach(e => d[e.dataset.k] = e.type == "number" ? (e.value ? +e.value : "") : e.value); save(); m.remove(); obra(OB.cod); };
}
async function docVer(t, i) {
  const d = OB.docs[t][i], b = await fileGet(d.id); if (!b) return alert("El archivo ya no está en este navegador.");
  const url = URL.createObjectURL(b);
  if (/image/.test(b.type)) { const L = OB.docs[t];
    const m = modal(`<div style="text-align:center"><img src="${url}" style="max-width:100%;max-height:70vh;border-radius:8px"><p style="margin:10px 0 0">${crEsc(d.nota || d.nombre)} ${d.etapa ? "· " + d.etapa : ""}</p>
     <div style="display:flex;gap:8px;justify-content:center;margin-top:10px">${i > 0 ? `<button class="btn2" id="dPrev">← Anterior</button>` : ""}<button class="btn2" id="dEd">Editar</button><button class="btn2" id="dDl">Descargar</button>${i < L.length - 1 ? `<button class="btn2" id="dNext">Siguiente →</button>` : ""}</div></div>`);
    m.querySelector(".card").style.width = "min(900px,96vw)";
    const ir = k => { m.remove(); docVer(t, k); };
    m.querySelector("#dPrev")?.addEventListener("click", () => ir(i - 1)); m.querySelector("#dNext")?.addEventListener("click", () => ir(i + 1));
    m.querySelector("#dEd").onclick = () => { m.remove(); docEditar(t, i); }; m.querySelector("#dDl").onclick = () => docBajar(t, i);
  } else if (/pdf/.test(b.type)) window.open(url, "_blank"); else docBajar(t, i);
}
async function docBajar(t, i) { const d = OB.docs[t][i], b = await fileGet(d.id); if (!b) return alert("El archivo ya no está en este navegador."); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = d.nombre; a.click(); }
async function docQuitar(t, i) { const d = OB.docs[t][i]; if (!confirm(`¿Quitar «${d.nombre}» de la obra?`)) return; await fileDel(d.id); OB.docs[t].splice(i, 1); save(); obra(OB.cod); }
