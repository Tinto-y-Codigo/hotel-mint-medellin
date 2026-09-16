/* Chequeo estático del sitio antes de publicar.
   Uso:  node tools/verify.js
   No instala nada. Sale con código 1 si encuentra errores. */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const V = "?v=20260916";
const PAGES = ["index.html", "apartamentos.html", "servicios.html", "galeria.html", "ubicacion.html", "contacto.html"];
const SCRIPT_ORDER = ["lib/manifest.js", "lib/gsap.min.js", "lib/ScrollTrigger.min.js", "main.js"];

let errors = 0, warns = 0;
const bad = (p, m) => { console.log("  ERROR  [" + p + "] " + m); errors++; };
const warn = (p, m) => { console.log("  aviso  [" + p + "] " + m); warns++; };

function localAssets(html) {
  const out = [];
  const re = /(?:href|src)\s*=\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    const u = m[1];
    if (/^(https?:|mailto:|tel:|#|data:)/.test(u)) continue;
    out.push(u);
  }
  return out;
}

PAGES.forEach(function (p) {
  const file = path.join(ROOT, p);
  if (!fs.existsSync(file)) { bad(p, "no existe"); return; }
  const h = fs.readFileSync(file, "utf8");

  if (!/<html[^>]*lang="es"/.test(h)) bad(p, 'falta lang="es"');
  if (!/<title>[^<]{5,}<\/title>/.test(h)) bad(p, "falta <title>");
  if (!/<meta\s+name="description"\s+content="[^"]{30,}"/.test(h)) bad(p, "falta meta description");
  if (!/<body[^>]*class="no-js"/.test(h)) bad(p, 'body sin class="no-js"');
  if (/type="module"/.test(h)) bad(p, 'usa type="module" (rompe en file://)');

  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) bad(p, "tiene " + h1 + " <h1> (debe ser exactamente 1)");

  if (!/class="credits"/.test(h)) bad(p, "falta el bloque .credits en el footer");
  if (!/aria-current="page"/.test(h)) bad(p, 'ningún enlace con aria-current="page"');

  // assets: cache-buster + existencia en disco + enlaces internos
  localAssets(h).forEach(function (u) {
    const clean = u.split("?")[0].split("#")[0];
    if (!clean) return;
    if (/\.(css|js|webp|svg|png|jpg|ico)$/i.test(clean) && u.indexOf(V) === -1)
      bad(p, "sin cache-buster: " + u);
    if (!fs.existsSync(path.join(ROOT, clean)))
      bad(p, "archivo inexistente: " + clean);
  });

  // orden exacto de scripts
  const order = (h.match(/<script[^>]+src="([^"?]+)/g) || []).map(s => s.match(/src="([^"?]+)/)[1]);
  if (order.join("|") !== SCRIPT_ORDER.join("|"))
    bad(p, "orden de scripts incorrecto: " + order.join(" → "));

  // imágenes: alt + dimensiones
  (h.match(/<img\b[^>]*>/g) || []).forEach(function (tag) {
    if (!/\balt\s*=/.test(tag)) bad(p, "img sin alt: " + tag.slice(0, 70));
    const isLightbox = /class="[^"]*lightbox/.test(tag) || !/\bsrc\s*=/.test(tag);
    if (!isLightbox && !(/\bwidth\s*=/.test(tag) && /\bheight\s*=/.test(tag)))
      warn(p, "img sin width/height (puede causar CLS): " + tag.slice(0, 70));
  });
});

// main.js
const js = fs.readFileSync(path.join(ROOT, "main.js"), "utf8");
if (/^\s*(import|export)\s/m.test(js)) bad("main.js", "usa import/export (debe ser IIFE)");
const inits = [...js.matchAll(/function\s+(init[A-Za-z0-9_]*)\s*\(/g)].map(m => m[1]);
inits.forEach(function (n) {
  if (js.indexOf("safe(" + n) === -1) bad("main.js", n + " no está envuelto en safe()");
});
console.log("  · " + inits.length + " funciones init*, todas dentro de safe()");

// styles.css
const css = fs.readFileSync(path.join(ROOT, "styles.css"), "utf8");
if (!/\.reveal\[data-split\]\s*\{[^}]*opacity:\s*1/.test(css))
  bad("styles.css", "falta el fallback .reveal[data-split]{opacity:1;transform:none}");
const bf = [...css.matchAll(/backdrop-filter/g)].length;
const bfSupports = [...css.matchAll(/@supports[^{]*backdrop-filter/g)].length;
if (bf > 0 && bfSupports === 0) bad("styles.css", "backdrop-filter fuera de @supports");
if (/prefers-reduced-motion/.test(css)) warn("styles.css", "usa prefers-reduced-motion (Windows lo trae activado por defecto)");

console.log("\n" + PAGES.length + " páginas · " + errors + " errores · " + warns + " avisos");
process.exit(errors ? 1 : 0);
