import { Engine } from "@babylonjs/core";
import createStartScene from "./createStartScene";
import {createCharacterController} from "./createCharacterController";
import createRunScene from "./createRunScene";

const canvas = document.getElementById("renderCanvas");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("The scene canvas could not be found.");
}

const engine = new Engine(canvas, true, { stencil: true }, true);
window.addEventListener("resize", () => engine.resize());

async function initializeScene(): Promise<void> {
  const startScene = await createStartScene(engine);
  createCharacterController(startScene);
  createRunScene(startScene);

  engine.runRenderLoop(() => {
    startScene.scene.render();
  });
}

void initializeScene().catch((error: unknown) => {
  console.error("Failed to load the barnyard scene.", error);
});