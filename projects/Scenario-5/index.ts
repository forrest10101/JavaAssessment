import { Engine, Scene } from "@babylonjs/core";
import createAlpineScene from "./scene1/createStartScene";
import createNeonScene from "./scene2/createStartScene";
import "./main.css";

const canvas = document.getElementById("renderCanvas");
const alpineButton = document.getElementById("track-alpine");
const neonButton = document.getElementById("track-neon");
const trackName = document.getElementById("track-name");
const trackDescription = document.getElementById("track-description");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("The scene canvas could not be found.");
}
if (
  !(alpineButton instanceof HTMLButtonElement) ||
  !(neonButton instanceof HTMLButtonElement) ||
  !(trackName instanceof HTMLElement) ||
  !(trackDescription instanceof HTMLElement)
) {
  throw new Error("The race track controls could not be found.");
}

const trackNameElement: HTMLElement = trackName;
const trackDescriptionElement: HTMLElement = trackDescription;
const trackButtons = [alpineButton, neonButton];
const engine = new Engine(canvas, true, { stencil: true }, true);
window.addEventListener("resize", () => engine.resize());

const scenes: Scene[] = [
  createAlpineScene(engine).scene,
  createNeonScene(engine).scene,
];
let activeIndex = 0;

function selectTrack(index: number): void {
  scenes[activeIndex]!.activeCamera?.detachControl();
  activeIndex = index;
  scenes[activeIndex]!.activeCamera?.attachControl(true);

  const track = activeIndex === 0
    ? {
        name: "Alpine Grand Prix",
        description: "A fast, open circuit through the pines.",
      }
    : {
        name: "Neon City Sprint",
        description: "A tight night race through the downtown lights.",
      };
  trackNameElement.textContent = track.name;
  trackDescriptionElement.textContent = track.description;
  trackButtons.forEach((button, buttonIndex) => {
    button.setAttribute("aria-pressed", String(buttonIndex === activeIndex));
  });
}

trackButtons.forEach((button, index) => {
  button.addEventListener("click", () => selectTrack(index));
});

selectTrack(0);
engine.runRenderLoop(() => scenes[activeIndex]!.render());