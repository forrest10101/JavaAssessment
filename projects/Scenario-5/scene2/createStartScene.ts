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
  Vector3,
} from "@babylonjs/core";

import type { SceneData } from "../interfaces";
import {
  createClosedTrackPath,
  createKart,
  createTrack,
  getTrackHeading,
} from "../trackUtils";

function material(
  scene: Scene,
  name: string,
  color: Color3,
  emissive = Color3.Black(),
): StandardMaterial {
  const result = new StandardMaterial(name, scene);
  result.diffuseColor = color;
  result.emissiveColor = emissive;
  result.specularColor = new Color3(0.22, 0.22, 0.28);
  return result;
}

function createTower(
  scene: Scene,
  name: string,
  x: number,
  z: number,
  width: number,
  depth: number,
  height: number,
  windowColor: Color3,
): void {
  const tower = MeshBuilder.CreateBox(
    `${name}-tower`,
    { width, depth, height },
    scene,
  );
  tower.position.set(x, height / 2, z);
  tower.material = material(
    scene,
    `${name}-facade`,
    new Color3(0.075, 0.095, 0.16),
  );

  const rows = Math.floor(height / 2.6);
  const columns = Math.max(2, Math.floor(width / 1.8));
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      if ((row + column) % 4 === 0) continue;
      const window = MeshBuilder.CreateBox(
        `${name}-window-${row}-${column}`,
        { width: 0.48, height: 0.68, depth: 0.06 },
        scene,
      );
      window.position.set(
        x - width / 2 + ((column + 0.65) * width) / (columns + 0.3),
        1.5 + row * 2.35,
        z - depth / 2 - 0.04,
      );
      window.material = material(
        scene,
        `${name}-window-light-${row}-${column}`,
        windowColor.scale(0.55),
        windowColor,
      );
    }
  }

  const sign = MeshBuilder.CreateBox(
    `${name}-neon-sign`,
    { width: width * 0.74, height: 0.24, depth: 0.12 },
    scene,
  );
  sign.position.set(x, height * 0.62, z - depth / 2 - 0.13);
  sign.material = material(
    scene,
    `${name}-sign-glow`,
    windowColor,
    windowColor.scale(0.8),
  );
}

function createStreetlight(
  scene: Scene,
  x: number,
  z: number,
  index: number,
): void {
  const pole = MeshBuilder.CreateCylinder(
    `streetlight-pole-${index}`,
    { height: 7, diameter: 0.18, tessellation: 8 },
    scene,
  );
  pole.position.set(x, 3.5, z);
  pole.material = material(
    scene,
    `streetlight-metal-${index}`,
    new Color3(0.12, 0.15, 0.22),
  );

  const lamp = MeshBuilder.CreateBox(
    `streetlight-lamp-${index}`,
    { width: 1.3, height: 0.18, depth: 0.34 },
    scene,
  );
  lamp.position.set(x, 7, z);
  lamp.material = material(
    scene,
    `streetlight-glow-${index}`,
    new Color3(0.23, 0.65, 1),
    new Color3(0.13, 0.42, 0.9),
  );
}

export default function createStartScene(engine: Engine): SceneData {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.035, 0.045, 0.105, 1);

  const camera = new ArcRotateCamera(
    "neon-camera",
    -Math.PI / 2 - 0.12,
    1.02,
    76,
    new Vector3(0, 0, 0),
    scene,
  );
  camera.lowerRadiusLimit = 52;
  camera.upperRadiusLimit = 100;
  camera.wheelPrecision = 55;
  camera.panningSensibility = 75;

  const moonlight = new DirectionalLight(
    "neon-moonlight",
    new Vector3(0.4, -1, -0.5),
    scene,
  );
  moonlight.position = new Vector3(-20, 45, 28);
  moonlight.intensity = 0.65;
  moonlight.diffuse = new Color3(0.48, 0.58, 1);

  const cityFill = new HemisphericLight(
    "city-fill",
    new Vector3(0, 1, 0),
    scene,
  );
  cityFill.intensity = 0.34;
  cityFill.diffuse = new Color3(0.46, 0.54, 1);
  cityFill.groundColor = new Color3(0.07, 0.08, 0.15);

  const plaza = MeshBuilder.CreateGround(
    "midnight-plaza",
    { width: 130, height: 112 },
    scene,
  );
  plaza.material = material(
    scene,
    "midnight-asphalt",
    new Color3(0.075, 0.09, 0.14),
  );

  const path = createClosedTrackPath(
    [
      [-28, -22],
      [-5, -22],
      [4, -16],
      [25, -16],
      [28, -7],
      [18, 0],
      [27, 9],
      [24, 21],
      [5, 23],
      [-7, 17],
      [-26, 19],
      [-29, 9],
      [-17, 3],
      [-28, -5],
    ],
    12,
  );
  createTrack(scene, path, 7, {
    name: "neon-street-circuit",
    asphalt: new Color3(0.62, 0.65, 0.8),
    curb: new Color3(0.31, 0.78, 1),
    centerLine: new Color3(0.92, 0.2, 0.72),
  });

  const towers = [
    { x: -43, z: -35, w: 12, d: 10, h: 22, c: new Color3(0.21, 0.64, 1) },
    { x: -23, z: -37, w: 10, d: 9, h: 15, c: new Color3(0.98, 0.28, 0.72) },
    { x: 1, z: -37, w: 14, d: 10, h: 27, c: new Color3(0.38, 0.85, 1) },
    { x: 27, z: -36, w: 12, d: 9, h: 19, c: new Color3(0.99, 0.54, 0.24) },
    { x: 44, z: -22, w: 10, d: 12, h: 25, c: new Color3(0.55, 0.42, 1) },
    { x: 43, z: 8, w: 12, d: 9, h: 17, c: new Color3(0.27, 0.78, 1) },
    { x: 40, z: 31, w: 14, d: 10, h: 24, c: new Color3(0.98, 0.35, 0.68) },
    { x: 15, z: 36, w: 11, d: 12, h: 20, c: new Color3(0.36, 0.83, 1) },
    { x: -10, z: 37, w: 14, d: 9, h: 25, c: new Color3(1, 0.58, 0.28) },
    { x: -39, z: 32, w: 12, d: 11, h: 18, c: new Color3(0.45, 0.58, 1) },
  ];
  towers.forEach((tower, index) =>
    createTower(
      scene,
      `city-block-${index}`,
      tower.x,
      tower.z,
      tower.w,
      tower.d,
      tower.h,
      tower.c,
    ),
  );

  [
    [-34, -13],
    [35, -8],
    [-34, 24],
    [34, 27],
    [0, -31],
    [2, 31],
  ].forEach(([x, z], index) => createStreetlight(scene, x!, z!, index));

  const kartPosition = path[18]!.clone();
  kartPosition.y = 0.12;
  createKart(
    scene,
    "neon-racer",
    kartPosition,
    getTrackHeading(path, 18),
    new Color3(0.84, 0.18, 0.74),
  );
  const secondKartPosition = path[104]!.clone();
  secondKartPosition.y = 0.12;
  createKart(
    scene,
    "neon-chaser",
    secondKartPosition,
    getTrackHeading(path, 104),
    new Color3(0.12, 0.67, 1),
  );

  return { scene, camera };
}