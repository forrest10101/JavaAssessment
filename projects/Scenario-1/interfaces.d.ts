import {
  Mesh,
  Scene,
} from "@babylonjs/core";

export type PatternStyle =
  | "stripes"
  | "checker"
  | "rings"
  | "dots"
  | "grid"
  | "diamonds"
  | "waves"
  | "sunburst";

export interface FloatingShape {
  mesh: Mesh;
  baseY: number;
  phase: number;
  speed: number;
  tilt: number;
}

export interface SceneData {
  scene: Scene;
  shapes: FloatingShape[];
}