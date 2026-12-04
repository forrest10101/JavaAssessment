import { Engine } from "@babylonjs/core";
import createStartScene from "./createStartScene";
import { createWinterGui } from "./gui";

const canvas = document.querySelector<HTMLCanvasElement>("#renderCanvas");
if (!canvas) {
  throw new Error("The winter scene canvas could not be found.");
}

const engine = new Engine(canvas, true);
const winter = createStartScene(engine);
createWinterGui(winter);

engine.runRenderLoop(() => winter.scene.render());
window.addEventListener("resize", () => engine.resize());
window.addEventListener("pagehide", () => {
  winter.scene.dispose();
  engine.dispose();
});
