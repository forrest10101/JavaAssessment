//import "@babylonjs/core/Debug/debugLayer";
//import "@babylonjs/inspector";
import { getHavok } from "./havok";
import {
  Scene,
  ArcRotateCamera,
  AssetsManager,
  Vector3,
  HemisphericLight,
  MeshBuilder,
  Mesh,
  Engine,
  HavokPlugin,
  PhysicsAggregate,
  PhysicsShapeType,
  Color3,
  StandardMaterial,
  Texture,
  AbstractMesh,
  MeshAssetTask,
  TransformNode,
  VertexData,
} from "@babylonjs/core";
import type { SceneData } from "./interfaces";


function createLight(scene: Scene) {
  const light = new HemisphericLight("light", new Vector3(0, 1, 0), scene);
  light.intensity = 0.7;
  return light;
}

function createGround(scene: Scene) {
  let ground = MeshBuilder.CreateGround(
    "ground",
    { width: 64, height: 64 },
    scene
  );

  const grass = new StandardMaterial("grass", scene);
  const grassTexture = new Texture("./assets/textures/Grass.png", scene);
  grassTexture.uScale = 32;
  grassTexture.vScale = 32;
  grass.diffuseTexture = grassTexture;
  ground.material = grass;

  const groundAggregate = new PhysicsAggregate(ground, PhysicsShapeType.BOX, { mass: 0 }, scene);
  return groundAggregate;
}

function createArcRotateCamera(scene: Scene) {
  let camAlpha = -Math.PI / 2,
    camBeta = Math.PI / 2.5,
    camDist = 22,
    camTarget = new Vector3(0, 0, 0);
  let camera = new ArcRotateCamera(
    "camera1",
    camAlpha,
    camBeta,
    camDist,
    camTarget,
    scene
  );
  camera.attachControl(true);
  return camera;
}

function createHayBale(scene: Scene) {
  const radius = 0.8;
  const bale = MeshBuilder.CreateCylinder(
    "hay-bale",
    { height: 2.4, diameter: radius * 2, tessellation: 24 },
    scene
  );
  bale.position.set(-2.5, radius, 4.2);
  bale.rotation.z = Math.PI / 2;

  const hayMaterial = new StandardMaterial("hay-bale-material", scene);
  const hayTexture = new Texture("./assets/textures/Hay.png", scene);
  hayTexture.uScale = 2;
  hayMaterial.diffuseTexture = hayTexture;
  hayMaterial.specularColor = new Color3(0, 0, 0);
  bale.material = hayMaterial;

  new PhysicsAggregate(
    bale,
    PhysicsShapeType.CYLINDER,
    { mass: 25, friction: 0.8, restitution: 0.05, radius },
    scene
  );
}

