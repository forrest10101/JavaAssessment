const volume = document.querySelector<HTMLInputElement>("#volume");
const volumeValue = document.querySelector<HTMLOutputElement>("#volume-value");
const audio = document.querySelector<HTMLAudioElement>("#holiday-music");
const musicToggle = document.querySelector<HTMLButtonElement>("#music-toggle");
const musicIcon = document.querySelector<HTMLSpanElement>("#music-icon");
const musicButtonLabel = document.querySelector<HTMLSpanElement>("#music-button-label");
const musicStatus = document.querySelector<HTMLParagraphElement>("#music-status");
const themeToggle = document.querySelector<HTMLButtonElement>("#theme-toggle");
const themeButtonLabel = document.querySelector<HTMLSpanElement>("#theme-button-label");

if (
  !volume ||
  !volumeValue ||
  !audio ||
  !musicToggle ||
  !musicIcon ||
  !musicButtonLabel ||
  !musicStatus ||
  !themeToggle ||
  !themeButtonLabel
) {
  throw new Error("The winter settings controls could not be initialized.");
}

const updateVolume = () => {
  const percentage = Number(volume.value);
  volumeValue.value = `${percentage}%`;
  volumeValue.textContent = `${percentage}%`;
  audio.volume = percentage / 100;
  volume.style.setProperty("--volume", `${percentage}%`);
};

const updateMusicButton = (isPlaying: boolean) => {
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  musicIcon.textContent = isPlaying ? "Ⅱ" : "▶";
  musicButtonLabel.textContent = isPlaying ? "Pause music" : "Play music";
  musicStatus.textContent = isPlaying ? "Now playing." : "Music paused.";
};

volume.addEventListener("input", updateVolume);
updateVolume();

musicToggle.addEventListener("click", async () => {
  if (!audio.paused) {
    audio.pause();
    updateMusicButton(false);
    return;
  }

  try {
    await audio.play();
    updateMusicButton(true);
  } catch {
    musicStatus.textContent = "Could not play music. Please try again.";
  }
});

audio.addEventListener("pause", () => updateMusicButton(false));
audio.addEventListener("error", () => {
  musicStatus.textContent = "Unable to load Christmas.mp3.";
});

const themes = [
  { name: "pine", nextLabel: "Try berry tones" },
  { name: "berry", nextLabel: "Try frost tones" },
  { name: "frost", nextLabel: "Return to pine tones" },
];
let themeIndex = 0;
document.documentElement.dataset.theme = themes[themeIndex]!.name;
themeButtonLabel.textContent = themes[themeIndex]!.nextLabel;

themeToggle.addEventListener("click", () => {
  themeIndex = (themeIndex + 1) % themes.length;
  const theme = themes[themeIndex]!;
  document.documentElement.dataset.theme = theme.name;
  themeButtonLabel.textContent = theme.nextLabel;
});
