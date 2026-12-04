import type { SceneData } from "./interfaces";

export function createRunScene({ scene, shapes }: SceneData): void {
  let elapsed = 0;

  scene.onBeforeRenderObservable.add(() => {
    const deltaTime = Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
    elapsed += deltaTime;

    for (const shape of shapes) {
      shape.mesh.rotation.y += shape.speed * deltaTime;
      shape.mesh.rotation.x =
        shape.tilt + Math.sin(elapsed * 0.8 + shape.phase) * 0.035;
      shape.mesh.position.y =
        shape.baseY + Math.sin(elapsed * 1.15 + shape.phase) * 0.18;
    }
  });
}
