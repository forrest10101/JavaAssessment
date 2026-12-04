import {
  ArcRotateCamera,
  Color3,
  Color4,
  CubeTexture,
  DirectionalLight,
  Engine,
  GroundMesh,
  HemisphericLight,
  Mesh,
  MeshBuilder,
  Scene,
  ShadowGenerator,
  Sprite,
  SpriteManager,
  StandardMaterial,
  Texture,
  Vector3,
  VertexBuffer,
  VertexData,
} from "@babylonjs/core";

import type { SceneData } from "./interfaces";

const oasisCenter = { x: 7, z: -2 };

function terrainHeight(x: number, z: number): number {
  const dune = 0.65
    + Math.sin(z * 0.16 + Math.sin(x * 0.075) * 1.1) * 2.8
    + Math.sin(z * 0.31 + x * 0.05) * 0.45
    + Math.sin(x * 0.11 - z * 0.05) * 0.75;
  const oasisFlattening = Math.exp(
    -(((x - oasisCenter.x) / 9) ** 2 + ((z - oasisCenter.z) / 5.8) ** 2),
  );
  return dune * (1 - oasisFlattening * 0.98) + 0.16 * oasisFlattening;
}

function createSky(scene: Scene): Mesh {
  const skybox = MeshBuilder.CreateBox("skyBox", { size: 150 }, scene);
  const skyboxMaterial = new StandardMaterial("skyBox", scene);
  skyboxMaterial.backFaceCulling = false;
  skyboxMaterial.reflectionTexture = new CubeTexture(
    "./assets/textures/skybox/skybox",
    scene,
  );
  skyboxMaterial.reflectionTexture.coordinatesMode = Texture.SKYBOX_MODE;
  skyboxMaterial.diffuseColor = new Color3(0, 0, 0);
  skyboxMaterial.specularColor = new Color3(0, 0, 0);
  skybox.material = skyboxMaterial;
  return skybox;
}

function createTerrain(scene: Scene): Promise<GroundMesh> {
  const sand = new StandardMaterial("sunlit-sand", scene);
  const sandTexture = new Texture("./assets/textures/Sand.png", scene);
  sandTexture.uScale = 16;
  sandTexture.vScale = 16;
  sandTexture.wrapU = Texture.WRAP_ADDRESSMODE;
  sandTexture.wrapV = Texture.WRAP_ADDRESSMODE;
  sand.diffuseTexture = sandTexture;
  sand.diffuseColor = new Color3(1, 0.86, 0.68);
  sand.specularColor = new Color3(0.12, 0.07, 0.04);
  sand.specularPower = 48;

  return new Promise((resolve, reject) => {
    MeshBuilder.CreateGroundFromHeightMap(
      "wind-carved-dunes",
      "./assets/environments/Heightmap.png",
      {
        width: 100,
        height: 100,
        subdivisions: 150,
        minHeight: -0.2,
        maxHeight: 0.9,
        updatable: true,
        onReady: (ground) => {
          const positions = ground.getVerticesData(VertexBuffer.PositionKind);
          const indices = ground.getIndices();
          if (!positions || !indices) {
            reject(new Error("Could not read desert height-map geometry."));
            return;
          }

          for (let i = 0; i < positions.length; i += 3) {
            const x = positions[i]!;
            const z = positions[i + 2]!;
            positions[i + 1] =
              positions[i + 1]! + (terrainHeight(x, z) - 0.16) * 0.55;
          }

          const normals: number[] = [];
          VertexData.ComputeNormals(positions, indices, normals);
          ground.updateVerticesData(VertexBuffer.PositionKind, positions);
          ground.updateVerticesData(VertexBuffer.NormalKind, normals);
          ground.updateCoordinateHeights();
          ground.material = sand;
          ground.receiveShadows = true;
          resolve(ground);
        },
        onError: (message) => reject(new Error(message ?? "Failed to load desert height map.")),
      },
      scene,
    );
  });
}

function createPyramid(
  scene: Scene,
  ground: GroundMesh,
  name: string,
  x: number,
  z: number,
  size: number,
  height: number,
): Mesh {
  const pyramid = MeshBuilder.CreateCylinder(
    name,
    {
      height,
      diameterTop: 0.04,
      diameterBottom: size,
      tessellation: 4,
    },
    scene,
  );
  pyramid.position.set(x, ground.getHeightAtCoordinates(x, z) + height / 2, z);
  pyramid.rotation.y = Math.PI / 4;

  const stone = new StandardMaterial(`${name}-limestone`, scene);
  const pyramidTexture = new Texture("./assets/textures/Pyramid.jpg", scene);
  pyramidTexture.uScale = 5;
  pyramidTexture.vScale = 1;
  stone.diffuseTexture = pyramidTexture;
  stone.diffuseColor = Color3.White();
  stone.specularColor = new Color3(0.14, 0.09, 0.05);
  stone.specularPower = 32;
  pyramid.material = stone;
  pyramid.receiveShadows = false;
  return pyramid;
}

function createRock(
  scene: Scene,
  ground: GroundMesh,
  name: string,
  x: number,
  z: number,
  scale: Vector3,
): Mesh {
  const rock = MeshBuilder.CreateSphere(
    name,
    { diameter: 1, segments: 4 },
    scene,
  );
  rock.scaling.copyFrom(scale);
  rock.position.set(
    x,
    ground.getHeightAtCoordinates(x, z) + scale.y * 0.42,
    z,
  );
  rock.rotation.set(0.18, x * 0.17, z * 0.11);

  const material = new StandardMaterial(`${name}-material`, scene);
  material.diffuseColor = new Color3(0.47, 0.31, 0.23);
  material.specularColor = new Color3(0.08, 0.06, 0.05);
  rock.material = material;
  rock.receiveShadows = true;
  return rock;
}

