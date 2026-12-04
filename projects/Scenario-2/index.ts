import { Engine } from "@babylonjs/core";
import { createStartScene } from "./createStartScene";
import { createRunScene } from "./createRunScene";

const canvas = document.getElementById("renderCanvas");
const windButton = document.getElementById("wind-toggle");
const windLabel = document.getElementById("wind-label");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("The scene canvas could not be found.");
}
if (!(windButton instanceof HTMLButtonElement) || !(windLabel instanceof HTMLElement)) {
  throw new Error("The wind audio control could not be found.");
}

const engine = new Engine(canvas, true, { stencil: true }, true);
window.addEventListener("resize", () => engine.resize());

async function initializeScene(): Promise<void> {
  const sceneData = await createStartScene(engine);
  createRunScene(sceneData);
  engine.runRenderLoop(() => sceneData.scene.render());
}

void initializeScene().catch((error: unknown) => {
  console.error("Failed to load the desert scene.", error);
});

const windAudio = new Audio("./assets/audio/Wind.mp3");
windAudio.loop = true;
windAudio.volume = 0.35;

windButton.addEventListener("click", async () => {
  windButton.disabled = true;
  try {
    if (windAudio.paused) await windAudio.play();
    else windAudio.pause();

    const isWindPlaying = !windAudio.paused;
    windButton.setAttribute("aria-pressed", String(isWindPlaying));
    windButton.setAttribute(
      "aria-label",
      isWindPlaying ? "Pause wind audio" : "Play wind audio",
    );
    windLabel.textContent = isWindPlaying ? "Wind on" : "Wind off";
  } catch (error) {
    windLabel.textContent = "Audio unavailable";
    console.error("Failed to play the desert wind audio.", error);
  } finally {
    windButton.disabled = false;
  }
});
