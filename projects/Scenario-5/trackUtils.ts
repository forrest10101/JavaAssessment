import {
  Color3,
  Mesh,
  MeshBuilder,
  Scene,
  StandardMaterial,
  Texture,
  TransformNode,
  Vector3,
  VertexData,
} from "@babylonjs/core";

export interface TrackStyle {
  name: string;
  asphalt: Color3;
  curb: Color3;
  centerLine: Color3;
}

export function createClosedTrackPath(
  anchors: Array<[number, number]>,
  samplesPerSegment: number,
): Vector3[] {
  const points: Vector3[] = [];

  for (let index = 0; index < anchors.length; index++) {
    const previous = anchors[(index - 1 + anchors.length) % anchors.length]!;
    const start = anchors[index]!;
    const end = anchors[(index + 1) % anchors.length]!;
    const next = anchors[(index + 2) % anchors.length]!;

    for (let sample = 0; sample < samplesPerSegment; sample++) {
      const t = sample / samplesPerSegment;
      const t2 = t * t;
      const t3 = t2 * t;
      const interpolate = (axis: 0 | 1) =>
        0.5 *
        (2 * start[axis] +
          (-previous[axis] + end[axis]) * t +
          (2 * previous[axis] -
            5 * start[axis] +
            4 * end[axis] -
            next[axis]) *
            t2 +
          (-previous[axis] +
            3 * start[axis] -
            3 * end[axis] +
            next[axis]) *
            t3);

      points.push(new Vector3(interpolate(0), 0, interpolate(1)));
    }
  }

  return points;
}

export function getTrackHeading(path: Vector3[], index: number): number {
  const tangent = path[(index + 1) % path.length]!.subtract(
    path[(index - 1 + path.length) % path.length]!,
  );
  return Math.atan2(tangent.x, tangent.z);
}

function createRibbon(
  scene: Scene,
  name: string,
  path: Vector3[],
  halfWidth: number,
  material: StandardMaterial,
  height: number,
): Mesh {
  const left: Vector3[] = [];
  const right: Vector3[] = [];

  for (let index = 0; index < path.length; index++) {
    const previous = path[(index - 1 + path.length) % path.length]!;
    const next = path[(index + 1) % path.length]!;
    const tangent = next.subtract(previous).normalize();
    const side = new Vector3(-tangent.z, 0, tangent.x);
    left.push(path[index]!.add(side.scale(halfWidth)).add(new Vector3(0, height, 0)));
    right.push(path[index]!.subtract(side.scale(halfWidth)).add(new Vector3(0, height, 0)));
  }

  const positions: number[] = [];
  const indices: number[] = [];
  const uvs: number[] = [];
  for (let index = 0; index < path.length; index++) {
    positions.push(
      left[index]!.x,
      left[index]!.y,
      left[index]!.z,
      right[index]!.x,
      right[index]!.y,
      right[index]!.z,
    );
    uvs.push(0, index / path.length, 1, index / path.length);
    const nextIndex = (index + 1) % path.length;
    const leftIndex = index * 2;
    const rightIndex = leftIndex + 1;
    const nextLeftIndex = nextIndex * 2;
    const nextRightIndex = nextLeftIndex + 1;
    indices.push(
      leftIndex,
      nextLeftIndex,
      rightIndex,
      rightIndex,
      nextLeftIndex,
      nextRightIndex,
    );
  }

  const mesh = new Mesh(name, scene);
  const geometry = new VertexData();
  geometry.positions = positions;
  geometry.indices = indices;
  geometry.uvs = uvs;
  const normals: number[] = [];
  VertexData.ComputeNormals(positions, indices, normals);
  geometry.normals = normals;
  geometry.applyToMesh(mesh);
  mesh.material = material;
  mesh.receiveShadows = true;
  return mesh;
}