function createBuilding(scene: Scene) {
  const buildingX = 6;
  const buildingZ = -7;
  const bodyWidth = 4;
  const bodyDepth = 4;
  const bodyHeight = 3;
  const roofHalfWidth = 2.5;
  const roofRise = 2.2;
  const roofDepth = 4.8;

  const body = MeshBuilder.CreateBox(
    "building-body",
    { width: bodyWidth, height: bodyHeight, depth: bodyDepth },
    scene
  );
  body.position.set(buildingX, bodyHeight / 2, buildingZ);
  const wallMaterial = new StandardMaterial("building-wall-material", scene);
  wallMaterial.diffuseTexture = new Texture("./assets/textures/wall.png", scene);
  body.material = wallMaterial;
  new PhysicsAggregate(body, PhysicsShapeType.BOX, { mass: 0 }, scene);

  const roofAngle = Math.atan2(roofRise, roofHalfWidth);
  const roofSlopeLength = Math.hypot(roofRise, roofHalfWidth) + 0.12;
  const roofMaterial = new StandardMaterial("building-roof-material", scene);
  const roofTexture = new Texture("./assets/textures/roof.png", scene);
  roofTexture.uScale = 2;
  roofTexture.vScale = 2;
  roofMaterial.diffuseTexture = roofTexture;
  roofMaterial.specularColor = new Color3(0, 0, 0);

  for (const side of [-1, 1]) {
    const roofPanel = MeshBuilder.CreateBox(
      `building-roof-${side}`,
      { width: roofSlopeLength, height: 0.16, depth: roofDepth },
      scene
    );
    roofPanel.position.set(
      buildingX + side * roofHalfWidth / 2,
      bodyHeight + roofRise / 2,
      buildingZ
    );
    roofPanel.rotation.z = -side * roofAngle;
    roofPanel.material = roofMaterial;
    new PhysicsAggregate(roofPanel, PhysicsShapeType.BOX, { mass: 0 }, scene);
  }

  const frontZ = buildingZ - bodyDepth / 2 - 0.03;
  const backZ = buildingZ + bodyDepth / 2 + 0.03;
  const halfBodyWidth = bodyWidth / 2;
  const peakY = bodyHeight + roofRise;
  const gable = new Mesh("building-gables", scene);
  const positions = [
    buildingX - halfBodyWidth, bodyHeight, frontZ,
    buildingX, peakY, frontZ,
    buildingX + halfBodyWidth, bodyHeight, frontZ,
    buildingX - halfBodyWidth, bodyHeight, backZ,
    buildingX + halfBodyWidth, bodyHeight, backZ,
    buildingX, peakY, backZ,
  ];
  const indices = [0, 1, 2, 3, 4, 5];
  const normals: number[] = [];
  VertexData.ComputeNormals(positions, indices, normals);
  const gableData = new VertexData();
  gableData.positions = positions;
  gableData.indices = indices;
  gableData.normals = normals;
  gableData.uvs = [0, 1, 0.5, 0, 1, 1, 0, 1, 1, 1, 0.5, 0];
  gableData.applyToMesh(gable);
  const gableMaterial = wallMaterial.clone("barn-gable-material")!;
  gableMaterial.backFaceCulling = false;
  gableMaterial.twoSidedLighting = true;
  gable.material = gableMaterial;
  new PhysicsAggregate(gable, PhysicsShapeType.MESH, { mass: 0 }, scene);

  const trimMaterial = new StandardMaterial("barn-trim-material", scene);
  trimMaterial.diffuseColor = new Color3(0.88, 0.81, 0.65);
  const doorMaterial = new StandardMaterial("barn-door-material", scene);
  doorMaterial.diffuseColor = new Color3(0.36, 0.07, 0.05);
  const frontFaceZ = frontZ - 0.07;

  for (const side of [-1, 1]) {
    const door = MeshBuilder.CreateBox(
      `barn-door-${side}`,
      { width: 1.15, height: 2.25, depth: 0.08 },
      scene
    );
    door.position.set(buildingX + side * 0.6, 1.125, frontFaceZ);
    door.material = doorMaterial;

    const braceLength = Math.hypot(1.15, 2.25);
    const braceAngle = Math.atan2(2.25, 1.15);
    for (const direction of [-1, 1]) {
      const brace = MeshBuilder.CreateBox(
        `barn-door-brace-${side}-${direction}`,
        { width: braceLength, height: 0.09, depth: 0.06 },
        scene
      );
      brace.position.set(buildingX + side * 0.6, 1.125, frontFaceZ - 0.08);
      brace.rotation.z = direction * braceAngle;
      brace.material = trimMaterial;
    }
  }

  const doorTrimZ = frontFaceZ - 0.13;
  for (const side of [-1, 1]) {
    const upright = MeshBuilder.CreateBox(
      `barn-door-upright-${side}`,
      { width: 0.14, height: 2.5, depth: 0.1 },
      scene
    );
    upright.position.set(buildingX + side * 1.25, 1.25, doorTrimZ);
    upright.material = trimMaterial;
  }

  const doorHeader = MeshBuilder.CreateBox(
    "barn-door-header",
    { width: 2.65, height: 0.16, depth: 0.1 },
    scene
  );
  doorHeader.position.set(buildingX, 2.5, doorTrimZ);
  doorHeader.material = trimMaterial;

  const ventFrame = MeshBuilder.CreateBox(
    "barn-loft-vent-frame",
    { width: 1, height: 0.72, depth: 0.08 },
    scene
  );
  ventFrame.position.set(buildingX, 3.85, frontFaceZ);
  ventFrame.material = trimMaterial;
  const vent = MeshBuilder.CreateBox(
    "barn-loft-vent",
    { width: 0.72, height: 0.48, depth: 0.04 },
    scene
  );
  vent.position.set(buildingX, 3.85, frontFaceZ - 0.06);
  const ventMaterial = new StandardMaterial("barn-loft-vent-material", scene);
  ventMaterial.diffuseColor = new Color3(0.12, 0.08, 0.06);
  vent.material = ventMaterial;
}

function mergeAndAggregate(mesh: AbstractMesh[], scene: Scene) {
  // Filter meshes with geometry
  const meshesWithGeometry = mesh.filter(
    (m): m is Mesh => m instanceof Mesh && m.getTotalVertices() > 0
  );

  if (meshesWithGeometry.length > 0) {
    // MergeMeshes bakes world transforms into vertices, so merged mesh stays at origin
    const mergedMesh = Mesh.MergeMeshes(meshesWithGeometry, true, true, undefined, false, true);
    if (mergedMesh) {
      // Position is already baked into vertices - don't transform again
      new PhysicsAggregate(mergedMesh, PhysicsShapeType.MESH, { mass: 0 }, scene);
    }
  }
}

