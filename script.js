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

/** @param {string} prefix - Image path without the sequence number.
 * @param {number} start - Number of the first file.
 * @param {number} count - Number of files.
 * @param {string} suffix - File suffix, including any text after the number.
 * @returns {string[]} Paths in playback order.
 */
function makeImagePaths(prefix, start, count, suffix = ".png") {
  return Array.from({ length: count }, (_, index) => prefix + (start + index) + suffix);
}

/** Sets up the menus, controls, and pause behavior. */
function init() {
  bindMenu();
  bindInput();
  updateMuteButton();
  window.addEventListener("blur", () => keyboard.clear());
  document.addEventListener("visibilitychange", updatePause);
  portrait.addEventListener("change", updatePause);
}

/** Binds menu controls to their actions. */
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

/** Starts a new round and focuses the canvas. */
function startGame() {
  if (portrait.matches) return;
  world?.stop();
  keyboard.clear();
  showScreen("game");
  world = new World(canvas, keyboard, sounds, showEnd);
  sounds.play("music");
  canvas.focus();
}

/** Ends the round and opens the start screen. */
function showHome() {
  world?.stop();
  world = undefined;
  keyboard.clear();
  showScreen("home");
  document.getElementById("startButton").focus();
}

/** @param {"won"|"lost"} result - Final result of the round. */
function showEnd(result) {
  document.getElementById("endTitle").textContent = result === "won" ? "Gewonnen!" : "Game Over";
  document.getElementById("endSummary").textContent = "Gesammelte Münzen · " + world.coins + " / 10";
  showScreen("end");
  document.getElementById("restartButton").focus();
}

/** @param {"home"|"game"|"end"} name - Screen to show. */
function showScreen(name) {
  startScreen.hidden = name !== "home";
  endScreen.hidden = name !== "end";
  canvas.hidden = name === "home";
  touchControls.hidden = name !== "game";
}

/** Pauses the game in portrait mode or when the tab is hidden. */
function updatePause() {
  keyboard.clear();
  if (portrait.matches && helpDialog.open) helpDialog.close();
  if (isRoundRunning()) world.setPaused(document.hidden || portrait.matches);
}

/** Toggles sound and resumes music during an active round.
 * @param {MouseEvent} event - Click event from the sound button.
 */
function toggleMute(event) {
  sounds.toggleMute();
  updateMuteButton();
  if (isRoundRunning() && !world.paused && !world.result) {
    sounds.play("music");
    if (event.detail > 0) canvas.focus();
  }
}

/** Shows the action taken by the sound button. */
function updateMuteButton() {
  muteButton.textContent = sounds.muted ? "Ton einschalten" : "Ton ausschalten";
}

/** @returns {boolean} Whether a round is active. */
function isRoundRunning() {
  return Boolean(world && !world.finished);
}

/** Connects the keyboard and touch buttons to the input handler. */
function bindInput() {
  window.addEventListener("keydown", handleGameKey);
  window.addEventListener("keyup", handleGameKey);
  touchControls.addEventListener("contextmenu", (event) => event.preventDefault());
  touchControls.querySelectorAll("button").forEach(bindTouchButton);
}

/** @param {KeyboardEvent} event - Key press or release event. */
function handleGameKey(event) {
  const action = keyActions[event.code];
  if (!action) return;
  if (event.type === "keyup") return keyboard.set(action, event.code, false);
  if (!isRoundRunning() || world.paused || world.result) return;
  if (event.code === "Space" && event.target instanceof HTMLButtonElement) return;
  event.preventDefault();
  if (!event.repeat) keyboard.set(action, event.code, true);
}

/** @param {HTMLButtonElement} button - Touch button for the game action. */
function bindTouchButton(button) {
  button.addEventListener("pointerdown", (event) => startTouch(event, button));
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    button.addEventListener(type, (event) => keyboard.set(button.dataset.action, event.pointerId, false));
  }
}

/** @param {PointerEvent} event - Pointer event from pressing the button.
 * @param {HTMLButtonElement} button - Button for the game action.
 */
function startTouch(event, button) {
  if (event.button !== 0 || !isRoundRunning() || world.paused || world.result) return;
  event.preventDefault();
  button.setPointerCapture(event.pointerId);
  keyboard.set(button.dataset.action, event.pointerId, true);
}

init();
