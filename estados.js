// ===== Estados editables en las listas (Ventas, Compras, Adicionales, etapa de obra) =====
// Cada cambio respeta lo que el estado implica: aprobar una cotización crea la obra, recibir una OC mete el material al almacén
// o carga el gasto a la obra, aprobar un adicional suma al contrato, etc. Si un cambio no se puede deshacer, se avisa.
const SEL_EST = {
  cot: { op: ["Borrador", "Enviada", "Aprobada", "Perdida"], col: { Borrador: "t-n", Enviada: "t-w", Aprobada: "t-ok", Perdida: "t-b" } },
  oc: { op: ["Borrador", "Por aprobar", "Aprobada", "Recibida parcial", "Recibida", "Rechazada", "Anulada"], col: EST_OC },
  adic: { op: ["Borrador", "Enviado", "Aprobado", "Rechazado"], col: ESTA },
  etapa: { op: ETAPAS_OB, col: { Diseño: "t-n", Fabricación: "t-w", Instalación: "t-w", Entregada: "t-ok" } }
};
const SEL_BG = { "t-ok": "#E3F4EA;color:#2E9E5B", "t-w": "#FFF4D6;color:#9a7400", "t-b": "#FBE5E5;color:#D64545", "t-n": "#FFE9DD;color:#FE5000" };
function selEst(tipo, id, val) {
  const S = SEL_EST[tipo];
  return `<select title="Cambiar estado" onclick="event.stopPropagation()" onchange="cambiarEst('${tipo}','${id}',this.value,this)" style="border:0;border-radius:20px;padding:3px 6px;font:bold 11px Calibri,sans-serif;cursor:pointer;background:${SEL_BG[S.col[val]] || "#eee"}">
   ${S.op.map(o => `<option ${o == val ? "selected" : ""}>${o}</option>`).join("")}</select>`;
}
function cambiarEst(tipo, id, v, el) {
  const fin = () => { save(); refrescar(); }, deshacer = () => { refrescar(); };
  const refrescar = () => { const h = document.querySelector("h1")?.textContent || "";
    if (tipo == "cot") return /Cotización/.test(h) ? editar(CUR.num) : ventas();
    if (tipo == "oc") return /Orden|OC /.test(h) && OC ? editOC(OC.num) : compras();
    if (tipo == "adic" || tipo == "etapa") return /^OB-/.test(h) ? obra(OB.cod) : proyectos(); };
  if (tipo == "cot") {
    const c = DB.cots.find(x => x.num == id), antes = c.estado; if (v == antes) return;
    if (v == "Aprobada") { if (c.obraCod) { c.estado = v; return fin(); } editar(c.num); return aprobar(); } // valida y crea la obra
    if (antes == "Aprobada" && c.obraCod && !confirm(`Esta cotización ya creó la obra ${c.obraCod}. La obra se mantiene; solo cambia el estado de la cotización. ¿Continuar?`)) return deshacer();
    if (v == "Perdida") { const m = prompt("Motivo de la pérdida (precio, plazo, competencia, sin respuesta…)", "Precio"); if (m === null) return deshacer(); c.motivo = m;
      const op = DB.ops.find(o => o.cli == c.cli && !["Ganado", "Perdido"].includes(o.etapa)); if (op) { op.etapa = "Perdido"; op.motivo = m; } }
    else delete c.motivo;
    c.estado = v; return fin();
  }
  if (tipo == "oc") {
    const o = DB.ocs.find(x => x.num == id), antes = o.estado; if (v == antes) return;
    const recibido = o.items.some(i => i.rec > 0);
    if (v == "Recibida") { if (!confirm(`Se registrará la recepción completa de ${ocNum(o)}: ${o.dest == "STOCK" ? "entra al almacén" : "se carga como gasto a " + o.dest}. ¿Continuar?`)) return deshacer();
      o.items.forEach(i => { const r = i.c - i.rec; if (r <= 0) return; i.rec = i.c;
        if (o.dest == "STOCK") { if (i.sku) movInv(i.sku, "Entrada", r, "OC " + ocNum(o) + " · cambio de estado", "Stock", i.p); }
        else addGastoObra(o.dest, o.tipo == "OS" ? "Terceros" : "Material", i.d, "OC " + ocNum(o), r * i.p); });
      o.estado = "Recibida"; return fin(); }
    if (v == "Recibida parcial") { OC = o; editOC(o.num); return recibirOC(); } // pide cuánto llegó
    if (recibido && !confirm(`${ocNum(o)} ya tiene material recibido. Cambiar el estado no lo saca del almacén ni de la obra (para eso usa un Ajuste). ¿Cambiar igual?`)) return deshacer();
    if (v == "Aprobada") o.aprob = o.aprob || "Gerencia General (cambio manual)";
    o.estado = v; return fin();
  }
  if (tipo == "adic") {
    const [ob, n] = id.split("|"), a = DB.adics.find(x => x.obra == ob && x.num == +n), antes = a.estado; if (v == antes) return;
    if (v == "Aprobado") { const q = prompt("¿Quién lo aprobó y por qué medio?", "Cliente (correo)"); if (q === null) return deshacer(); a.aprobF = HOY; a.aprobPor = q; aplicaAdic(a); }
    if (antes == "Aprobado") { if (!confirm("Al quitarle la aprobación se resta del contrato y del presupuesto de la obra. ¿Continuar?")) return deshacer(); aplicaAdic(a, -1); delete a.aprobPor; }
    if (v == "Rechazado") { const m = prompt("Motivo del rechazo", ""); if (m === null) { if (antes == "Aprobado") aplicaAdic(a); return deshacer(); } a.rechazo = m; }
    a.estado = v; return fin();
  }
  if (tipo == "etapa") { const o = DB.obras.find(x => x.cod == id); o.etapa = v; if (v == "Entregada") o.avance = 100; return fin(); }
}
