# Three.js

Knihovna pro 3D grafiku v prohlížeči, kterou používá stránka `projekty/zidle-3d.html`.

- Verze: r187 (balíček `three@0.187.0` z npm)
- Soubor `three.min.js` je `build/three.module.js` z balíčku, sestavený do jednoho klasického skriptu (globální proměnná `THREE`) a zmenšený nástrojem esbuild:
  `esbuild node_modules/three/build/three.module.js --bundle --minify --format=iife --global-name=THREE --legal-comments=inline`
- Klasický skript místo modulu je proto, aby stránka fungovala i otevřená dvojklikem ze složky (`file://`), kde prohlížeče moduly nenačtou.
- Licence: MIT, viz `LICENSE`
- Web: https://threejs.org