function addAssets(scene: Scene, sceneData: SceneData) {
  // add fixed scene objects here (mass 0)
  const assetsManager = new AssetsManager(scene);
  const tree1 = assetsManager.addMeshTask(
    "tree1 task",
    "",
    "./assets/nature/glTF/",
    "CommonTree_1.gltf"
  );
  tree1.onSuccess = function (task) {
    const root = task.loadedMeshes[0];
    const tree1Clone = root!.clone("tree1_clone", null);
    // tree1
    root!.position = new Vector3(5, 0, 2);
    root!.scaling = new Vector3(0.9, 0.9, 0.9);
    mergeAndAggregate(task.loadedMeshes, scene );
    // Cloned tree1
    tree1Clone!.position = new Vector3(0, 0, 6);
    tree1Clone!.scaling = new Vector3(0.8, 0.8, 0.8);
    // Get clone and all its child meshes as an array
    const cloneMeshes = [tree1Clone!, ...tree1Clone!.getChildMeshes()];
    mergeAndAggregate(cloneMeshes, scene);
    
  };

 
  const tree2 = assetsManager.addMeshTask(
    "tree2 task",
    "",
    "./assets/nature/glTF/",
    "CommonTree_2.gltf"
  );
  tree2.onSuccess = function (task) {
    const root = task.loadedMeshes[0];
    const tree2Clone = root!.clone("tree1_clone", null);
    root!.position = new Vector3(0, 0, 2);
    root!.scaling = new Vector3(0.85, 0.85, 0.85);
    mergeAndAggregate(task.loadedMeshes, scene );
    // Cloned tree2
    tree2Clone!.position = new Vector3(-5, 0, 6);
    tree2Clone!.scaling = new Vector3(0.9, 0.9, 0.9);
        // Get clone and all its child meshes as an array
    const cloneMeshes = [tree2Clone!, ...tree2Clone!.getChildMeshes()];
    mergeAndAggregate(cloneMeshes, scene);
  };

  const tree3 = assetsManager.addMeshTask(
    "tree3 task",
    "",
    "./assets/nature/glTF/",
    "CommonTree_3.gltf"
  );
  tree3.onSuccess = function (task) {
    const root = task.loadedMeshes[0];
    const tree3Clone = root!.clone("tree3_clone", null);
    root!.position = new Vector3(-5, 0, 2);
    root!.scaling = new Vector3(0.9, 0.9, 0.9);
    mergeAndAggregate(task.loadedMeshes, scene );
    // Cloned tree3
    tree3Clone!.position = new Vector3(5, 0, 6);
    tree3Clone!.scaling = new Vector3(0.75, 0.75, 0.75);
           // Get clone and all its child meshes as an array
    const cloneMeshes = [tree3Clone!, ...tree3Clone!.getChildMeshes()];
    mergeAndAggregate(cloneMeshes, scene); 
  };

  const farmer:MeshAssetTask = assetsManager.addMeshTask(
    "farmer task",
    "",
    "./assets/men/",
    "Farmer.gltf"
  );
  farmer.onSuccess = function (task) {
    const root = task.loadedMeshes[0];
    const farmerPivot = new TransformNode("farmer-pivot", scene);
    root!.parent = farmerPivot;
    sceneData.farmer = farmerPivot;
    sceneData.farmerIdleAnimation = task.loadedAnimationGroups.find(
      (animationGroup) => animationGroup.name === "Idle"
    );
    sceneData.farmerWalkAnimation = task.loadedAnimationGroups.find(
      (animationGroup) => animationGroup.name === "Walk"
    );
    sceneData.farmerIdleAnimation?.start(true);
  };

  assetsManager.onTaskErrorObservable.add(function (task) {
    console.log(
      "task failed",
      task.errorObject.message,
      task.errorObject.exception
    );
  });
  return assetsManager;
}


export default async function createStartScene(engine: Engine) {
  interface SceneData {
    scene: Scene;
    light?: HemisphericLight;
    ground?: PhysicsAggregate;
    camera?: ArcRotateCamera;
  }  
  
  const that: SceneData = { scene: new Scene(engine) };

    const hk = await getHavok();
    that.scene.enablePhysics(new Vector3(0, -9.81, 0), new HavokPlugin(true, hk));
  
  //that.scene.debugLayer.show();

  that.light = createLight(that.scene);
  that.ground = createGround(that.scene);
  that.camera = createArcRotateCamera(that.scene);
  createHayBale(that.scene);
  createBuilding(that.scene);
  const assetsManager = addAssets(that.scene, that);
  assetsManager.load();
  return that;
}