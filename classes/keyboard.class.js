/** Speichert Eingaben verschiedener Tasten und Finger unabhängig voneinander. */
class Keyboard {
  pressed = new Map();

  /** @param {string} action - Spielaktion.
   * @param {string} source - Taste oder Zeiger, der die Aktion ausgelöst hat.
   * @param {boolean} active - Die Eingabe wird gehalten.
   */
  set(action, source, active) {
    if (active) this.pressed.set(source, action);
    else this.pressed.delete(source);
  }

  /** @param {string} action - Gesuchte Spielaktion. */
  isPressed(action) {
    return Array.from(this.pressed.values()).includes(action);
  }

  /** Gibt alle Eingaben beim Wechsel der Ansicht frei. */
  clear() {
    this.pressed.clear();
  }
}
