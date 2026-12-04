import { Color3, Color4 } from "@babylonjs/core";
import {
  AdvancedDynamicTexture,
  Button,
  Control,
  Rectangle,
  Slider,
  TextBlock,
} from "@babylonjs/gui/2D";
import type { WinterScene } from "./interfaces";

const themes = [
  { name: "Pine", sky: "#9fc7dfff", snow: "#edf5f6", forest: "#315b4a", accent: "#b9d99b" },
  { name: "Berry", sky: "#d7b8ccff", snow: "#f6eaf0", forest: "#70415e", accent: "#f2b8d2" },
  { name: "Frost", sky: "#8eb9d0ff", snow: "#deedf4", forest: "#375c75", accent: "#a9deef" },
];

function createText(text: string, size: number, color: string) {
  const block = new TextBlock();
  block.text = text;
  block.color = color;
  block.fontSize = size;
  block.fontFamily = "Arial";
  block.textHorizontalAlignment = Control.HORIZONTAL_ALIGNMENT_CENTER;
  block.textVerticalAlignment = Control.VERTICAL_ALIGNMENT_CENTER;
  return block;
}

function createButton(label: string) {
  const button = Button.CreateSimpleButton(label, label);
  button.width = "84%";
  button.height = "44px";
  button.color = "#f4f8fa";
  button.background = "#263b49";
  button.thickness = 1;
  button.cornerRadius = 12;
  button.fontSize = 13;
  button.fontFamily = "Arial";
  button.hoverCursor = "pointer";
  button.onPointerEnterObservable.add(() => {
    button.thickness = 2;
  });
  button.onPointerOutObservable.add(() => {
    button.thickness = 1;
  });
  return button;
}

