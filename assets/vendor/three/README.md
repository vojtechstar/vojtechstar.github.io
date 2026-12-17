# Three.js

Knihovna pro 3D grafiku v prohlížeči, kterou používá stránka `projekty/zidle-3d.html`.

- Verze: r187 (balíček `three@0.187.0` z npm)
- Soubor `three.min.js` obsahuje jádro knihovny a doplňky, které stránka potřebuje
  (zaoblené kvádry, studiové prostředí, ztmavení v koutech GTAO a výstupní průchod).
  Co přesně je uvnitř, je v `vstup-three.js`.
- Sestaveno do jednoho klasického skriptu (globální proměnná `THREE`) a zmenšeno nástrojem esbuild:
  `esbuild vstup-three.js --bundle --minify --format=iife --legal-comments=inline --outfile=three.min.js`
- Klasický skript místo modulu je proto, aby stránka fungovala i otevřená dvojklikem ze složky (`file://`), kde prohlížeče moduly nenačtou.
- Licence: MIT, viz `LICENSE`
- Web: https://threejs.org
