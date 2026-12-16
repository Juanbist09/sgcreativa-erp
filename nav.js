// ===== Navegación: cada pantalla, pestaña y carpeta entra al historial del navegador (atrás/adelante) + flecha flotante de vidrio =====
(() => {
  // fn: pantalla · sec: sección del menú · tab: pestaña que se recuerda · nom: nombre para la flecha · hay: si el registro aún existe · alt: a dónde ir si no
  const P = {
    inicio: { sec: "Inicio", nom: () => "Inicio" },
    crm: { sec: "CRM", nom: () => "CRM", tab: [() => crmTab, v => crmTab = v] },
    fichaCliente: { sec: "CRM", nom: id => cliOf(id).razon, hay: id => DB.clientes.some(c => c.id == id), alt: "crm" },
    ventas: { sec: "Ventas", nom: () => "Ventas" },
    editar: { sec: "Ventas", nom: n => "Cotización " + n, hay: n => DB.cots.some(c => c.num == n), alt: "ventas" },
    proyectos: { sec: "Proyectos", nom: () => "Proyectos" },
    obra: { sec: "Proyectos", nom: c => c, tab: [() => obTab, v => obTab = v], hay: c => DB.obras.some(o => o.cod == c), alt: "proyectos" },
    editAdic: { sec: "Proyectos", nom: (o, n) => "Adicional " + n, hay: (o, n) => DB.adics.some(a => a.obra == o && a.num == n), alt: "proyectos" },
    registro: { sec: "Proyectos", nom: () => RG.carpeta || RG.cod || (RG.q ? "Búsqueda" : RG.anio ? String(RG.anio) : "Registro anual"), tab: [() => ({ anio: RG.anio, cod: RG.cod, carpeta: RG.carpeta, q: RG.q }), v => RG = { ...RG, ...v }] },
    compras: { sec: "Compras", nom: () => "Compras", tab: [() => cTab, v => cTab = v] },
    editOC: { sec: "Compras", nom: n => "Orden " + n, hay: n => DB.ocs.some(o => o.num == n), alt: "compras" },
    inventario: { sec: "Inventario", nom: () => "Inventario", tab: [() => iTab, v => iTab = v] },
    produccion: { sec: "Producción", nom: () => "Producción", tab: [() => pArea, v => pArea = v] },
    tesoreria: { sec: "Tesorería", nom: () => "Tesorería", tab: [() => tTab, v => tTab = v] },
    contabilidad: { sec: "Contabilidad", nom: () => "Contabilidad", tab: [() => kTab, v => kTab = v] },
    activos: { sec: "Activo fijo", nom: () => "Activo fijo" },
    gerenciaFin: { sec: "Gerencia financiera", nom: () => "Gerencia financiera", tab: [() => gfTab, v => gfTab = v] },
    rrhh: { sec: "RR.HH.", nom: () => "RR.HH.", tab: [() => hTab, v => hTab = v] },
    reportes: { sec: "Reportes", nom: () => "Reportes", tab: [() => repSel, v => repSel = v] },
    config: { sec: "Configuración", nom: () => "Configuración", tab: [() => gTab, v => gTab = v] }
  };
  const calma = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pag = s => s.fn + "|" + s.args.join("|"), clave = s => pag(s) + "|" + JSON.stringify(s.tab ?? null);
  const hayModal = () => !!document.querySelector(".modal");
  let cur = null, hoja = null, nivel = 0, restaurando = false, ignorar = 0;

  // ---------- flecha flotante ----------
  document.head.insertAdjacentHTML("beforeend", `<style>
  .atrasZ{position:sticky;top:12px;z-index:8;height:0;pointer-events:none;padding:0 28px;transition:height .35s cubic-bezier(.2,.9,.25,1)}
  .atrasZ.on{height:66px}
  .atras{pointer-events:auto;position:relative;top:12px;display:inline-flex;align-items:center;max-width:100%;height:46px;padding:0 5px;border-radius:23px;cursor:pointer;color:#2b2829;font:bold 14px Calibri,sans-serif;text-align:left;
   border:1px solid rgba(255,255,255,.85);background:linear-gradient(135deg,rgba(255,255,255,.78),rgba(255,255,255,.5));
   -webkit-backdrop-filter:blur(18px) saturate(1.7);backdrop-filter:blur(18px) saturate(1.7);
   box-shadow:0 10px 28px rgba(40,30,28,.2),0 2px 6px rgba(40,30,28,.1),inset 0 1px 0 #fff,inset 0 -8px 14px rgba(254,80,0,.07);
   opacity:0;visibility:hidden;transform:translateX(-18px) scale(.7);transform-origin:23px 50%;transition:transform .45s cubic-bezier(.2,1.35,.35,1),opacity .2s,visibility .2s,box-shadow .25s}
  .atrasZ.on .atras{opacity:1;visibility:visible;transform:none}
  .atras:hover{box-shadow:0 14px 34px rgba(40,30,28,.26),0 2px 6px rgba(40,30,28,.12),inset 0 1px 0 #fff,inset 0 -8px 14px rgba(254,80,0,.14)}
  .atrasZ.on .atras:active{transform:scale(.93);transition-duration:.12s}
  .atras:focus-visible{outline:3px solid #FE5000;outline-offset:3px}
  .atras i{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:#fff;background:linear-gradient(145deg,#ff7a3c,#FE5000);box-shadow:inset 0 1px 1px rgba(255,255,255,.55),0 3px 8px rgba(254,80,0,.35)}
  .atras svg{width:20px;height:20px;transition:transform .35s cubic-bezier(.2,1.4,.35,1)}.atras:hover svg{transform:translateX(-3px)}
  .atras span{display:grid;grid-template-columns:1fr;min-width:0;transition:grid-template-columns .35s cubic-bezier(.2,.9,.25,1),opacity .2s}
  .atras b{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0;max-width:240px;padding:0 13px 0 10px}
  .atrasZ.mini .atras:not(:hover):not(:focus-visible) span{grid-template-columns:0fr;opacity:0}
  .atrasZ.mini .atras:not(:hover):not(:focus-visible) b{padding:0}
  .ventana{position:fixed;z-index:15;overflow:hidden;pointer-events:none;background:var(--bg);will-change:transform,opacity;border:1px solid rgba(255,255,255,.9);box-shadow:0 30px 70px rgba(40,30,28,.35)}
  @media(max-width:820px){.atrasZ{top:62px;padding:0 12px}.atrasZ.on{height:60px}.atras b{max-width:52vw}}
  @media(prefers-reduced-motion:reduce){.atrasZ,.atras,.atras *{transition:none!important}}
  @media print{.atrasZ,.ventana{display:none!important}}
  </style>`);
  $v().insertAdjacentHTML("beforebegin", `<div class="atrasZ"><button class="atras" type="button"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5.5M11.5 5.5 5 12l6.5 6.5"/></svg></i><span><b></b></span></button></div>`);
  const zona = document.querySelector(".atrasZ"), bot = zona.querySelector("button"), txt = zona.querySelector("b");
  bot.onclick = () => history.back();
  addEventListener("scroll", () => zona.classList.toggle("mini", scrollY > 90), { passive: true });
  function pintaFlecha() {
    const ver = cur.n > 0 && cur.fn != "inicio"; zona.classList.toggle("on", ver);
    if (ver) { txt.textContent = cur.prev; bot.setAttribute("aria-label", "Volver a " + cur.prev); bot.title = "Volver a " + cur.prev; }
  }

  // ---------- animación de ventana flotante ----------
  // copia de lo que se ve ahora: al volver, se encoge como ventana y sale hacia la derecha
  function foto() {
    if (calma() || document.hidden) return null;
    const v = $v(), r = v.getBoundingClientRect(), y = Math.max(r.top, 0), h = innerHeight - y;
    if (h < 60) return null;
    const f = document.createElement("div"); f.className = "ventana"; f.inert = true; f.setAttribute("aria-hidden", "true");
    f.style.cssText = `left:${r.left}px;top:${y}px;width:${r.width}px;height:${h}px`;
    const c = v.cloneNode(true); c.removeAttribute("id"); c.querySelectorAll("[id]").forEach(e => { if (!e.closest("svg")) e.removeAttribute("id"); });
    c.style.cssText = `position:absolute;left:0;top:${r.top - y}px;width:${r.width}px;margin:0`; f.append(c); return f;
  }
  function anima(f, atras) {
    if (calma() || document.hidden) return;
    document.querySelectorAll(".ventana").forEach(e => e.remove());
    const v = $v(); v.style.transformOrigin = `50% ${scrollY + innerHeight / 3}px`;
    if (atras && f) {
      document.body.append(f);
      const fin = () => f.remove();
      f.animate([{ transform: "none", borderRadius: "0px", opacity: 1 }, { transform: "translateX(5%) scale(.86)", borderRadius: "32px", opacity: 1, offset: .5, easing: "cubic-bezier(.4,0,.9,.6)" }, { transform: "translateX(42%) scale(.78)", borderRadius: "36px", opacity: .85, offset: .8 }, { transform: "translateX(75%) scale(.7)", borderRadius: "40px", opacity: 0 }], { duration: 520, fill: "forwards" }).onfinish = fin;
      setTimeout(fin, 900);
      v.animate([{ transform: "scale(.94)", opacity: .35 }, { transform: "none", opacity: 1 }], { duration: 460, easing: "cubic-bezier(.2,.9,.25,1)" });
    } else v.animate([{ transform: atras ? "translateX(-24px)" : "translateY(18px) scale(.97)", opacity: .2 }, { transform: "none", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.2,.9,.25,1)" });
  }

  // ---------- historial ----------
  function asienta(y0) { // después de pintar una pantalla: ¿es otra? → nueva entrada; ¿la misma? → no se toca el historial
    document.querySelectorAll("#view .top p a").forEach(a => { if (a.textContent.startsWith("←")) a.closest("p").remove(); }); // la flecha reemplaza a «← Proyectos»
    const p = P[hoja.fn], s = { erp: 1, fn: hoja.fn, args: hoja.args, tab: p.tab ? p.tab[0]() : null };
    setMenu(p.sec);
    if (cur && clave(cur) == clave(s)) return;
    const otra = !cur || pag(cur) != pag(s) || s.fn == "registro"; // cambiar de pestaña no sube la página
    s.nom = String((otra || !p.tab ? p.nom(...s.args) : s.tab) || "Atrás");
    if (p.tab && typeof s.tab == "string" && s.fn != "obra") s.nom = p.nom(...s.args) + " · " + s.tab;
    if (s.fn == "obra") s.nom = s.args[0] + " · " + s.tab;
    if (!cur) { s.n = 0; s.prev = ""; history.replaceState(s, ""); }
    else {
      s.n = cur.n + 1; s.prev = cur.nom;
      if (history.state?.modal) history.replaceState(s, ""); // la entrada de la ventana emergente pasa a ser la pantalla nueva
      else { history.replaceState({ ...cur, y: y0 }, ""); history.pushState(s, ""); }
      if (otra) scrollTo(0, 0);
      if (otra) anima(null, false);
    }
    cur = s; pintaFlecha();
  }
  Object.keys(P).forEach(fn => {
    const orig = window[fn];
    window[fn] = function (...args) {
      const y0 = scrollY; if (nivel == 0) hoja = null; nivel++; hoja = { fn, args: args.filter(a => a !== undefined) };
      try { return orig.apply(this, args); } finally { if (--nivel == 0 && !restaurando) asienta(y0); }
    };
  });
  function abre(s) { // volver a pintar una pantalla guardada
    let { fn, args } = s; const p = P[fn];
    if (p.hay && !p.hay(...args)) { fn = p.alt; args = []; } else if (p.tab && s.tab != null) p.tab[1](s.tab);
    RG_CTX = false; restaurando = true; nivel = 0;
    try { window[fn](...args); } finally { restaurando = false; }
    hoja = { fn, args }; const q = P[fn];
    cur = { ...s, fn, args, tab: q.tab ? q.tab[0]() : null, modal: false };
    if (fn != s.fn) { cur.nom = q.nom(); history.replaceState(cur, ""); }
    asienta(0); pintaFlecha();
  }
  addEventListener("popstate", e => {
    if (ignorar) { ignorar--; return; }
    const s = e.state; document.body.classList.remove("menu");
    if (hayModal()) document.querySelectorAll(".modal").forEach(m => m.remove()); // «atrás» con una ventana abierta solo la cierra
    if (!s?.erp) return;
    if (cur && clave(s) == clave(cur) && s.n == cur.n) return;
    const atras = s.n < cur.n, f = atras ? foto() : null;
    if (cur.fn == "editar") limpiaVacia(); // descarta la cotización nueva que quedó vacía
    abre(s); scrollTo(0, s.y || 0); zona.classList.toggle("mini", scrollY > 90); anima(f, atras);
  });
  new MutationObserver(() => {
    const m = hayModal(), en = !!history.state?.modal;
    if (m && !en) history.pushState({ ...cur, modal: true }, "");
    else if (!m && en) { ignorar++; history.back(); }
  }).observe(document.body, { childList: true });
  addEventListener("click", e => { if (e.target.closest?.('a[href="#"]')) e.preventDefault(); });

  // ---------- arranque: al recargar se queda en la misma pantalla ----------
  history.scrollRestoration = "manual";
  const g = history.state;
  if (g?.erp && P[g.fn]) { const y = scrollY; abre({ ...g, modal: false }); history.replaceState(cur, ""); scrollTo(0, g.y || y); }
  else inicio();
})();
