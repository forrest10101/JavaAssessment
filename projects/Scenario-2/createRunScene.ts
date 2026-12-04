import type { SceneData } from "./interfaces";

export function createRunScene({ scene, windSway }: SceneData): void {
  let elapsed = 0;
  const startingAngles = windSway.map((tree) => tree.angle);

  scene.onBeforeRenderObservable.add(() => {
    const deltaTime = Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
    elapsed += deltaTime;

    windSway.forEach((tree, index) => {
      tree.angle =
        startingAngles[index]! + Math.sin(elapsed * 1.25 + index * 0.7) * 0.025;
    });
  });
}