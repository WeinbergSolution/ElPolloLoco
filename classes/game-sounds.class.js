/** Verwaltet alle Sounds und speichert die Stummschaltung. */
class GameSounds {
  folder = "./assets/audio/sounds/";
  storageKey = "elPolloLocoMuted";
  effects = {};

  /** Lädt Musik und Effekte aus dem vorhandenen Audio-Ordner. */
  constructor() {
    this.muted = this.readMute();
    this.addSound("music", "game/gameStart.mp3", 0.16, true);
    this.addSound("run", "character/characterRun.mp3", 0.16, true);
    this.addSound("sleep", "character/characterSnoring.mp3", 0.2, true);
    this.loadCharacterEffects();
    this.loadOtherEffects();
  }

  /** Lädt die Effekte für Pepe. */
  loadCharacterEffects() {
    this.addSound("jump", "character/characterJump.wav", 0.23);
    this.addSound("hurt", "character/characterDamage.mp3", 0.27);
    this.addSound("dead", "character/characterDead.wav", 0.25);
  }

  /** Lädt die Effekte für Gegner, Münzen und Flaschen. */
  loadOtherEffects() {
    this.addSound("coin", "collectibles/collectSound.wav", 0.23);
    this.addSound("bottle", "collectibles/bottleCollectSound.wav", 0.25);
    this.addSound("breakBottle", "throwable/bottleBreak.mp3", 0.23);
    this.addSound("chicken", "chicken/chickenDead.mp3", 0.25);
    this.addSound("smallChicken", "chicken/chickenDead2.mp3", 0.25);
    this.addSound("boss", "endboss/endbossApproach.wav", 0.27);
  }

  /** @param {string} name - Interner Name des Sounds.
   * @param {string} path - Dateipfad innerhalb des Audio-Ordners.
   * @param {number} volume - Gewünschte Lautstärke.
   * @param {boolean} loop - Wiederholt den Sound.
   */
  addSound(name, path, volume, loop = false) {
    const audio = new Audio(this.folder + path);
    audio.loop = loop;
    audio.volume = volume;
    audio.preload = "auto";
    this.effects[name] = audio;
  }

  /** @returns {boolean} Gespeicherte Stummschaltung. */
  readMute() {
    try {
      return localStorage.getItem(this.storageKey) === "true";
    } catch {
      return false;
    }
  }

  /** Schaltet alle Sounds um und speichert die Einstellung, sofern möglich. */
  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopAll();
    try {
      localStorage.setItem(this.storageKey, String(this.muted));
    } catch {
      // Das Spiel bleibt bei gesperrtem Speicher bedienbar.
    }
  }

  /** @param {string} name - Name des abzuspielenden Sounds. */
  play(name) {
    if (this.muted) return;
    const audio = this.effects[name];
    if (audio.loop && !audio.paused) return;
    if (!audio.loop) audio.currentTime = 0;
    audio.play().catch(() => {});
  }

  /** @param {string} name - Name des Sounds.
   * @param {boolean} active - Spielt den Sound ab, solange der Zustand anhält.
   */
  setLoop(name, active) {
    if (active) this.play(name);
    else this.stop(name);
  }

  /** @param {string} name - Name des zu stoppenden Sounds. */
  stop(name) {
    const audio = this.effects[name];
    if (audio.paused) return;
    audio.pause();
    audio.currentTime = 0;
  }

  /** Stoppt alle Tracks und Effekte. */
  stopAll() {
    Object.keys(this.effects).forEach((name) => this.stop(name));
  }
}