function createOasis(
  scene: Scene,
  ground: GroundMesh,
): { meshes: Mesh[]; trees: Sprite[] } {
  const { x, z } = oasisCenter;
  const waterline = ground.getHeightAtCoordinates(x, z) + 0.29;
  const shore = MeshBuilder.CreateCylinder(
    "oasis-sandy-rim",
    { diameter: 9.5, height: 0.24, tessellation: 64 },
    scene,
  );
  shore.scaling.x = 1.32;
  shore.scaling.z = 0.78;
  shore.position.set(x, waterline - 0.11, z);
  const shoreMaterial = new StandardMaterial("pale-oasis-shore", scene);
  shoreMaterial.diffuseColor = new Color3(0.91, 0.7, 0.46);
  shore.material = shoreMaterial;
  shore.receiveShadows = true;

  const water = MeshBuilder.CreateCylinder(
    "oasis-water",
    { diameter: 8.25, height: 0.12, tessellation: 64 },
    scene,
  );
  water.scaling.x = 1.32;
  water.scaling.z = 0.78;
  water.position.set(x, waterline, z);
  const waterMaterial = new StandardMaterial("clear-oasis-water", scene);
  waterMaterial.diffuseColor = new Color3(0.1, 0.43, 0.49);
  waterMaterial.emissiveColor = new Color3(0.012, 0.065, 0.075);
  waterMaterial.specularColor = new Color3(0.7, 0.9, 0.83);
  waterMaterial.specularPower = 96;
  water.material = waterMaterial;

  const treeManager = new SpriteManager(
    "oasis-trees",
    "./assets/sprites/tree.png",
    16,
    { width: 512, height: 1024 },
    scene,
  );
  treeManager.isPickable = false;

  const trees: Sprite[] = [];
  const treePlacements = [
    { x: -6.3, z: -1 },
    { x: 6.3, z: -1 },
    { x: -2.8, z: 4.3 },
    { x: 2.8, z: 4.3 },
  ];
  for (const [index, placement] of treePlacements.entries()) {
    const tree = new Sprite(`oasis-tree-${index}`, treeManager);
    tree.width = 3.4;
    tree.height = 6.8;
    const treeX = x + placement.x;
    const treeZ = z + placement.z;
    tree.position.set(
      treeX,
      ground.getHeightAtCoordinates(treeX, treeZ) + tree.height / 2,
      treeZ,
    );
    trees.push(tree);
  }

  return { meshes: [shore, water], trees };
}

export async function createStartScene(engine: Engine): Promise<SceneData> {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.82, 0.48, 0.35, 1);
  createSky(scene);

  const camera = new ArcRotateCamera(
    "desert-camera",
    -Math.PI / 2 - 0.2,
    1.12,
    34,
    new Vector3(0, 2.3, 0),
    scene,
  );
  camera.lowerRadiusLimit = 19;
  camera.upperRadiusLimit = 55;
  camera.wheelPrecision = 55;
  camera.panningSensibility = 75;
  camera.attachControl(true);

  const sunlight = new DirectionalLight(
    "late-afternoon-sun",
    new Vector3(-0.55, -1, 0.42),
    scene,
  );
  sunlight.position = new Vector3(24, 34, -22);
  sunlight.intensity = 1.55;
  sunlight.diffuse = new Color3(1, 0.77, 0.53);
  sunlight.specular = new Color3(1, 0.87, 0.66);

  const fill = new HemisphericLight(
    "warm-sky-fill",
    new Vector3(0, 1, 0),
    scene,
  );
  fill.intensity = 0.42;
  fill.diffuse = new Color3(1, 0.83, 0.68);
  fill.groundColor = new Color3(0.28, 0.15, 0.11);

  const ground = await createTerrain(scene);
  const pyramids = [
    createPyramid(scene, ground, "great-sandstone-pyramid", -9, -3, 8, 6.5),
    createPyramid(scene, ground, "distant-pyramid", -16, 5, 5, 4.1),
    createPyramid(scene, ground, "small-pyramid", -1, -12, 3.5, 2.8),
  ];
  const rocks = [
    createRock(scene, ground, "western-rock", -14, -8, new Vector3(2.2, 1.15, 1.5)),
    createRock(scene, ground, "eastern-rock", 14, 3, new Vector3(1.7, 1.05, 2.2)),
    createRock(scene, ground, "southern-rock", 1, 12, new Vector3(2.5, 1.3, 1.7)),
    createRock(scene, ground, "oasis-rock", 12, -6, new Vector3(1.3, 0.8, 1.1)),
  ];
  const { meshes: oasisMeshes, trees } = createOasis(scene, ground);
  const shadowGenerator = new ShadowGenerator(2048, sunlight);
  shadowGenerator.usePercentageCloserFiltering = true;
  shadowGenerator.filteringQuality = ShadowGenerator.QUALITY_HIGH;
  shadowGenerator.setDarkness(0.28);
  shadowGenerator.bias = 0.0001;
  shadowGenerator.normalBias = 0.025;
  [...pyramids, ...rocks, ...oasisMeshes].forEach((mesh) =>
    shadowGenerator.addShadowCaster(mesh, false),
  );
  ground.receiveShadows = true;
  sunlight.shadowMinZ = 1;
  sunlight.shadowMaxZ = 100;
  sunlight.shadowOrthoScale = 42;

  return { scene, windSway: trees };
}
