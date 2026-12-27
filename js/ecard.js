/* Casa Cala · galería, visor, botón atrás y compartir (Ikusa Media) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var galeria = $("#galeria"), visor = $("#visor"), pista = $("#pista"), texto = $("#v-texto");
  var fotos = $$(".foto"), actual = 0, vista = false;
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var medir = window.CASACALA_MEDIR || function () {};

  function abrir(d) { if (!d.open) { d.showModal ? d.showModal() : d.setAttribute("open", ""); d.focus({ preventScroll: true }); } }
  function cerrar(d) { if (d.open) { d.close ? d.close() : d.removeAttribute("open"); } }

  /* ---------- Galería ---------- */
  function irA(sala, suave) {
    var s = sala && $("#s-" + sala);
    if (!s) { galeria.scrollTop = 0; return; }
    var barra = $(".g-barra").offsetHeight;
    var y = s.getBoundingClientRect().top - galeria.getBoundingClientRect().top + galeria.scrollTop - barra + (s.classList.contains("f-oliva") || s.classList.contains("f-arcilla") ? 0 : 20);
    galeria.scrollTo({ top: y, behavior: suave && !quieto ? "smooth" : "auto" });
  }
  function abrirGaleria(sala, desde) {
    if (desde) {
      var r = desde.getBoundingClientRect(), st = galeria.style;
      st.setProperty("--ar", Math.max(0, r.top) + "px"); st.setProperty("--iz", Math.max(0, r.left) + "px");
      st.setProperty("--ab", Math.max(0, innerHeight - r.bottom) + "px"); st.setProperty("--de", Math.max(0, innerWidth - r.right) + "px");
      galeria.classList.add("entra");
    }
    abrir(galeria); irA(sala); marcar();
    if (!vista) { vista = true; medir("ViewContent", "Galería de la casa"); }
  }
  galeria.addEventListener("animationend", function (e) { if (e.target === galeria) galeria.classList.remove("entra"); });

  /* Al bajar, el tallo crece detrás de las fotos y cada foto se desliza un poco dentro de su marco */
  var bloques = $$(".fotos");
  function recorrer() {
    if (quieto) return;
    var alto = innerHeight;
    var medidas = bloques.map(function (b) { return b.getBoundingClientRect(); });
    var cajas = fotos.map(function (f) { return f.getBoundingClientRect(); });
    bloques.forEach(function (b, i) {
      var m = medidas[i], v = (alto * 0.8 - m.top) / m.height;
      b.style.setProperty("--p", Math.max(0, Math.min(1, v)) * 100 + "%");
    });
    fotos.forEach(function (f, i) {
      var c = cajas[i];
      if (c.bottom < -80 || c.top > alto + 80) return;
      f.style.setProperty("--y", (((c.top + c.height / 2) / alto - 0.5) * -9).toFixed(2) + "%");
    });
  }

  var botones = $$(".g-nav button"), pendiente = false;
  function marcar() {
    pendiente = false;
    var limite = $(".g-barra").offsetHeight + 120, cual = null;
    $$(".sala", galeria).forEach(function (s) { if (s.getBoundingClientRect().top < limite) cual = s.id.slice(2); });
    if (galeria.scrollTop + galeria.clientHeight > galeria.scrollHeight - 4) cual = "vista";
    if (!cual) botones[0].parentNode.scrollLeft = 0;
    recorrer();
    botones.forEach(function (b) {
      var on = b.dataset.sala === cual;
      if (on === (b.getAttribute("aria-current") === "true")) return;
      if (!on) { b.removeAttribute("aria-current"); return; }
      b.setAttribute("aria-current", "true");
      b.parentNode.scrollLeft = b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2;
    });
  }
  galeria.addEventListener("scroll", function () { if (!pendiente) { pendiente = true; requestAnimationFrame(marcar); } }, { passive: true });
  botones.forEach(function (b) { b.addEventListener("click", function () { irA(b.dataset.sala, true); }); });

  /* ---------- Visor ---------- */
  function armarPista() {
    if (pista.children.length) return;
    fotos.forEach(function (f) {
      var im = $("img", f), d = document.createElement("div"), g = new Image();
      g.loading = "lazy"; g.decoding = "async"; g.alt = im.alt;
      g.src = im.getAttribute("src").replace("-m.webp", ".webp");
      d.appendChild(g); pista.appendChild(d);
    });
  }
  function pie() {
    texto.textContent = fotos[actual].dataset.espacio + ", " + (actual + 1) + " de " + fotos.length;
    $("[data-paso='-1']").disabled = actual === 0;
    $("[data-paso='1']").disabled = actual === fotos.length - 1;
  }
  function verFoto(i, suave) {
    actual = Math.max(0, Math.min(fotos.length - 1, i));
    pista.scrollTo({ left: actual * pista.clientWidth, behavior: suave && !quieto ? "smooth" : "auto" });
    pie();
  }
  var espera;
  pista.addEventListener("scroll", function () {
    clearTimeout(espera);
    espera = setTimeout(function () { if (!pista.clientWidth) return; actual = Math.round(pista.scrollLeft / pista.clientWidth); pie(); }, 90);
  }, { passive: true });
  $$("[data-paso]").forEach(function (b) { b.addEventListener("click", function () { verFoto(actual + Number(b.dataset.paso), true); }); });
  visor.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); verFoto(actual + (e.key === "ArrowRight" ? 1 : -1), true); }
  });
  addEventListener("resize", function () { if (visor.open) verFoto(actual); });

  /* ---------- Historial: el botón atrás del teléfono cierra lo de encima ---------- */
  function mostrar(estado) {
    var v = estado && estado.v;
    if (v !== "foto") cerrar(visor);
    if (!v) cerrar(galeria);
    if (v && !galeria.open) abrirGaleria("");
    if (v === "foto" && !visor.open) { armarPista(); abrir(visor); verFoto(estado.i || 0); }
  }
  addEventListener("popstate", function (e) { mostrar(e.state); });
  $$("[data-volver]").forEach(function (b) { b.addEventListener("click", function () { history.back(); }); });
  [galeria, visor].forEach(function (d) { d.addEventListener("cancel", function (e) { e.preventDefault(); history.back(); }); });

  /* ---------- Celosía: pasar el dedo abre cada espacio; tocar el abierto entra a sus fotos ---------- */
  var celosia = $("#celosia"), tiras = $$(".tira");
  var abierta = 0, inicioX = null, arrastro = false, raton = "";
  function abrirTira(i) {
    if (i === abierta) return;
    tiras[abierta].classList.remove("abierta"); tiras[i].classList.add("abierta"); abierta = i;
  }
  function entrar() { history.pushState({ v: "galeria" }, "", "#casa"); abrirGaleria(tiras[abierta].dataset.sala, tiras[abierta]); }
  $("#ver-fotos").addEventListener("click", function () { history.pushState({ v: "galeria" }, "", "#casa"); abrirGaleria("", celosia); });
  $$(".espacios button").forEach(function (b) { b.addEventListener("click", function () { irA(b.dataset.sala, true); }); });
  tiras.forEach(function (t, i) {
    t.addEventListener("click", function () { if (arrastro) { arrastro = false; return; } if (i === abierta) entrar(); else abrirTira(i); });
    t.addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") return;
      var punto = e.clientX + "," + e.clientY;                 // solo si el ratón se movió de verdad
      if (punto !== raton) { raton = punto; abrirTira(i); }
    });
    t.addEventListener("focus", function () { if (t.matches(":focus-visible")) abrirTira(i); });
  });
  celosia.addEventListener("pointerdown", function (e) { inicioX = e.pointerType === "mouse" ? null : e.clientX; arrastro = false; });
  celosia.addEventListener("pointermove", function (e) {
    if (inicioX === null || (!arrastro && Math.abs(e.clientX - inicioX) < 10)) return;
    arrastro = true;
    var r = celosia.getBoundingClientRect();
    abrirTira(Math.max(0, Math.min(tiras.length - 1, Math.floor((e.clientX - r.left) / r.width * tiras.length))));
  });
  ["pointerup", "pointercancel"].forEach(function (n) { celosia.addEventListener(n, function () { inicioX = null; }); });

  fotos.forEach(function (f, i) {
    f.addEventListener("click", function () { history.pushState({ v: "foto", i: i }, "", "#casa"); armarPista(); abrir(visor); verFoto(i); });
  });
  /* Enlace directo a la galería (…/#casa), útil para anuncios */
  if (location.hash === "#casa") {
    history.replaceState(null, "", location.pathname + location.search);
    history.pushState({ v: "galeria" }, "", "#casa");
    abrirGaleria("");
  }

  /* ---------- Muestra: las franjas se abren una vez solas; al primer toque se detienen ---------- */
  var muestra = null;
  function parar() { clearInterval(muestra); muestra = null; }
  if (!quieto && !galeria.open) {
    muestra = setInterval(function () {
      if (document.hidden) return;
      abrirTira((abierta + 1) % tiras.length);
      if (abierta === 0) parar();
    }, 2300);
    ["pointerdown", "keydown", "wheel"].forEach(function (n) { addEventListener(n, parar, { passive: true }); });
    celosia.addEventListener("pointermove", parar);
  }

  /* ---------- Toque: en el teléfono no hay hover, el dedo pone .toca ---------- */
  var tocado = null;
  function soltar(ms) { var t = tocado; tocado = null; if (t) setTimeout(function () { t.classList.remove("toca"); }, ms); }
  document.addEventListener("touchstart", function (e) {
    soltar(0);
    tocado = e.target.closest("a,button");
    if (tocado) tocado.classList.add("toca");
  }, { passive: true });
  document.addEventListener("touchmove", function () { soltar(0); }, { passive: true });
  document.addEventListener("touchend", function () { soltar(450); });
  document.addEventListener("touchcancel", function () { soltar(0); });

  /* ---------- Las fotos se descubren al bajar ---------- */
  if (!quieto && "IntersectionObserver" in window) {
    var ojo = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        ojo.unobserve(x.target); x.target.classList.remove("espera"); x.target.classList.add("llega");
      });
    }, { threshold: 0.08 });
    fotos.forEach(function (f) { f.classList.add("espera"); ojo.observe(f); });
    galeria.addEventListener("animationend", function (e) { e.target.classList.remove("llega"); });
  }

  /* ---------- Compartir ---------- */
  var comp = $("#compartir"), etiqueta = $("span", comp);
  function aviso(t) { etiqueta.textContent = t; setTimeout(function () { etiqueta.textContent = "Compartir"; }, 2200); }
  comp.addEventListener("click", function () {
    var url = location.origin + location.pathname;
    medir("Share", "Compartir e-card");
    if (navigator.share) { navigator.share({ title: "Casa Cala", text: "Casa Cala, casa de montaña en Los Altos de Sucre", url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { aviso("Copiado"); }, function () { aviso("No se copió"); });
    else aviso("No se copió");
  });
})();
