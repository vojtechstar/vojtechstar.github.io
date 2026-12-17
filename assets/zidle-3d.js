/* ==========================================================
   ŽIDLE VE 3D – stránka projekty/zidle-3d.html
   Realistická dubová židle: díly se zaoblenými hranami,
   dubové textury podle směru vláken (na čelech letokruhy),
   olejovaný povrch, studiové světlo s měkkými stíny
   a ztmavení v koutech, kde se díly dotýkají (GTAO).

   Rozměry jsou v centimetrech. Každý díl má směr, kterým
   odjede při rozložení; příčky a luby mají na koncích čepy,
   nohy mají v místě spoje dlab.

   Ovládání: tažení myší nebo prstem otáčí, šipky ← → taky,
   posuvník rozkládá židli na díly.
   ========================================================== */

(function () {
"use strict";

const THREE = window.THREE;
const ram = document.querySelector(".model-ram");
const platno = document.getElementById("zidle-platno");
const posuvnik = document.getElementById("rozlozeni");
const tlacitko = document.getElementById("tlacitko-rozlozit");
const popiskyObal = document.querySelector(".model-popisky");
const omezitPohyb = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Na telefonech a tabletech vynecháme nejnáročnější efekty
const usporne = window.matchMedia("(pointer: coarse), (max-width: 700px)").matches;

/* ---------- Renderer (bez WebGL zůstane vidět obrázek) ---------- */

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: platno, antialias: true });
} catch (chyba) {
  renderer = null;
}
if (!renderer || !renderer.getContext()) {
  ram.classList.add("bez-webgl");
  return;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, usporne ? 1.5 : 2));
renderer.toneMapping = THREE.NeutralToneMapping; // zachová barvy dřeva věrněji
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;

/* ---------- Studio: pozadí, prostředí, světla, podlaha ---------- */

const POZADI = 0xeee6d9;
const scena = new THREE.Scene();
scena.background = new THREE.Color(POZADI);

// Odrazy a měkké okolní světlo z virtuální „místnosti“
const pmrem = new THREE.PMREMGenerator(renderer);
scena.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
scena.environmentIntensity = 0.55;

const kamera = new THREE.PerspectiveCamera(28, 1, 10, 2000);
const STRED = new THREE.Vector3(0, 40, 2);

// Hlavní světlo zleva shora, vrhá měkké stíny
const slunce = new THREE.DirectionalLight(0xfff1dc, 2.4);
slunce.position.set(-110, 230, 150);
slunce.castShadow = true;
slunce.shadow.mapSize.set(usporne ? 1024 : 2048, usporne ? 1024 : 2048);
Object.assign(slunce.shadow.camera, { left: -95, right: 95, top: 95, bottom: -95, near: 50, far: 700 });
slunce.shadow.radius = 9;
slunce.shadow.blurSamples = 16;
slunce.shadow.bias = -0.0004;
slunce.shadow.normalBias = 0.05;
scena.add(slunce);

// Slabé chladnější doplňkové světlo z druhé strany
const doplnek = new THREE.DirectionalLight(0xdfe8ff, 0.35);
doplnek.position.set(160, 90, -120);
scena.add(doplnek);

// Fotografické pozadí kolem dokola: podlaha se plynule zvedne ve stěnu,
// takže při otáčení není nikde vidět horizont ani roh místnosti
(function pozadi() {
  const profil = [new THREE.Vector2(0, 0), new THREE.Vector2(260, 0)];
  for (let i = 1; i <= 16; i++) {
    const a = (i / 16) * Math.PI / 2;
    profil.push(new THREE.Vector2(260 + 200 * Math.sin(a), 200 * (1 - Math.cos(a))));
  }
  profil.push(new THREE.Vector2(460, 1200));
  const studio = new THREE.Mesh(
    new THREE.LatheGeometry(profil, 96),
    new THREE.MeshStandardMaterial({ color: POZADI, roughness: 0.95, side: THREE.DoubleSide })
  );
  studio.receiveShadow = true;
  scena.add(studio);
})();

/* ---------- Dubové textury ---------- */
// barva: vlákna vedou vodorovně; textura představuje 40 × 40 cm
// celo: příčný řez s letokruhy; představuje 20 × 20 cm

// Obrázky jsou zabalené v assets/zidle-3d/textury.js (window.ZIDLE_TEXTURY)
const nacitac = new THREE.TextureLoader();
function nacti(klic, barevna) {
  return nacitac.loadAsync(window.ZIDLE_TEXTURY[klic]).then((t) => {
    if (barevna) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  });
}

