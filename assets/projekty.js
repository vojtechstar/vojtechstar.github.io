/* ==========================================================
   SEZNAM PROJEKTŮ
   Tady přidáváš nové projekty. Na úvodní stránce se zobrazí
   v tomto pořadí; první s "hlavni: true" dostane velkou dlaždici.

   Pole u projektu:
     id        – krátký název bez mezer a diakritiky
     nazev     – název projektu
     podtitul  – jedna věta, co projekt dělá
     typ       – druh projektu, např. "Aplikace pro macOS"
     rok       – rok nebo období
     odkaz     – stránka projektu (např. "projekty/muj-projekt.html")
     barva     – hlavní barva projektu (hex)
     barvaSvetla – světlejší odstín téže barvy (hex)
     hlavni    – true = velká dlaždice přes celou šířku
     obrazek   – (nepovinné) cesta k obrázku náhledu, např. "assets/img/muj.png"
     nahled    – (nepovinné) id šablony ilustrace v index.html
   Když nevyplníš obrazek ani nahled, zobrazí se obecný náhled okna.
   ========================================================== */

window.PROJEKTY = [
  {
    id: "sprava-domu",
    nazev: "Správa domů",
    podtitul: "Celá agenda výboru SVJ v jedné aplikaci pro Mac.",
    typ: "Aplikace pro macOS",
    rok: "2026",
    odkaz: "projekty/sprava-domu.html",
    barva: "#2f9e78",
    barvaSvetla: "#a6e3cb",
    hlavni: true,
    nahled: "nahled-sprava-domu"
  },
  {
    id: "letokruh",
    nazev: "Letokruh",
    podtitul: "Koncept webu pro truhlářskou dílnu. Cesta dřeva od stromu k židli.",
    typ: "Web, koncept",
    rok: "2026",
    odkaz: "projekty/truhlarstvi.html",
    barva: "#c8874a",
    barvaSvetla: "#f0c99a",
    hlavni: false,
    nahled: "nahled-letokruh"
  }

  /* Vzor dalšího projektu: smaž řádek s tímto komentářem
     i ten úplně dole, který komentář zavírá, a vyplň údaje.
  ,{
    id: "muj-projekt",
    nazev: "Můj projekt",
    podtitul: "Jedna věta o tom, co projekt dělá.",
    typ: "Webová aplikace",
    rok: "2027",
    odkaz: "projekty/muj-projekt.html",
    barva: "#5e5ce6",
    barvaSvetla: "#c7c6ff",
    hlavni: false
  }
  */
];
