/* ============================================================
   MINT Medellín — main.js
   Vanilla JS, patrón IIFE. Sin módulos, sin build.
   Receta R2 "Lujo Silencioso": cursor · cortina · reveal · hero sticky · magnético
   ============================================================ */
(function () {
  "use strict";

  var doc = document;
  var body = doc.body;
  var hasGSAP = typeof window.gsap !== "undefined";
  var isTouch = window.matchMedia("(hover:none),(pointer:coarse)").matches;

  function safe(fn, name) {
    try { fn(); } catch (e) {
      if (window.console && console.warn) console.warn("[mint] " + name + " falló:", e);
    }
  }

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  body.classList.remove("no-js");

  /* ---------------------------------------------------------
     1. Cortina de transición entre páginas
     --------------------------------------------------------- */
  function initCurtain() {
    var curtain = $(".curtain");
    if (!curtain) return;

    // Al cargar (y al volver desde bfcache) siempre revelamos.
    function reveal() {
      curtain.classList.remove("is-out", "is-reveal");
      curtain.classList.add("is-in");
      // forzar reflow para que la transición corra
      void curtain.offsetWidth;
      curtain.classList.remove("is-in");
      curtain.classList.add("is-reveal");
      window.setTimeout(function () {
        curtain.classList.remove("is-reveal");
      }, 900);
    }

    reveal();
    window.addEventListener("pageshow", function (e) { if (e.persisted) reveal(); });

    var sameOrigin = /^https?:\/\//i;
    $$("a[href]").forEach(function (a) {
      var href = a.getAttribute("href");
      if (!href) return;
      if (href.charAt(0) === "#" || /^(mailto:|tel:|javascript:)/i.test(href)) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      if (sameOrigin.test(href) && href.indexOf(window.location.origin) !== 0) return;

      a.addEventListener("click", function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
        var url = a.href;
        if (url.split("#")[0] === window.location.href.split("#")[0]) return;
        ev.preventDefault();
        body.classList.remove("menu-open");
        curtain.classList.remove("is-reveal", "is-in");
        curtain.classList.add("is-out");
        window.setTimeout(function () { window.location.href = url; }, 560);
        // red de seguridad: si la navegación se atasca, navegar igual
        window.setTimeout(function () { window.location.href = url; }, 1600);
      });
    });
  }

  /* ---------------------------------------------------------
     2. Navegación
     --------------------------------------------------------- */
  function initNav() {
    var nav = $(".nav");
    var burger = $(".burger");
    if (nav) {
      var onScroll = function () {
        nav.classList.toggle("is-stuck", window.scrollY > 40);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    if (burger) {
      burger.addEventListener("click", function () {
        var open = body.classList.toggle("menu-open");
        burger.setAttribute("aria-expanded", open ? "true" : "false");
      });
      doc.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && body.classList.contains("menu-open")) {
          body.classList.remove("menu-open");
          burger.setAttribute("aria-expanded", "false");
        }
      });
    }
  }

  /* ---------------------------------------------------------
     3. Cursor personalizado
     --------------------------------------------------------- */
  function initCursor() {
    if (isTouch) return;
    var ring = doc.createElement("div");
    var dot = doc.createElement("div");
    ring.className = "cursor";
    dot.className = "cursor-dot";
    body.appendChild(ring);
    body.appendChild(dot);

    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my;

    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate(" + mx + "px," + my + "px)";
      if (!body.classList.contains("cursor-ready")) body.classList.add("cursor-ready");
    }, { passive: true });

    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = "translate(" + rx + "px," + ry + "px)";
      window.requestAnimationFrame(loop);
    })();

    var hot = "a,button,summary,[data-cursor],input,select,textarea";
    doc.addEventListener("mouseover", function (e) {
      if (e.target.closest && e.target.closest(hot)) body.classList.add("cursor-hot");
    });
    doc.addEventListener("mouseout", function (e) {
      if (e.target.closest && e.target.closest(hot)) body.classList.remove("cursor-hot");
    });
    doc.addEventListener("mouseleave", function () { body.classList.remove("cursor-ready"); });
  }

  /* ---------------------------------------------------------
     4. Reveal por scroll (+ red de seguridad)
     --------------------------------------------------------- */
  function initReveal() {
    var items = $$(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -2% 0px" });

    items.forEach(function (el) { io.observe(el); });

    // Si algo falla, a los 6s todo visible. Nunca una página en blanco.
    window.setTimeout(function () {
      $$(".reveal:not(.is-in)").forEach(function (el) { el.classList.add("is-in"); });
    }, 6000);
  }

  /* ---------------------------------------------------------
     5. Hero H8 — la imagen crece hasta llenar (momento M6)
     --------------------------------------------------------- */
  function initHero() {
    var hero = $(".hero");
    if (!hero) return;
    var frame = $(".hero__frame", hero);
    var img = $(".hero__frame img", hero);
    var copy = $(".hero__copy", hero);
    if (!frame || !hasGSAP || typeof window.ScrollTrigger === "undefined") return;
    if (window.innerWidth < 720) return; // en móvil el hero queda a sangre, sin scrub

    window.gsap.registerPlugin(window.ScrollTrigger);
    hero.classList.add("js-grow");

    var tl = window.gsap.timeline({
      scrollTrigger: {
        trigger: ".hero__track",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6
      }
    });

    tl.fromTo(frame,
      { width: "54vw", height: "56svh", borderRadius: "3px", yPercent: -15 },
      { width: "100vw", height: "100svh", borderRadius: "0px", yPercent: 0, ease: "none" }, 0);

    if (img) tl.fromTo(img, { scale: 1.18 }, { scale: 1, ease: "none" }, 0);

    if (copy) {
      window.gsap.fromTo(copy,
        { autoAlpha: 0, y: 28 },
        { autoAlpha: 1, y: 0, duration: 1.3, ease: "expo.out", delay: 0.25 });
    }

    window.addEventListener("load", function () { window.ScrollTrigger.refresh(); });
  }

  /* ---------------------------------------------------------
     6. Hover magnético en CTAs
     --------------------------------------------------------- */
  function initMagnetic() {
    if (isTouch) return;
    $$(".btn").forEach(function (el) {
      var raf = null, tx = 0, ty = 0, cx = 0, cy = 0;
      function render() {
        cx += (tx - cx) * 0.2;
        cy += (ty - cy) * 0.2;
        el.style.transform = "translate(" + cx.toFixed(2) + "px," + cy.toFixed(2) + "px)";
        if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) raf = window.requestAnimationFrame(render);
        else { el.style.transform = "translate(" + tx + "px," + ty + "px)"; raf = null; }
      }
      function kick() { if (!raf) raf = window.requestAnimationFrame(render); }
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        tx = (e.clientX - (r.left + r.width / 2)) * 0.28;
        ty = (e.clientY - (r.top + r.height / 2)) * 0.36;
        kick();
      });
      el.addEventListener("mouseleave", function () { tx = 0; ty = 0; kick(); });
    });
  }

  /* ---------------------------------------------------------
     7. Galería: filtros + lightbox
     --------------------------------------------------------- */
  function initGallery() {
    var gal = $(".gal");
    if (!gal) return;
    var figures = $$("figure", gal);

    $$(".filters button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        $$(".filters button").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        figures.forEach(function (fig) {
          var show = f === "all" || fig.getAttribute("data-cat") === f;
          fig.classList.toggle("is-hidden", !show);
        });
      });
    });

    var lb = $(".lightbox");
    if (!lb) return;
    var lbImg = $("img", lb);
    var lbCap = $(".lightbox__cap", lb);
    var current = 0;

    function visible() { return figures.filter(function (f) { return !f.classList.contains("is-hidden"); }); }

    function show(i) {
      var list = visible();
      if (!list.length) return;
      current = (i + list.length) % list.length;
      var fig = list[current];
      var im = $("img", fig);
      var cap = $("figcaption", fig);
      lbImg.src = im.getAttribute("data-full") || im.src;
      lbImg.alt = im.alt || "";
      lbCap.textContent = cap ? cap.textContent : "";
      lb.classList.add("is-open");
      body.style.overflow = "hidden";
    }
    function close() { lb.classList.remove("is-open"); body.style.overflow = ""; }

    figures.forEach(function (fig) {
      fig.addEventListener("click", function () { show(visible().indexOf(fig)); });
      fig.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(visible().indexOf(fig)); }
      });
    });
    $(".lightbox__x", lb).addEventListener("click", close);
    $(".lightbox__prev", lb).addEventListener("click", function (e) { e.stopPropagation(); show(current - 1); });
    $(".lightbox__next", lb).addEventListener("click", function (e) { e.stopPropagation(); show(current + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    doc.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });
  }

  /* ---------------------------------------------------------
     8. Acordeón FAQ: solo uno abierto
     --------------------------------------------------------- */
  function initFaq() {
    var all = $$(".faq details");
    all.forEach(function (d) {
      d.addEventListener("toggle", function () {
        if (!d.open) return;
        all.forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
  }

  /* ---------------------------------------------------------
     9. Datos desde el manifiesto
     --------------------------------------------------------- */
  function initManifest() {
    var B = window.__BRAND__;
    if (!B) return;
    var wa = "https://wa.me/" + B.contact.phoneRaw + "?text=" + encodeURIComponent(B.contact.whatsappText);
    $$("[data-wa]").forEach(function (a) { a.setAttribute("href", wa); });
    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  /* ---------------------------------------------------------
     10. Ticker: duplicar contenido para bucle continuo
     --------------------------------------------------------- */
  function initTicker() {
    $$(".ticker__in").forEach(function (inner) {
      inner.innerHTML = inner.innerHTML + inner.innerHTML;
    });
  }

  /* ---------------------------------------------------------
     11. Formulario -> WhatsApp (sin backend, sin terceros)
     --------------------------------------------------------- */
  function initWaForm() {
    var form = $("[data-wa-form]");
    if (!form) return;
    var B = window.__BRAND__;
    var phone = (B && B.contact && B.contact.phoneRaw) || "573044601444";

    function val(n) {
      var el = form.querySelector('[name="' + n + '"]');
      return el && el.value ? String(el.value).trim() : "";
    }
    function fecha(s) {
      if (!s) return "";
      var p = s.split("-");
      return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : s;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var nombre = val("nombre");
      var campo = form.querySelector('[name="nombre"]');
      if (!nombre) {
        if (campo) { campo.focus(); campo.setAttribute("aria-invalid", "true"); }
        return;
      }
      if (campo) campo.removeAttribute("aria-invalid");

      var l = [];
      l.push("Hola MINT, soy " + nombre + ".");
      var ll = fecha(val("llegada")), sa = fecha(val("salida"));
      if (ll && sa) l.push("Fechas: " + ll + " a " + sa + ".");
      else if (ll) l.push("Llegada: " + ll + ".");
      if (val("huespedes")) l.push("Huéspedes: " + val("huespedes") + ".");
      if (val("formato") && val("formato") !== "Sin definir") l.push("Formato: " + val("formato") + ".");
      if (val("contacto")) l.push("Mi contacto: " + val("contacto") + ".");
      if (val("mensaje")) l.push("");
      if (val("mensaje")) l.push(val("mensaje"));

      var url = "https://wa.me/" + phone + "?text=" + encodeURIComponent(l.join("\n"));
      window.open(url, "_blank", "noopener");
    });
  }

  function boot() {
    safe(initCurtain, "initCurtain");
    safe(initNav, "initNav");
    safe(initCursor, "initCursor");
    safe(initReveal, "initReveal");
    safe(initHero, "initHero");
    safe(initMagnetic, "initMagnetic");
    safe(initGallery, "initGallery");
    safe(initFaq, "initFaq");
    safe(initManifest, "initManifest");
    safe(initTicker, "initTicker");
    safe(initWaForm, "initWaForm");
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
