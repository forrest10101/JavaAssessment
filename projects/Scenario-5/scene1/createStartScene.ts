import {
  ArcRotateCamera,
  Color3,
  Color4,
  DirectionalLight,
  Engine,
  HemisphericLight,
  MeshBuilder,
  Scene,
  StandardMaterial,
  Texture,
  Vector3,
} from "@babylonjs/core";

import type { SceneData } from "../interfaces";
import {
  createClosedTrackPath,
  createKart,
  createTrack,
  getTrackHeading,
} from "../trackUtils";

function createMaterial(
  scene: Scene,
  name: string,
  color: Color3,
  specular = 0.12,
): StandardMaterial {
  const material = new StandardMaterial(name, scene);
  material.diffuseColor = color;
  material.specularColor = new Color3(specular, specular, specular);
  return material;
}

function createTree(
  scene: Scene,
  x: number,
  z: number,
  size: number,
  index: number,
): void {
  const trunk = MeshBuilder.CreateCylinder(
    `pine-trunk-${index}`,
    { height: size * 0.65, diameter: size * 0.22, tessellation: 8 },
    scene,
  );
  trunk.position.set(x, size * 0.325, z);
  trunk.material = createMaterial(
    scene,
    `pine-bark-${index}`,
    new Color3(0.28, 0.17, 0.11),
  );

  for (let layer = 0; layer < 3; layer++) {
    const bough = MeshBuilder.CreateCylinder(
      `pine-bough-${index}-${layer}`,
      {
        height: size * 0.48,
        diameterTop: 0,
        diameterBottom: size * (0.58 - layer * 0.11),
        tessellation: 9,
      },
      scene,
    );
    bough.position.set(x, size * (0.48 + layer * 0.2), z);
    bough.material = createMaterial(
      scene,
      `pine-needles-${index}-${layer}`,
      new Color3(0.08 + layer * 0.025, 0.26 + layer * 0.035, 0.2),
    );
  }
}

function createMountain(
  scene: Scene,
  x: number,
  z: number,
  height: number,
  index: number,
): void {
  const peak = MeshBuilder.CreateCylinder(
    `alpine-peak-${index}`,
    {
      height,
      diameterTop: 0.8,
      diameterBottom: height * 0.92,
      tessellation: 7,
    },
    scene,
  );
  peak.position.set(x, height / 2, z);
  peak.material = createMaterial(
    scene,
    `alpine-rock-${index}`,
    new Color3(0.35, 0.43, 0.46),
  );

  const snow = MeshBuilder.CreateCylinder(
    `alpine-snow-${index}`,
    {
      height: height * 0.27,
      diameterTop: 0,
      diameterBottom: height * 0.34,
      tessellation: 7,
    },
    scene,
  );
  snow.position.set(x, height * 0.82, z);
  snow.material = createMaterial(
    scene,
    `alpine-snow-material-${index}`,
    new Color3(0.83, 0.88, 0.86),
  );
}

function createGrandstand(scene: Scene, x: number, z: number): void {
  const structure = MeshBuilder.CreateBox(
    "grandstand-structure",
    { width: 18, height: 2.8, depth: 5 },
    scene,
  );
  structure.position.set(x, 1.4, z);
  structure.material = createMaterial(
    scene,
    "grandstand-concrete",
    new Color3(0.2, 0.27, 0.25),
  );

  for (let row = 0; row < 3; row++) {
    const bench = MeshBuilder.CreateBox(
      `grandstand-row-${row}`,
      { width: 18, height: 0.22, depth: 0.48 },
      scene,
    );
    bench.position.set(x, 0.62 + row * 0.72, z - 1.8 + row * 0.7);
    bench.material = createMaterial(
      scene,
      `grandstand-seat-${row}`,
      row === 1
        ? new Color3(0.93, 0.49, 0.2)
        : new Color3(0.87, 0.88, 0.79),
    );
  }
}

export default function createStartScene(engine: Engine): SceneData {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.52, 0.72, 0.83, 1);

  const camera = new ArcRotateCamera(
    "alpine-camera",
    -Math.PI / 2 - 0.18,
    1.08,
    78,
    new Vector3(0, 0, 0),
    scene,
  );
  camera.lowerRadiusLimit = 55;
  camera.upperRadiusLimit = 105;
  camera.wheelPrecision = 55;
  camera.panningSensibility = 75;

  const sunlight = new DirectionalLight(
    "alpine-sun",
    new Vector3(-0.45, -1, 0.35),
    scene,
  );
  sunlight.position = new Vector3(35, 55, -25);
  sunlight.intensity = 1.6;
  sunlight.diffuse = new Color3(1, 0.94, 0.81);

  const skyFill = new HemisphericLight(
    "alpine-sky-fill",
    new Vector3(0, 1, 0),
    scene,
  );
  skyFill.intensity = 0.55;
  skyFill.groundColor = new Color3(0.18, 0.28, 0.2);

  const meadow = MeshBuilder.CreateGround(
    "alpine-meadow",
    { width: 150, height: 130 },
    scene,
  );
  const grass = new StandardMaterial("meadow-grass", scene);
  const grassTexture = new Texture("./assets/Grass.png", scene);
  grassTexture.uScale = 60;
  grassTexture.vScale = 52;
  grass.diffuseTexture = grassTexture;
  grass.diffuseColor = Color3.White();
  grass.specularColor = Color3.Black();
  meadow.material = grass;

  const path = createClosedTrackPath(
    [
      [-29, 0],
      [-25, -12],
      [-16, -18],
      [15, -18],
      [25, -11],
      [29, 0],
      [25, 12],
      [16, 18],
      [-15, 18],
      [-25, 11],
    ],
    12,
  );
  createTrack(scene, path, 8, {
    name: "alpine-circuit",
    asphalt: new Color3(0.72, 0.72, 0.72),
    curb: new Color3(0.93, 0.91, 0.82),
    centerLine: new Color3(0.95, 0.73, 0.27),
  });

  for (let index = 0; index < 24; index++) {
    const angle = (index / 24) * Math.PI * 2;
    const x = Math.cos(angle) * (39 + (index % 3) * 2);
    const z = Math.sin(angle) * (28 + (index % 4) * 1.5);
    createTree(scene, x, z, 5 + (index % 4) * 0.75, index);
  }

  [
    { x: -47, z: -35, height: 30 },
    { x: -7, z: -44, height: 37 },
    { x: 43, z: -36, height: 28 },
    { x: 47, z: 31, height: 31 },
    { x: -44, z: 35, height: 27 },
  ].forEach((mountain, index) =>
    createMountain(
      scene,
      mountain.x,
      mountain.z,
      mountain.height,
      index,
    ),
  );

  createGrandstand(scene, 0, -27);

  const kartPosition = path[24]!.clone();
  kartPosition.y = 0.12;
  createKart(
    scene,
    "alpine-racer",
    kartPosition,
    getTrackHeading(path, 24),
    new Color3(0.92, 0.28, 0.12),
  );
  const secondKartPosition = path[112]!.clone();
  secondKartPosition.y = 0.12;
  createKart(
    scene,
    "alpine-chaser",
    secondKartPosition,
    getTrackHeading(path, 112),
    new Color3(0.1, 0.55, 0.86),
  );

  return { scene, camera };
}
