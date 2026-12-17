# vojtechstar.github.io

Portfolio projektů, na kterých pracuji. Zatím hlavně aplikace pro macOS.

**Web:** https://vojtechstar.github.io

## Projekty
- **[Správa domů](https://vojtechstar.github.io/projekty/sprava-domu.html)**: aplikace pro Mac, která drží agendu výboru SVJ na jednom místě. Eviduje revize a technické prohlídky, záruky na opravy, jednotky a vlastníky.
- **[Letokruh](https://vojtechstar.github.io/projekty/truhlarstvi.html)**: koncept webu pro smyšlenou truhlářskou dílnu. Při posouvání stránky ukazuje cestu dřeva od stromu v lese po hotovou židli, ve stylu ručně kreslených výkresů.
- **[Židle ve 3D](https://vojtechstar.github.io/projekty/zidle-3d.html)**: židle z Letokruhu jako 3D model v knihovně Three.js. Dá se otočit a rozložit na díly, takže jsou vidět čepy a dlaby.

## Jak je web postavený
Čisté HTML, CSS a JavaScript, bez frameworků a bez sestavování. Jedinou knihovnou je Three.js pro 3D model židle (je přímo v repozitáři, `assets/vendor/three`). Animace řídí posouvání stránky, a kdo má v systému zapnuté omezení pohybu, uvidí web bez nich. Hostuje ho GitHub Pages.

Obrázky aplikací na webu jsou ilustrace se smyšlenými daty. Kresby na stránce Letokruh jsou SVG přímo v HTML.