// Kopie textury otočená o 90° (pro plochy, kde vlákna vedou svisle v UV)
function otocena(textura) {
  const obr = textura.image;
  const c = document.createElement("canvas");
  c.width = obr.height; c.height = obr.width;
  const g = c.getContext("2d");
  g.translate(c.width / 2, c.height / 2);
  g.rotate(Math.PI / 2);
  g.drawImage(obr, -obr.width / 2, -obr.height / 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = textura.colorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = textura.anisotropy;
  return t;
}

/* ---------- Stavba židle ---------- */

const zidle = new THREE.Group();
scena.add(zidle);
const dily = []; // { objekt, domov, smer }
let sady; // textury: { vodorovne: {map, rough, bump}, svisle: {...}, celo: {...} }

// Jak vedou UV souřadnice na stěnách kvádru (pořadí stěn: +x, −x, +y, −y, +z, −z)
const STENY = [
  { normala: "x", u: "z", v: "y" }, { normala: "x", u: "z", v: "y" },
  { normala: "y", u: "x", v: "z" }, { normala: "y", u: "x", v: "z" },
  { normala: "z", u: "x", v: "y" }, { normala: "z", u: "x", v: "y" },
];

function material(sada, opakovaniU, opakovaniV) {
  const posun = [Math.random(), Math.random()];
  const kopie = (t) => {
    const k = t.clone();
    k.repeat.set(opakovaniU, opakovaniV);
    k.offset.set(posun[0], posun[1]);
    return k;
  };
  return new THREE.MeshPhysicalMaterial({
    map: kopie(sada.map),
    roughnessMap: kopie(sada.rough),
    bumpMap: kopie(sada.bump),
    color: 0xf3dfc6,          // olej dřevo lehce prohřeje
    bumpScale: 0.35,
    roughness: 0.9,
    clearcoat: 0.22,          // tenká vrstva oleje
    clearcoatRoughness: 0.45,
  });
}

// Díl z dubu se zaoblenými hranami; osa = směr vláken („x“, „y“, „z“)
function kvadr(sirka, vyska, hloubka, osa, polomer = 0.35) {
  const rozmer = { x: sirka, y: vyska, z: hloubka };
  const geometrie = new THREE.RoundedBoxGeometry(sirka, vyska, hloubka, 3, polomer);
  const materialy = STENY.map((s) => {
    if (s.normala === osa) return material(sady.celo, rozmer[s.u] / 20, rozmer[s.v] / 20);
    const sada = s.u === osa ? sady.vodorovne : sady.svisle;
    return material(sada, rozmer[s.u] / 40, rozmer[s.v] / 40);
  });
  const teleso = new THREE.Mesh(geometrie, materialy);
  teleso.castShadow = true;
  teleso.receiveShadow = true;
  return teleso;
}

function pridejDil(objekt, x, y, z, smer) {
  objekt.position.set(x, y, z);
  zidle.add(objekt);
  dily.push({ objekt, domov: objekt.position.clone(), smer: new THREE.Vector3(...smer) });
  return objekt;
}

// Příčka nebo lub s čepy na obou koncích. osa = "x" nebo "z" (směr délky)
function pricka(delka, vyska, tloustka, osa) {
  const skupina = new THREE.Group();
  const sx = osa === "x" ? delka : tloustka;
  const sz = osa === "x" ? tloustka : delka;
  skupina.add(kvadr(sx, vyska, sz, osa));
  const cepDelka = 3;
  for (const strana of [-1, 1]) {
    const cep = kvadr(
      osa === "x" ? cepDelka : tloustka * 0.5,
      vyska * 0.6,
      osa === "x" ? tloustka * 0.5 : cepDelka,
      osa, 0.12
    );
    const posun = (delka + cepDelka) / 2 * strana;
    cep.position.set(osa === "x" ? posun : 0, 0, osa === "z" ? posun : 0);
    skupina.add(cep);
  }
  return skupina;
}

// Dlab: tmavý otvor na stěně nohy (při složení ho zakryje příčka)
const materialDlabu = new THREE.MeshStandardMaterial({ color: 0x24170d, roughness: 1 });
function dlab(noha, y, vyska, sirka, stena) {
  const plocha = new THREE.Mesh(new THREE.PlaneGeometry(sirka, vyska), materialDlabu);
  const [osa, znamenko] = stena; // např. ["x", 1] = stěna směrem k +x
  plocha.position.set(osa === "x" ? 2.01 * znamenko : 0, y - noha.position.y, osa === "z" ? 2.01 * znamenko : 0);
  plocha.rotation.y = osa === "x" ? Math.PI / 2 * znamenko : (znamenko > 0 ? 0 : Math.PI);
  noha.add(plocha);
}

const R = 12;   // jak daleko díly odjedou (cm)
const NOHA = 4; // průřez nohy 4 × 4 cm
const nohy = {}, luby = [], pricky = [];
let sedak, operadlo;

function postavZidli() {
  // nohy: přední 42,5 cm, zadní 88 cm
  for (const sx of [-1, 1]) {
    nohy["predni" + sx] = pridejDil(kvadr(NOHA, 42.5, NOHA, "y"), 19 * sx, 21.25, 18, [sx * R, 0, R]);
    nohy["zadni" + sx] = pridejDil(kvadr(NOHA, 88, NOHA, "y"), 19 * sx, 44, -18, [sx * R, 0, -R]);
  }

  // sedák
  sedak = pridejDil(kvadr(42, 2.5, 36, "x", 0.6), 0, 43.75, 2, [0, 26, 0]);

  // luby pod sedákem (výška 7) a nízké příčky (výška 3)
  for (const [y, vyska, seznam] of [[39, 7, luby], [14, 3, pricky]]) {
    seznam.push(pridejDil(pricka(34, vyska, 2, "x"), 0, y, 18, [0, 0, R]));    // vpředu
    seznam.push(pridejDil(pricka(34, vyska, 2, "x"), 0, y, -18, [0, 0, -R]));  // vzadu
    for (const sx of [-1, 1]) {
      const yy = seznam === pricky ? y + 6 : y; // boční příčky výš, ať se nekříží
      seznam.push(pridejDil(pricka(32, vyska, 2, "z"), 19 * sx, yy, 0, [sx * R, 0, 0])); // boky
    }
  }

  // opěradlo: dvě příčky mezi zadními nohami
  operadlo = [
    pridejDil(pricka(34, 6, 2, "x"), 0, 80, -18, [0, 4, -R - 6]),
    pridejDil(pricka(34, 5, 2, "x"), 0, 66, -18, [0, 2, -R - 6]),
  ];

  // dlaby v nohách tam, kde do nich vede čep
  for (const sx of [-1, 1]) {
    const pn = nohy["predni" + sx], zn = nohy["zadni" + sx];
    for (const [y, v] of [[39, 4.2], [14, 1.8]]) {
      dlab(pn, y, v, 1, ["x", -sx]);
      dlab(zn, y, v, 1, ["x", -sx]);
    }
    for (const [y, v] of [[39, 4.2], [20, 1.8]]) {
      dlab(pn, y, v, 1, ["z", -1]);
      dlab(zn, y, v, 1, ["z", 1]);
    }
    dlab(zn, 80, 3.6, 1, ["x", -sx]);
    dlab(zn, 66, 3, 1, ["x", -sx]);
  }
}

/* ---------- Popisky dílů (HTML nad plátnem) ---------- */

let popisky = [];
function vytvorPopisky() {
  popisky = [
    { text: "sedák", objekt: sedak, posun: [0, 3, 10] },
    { text: "zadní noha", objekt: nohy["zadni1"], posun: [3, 30, 0] },
    { text: "přední noha", objekt: nohy["predni1"], posun: [3, -12, 0] },
    { text: "lub", objekt: luby[0], posun: [-8, 0, 2] },
    { text: "příčka", objekt: pricky[0], posun: [-6, -2, 2] },
    { text: "opěradlo", objekt: operadlo[0], posun: [0, 5, 0] },
    { text: "čep", objekt: luby[0], posun: [18.5, 0, 1] },
  ].map((p) => {
    const el = document.createElement("span");
    el.className = "model-popisek";
    el.textContent = p.text;
    popiskyObal.appendChild(el);
    return { ...p, el };
  });
}

/* ---------- Vykreslování: s GTAO (ztmavení v koutech) nebo bez ---------- */

let skladac = null, gtao = null;
if (!usporne) {
  skladac = new THREE.EffectComposer(renderer);
  skladac.addPass(new THREE.RenderPass(scena, kamera));
  gtao = new THREE.GTAOPass(scena, kamera, 1, 1);
  gtao.updateGtaoMaterial({ radius: 5, distanceExponent: 1.4, thickness: 2.5, scale: 1 });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 16 });
  skladac.addPass(gtao);
  skladac.addPass(new THREE.OutputPass());
}

