/* ==========================================================
   ŽIDLE VE 3D – stránka projekty/zidle-3d.html
   Židle je poskládaná z kvádrů (rozměry v centimetrech).
   Každý díl má směr, kterým odjede při rozložení; příčky
   a luby mají na koncích čepy, nohy mají v místě spoje dlab.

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

/* ---------- Renderer (bez WebGL se ukáže obrázek) ---------- */

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: platno, antialias: true, alpha: true });
} catch (chyba) {
  renderer = null;
}
if (!renderer || !renderer.getContext()) {
  ram.classList.add("bez-webgl");
  return;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scena = new THREE.Scene();
const kamera = new THREE.PerspectiveCamera(28, 1, 1, 2000);
const STRED = new THREE.Vector3(0, 40, 2);

scena.add(new THREE.HemisphereLight(0xfff6e8, 0x8a7a66, 1.6));
const slunce = new THREE.DirectionalLight(0xffffff, 1.6);
slunce.position.set(80, 160, 120);
scena.add(slunce);

/* ---------- Materiály: dřevo s letokruhy, inkoustové hrany ---------- */

function texturaDreva(zaklad, kresba) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = zaklad;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = kresba;
  g.lineWidth = 1.4;
  // podélná kresba dřeva: mírně zvlněné čáry
  for (let y = 6; y < 256; y += 9 + Math.random() * 10) {
    g.globalAlpha = 0.25 + Math.random() * 0.3;
    g.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      const yy = y + Math.sin(x / 40 + y) * 2.2;
      x === 0 ? g.moveTo(x, yy) : g.lineTo(x, yy);
    }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

const MATERIALY = {
  drevo: new THREE.MeshLambertMaterial({ map: texturaDreva("#d6a76d", "#9c6a3c") }),
  cep: new THREE.MeshLambertMaterial({ color: 0xf0d3a2 }),
  dlab: new THREE.MeshBasicMaterial({ color: 0x3b2a1d }),
  hrana: new THREE.LineBasicMaterial({ color: 0x2b2118 }),
};

/* ---------- Stavba židle ---------- */

const zidle = new THREE.Group();
scena.add(zidle);
const dily = []; // { objekt, domov, smer }

// Kvádr s inkoustovými hranami. Rozměry a pozice jsou v cm.
function kvadr(sirka, vyska, hloubka, material) {
  const geometrie = new THREE.BoxGeometry(sirka, vyska, hloubka);
  const teleso = new THREE.Mesh(geometrie, material);
  teleso.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometrie), MATERIALY.hrana));
  return teleso;
}

// Díl, který se při rozložení posune ve směru „smer“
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
  skupina.add(kvadr(sx, vyska, sz, MATERIALY.drevo));
  const cepDelka = 3;
  for (const strana of [-1, 1]) {
    const cep = kvadr(
      osa === "x" ? cepDelka : tloustka * 0.5,
      vyska * 0.6,
      osa === "x" ? tloustka * 0.5 : cepDelka,
      MATERIALY.cep
    );
    const posun = (delka + cepDelka) / 2 * strana;
    cep.position.set(osa === "x" ? posun : 0, 0, osa === "z" ? posun : 0);
    cep.userData.cep = true;
    skupina.add(cep);
  }
  return skupina;
}

// Dlab: tmavý obdélník na stěně nohy (při složení ho zakryje příčka)
function dlab(noha, y, vyska, sirka, stena) {
  const plocha = new THREE.Mesh(new THREE.PlaneGeometry(sirka, vyska), MATERIALY.dlab);
  const [osa, znamenko] = stena; // např. ["x", 1] = stěna směrem k +x
  plocha.position.set(osa === "x" ? 2.05 * znamenko : 0, y - noha.position.y, osa === "z" ? 2.05 * znamenko : 0);
  plocha.rotation.y = osa === "x" ? Math.PI / 2 * znamenko : (znamenko > 0 ? 0 : Math.PI);
  noha.add(plocha);
}

const R = 12; // jak daleko díly odjedou (cm)
const NOHA = 4; // průřez nohy 4 × 4 cm

// nohy: přední 42,5 cm, zadní 88 cm
const nohy = {};
for (const sx of [-1, 1]) {
  nohy["predni" + sx] = pridejDil(kvadr(NOHA, 42.5, NOHA, MATERIALY.drevo), 19 * sx, 21.25, 18, [sx * R, 0, R]);
  nohy["zadni" + sx] = pridejDil(kvadr(NOHA, 88, NOHA, MATERIALY.drevo), 19 * sx, 44, -18, [sx * R, 0, -R]);
}

