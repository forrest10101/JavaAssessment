import { Engine } from "@babylonjs/core";
import { createStartScene } from "./createStartScene";
import { createRunScene } from "./createRunScene";

const canvas = document.getElementById("renderCanvas");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("The scene canvas could not be found.");
}

const engine = new Engine(canvas, true, { stencil: true }, true);
const sceneData = createStartScene(engine);

createRunScene(sceneData);
engine.runRenderLoop(() => sceneData.scene.render());
window.addEventListener("resize", () => engine.resize());
