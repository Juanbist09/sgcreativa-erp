// ===== Instalar como app (PWA): botón "Instalar app" en Android/PC y guía para iPhone =====
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js"));
let pwaEvt = null;
const pwaInstalada = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
const pwaIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
function pwaBtn() {
  if (pwaInstalada() || document.getElementById("pwaBtn") || !(pwaEvt || pwaIOS) || localStorage.pwaNo) return;
  document.body.insertAdjacentHTML("beforeend", `<div id="pwaBtn" style="position:fixed;right:16px;bottom:16px;z-index:999;display:flex;gap:6px;align-items:center;background:#454142;color:#fff;border-radius:24px;padding:6px 6px 6px 14px;box-shadow:0 4px 14px rgba(0,0,0,.25);font:14px Calibri,sans-serif">
   📲 <span>Instalar la app</span><button onclick="pwaInstalar()" style="border:0;background:#FE5000;color:#fff;border-radius:18px;padding:7px 14px;font:bold 13px Calibri,sans-serif;cursor:pointer">Instalar</button>
   <button title="Ahora no" onclick="localStorage.pwaNo=1;this.parentNode.remove()" style="border:0;background:none;color:#bbb;font-size:18px;cursor:pointer">×</button></div>`);
}
async function pwaInstalar() {
  if (pwaEvt) { pwaEvt.prompt(); const r = await pwaEvt.userChoice; pwaEvt = null; if (r.outcome == "accepted") document.getElementById("pwaBtn")?.remove(); return; }
  modal(`<h3>Instalar en iPhone</h3><ol style="line-height:1.9;margin:0;padding-left:20px"><li>Abre esta página en <b>Safari</b>.</li><li>Toca el botón <b>Compartir</b> (cuadrado con flecha ↑).</li><li>Elige <b>«Agregar a inicio»</b> y luego <b>Agregar</b>.</li></ol><p style="color:#7F7F7F;font-size:13px">Queda el ícono de SG Creativa en tu pantalla y abre como app.</p><button class="btn" onclick="this.closest('.modal').remove()">Entendido</button>`);
}
addEventListener("beforeinstallprompt", e => { e.preventDefault(); pwaEvt = e; pwaBtn(); });
addEventListener("appinstalled", () => document.getElementById("pwaBtn")?.remove());
addEventListener("load", () => setTimeout(pwaBtn, 1500));
