export class Die {
  private static _instance: Die;

  static getInstance() {
    if (this._instance) {
      return this._instance;
    }

    return new Die();
  }

  getValue(): number {
    return Math.floor(Math.random() * 6) + 1;
  }
}