export function createWinterGui(winter: WinterScene): void {
  const { scene, groundMaterial, forestMaterial } = winter;
  const ui = AdvancedDynamicTexture.CreateFullscreenUI("winter-settings", true, scene);

  const heading = createText("WINTER SETTINGS", 30, "#ffffff");
  heading.width = "440px";
  heading.height = "48px";
  heading.horizontalAlignment = Control.HORIZONTAL_ALIGNMENT_LEFT;
  heading.verticalAlignment = Control.VERTICAL_ALIGNMENT_TOP;
  heading.textHorizontalAlignment = Control.HORIZONTAL_ALIGNMENT_LEFT;
  heading.left = "42px";
  heading.top = "38px";
  ui.addControl(heading);

  const caption = createText("A quiet forest, made for a little exploring.", 15, "#f3f8fa");
  caption.width = "440px";
  caption.height = "30px";
  caption.horizontalAlignment = Control.HORIZONTAL_ALIGNMENT_LEFT;
  caption.verticalAlignment = Control.VERTICAL_ALIGNMENT_TOP;
  caption.textHorizontalAlignment = Control.HORIZONTAL_ALIGNMENT_LEFT;
  caption.left = "42px";
  caption.top = "88px";
  ui.addControl(caption);

  const panel = new Rectangle("settings-panel");
  panel.width = "340px";
  panel.height = "382px";
  panel.cornerRadius = 20;
  panel.thickness = 1;
  panel.color = "#ffffff55";
  panel.background = "#142532dd";
  panel.horizontalAlignment = Control.HORIZONTAL_ALIGNMENT_RIGHT;
  panel.verticalAlignment = Control.VERTICAL_ALIGNMENT_CENTER;
  panel.left = "-32px";
  ui.addControl(panel);

  const panelTitle = createText("SOUND & APPEARANCE", 13, "#c8d8df");
  panelTitle.width = "90%";
  panelTitle.height = "30px";
  panelTitle.top = "-155px";
  panel.addControl(panelTitle);

  const volumeLabel = createText("VOLUME  65%", 13, "#f4f8fa");
  volumeLabel.width = "84%";
  volumeLabel.height = "24px";
  volumeLabel.top = "-105px";
  panel.addControl(volumeLabel);

  const audio = new Audio("./assets/Sound/Christmas.mp3");
  audio.loop = true;
  audio.volume = 0.65;

  const volumeSlider = new Slider("music-volume");
  volumeSlider.minimum = 0;
  volumeSlider.maximum = 100;
  volumeSlider.value = 65;
  volumeSlider.width = "84%";
  volumeSlider.height = "20px";
  volumeSlider.top = "-70px";
  volumeSlider.color = "#b9d99b";
  volumeSlider.background = "#ffffff45";
  volumeSlider.thumbColor = "#f4f8fa";
  volumeSlider.onValueChangedObservable.add((value) => {
    const percentage = Math.round(value);
    audio.volume = percentage / 100;
    volumeLabel.text = `VOLUME  ${percentage}%`;
  });
  panel.addControl(volumeSlider);

  const musicStatus = createText("Music is paused.", 12, "#c8d8df");
  musicStatus.width = "90%";
  musicStatus.height = "24px";
  musicStatus.top = "30px";
  panel.addControl(musicStatus);

  const musicButton = createButton("PLAY MUSIC");
  musicButton.top = "-8px";
  panel.addControl(musicButton);
  musicButton.onPointerClickObservable.add(() => {
    if (!audio.paused) {
      audio.pause();
      musicButton.textBlock!.text = "PLAY MUSIC";
      musicStatus.text = "Music is paused.";
      return;
    }

    void audio.play().then(() => {
      musicButton.textBlock!.text = "PAUSE MUSIC";
      musicStatus.text = "Holiday music is playing.";
    }).catch(() => {
      musicStatus.text = "Could not play music. Try again.";
    });
  });
  audio.addEventListener("error", () => {
    musicStatus.text = "Could not load the holiday music.";
  });
  audio.addEventListener("pause", () => {
    musicButton.textBlock!.text = "PLAY MUSIC";
  });

  const themeStatus = createText("SCENE THEME  ·  PINE", 12, "#c8d8df");
  themeStatus.width = "90%";
  themeStatus.height = "24px";
  themeStatus.top = "82px";
  panel.addControl(themeStatus);

  const themeButton = createButton("CHANGE THEME");
  themeButton.top = "112px";
  panel.addControl(themeButton);
  let themeIndex = 0;
  themeButton.onPointerClickObservable.add(() => {
    themeIndex = (themeIndex + 1) % themes.length;
    const theme = themes[themeIndex]!;
    scene.clearColor = Color4.FromHexString(theme.sky);
    groundMaterial.diffuseColor = Color3.FromHexString(theme.snow);
    forestMaterial.diffuseColor = Color3.FromHexString(theme.forest);
    themeStatus.text = `SCENE THEME  ·  ${theme.name.toUpperCase()}`;
    volumeSlider.color = theme.accent;
    themeButton.color = theme.accent;
    musicButton.color = theme.accent;
  });

  const homeButton = createButton("BACK TO WORLDS");
  homeButton.top = "164px";
  panel.addControl(homeButton);
  homeButton.onPointerClickObservable.add(() => {
    window.location.assign("../../");
  });

  const resizeLayout = () => {
    const compact = window.innerWidth < 760;
    panel.width = compact ? "90%" : "340px";
    panel.horizontalAlignment = compact
      ? Control.HORIZONTAL_ALIGNMENT_CENTER
      : Control.HORIZONTAL_ALIGNMENT_RIGHT;
    panel.verticalAlignment = compact
      ? Control.VERTICAL_ALIGNMENT_BOTTOM
      : Control.VERTICAL_ALIGNMENT_CENTER;
    panel.left = compact ? "0px" : "-32px";
    panel.top = compact ? "-16px" : "0px";
    heading.left = compact ? "24px" : "42px";
    heading.width = compact ? "90%" : "440px";
    heading.top = compact ? "24px" : "38px";
    caption.left = compact ? "24px" : "42px";
    caption.width = compact ? "90%" : "440px";
    caption.top = compact ? "72px" : "88px";
  };
  resizeLayout();
  window.addEventListener("resize", resizeLayout);
}
