/** Tracks each key and pointer independently. */
class Keyboard {
  pressed = new Map();

  /** @param {string} action - Game action.
   * @param {string} source - Key or pointer that triggered the action.
   * @param {boolean} active - Whether the input is held.
   */
  set(action, source, active) {
    if (active) this.pressed.set(source, action);
    else this.pressed.delete(source);
  }

  /** @param {string} action - Game action to look up. */
  isPressed(action) {
    return Array.from(this.pressed.values()).includes(action);
  }

  /** Releases all inputs when changing screens. */
  clear() {
    this.pressed.clear();
  }
}
