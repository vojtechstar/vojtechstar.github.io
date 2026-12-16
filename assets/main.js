/* ==========================================================
   Chování webu
   1) Vykreslí seznam projektů z projekty.js
   2) Animace řízené posouváním stránky (scrollem)

   Atributy, které animace řídí v HTML:
     data-reveal="up|left|right|scale|mask"
         prvek se objeví, když dojede na obrazovku
     data-stagger=".selektor"
         potomkům očísluje pořadí, aby se objevovali postupně
     data-scroll="enter|through|exit|pin|read"
         prvku průběžně nastavuje proměnnou --p od 0 do 1
         podle toho, jak daleko je stránka posunutá
     data-letters   rozdělí nadpis na písmena (náběh při načtení)
     data-words     rozdělí text na slova (rozsvěcují se scrollem)
     data-count="24" počítadlo, které naběhne od nuly
     data-type="text" text se „napíše“, když se prvek objeví

   Kdo má v macOS zapnuté Omezit pohyb, animace neuvidí
   a všechno se zobrazí rovnou.
   ========================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var bezAnimaci = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!bezAnimaci) root.classList.add("anim");

  function each(selector, fn, scope) {
    var list = (scope || document).querySelectorAll(selector);
    for (var i = 0; i < list.length; i++) fn(list[i], i);
  }

  /* ---------- 1) Seznam projektů ---------- */

  function escapeHtml(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function nahled(projekt) {
    if (projekt.obrazek) {
      return '<img src="' + escapeHtml(projekt.obrazek) + '" alt="" loading="lazy">';
    }
    // Bez obrázku: barevná plocha s počátečním písmenem názvu
    return '<span class="projekt-pismeno">' + escapeHtml(String(projekt.nazev || "?").charAt(0)) + "</span>";
  }

  function radek(projekt, poradi) {
    var a = document.createElement("a");
    a.className = "projekt";
    a.href = projekt.odkaz || "#";
    a.setAttribute("data-reveal", "up");
    if (projekt.barva) a.style.setProperty("--acc", projekt.barva);
    if (projekt.barvaSvetla) a.style.setProperty("--acc-soft", projekt.barvaSvetla);

    var cislo = String(poradi + 1).padStart(2, "0");
    var popisek = [projekt.typ, projekt.rok].filter(Boolean).join(" · ");

    a.innerHTML =
      '<span class="projekt-cislo">' + cislo + "</span>" +
      '<span class="projekt-text">' +
        '<span class="projekt-meta">' + escapeHtml(popisek) + "</span>" +
        '<span class="projekt-nazev">' + escapeHtml(projekt.nazev) + "</span>" +
        '<span class="projekt-popis">' + escapeHtml(projekt.podtitul) + "</span>" +
      "</span>" +
      '<span class="projekt-obrazek">' + nahled(projekt) + "</span>";
    return a;
  }

  var seznam = document.getElementById("projekty-seznam");
  if (seznam && Array.isArray(window.PROJEKTY)) {
    window.PROJEKTY.forEach(function (p, i) { seznam.appendChild(radek(p, i)); });

    var pocet = document.getElementById("projekty-pocet");
    if (pocet) pocet.textContent = String(window.PROJEKTY.length);
  }

  /* Aktuální rok v patičce */
  each("[data-rok]", function (el) { el.textContent = new Date().getFullYear(); });

  /* Bez animací je stránka statická, zbytek se nespouští. */
  if (bezAnimaci) return;

  /* ---------- 2a) Rozdělení textu na písmena a slova ---------- */

  each("[data-letters]", function (el) {
    var text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.textContent = "";
    var i = 0;
    text.split(/\s+/).forEach(function (slovo, s) {
      if (s > 0) el.appendChild(document.createTextNode(" "));
      var w = document.createElement("span");
      w.className = "wd";
      w.setAttribute("aria-hidden", "true");
      Array.from(slovo).forEach(function (znak) {
        var ch = document.createElement("span");
        ch.className = "ch";
        ch.style.setProperty("--i", i++);
        ch.textContent = znak;
        w.appendChild(ch);
      });
      el.appendChild(w);
    });
  });

  each("[data-words]", function (el) {
    var i = 0;
    (function rozdel(uzel) {
      Array.from(uzel.childNodes).forEach(function (dite) {
        if (dite.nodeType === 3) {
          var casti = dite.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          casti.forEach(function (cast) {
            if (!cast) return;
            if (/^\s+$/.test(cast)) { frag.appendChild(document.createTextNode(cast)); return; }
            var w = document.createElement("span");
            w.className = "w";
            w.style.setProperty("--i", i++);
            w.textContent = cast;
            frag.appendChild(w);
          });
          uzel.replaceChild(frag, dite);
        } else if (dite.nodeType === 1) {
          rozdel(dite);
        }
      });
    })(el);
    el.style.setProperty("--n", i);
  });

  /* ---------- 2b) Postupné pořadí potomků ---------- */

  each("[data-stagger]", function (el) {
    each(el.getAttribute("data-stagger"), function (dite, i) {
      dite.style.setProperty("--i", i);
    }, el);
  });

  /* ---------- 2c) Objevení prvků + počítadla + psaní ---------- */

  function pocitadlo(el) {
    var cil = parseFloat(el.getAttribute("data-count")) || 0;
    var pripona = el.getAttribute("data-suffix") || "";
    var start = null, trvani = 1400;
    function krok(t) {
      if (start === null) start = t;
      var x = Math.min(1, (t - start) / trvani);
      var e = 1 - Math.pow(1 - x, 4);
      el.textContent = Math.round(cil * e).toLocaleString("cs-CZ") + pripona;
      if (x < 1) requestAnimationFrame(krok);
    }
    el.textContent = "0" + pripona;
    requestAnimationFrame(krok);
  }

  function psani(el) {
    var text = el.getAttribute("data-type") || "";
    var obal = el.closest("[data-typing]");
    var i = 0;
    el.textContent = "";
    (function dalsi() {
      el.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(dalsi, 140 + Math.random() * 90);
      else if (obal) setTimeout(function () { obal.classList.add("typed"); }, 250);
    })();
  }

  // Počítadla a psaní nastaví výchozí stav hned, ať neproblikne konečná hodnota.
  each("[data-count]", function (el) { el.textContent = "0" + (el.getAttribute("data-suffix") || ""); });
  each("[data-type]", function (el) { el.textContent = ""; });

  function aktivuj(el) {
    el.classList.add("in");
    // Po dokončení odkrytí masku odstraní, aby neořezávala okraje písmen.
    if (el.getAttribute("data-reveal") === "mask") {
      setTimeout(function () { el.classList.add("hotovo"); }, 1600);
    }
    if (el.hasAttribute("data-count")) pocitadlo(el);
    each("[data-count]", pocitadlo, el);
    if (el.hasAttribute("data-type")) psani(el);
    each("[data-type]", psani, el);
  }

  var cile = document.querySelectorAll("[data-reveal], [data-count], [data-typing]");
  if ("IntersectionObserver" in window) {
    var pozorovatel = new IntersectionObserver(function (zaznamy) {
      zaznamy.forEach(function (z) {
        if (z.isIntersecting) { aktivuj(z.target); pozorovatel.unobserve(z.target); }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
    for (var c = 0; c < cile.length; c++) {
      // Počítadla a psaní uvnitř jiného sledovaného prvku spustí jejich rodič.
      var rodic = cile[c].parentElement && cile[c].parentElement.closest("[data-reveal], [data-typing]");
      if (rodic && !cile[c].hasAttribute("data-reveal") && !cile[c].hasAttribute("data-typing")) continue;
      pozorovatel.observe(cile[c]);
    }
  } else {
    for (var d = 0; d < cile.length; d++) aktivuj(cile[d]);
  }

  /* ---------- 2d) Hodnoty řízené scrollem ---------- */

  var scrollPrvky = document.querySelectorAll("[data-scroll]");
  var ceka = false;

  function zmerVodorovne() {
    each(".hscroll", function (sekce) {
      var stopa = sekce.querySelector(".hscroll-track");
      if (!stopa) return;
      var vzdalenost = Math.max(0, stopa.scrollWidth - window.innerWidth);
      sekce.style.setProperty("--dist", vzdalenost);
      sekce.style.height = (window.innerHeight + vzdalenost * 1.1) + "px";
    });
  }

  function aktualizuj() {
    ceka = false;
    var vh = window.innerHeight || 800;

    var dokument = root.scrollHeight - vh;
    root.style.setProperty("--doc", dokument > 0 ? (window.scrollY / dokument).toFixed(4) : 0);

    for (var i = 0; i < scrollPrvky.length; i++) {
      var el = scrollPrvky[i];
      var r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue; // daleko mimo obrazovku
      var p;
      switch (el.getAttribute("data-scroll")) {
        case "through": p = (vh - r.top) / (vh + r.height); break;
        case "exit":    p = -r.top / (vh * 0.6); break;
        case "pin":     p = -r.top / Math.max(1, r.height - vh); break;
        case "read": {
          // Text je přečtený, když dojede do horní čtvrtiny obrazovky,
          // nebo když už stránka dál nejde (text na konci stránky).
          var nahore = r.top + window.scrollY;
          var od = nahore - vh;
          var po = Math.min(nahore - vh * 0.25, dokument);
          p = (window.scrollY - od) / Math.max(1, po - od);
          break;
        }
        default:        p = (vh - r.top) / (vh * 0.75); // "enter"
      }
      p = Math.max(0, Math.min(1, p));
      el.style.setProperty("--p", p.toFixed(4));
    }
  }

  function naPosun() {
    if (!ceka) { ceka = true; requestAnimationFrame(aktualizuj); }
  }

  zmerVodorovne();
  aktualizuj();
  window.addEventListener("scroll", naPosun, { passive: true });
  window.addEventListener("resize", function () { zmerVodorovne(); naPosun(); });
  window.addEventListener("load", function () { zmerVodorovne(); naPosun(); });

  /* ---------- 2e) Světlo, které sleduje myš na panelech ---------- */

  each(".panel, .fact, .step", function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) + "px");
      el.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });
})();
