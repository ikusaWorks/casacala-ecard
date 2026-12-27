/* Casa Cala · medición con el píxel de Meta (Ikusa Media)
   PageView al abrir. Contact: WhatsApp y llamada. FindLocation: Google Maps y Waze.
   ViewContent: entrar a la galería. Propios: SocialClick, SaveContact, Share. */
(function () {
  "use strict";
  var ID = String((window.CASACALA || {}).PIXEL_ID || "").trim();
  var DEBUG = /[?&]debug=1(&|$)/.test(location.search);
  var ESTANDAR = ["Contact", "FindLocation", "ViewContent"];
  var UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  var origen = {};
  try {
    var q = new URLSearchParams(location.search);
    UTM.forEach(function (k) { if (q.get(k)) origen[k] = q.get(k).slice(0, 150); });
    if (Object.keys(origen).length) sessionStorage.setItem("cc_utm", JSON.stringify(origen));
    else origen = JSON.parse(sessionStorage.getItem("cc_utm") || "{}");
  } catch (e) { /* almacenamiento bloqueado */ }

  function log() { if (DEBUG) console.log.apply(console, ["[Casa Cala]"].concat([].slice.call(arguments))); }
  function nuevoId(n) { return "cc." + n + "." + Date.now() + "." + Math.random().toString(36).slice(2, 10); }

  if (ID) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
    fbq.disablePushState = true;                 // abrir o cerrar la galería no es otra visita
    fbq("init", ID);
    fbq("track", "PageView", {}, { eventID: nuevoId("PageView") });
  }
  log(ID ? "píxel " + ID + " · PageView" : "sin PIXEL_ID: no se envía nada a Meta", origen);

  function medir(evento, nombre) {
    var datos = { content_name: nombre, content_category: "Casa Cala" }, id = nuevoId(evento);
    Object.keys(origen).forEach(function (k) { datos[k] = origen[k]; });
    var std = ESTANDAR.indexOf(evento) !== -1;
    if (ID) {
      if (window.fbq && fbq.callMethod) fbq(std ? "track" : "trackCustom", evento, datos, { eventID: id });
      else if (navigator.sendBeacon) {            // fbevents.js aún no llegó (internet lento): envío directo
        var p = ["id=" + ID, "ev=" + evento, "eid=" + id, "dl=" + encodeURIComponent(location.href), "ts=" + Date.now()];
        Object.keys(datos).forEach(function (k) { p.push("cd[" + k + "]=" + encodeURIComponent(datos[k])); });
        navigator.sendBeacon("https://www.facebook.com/tr/?" + p.join("&"));
      }
    }
    log(evento, datos, id);
  }
  window.CASACALA_MEDIR = medir;

  document.addEventListener("click", function (ev) {
    var el = ev.target.closest && ev.target.closest("[data-evento]");
    if (el) medir(el.dataset.evento, el.dataset.nombre);
  }, true);
})();