export function createTrack(
  scene: Scene,
  path: Vector3[],
  width: number,
  style: TrackStyle,
): void {
  const asphalt = new StandardMaterial(`${style.name}-asphalt-material`, scene);
  const roadTexture = new Texture("./assets/road.jpg", scene);
  const trackLength = path.reduce(
    (length, point, index) =>
      length +
      Vector3.Distance(point, path[(index + 1) % path.length]!),
    0,
  );
  roadTexture.uScale = width / 4;
  roadTexture.vScale = trackLength / 4;
  asphalt.diffuseTexture = roadTexture;
  asphalt.diffuseColor = style.asphalt;
  asphalt.specularColor = new Color3(0.16, 0.16, 0.17);
  asphalt.specularPower = 48;
  createRibbon(scene, `${style.name}-road`, path, width / 2, asphalt, 0.12);

  const curb = new StandardMaterial(`${style.name}-curb-material`, scene);
  curb.diffuseColor = style.curb;
  curb.emissiveColor = style.curb.scale(style.name.includes("neon") ? 0.5 : 0.06);
  for (const side of [-1, 1]) {
    const edgePath = path.map((point, index) => {
      const previous = path[(index - 1 + path.length) % path.length]!;
      const next = path[(index + 1) % path.length]!;
      const tangent = next.subtract(previous).normalize();
      const normal = new Vector3(-tangent.z, 0, tangent.x);
      return point
        .add(normal.scale(side * (width / 2 - 0.22)))
        .add(new Vector3(0, 0.2, 0));
    });
    edgePath.push(edgePath[0]!.clone());
    MeshBuilder.CreateTube(
      `${style.name}-curb-${side}`,
      { path: edgePath, radius: 0.16, tessellation: 8 },
      scene,
    ).material = curb;
  }

  const lineMaterial = new StandardMaterial(`${style.name}-line-material`, scene);
  lineMaterial.diffuseColor = style.centerLine;
  if (style.name.includes("neon")) {
    lineMaterial.emissiveColor = style.centerLine.scale(0.6);
  }
  for (let index = 2; index < path.length; index += 14) {
    const point = path[index]!;
    const tangent = path[(index + 1) % path.length]!.subtract(
      path[(index - 1 + path.length) % path.length]!,
    );
    const dash = MeshBuilder.CreateBox(
      `${style.name}-lane-dash-${index}`,
      { width: 0.12, height: 0.035, depth: 0.72 },
      scene,
    );
    dash.position.set(point.x, 0.205, point.z);
    dash.rotation.y = Math.atan2(tangent.x, tangent.z);
    dash.material = lineMaterial;
  }

  const start = path[0]!;
  const direction = path[1]!.subtract(path[path.length - 1]!).normalize();
  const across = new Vector3(-direction.z, 0, direction.x);
  const tileWidth = (width - 0.5) / 12;
  for (let tile = 0; tile < 12; tile++) {
    const marker = MeshBuilder.CreateBox(
      `${style.name}-start-marker-${tile}`,
      { width: tileWidth, height: 0.045, depth: 0.78 },
      scene,
    );
    const offset = (tile - 5.5) * tileWidth;
    marker.position.set(
      start.x + across.x * offset,
      0.22,
      start.z + across.z * offset,
    );
    marker.rotation.y = Math.atan2(direction.x, direction.z);
    marker.material = tile % 2 === 0 ? asphalt : lineMaterial;
  }
}

export function createKart(
  scene: Scene,
  name: string,
  position: Vector3,
  rotation: number,
  color: Color3,
): TransformNode {
  const root = new TransformNode(name, scene);
  root.position.copyFrom(position);
  root.rotation.y = rotation;

  const bodyMaterial = new StandardMaterial(`${name}-body-material`, scene);
  bodyMaterial.diffuseColor = color;
  bodyMaterial.specularColor = new Color3(0.65, 0.65, 0.65);
  bodyMaterial.specularPower = 72;

  const body = MeshBuilder.CreateBox(
    `${name}-body`,
    { width: 1.5, height: 0.38, depth: 2.2 },
    scene,
  );
  body.parent = root;
  body.position.y = 0.48;
  body.material = bodyMaterial;

  const nose = MeshBuilder.CreateBox(
    `${name}-nose`,
    { width: 0.62, height: 0.26, depth: 0.82 },
    scene,
  );
  nose.parent = root;
  nose.position.set(0, 0.47, 1.38);
  nose.material = bodyMaterial;

  const seatMaterial = new StandardMaterial(`${name}-seat-material`, scene);
  seatMaterial.diffuseColor = new Color3(0.07, 0.08, 0.1);
  const seat = MeshBuilder.CreateBox(
    `${name}-seat`,
    { width: 0.7, height: 0.48, depth: 0.76 },
    scene,
  );
  seat.parent = root;
  seat.position.set(0, 0.76, -0.16);
  seat.material = seatMaterial;

  const wheelMaterial = new StandardMaterial(`${name}-wheel-material`, scene);
  wheelMaterial.diffuseColor = new Color3(0.025, 0.028, 0.035);
  for (const x of [-0.86, 0.86]) {
    for (const z of [-0.72, 0.78]) {
      const wheel = MeshBuilder.CreateCylinder(
        `${name}-wheel-${x}-${z}`,
        { diameter: 0.58, height: 0.28, tessellation: 16 },
        scene,
      );
      wheel.parent = root;
      wheel.position.set(x, 0.3, z);
      wheel.rotation.z = Math.PI / 2;
      wheel.material = wheelMaterial;
    }
  }

  return root;
}
