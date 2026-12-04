import {
  ArcRotateCamera,
  Color3,
  Color4,
  DirectionalLight,
  DynamicTexture,
  Engine,
  HemisphericLight,
  Mesh,
  MeshBuilder,
  PBRMaterial,
  Scene,
  ShadowGenerator,
  Vector3,
} from "@babylonjs/core";

import type { FloatingShape, PatternStyle, SceneData } from "./interfaces";

interface ShapeDesign {
  name: string;
  kind: "box" | "sphere" | "pyramid" | "torus";
  x: number;
  z: number;
  baseY: number;
  color: string;
  accent: string;
  pattern: PatternStyle;
  metallic: number;
  roughness: number;
  speed: number;
  tilt: number;
}

function createPatternTexture(
  scene: Scene,
  name: string,
  baseColor: string,
  accentColor: string,
  style: PatternStyle,
): DynamicTexture {
  const size = 256;
  const texture = new DynamicTexture(name, { width: size, height: size }, scene, false);
  const context = texture.getContext();

  context.fillStyle = baseColor;
  context.fillRect(0, 0, size, size);
  context.fillStyle = accentColor;
  context.strokeStyle = accentColor;
  context.lineWidth = 8;

  if (style === "stripes") {
    for (let offset = -size; offset < size * 2; offset += 38) {
      context.beginPath();
      context.moveTo(offset, 0);
      context.lineTo(offset - size, size);
      context.stroke();
    }
  } else if (style === "checker") {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if ((x + y) % 2 === 0) context.fillRect(x * 32, y * 32, 32, 32);
      }
    }
  } else if (style === "rings") {
    for (let radius = 20; radius < 150; radius += 32) {
      context.beginPath();
      context.arc(size / 2, size / 2, radius, 0, Math.PI * 2);
      context.stroke();
    }
  } else if (style === "dots") {
    for (let y = 18; y < size; y += 38) {
      for (let x = 18; x < size; x += 38) {
        context.beginPath();
        context.arc(x, y, 7, 0, Math.PI * 2);
        context.fill();
      }
    }
  } else if (style === "grid") {
    context.lineWidth = 5;
    for (let offset = 0; offset <= size; offset += 32) {
      context.beginPath();
      context.moveTo(offset, 0);
      context.lineTo(offset, size);
      context.moveTo(0, offset);
      context.lineTo(size, offset);
      context.stroke();
    }
  } else if (style === "diamonds") {
    for (let y = -32; y < size + 32; y += 48) {
      for (let x = -32; x < size + 32; x += 48) {
        context.beginPath();
        context.moveTo(x, y - 16);
        context.lineTo(x + 16, y);
        context.lineTo(x, y + 16);
        context.lineTo(x - 16, y);
        context.closePath();
        context.fill();
      }
    }
  } else if (style === "waves") {
    context.lineWidth = 6;
    for (let y = 20; y < size; y += 34) {
      context.beginPath();
      for (let x = 0; x <= size; x += 8) {
        const waveY = y + Math.sin((x / size) * Math.PI * 4) * 10;
        if (x === 0) context.moveTo(x, waveY);
        else context.lineTo(x, waveY);
      }
      context.stroke();
    }
  } else {
    for (let ray = 0; ray < 16; ray++) {
      const angle = (ray / 16) * Math.PI * 2;
      context.beginPath();
      context.moveTo(size / 2, size / 2);
      context.lineTo(
        size / 2 + Math.cos(angle) * size,
        size / 2 + Math.sin(angle) * size,
      );
      context.lineWidth = ray % 2 === 0 ? 8 : 3;
      context.stroke();
    }
  }

  texture.update(false);
  return texture;
}

function createShape(scene: Scene, design: ShapeDesign, index: number): FloatingShape {
  let mesh: Mesh;
  if (design.kind === "box") {
    mesh = MeshBuilder.CreateBox(design.name, { size: 1.25 }, scene);
  } else if (design.kind === "sphere") {
    mesh = MeshBuilder.CreateSphere(design.name, { diameter: 1.3, segments: 48 }, scene);
  } else if (design.kind === "pyramid") {
    mesh = MeshBuilder.CreateCylinder(
      design.name,
      { height: 1.5, diameterTop: 0, diameterBottom: 1.4, tessellation: 4 },
      scene,
    );
  } else {
    mesh = MeshBuilder.CreateTorus(
      design.name,
      { diameter: 1.35, thickness: 0.42, tessellation: 64 },
      scene,
    );
  }

  mesh.position.set(design.x, design.baseY, design.z);
  mesh.rotation.x = design.tilt;
  mesh.receiveShadows = true;

  const material = new PBRMaterial(`${design.name}-material`, scene);
  material.albedoTexture = createPatternTexture(
    scene,
    `${design.name}-texture`,
    design.color,
    design.accent,
    design.pattern,
  );
  material.metallic = design.metallic;
  material.roughness = design.roughness;
  material.environmentIntensity = 0.7;
  mesh.material = material;

  return {
    mesh,
    baseY: design.baseY,
    phase: index * 0.8,
    speed: design.speed,
    tilt: design.tilt,
  };
}

