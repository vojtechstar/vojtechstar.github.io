/* ==========================================================
   SEZNAM PROJEKTŮ
   Projekty zobrazené na úvodní stránce, v tomto pořadí.

   Pole projektu:
     id        – krátký název bez mezer a diakritiky
     nazev     – název projektu
     podtitul  – jedna věta, co projekt dělá
     typ       – druh projektu, např. "Aplikace pro macOS"
     rok       – rok nebo období
     odkaz     – stránka projektu (např. "projekty/muj-projekt.html")
     barva     – hlavní barva projektu (hex)
     barvaSvetla – světlejší odstín téže barvy (hex)
     obrazek   – náhled v poměru 16 : 10 (PNG nebo JPG), např. "assets/nahledy/muj.jpg"
   Bez obrazku se zobrazí barevná plocha s prvním písmenem názvu.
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
    obrazek: "assets/nahledy/sprava-domu.png"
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
    obrazek: "assets/nahledy/letokruh.jpg"
  },
  {
    id: "zidle-3d",
    nazev: "Židle ve 3D",
    podtitul: "Židle z Letokruhu jako 3D model. Dá se otočit a rozložit na díly.",
    typ: "Web, 3D",
    rok: "2026",
    odkaz: "projekty/zidle-3d.html",
    barva: "#b5763c",
    barvaSvetla: "#f1e8d8",
    obrazek: "assets/nahledy/zidle-3d.jpg"
  }
];