/* ---------- Stav: otočení a rozložení ---------- */

let yaw = -0.6, pitch = 0.3;        // aktuální natočení
let rychlost = 0;                   // setrvačnost po puštění
let rozlozeni = 0, cilRozlozeni = 0;
let samoOtaceni = !omezitPohyb;

function vyhlazene(t) { return t * t * (3 - 2 * t); }

function aktualizujKameru() {
  const vzdalenost = 268;
  kamera.position.set(
    STRED.x + vzdalenost * Math.sin(yaw) * Math.cos(pitch),
    STRED.y + vzdalenost * Math.sin(pitch),
    STRED.z + vzdalenost * Math.cos(yaw) * Math.cos(pitch)
  );
  kamera.lookAt(STRED);
}

function aktualizujDily() {
  const e = vyhlazene(rozlozeni);
  for (const d of dily) d.objekt.position.copy(d.domov).addScaledVector(d.smer, e);
}

const v = new THREE.Vector3();
const posunPopisku = new THREE.Vector3();
function aktualizujPopisky() {
  const sirka = platno.clientWidth, vyska = platno.clientHeight;
  const viditelnost = Math.min(1, Math.max(0, (rozlozeni - 0.35) / 0.4));
  for (const p of popisky) {
    p.objekt.getWorldPosition(v);
    v.add(posunPopisku.set(...p.posun)).project(kamera);
    p.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * sirka}px, ${(-v.y * 0.5 + 0.5) * vyska}px) translate(-50%, -50%)`;
    p.el.style.opacity = viditelnost.toFixed(2);
  }
}

function velikost() {
  const w = platno.clientWidth, h = platno.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  if (skladac) skladac.setSize(w, h);
  kamera.aspect = w / h;
  // na úzkém displeji kamera trochu ustoupí, ať se židle vejde i rozložená
  kamera.fov = w / h < 0.9 ? 38 : 28;
  kamera.updateProjectionMatrix();
}
new ResizeObserver(velikost).observe(platno);

/* ---------- Ovládání ---------- */

let tazeni = null;
platno.addEventListener("pointerdown", (e) => {
  tazeni = { x: e.clientX, y: e.clientY };
  samoOtaceni = false;
  platno.setPointerCapture(e.pointerId);
});
platno.addEventListener("pointermove", (e) => {
  if (!tazeni) return;
  const dx = e.clientX - tazeni.x, dy = e.clientY - tazeni.y;
  tazeni = { x: e.clientX, y: e.clientY };
  rychlost = -dx * 0.008;
  yaw += rychlost;
  pitch = Math.min(0.9, Math.max(0.02, pitch + dy * 0.006));
});
for (const typ of ["pointerup", "pointercancel"]) {
  platno.addEventListener(typ, () => { tazeni = null; });
}
platno.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") { yaw += 0.15; samoOtaceni = false; e.preventDefault(); }
  if (e.key === "ArrowRight") { yaw -= 0.15; samoOtaceni = false; e.preventDefault(); }
});

posuvnik.addEventListener("input", () => {
  cilRozlozeni = posuvnik.value / 100;
  if (omezitPohyb) rozlozeni = cilRozlozeni;
});
tlacitko.addEventListener("click", () => {
  cilRozlozeni = cilRozlozeni > 0.5 ? 0 : 1;
  posuvnik.value = String(cilRozlozeni * 100);
  if (omezitPohyb) rozlozeni = cilRozlozeni;
});

/* ---------- Smyčka (běží jen, když je model na obrazovce) ---------- */

let naObrazovce = true, bezi = false;
function snimek() {
  if (!naObrazovce) { bezi = false; return; }
  bezi = true;
  if (samoOtaceni) yaw -= 0.0025;
  else if (!tazeni && Math.abs(rychlost) > 0.0001) { yaw += rychlost; rychlost *= 0.92; }

  rozlozeni += (cilRozlozeni - rozlozeni) * 0.08;
  if (Math.abs(cilRozlozeni - rozlozeni) < 0.001) rozlozeni = cilRozlozeni;
  tlacitko.textContent = cilRozlozeni > 0.5 ? "Složit" : "Rozložit";

  aktualizujKameru();
  aktualizujDily();
  if (skladac) skladac.render(); else renderer.render(scena, kamera);
  aktualizujPopisky();
  requestAnimationFrame(snimek);
}

/* ---------- Start: počkat na textury, postavit, spustit ---------- */

Promise.all([
  nacti("barva", true), nacti("drsnost"), nacti("relief"), nacti("celo", true),
]).then(([barva, drsnost, relief, celo]) => {
  sady = {
    vodorovne: { map: barva, rough: drsnost, bump: relief },
    svisle: { map: otocena(barva), rough: otocena(drsnost), bump: otocena(relief) },
    celo: { map: celo, rough: drsnost, bump: relief },
  };
  postavZidli();
  vytvorPopisky();
  velikost();
  new IntersectionObserver(([z]) => {
    naObrazovce = z.isIntersecting;
    if (naObrazovce && !bezi) requestAnimationFrame(snimek);
  }).observe(ram);
  ram.classList.add("pripraveno");
}).catch(() => {
  ram.classList.add("bez-webgl");
});

})();