export function createStartScene(engine: Engine): SceneData {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.025, 0.035, 0.075, 1);

  const camera = new ArcRotateCamera(
    "gallery-camera",
    -Math.PI / 2 - 0.12,
    1.03,
    15.2,
    new Vector3(0, 0.65, 0),
    scene,
  );
  camera.lowerRadiusLimit = 10;
  camera.upperRadiusLimit = 20;
  camera.wheelPrecision = 55;
  camera.attachControl(true);

  

  const keyLight = new DirectionalLight(
    "gallery-key",
    new Vector3(0.55, -1, -0.45),
    scene,
  );
  keyLight.position = new Vector3(-7, 12, 7);
  keyLight.intensity = 2.8;
  keyLight.diffuse = new Color3(1, 0.88, 0.78);

  const designs: ShapeDesign[] = [
    { name: "coral-cube", kind: "box", x: -4.5, z: -1.65, baseY: 0.83, color: "#f15e69", accent: "#ffca9b", pattern: "stripes", metallic: 0.55, roughness: 0.28, speed: 0.32, tilt: 0.08 },
    { name: "mint-sphere", kind: "sphere", x: -1.5, z: -1.65, baseY: 0.95, color: "#55ddc4", accent: "#dcfff4", pattern: "rings", metallic: 0.12, roughness: 0.2, speed: -0.22, tilt: 0 },
    { name: "violet-pyramid", kind: "pyramid", x: 1.5, z: -1.65, baseY: 0.82, color: "#8567f7", accent: "#cdbaff", pattern: "diamonds", metallic: 0.35, roughness: 0.34, speed: 0.25, tilt: -0.1 },
    { name: "gold-torus", kind: "torus", x: 4.5, z: -1.65, baseY: 0.9, color: "#f4b545", accent: "#fff0a8", pattern: "dots", metallic: 0.78, roughness: 0.22, speed: -0.3, tilt: 0.32 },
    { name: "blue-cube", kind: "box", x: -4.5, z: 1.65, baseY: 0.83, color: "#438ce8", accent: "#bdeaff", pattern: "grid", metallic: 0.2, roughness: 0.48, speed: -0.26, tilt: -0.06 },
    { name: "pearl-sphere", kind: "sphere", x: -1.5, z: 1.65, baseY: 0.95, color: "#f1a8da", accent: "#fff1fb", pattern: "waves", metallic: 0.48, roughness: 0.3, speed: 0.28, tilt: 0 },
    { name: "lime-pyramid", kind: "pyramid", x: 1.5, z: 1.65, baseY: 0.82, color: "#a6d94d", accent: "#eaff9b", pattern: "checker", metallic: 0.08, roughness: 0.58, speed: -0.2, tilt: 0.1 },
    { name: "rose-torus", kind: "torus", x: 4.5, z: 1.65, baseY: 0.9, color: "#ed6a9c", accent: "#ffd1e1", pattern: "sunburst", metallic: 0.62, roughness: 0.38, speed: 0.24, tilt: -0.3 },
  ];

  const shapes = designs.map((design, index) => createShape(scene, design, index));

  const ground = MeshBuilder.CreateGround(
    "midnight-floor",
    { width: 13.2, height: 7.6, subdivisions: 2 },
    scene,
  );
  const floorMaterial = new PBRMaterial("midnight-floor-material", scene);
  floorMaterial.albedoColor = new Color3(0.12, 0.16, 0.24);
  floorMaterial.metallic = 0.22;
  floorMaterial.roughness = 0.62;
  ground.material = floorMaterial;
  ground.receiveShadows = true;

  const shadows = new ShadowGenerator(2048, keyLight);
  shadows.usePercentageCloserFiltering = true;
  shadows.filteringQuality = ShadowGenerator.QUALITY_HIGH;
  shadows.setDarkness(0.9);
  shadows.bias = 0.0001;
  shapes.forEach(({ mesh }) => shadows.addShadowCaster(mesh, false));
  keyLight.shadowMinZ = 1;
  keyLight.shadowMaxZ = 30;
  keyLight.shadowOrthoScale = 11;

  return { scene, shapes };
}
