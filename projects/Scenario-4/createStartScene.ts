import {
  ArcRotateCamera,
  Color3,
  Color4,
  Engine,
  HemisphericLight,
  Mesh,
  MeshBuilder,
  Scene,
  StandardMaterial,
  Vector3,
} from "@babylonjs/core";
import type { WinterScene } from "./interfaces";

function createMaterial(scene: Scene, name: string, color: string) {
  const material = new StandardMaterial(name, scene);
  material.diffuseColor = Color3.FromHexString(color);
  return material;
}

function addTree(
  scene: Scene,
  x: number,
  z: number,
  scale: number,
  index: number,
  forestMaterial: StandardMaterial,
  trunkMaterial: StandardMaterial,
) {
  const trunk = MeshBuilder.CreateCylinder(`tree-trunk-${index}`, {
    height: 1.4,
    diameterTop: 0.22,
    diameterBottom: 0.38,
  }, scene);
  trunk.position.set(x, 0.7 * scale, z);
  trunk.scaling.setAll(scale);
  trunk.material = trunkMaterial;

  for (let tier = 0; tier < 3; tier += 1) {
    const foliage = MeshBuilder.CreateCylinder(`tree-foliage-${index}-${tier}`, {
      height: 2.4 - tier * 0.25,
      diameterTop: 0,
      diameterBottom: 2.2 - tier * 0.45,
      tessellation: 8,
    }, scene);
    foliage.position.set(x, (1.45 + tier * 1.15) * scale, z);
    foliage.scaling.setAll(scale);
    foliage.material = forestMaterial;
  }
}

function addMountain(scene: Scene, x: number, z: number, height: number, material: StandardMaterial) {
  const mountain = MeshBuilder.CreateCylinder("mountain", {
    height,
    diameterTop: 0,
    diameterBottom: height * 1.7,
    tessellation: 5,
  }, scene);
  mountain.position.set(x, height / 2 - 0.3, z);
  mountain.rotation.y = Math.PI / 5;
  mountain.material = material;
}

function addSnowfall(scene: Scene, material: StandardMaterial) {
  const flakes: Mesh[] = [];
  for (let index = 0; index < 55; index += 1) {
    const flake = MeshBuilder.CreateSphere(`snowflake-${index}`, {
      diameter: 0.07 + Math.random() * 0.09,
      segments: 4,
    }, scene);
    flake.position.set(
      (Math.random() - 0.5) * 32,
      Math.random() * 15,
      (Math.random() - 0.5) * 22,
    );
    flake.material = material;
    flakes.push(flake);
  }

  scene.onBeforeRenderObservable.add(() => {
    const fallDistance = scene.getEngine().getDeltaTime() * 0.001;
    for (const flake of flakes) {
      flake.position.y -= fallDistance * 1.8;
      if (flake.position.y < 0) flake.position.y = 14;
    }
  });
}

export default function createStartScene(engine: Engine): WinterScene {
  const scene = new Scene(engine);
  scene.clearColor = Color4.FromHexString("#9fc7dfff");

  const camera = new ArcRotateCamera(
    "winter-camera",
    -Math.PI / 2,
    Math.PI / 2.8,
    23,
    new Vector3(0, 3.5, 0),
    scene,
  );
  camera.lowerRadiusLimit = 12;
  camera.upperRadiusLimit = 32;
  camera.attachControl(engine.getRenderingCanvas(), true);

  const light = new HemisphericLight("winter-light", new Vector3(0, 1, 0), scene);
  light.intensity = 0.9;

  const groundMaterial = createMaterial(scene, "snow-ground", "#edf5f6");
  const ground = MeshBuilder.CreateGround("snowy-ground", { width: 60, height: 60 }, scene);
  ground.material = groundMaterial;

  const mountainMaterial = createMaterial(scene, "distant-snow", "#dce9ed");
  addMountain(scene, -10, 13, 12, mountainMaterial);
  addMountain(scene, 0, 16, 15, mountainMaterial);
  addMountain(scene, 11, 14, 11, mountainMaterial);

  const forestMaterial = createMaterial(scene, "evergreen", "#315b4a");
  const trunkMaterial = createMaterial(scene, "tree-trunk", "#684d3c");
  [
    [-8, 2, 1.25],
    [-5, 5, 0.9],
    [6, 4, 1.15],
    [9, 1, 1.35],
    [-11, -3, 0.9],
    [11, -4, 0.95],
  ].forEach(([x, z, scale], index) => {
    addTree(scene, x!, z!, scale!, index, forestMaterial, trunkMaterial);
  });

  const snowMaterial = createMaterial(scene, "falling-snow", "#ffffff");
  addSnowfall(scene, snowMaterial);

  return { scene, groundMaterial, forestMaterial };
}
