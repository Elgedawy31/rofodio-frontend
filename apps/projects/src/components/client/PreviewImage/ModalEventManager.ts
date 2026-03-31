/**
 * Global singleton to manage modal interactions
 */
class ModalEventManager {
  private _lightboxActive: boolean = false;
  private _listeners: Array<(isActive: boolean) => void> = [];

  get isLightboxActive(): boolean {
    return this._lightboxActive;
  }

  setLightboxActive(isActive: boolean) {
    this._lightboxActive = isActive;
    // Update DOM marker
    if (isActive) {
      document.body.setAttribute("data-lightbox-active", "true");
    } else {
      document.body.removeAttribute("data-lightbox-active");
    }
    // Notify listeners
    this._listeners.forEach((listener) => listener(isActive));
  }

  addListener(listener: (isActive: boolean) => void) {
    this._listeners.push(listener);
  }

  removeListener(listener: (isActive: boolean) => void) {
    this._listeners = this._listeners.filter((l) => l !== listener);
  }
}

export const modalEventManager = new ModalEventManager();
