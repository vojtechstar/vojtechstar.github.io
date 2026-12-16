/* ==========================================================
   LETOKRUH – číslo na vlhkoměru ve scéně Sušení
   CSS umí hýbat kresbou, ale neumí vypsat číslo. Tenhle skript
   proto při posouvání přečte --p sekce .cesta (nastavuje ho main.js)
   a podle průběhu schnutí vypíše vlhkost od 60 % do 8 %.

   Hranice musí odpovídat truhlarstvi.css:
     --s3    = (p - 0.298) / 0.113
     --sucho = (s3 - 0.42) / 0.55
   ========================================================== */

(function () {
  "use strict";

  var cesta = document.getElementById("cesta");
  var displej = document.getElementById("vlhkost");
  if (!cesta || !displej) return;

  function omez(x) { return Math.max(0, Math.min(1, x)); }

  function aktualizuj() {
    var p = parseFloat(cesta.style.getPropertyValue("--p"));
    if (isNaN(p)) p = 1; // bez animací ukáže konečný stav
    var s3 = omez((p - 0.298) / 0.113);
    var sucho = omez((s3 - 0.42) / 0.55);
    displej.textContent = Math.round(60 - sucho * 52) + " %";
  }

  var ceka = false;
  window.addEventListener("scroll", function () {
    if (ceka) return;
    ceka = true;
    // main.js si --p přepočítá ve stejném snímku dřív, protože se přihlásil první
    requestAnimationFrame(function () { ceka = false; aktualizuj(); });
  }, { passive: true });
  window.addEventListener("load", aktualizuj);
  aktualizuj();
})();
