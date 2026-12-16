/** Manages game audio and saves the mute setting. */
class GameSounds {
  folder = "./assets/audio/sounds/";
  storageKey = "elPolloLocoMuted";
  effects = {};

  /** Loads music and effects from the audio folder. */
  constructor() {
    this.muted = this.readMute();
    this.addSound("music", "game/gameStart.mp3", 0.16, true);
    this.addSound("run", "character/characterRun.mp3", 0.16, true);
    this.addSound("sleep", "character/characterSnoring.mp3", 0.2, true);
    this.loadCharacterEffects();
    this.loadOtherEffects();
  }

  /** Loads Pepe's sound effects. */
  loadCharacterEffects() {
    this.addSound("jump", "character/characterJump.wav", 0.23);
    this.addSound("hurt", "character/characterDamage.mp3", 0.27);
    this.addSound("dead", "character/characterDead.wav", 0.25);
  }

  /** Loads enemy and collectible sound effects. */
  loadOtherEffects() {
    this.addSound("coin", "collectibles/collectSound.wav", 0.23);
    this.addSound("bottle", "collectibles/bottleCollectSound.wav", 0.25);
    this.addSound("breakBottle", "throwable/bottleBreak.mp3", 0.23);
    this.addSound("chicken", "chicken/chickenDead.mp3", 0.25);
    this.addSound("smallChicken", "chicken/chickenDead2.mp3", 0.25);
    this.addSound("boss", "endboss/endbossApproach.wav", 0.27);
  }

  /** @param {string} name - Key used to look up the sound.
   * @param {string} path - Path relative to the audio folder.
   * @param {number} volume - Playback volume.
   * @param {boolean} loop - Whether the sound loops.
   */
  addSound(name, path, volume, loop = false) {
    const audio = new Audio(this.folder + path);
    audio.loop = loop;
    audio.volume = volume;
    audio.preload = "auto";
    this.effects[name] = audio;
  }

  /** @returns {boolean} Whether mute was enabled in storage. */
  readMute() {
    try {
      return localStorage.getItem(this.storageKey) === "true";
    } catch {
      return false;
    }
  }

  /** Toggles mute and saves the setting when storage is available. */
  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopAll();
    try {
      localStorage.setItem(this.storageKey, String(this.muted));
    } catch {
      // The game remains playable when storage is unavailable.
    }
  }

  /** @param {string} name - Key of the sound to play. */
  play(name) {
    if (this.muted) return;
    const audio = this.effects[name];
    if (audio.loop && !audio.paused) return;
    if (!audio.loop) audio.currentTime = 0;
    audio.play().catch(() => {});
  }

  /** @param {string} name - Sound key.
   * @param {boolean} active - Whether the sound should keep playing.
   */
  setLoop(name, active) {
    if (active) this.play(name);
    else this.stop(name);
  }

  /** @param {string} name - Key of the sound to stop. */
  stop(name) {
    const audio = this.effects[name];
    if (audio.paused) return;
    audio.pause();
    audio.currentTime = 0;
  }

  /** Stops all music and sound effects. */
  stopAll() {
    Object.keys(this.effects).forEach((name) => this.stop(name));
  }
}
