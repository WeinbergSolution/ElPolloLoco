let world;
const keyboard = new Keyboard();
const keyActions = {
  ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
  Space: "jump", ArrowUp: "jump", KeyF: "throw",
};
const portrait = matchMedia("(orientation: portrait) and (hover: none), (orientation: portrait) and (max-width: 700px)");
const sounds = new GameSounds();
const canvas = document.getElementById("gameCanvas");
const startScreen = document.getElementById("startScreen");
const endScreen = document.getElementById("endScreen");
const touchControls = document.getElementById("touchControls");
const muteButton = document.getElementById("muteButton");
const helpDialog = document.getElementById("helpDialog");

/** @param {string} prefix - Bildpfad ohne die fortlaufende Nummer.
 * @param {number} start - Nummer der ersten Datei.
 * @param {number} count - Anzahl der Dateien.
 * @param {string} suffix - Dateiendung samt optionalem Namenszusatz.
 * @returns {string[]} Pfade in Abspielreihenfolge.
 */
function makeImagePaths(prefix, start, count, suffix = ".png") {
  return Array.from({ length: count }, (_, index) => prefix + (start + index) + suffix);
}

/** Verknüpft Menüs, Spielsteuerung und Pausenzustand mit der Seite. */
function init() {
  bindMenu();
  bindInput();
  updateMuteButton();
  window.addEventListener("blur", () => keyboard.clear());
  document.addEventListener("visibilitychange", updatePause);
  portrait.addEventListener("change", updatePause);
}

/** Verbindet die statischen Menüs mit den Aktionen. */
function bindMenu() {
  document.getElementById("startButton").addEventListener("click", startGame);
  document.getElementById("restartButton").addEventListener("click", startGame);
  document.getElementById("homeButton").addEventListener("click", showHome);
  document.getElementById("helpButton").addEventListener("click", () => helpDialog.showModal());
  helpDialog.addEventListener("click", (event) => {
    if (event.target === helpDialog) helpDialog.close();
  });
  muteButton.addEventListener("click", toggleMute);
}

/** Erstellt eine frische Spielrunde und verschiebt den Fokus zum Spielfeld. */
function startGame() {
  if (portrait.matches) return;
  world?.stop();
  keyboard.clear();
  showScreen("game");
  world = new World(canvas, keyboard, sounds, showEnd);
  sounds.play("music");
  canvas.focus();
}

/** Beendet die Runde und öffnet den Startbildschirm. */
function showHome() {
  world?.stop();
  world = undefined;
  keyboard.clear();
  showScreen("home");
  document.getElementById("startButton").focus();
}

/** @param {"won"|"lost"} result - Ausgang der abgeschlossenen Runde. */
function showEnd(result) {
  document.getElementById("endTitle").textContent = result === "won" ? "Gewonnen!" : "Game Over";
  document.getElementById("endSummary").textContent = "Gesammelte Münzen · " + world.coins + " / 10";
  showScreen("end");
  document.getElementById("restartButton").focus();
}

/** @param {"home"|"game"|"end"} name - Gewünschte Spielansicht. */
function showScreen(name) {
  startScreen.hidden = name !== "home";
  endScreen.hidden = name !== "end";
  canvas.hidden = name === "home";
  touchControls.hidden = name !== "game";
}

/** Pausiert die Simulation im Hochformat und bei ausgeblendetem Browser-Tab. */
function updatePause() {
  keyboard.clear();
  if (portrait.matches && helpDialog.open) helpDialog.close();
  if (isRoundRunning()) world.setPaused(document.hidden || portrait.matches);
}

/** Schaltet den Ton um und startet die Musik bei einer laufenden Runde erneut.
 * @param {MouseEvent} event - Klick auf den Tonschalter.
 */
function toggleMute(event) {
  sounds.toggleMute();
  updateMuteButton();
  if (isRoundRunning() && !world.paused && !world.result) {
    sounds.play("music");
    if (event.detail > 0) canvas.focus();
  }
}

/** Aktualisiert Text und gedrückten Zustand des Tonschalters. */
function updateMuteButton() {
  muteButton.textContent = sounds.muted ? "Ton aus" : "Ton an";
  muteButton.setAttribute("aria-pressed", String(sounds.muted));
}

/** @returns {boolean} Ob eine Runde mit Eingabemöglichkeit aktiv ist. */
function isRoundRunning() {
  return Boolean(world && !world.finished);
}

/** Verbindet Tastatur und Touchflächen mit der gemeinsamen Eingabeverwaltung. */
function bindInput() {
  window.addEventListener("keydown", handleGameKey);
  window.addEventListener("keyup", handleGameKey);
  touchControls.addEventListener("contextmenu", (event) => event.preventDefault());
  touchControls.querySelectorAll("button").forEach(bindTouchButton);
}

/** @param {KeyboardEvent} event - Gedrückte oder losgelassene Taste. */
function handleGameKey(event) {
  const action = keyActions[event.code];
  if (!action) return;
  if (event.type === "keyup") return keyboard.set(action, event.code, false);
  if (!isRoundRunning() || world.paused || world.result) return;
  if (event.code === "Space" && event.target instanceof HTMLButtonElement) return;
  event.preventDefault();
  if (!event.repeat) keyboard.set(action, event.code, true);
}

/** @param {HTMLButtonElement} button - Touchfläche einer Spielaktion. */
function bindTouchButton(button) {
  button.addEventListener("pointerdown", (event) => startTouch(event, button));
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    button.addEventListener(type, (event) => keyboard.set(button.dataset.action, event.pointerId, false));
  }
}

/** @param {PointerEvent} event - Zeiger, der die Fläche drückt.
 * @param {HTMLButtonElement} button - Fläche der Spielaktion.
 */
function startTouch(event, button) {
  if (event.button !== 0 || !isRoundRunning() || world.paused || world.result) return;
  event.preventDefault();
  button.setPointerCapture(event.pointerId);
  keyboard.set(button.dataset.action, event.pointerId, true);
}

init();