// sedák
const sedak = pridejDil(kvadr(42, 2.5, 36, MATERIALY.drevo), 0, 43.75, 2, [0, 26, 0]);

// luby pod sedákem (výška 7) a nízké příčky (výška 3)
const luby = [];
const pricky = [];
for (const [y, vyska, seznam] of [[39, 7, luby], [14, 3, pricky]]) {
  seznam.push(pridejDil(pricka(34, vyska, 2, "x"), 0, y, 18, [0, 0, R]));    // vpředu
  seznam.push(pridejDil(pricka(34, vyska, 2, "x"), 0, y, -18, [0, 0, -R]));  // vzadu
  for (const sx of [-1, 1]) {
    const yy = seznam === pricky ? y + 6 : y; // boční příčky výš, ať se nekříží
    seznam.push(pridejDil(pricka(32, vyska, 2, "z"), 19 * sx, yy, 0, [sx * R, 0, 0])); // boky
  }
}

// opěradlo: dvě příčky mezi zadními nohami
const operadlo = [
  pridejDil(pricka(34, 6, 2, "x"), 0, 80, -18, [0, 4, -R - 6]),
  pridejDil(pricka(34, 5, 2, "x"), 0, 66, -18, [0, 2, -R - 6]),
];

// dlaby v nohách tam, kde do nich vede čep
for (const sx of [-1, 1]) {
  const pn = nohy["predni" + sx], zn = nohy["zadni" + sx];
  for (const [y, v] of [[39, 4.2], [14, 1.8]]) {
    dlab(pn, y, v, 1, ["x", -sx]);  // čelní lub / příčka
    dlab(zn, y, v, 1, ["x", -sx]);
  }
  for (const [y, v] of [[39, 4.2], [20, 1.8]]) {
    dlab(pn, y, v, 1, ["z", -1]);   // boční lub / příčka
    dlab(zn, y, v, 1, ["z", 1]);
  }
  dlab(zn, 80, 3.6, 1, ["x", -sx]); // opěradlo
  dlab(zn, 66, 3, 1, ["x", -sx]);
}

// měkký stín pod židlí
(function stin() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, "rgba(43,33,24,0.28)");
  grad.addColorStop(1, "rgba(43,33,24,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const plocha = new THREE.Mesh(
    new THREE.PlaneGeometry(110, 100),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })
  );
  plocha.rotation.x = -Math.PI / 2;
  plocha.position.y = 0.05;
  zidle.add(plocha);
})();

/* ---------- Popisky dílů (HTML nad plátnem) ---------- */

const popisky = [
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

/* ---------- Stav: otočení a rozložení ---------- */

let yaw = -0.6, pitch = 0.32;      // aktuální natočení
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
  for (const d of dily) {
    d.objekt.position.copy(d.domov).addScaledVector(d.smer, e);
  }
}

const v = new THREE.Vector3();
function aktualizujPopisky() {
  const sirka = platno.clientWidth, vyska = platno.clientHeight;
  const viditelnost = Math.max(0, (rozlozeni - 0.35) / 0.4);
  for (const p of popisky) {
    p.objekt.getWorldPosition(v);
    v.add(new THREE.Vector3(...p.posun)).project(kamera);
    p.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * sirka}px, ${(-v.y * 0.5 + 0.5) * vyska}px) translate(-50%, -50%)`;
    p.el.style.opacity = Math.min(1, viditelnost).toFixed(2);
  }
}

function velikost() {
  const w = platno.clientWidth, h = platno.clientHeight;
  renderer.setSize(w, h, false);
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
  pitch = Math.min(0.9, Math.max(-0.05, pitch + dy * 0.006));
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

let naObrazovce = true;
new IntersectionObserver(([z]) => {
  naObrazovce = z.isIntersecting;
  if (naObrazovce) requestAnimationFrame(snimek);
}).observe(ram);

function snimek() {
  if (!naObrazovce) return;
  if (samoOtaceni) yaw -= 0.0025;
  else if (!tazeni && Math.abs(rychlost) > 0.0001) { yaw += rychlost; rychlost *= 0.92; }

  rozlozeni += (cilRozlozeni - rozlozeni) * 0.08;
  if (Math.abs(cilRozlozeni - rozlozeni) < 0.001) rozlozeni = cilRozlozeni;
  tlacitko.textContent = cilRozlozeni > 0.5 ? "Složit" : "Rozložit";

  aktualizujKameru();
  aktualizujDily();
  renderer.render(scena, kamera);
  aktualizujPopisky();
  requestAnimationFrame(snimek);
}

velikost();
ram.classList.add("pripraveno");
requestAnimationFrame(snimek);
})();
