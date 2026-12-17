// Vstup pro sestavení: jádro Three.js + doplňky, které stránka používá.
// Výsledek je jeden klasický skript s globální proměnnou THREE.
import * as JADRO from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

window.THREE = Object.assign({}, JADRO, {
  RoundedBoxGeometry, RoomEnvironment, EffectComposer, RenderPass, GTAOPass, OutputPass,
});
