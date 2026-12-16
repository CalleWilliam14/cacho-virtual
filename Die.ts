export class Die {
  private static _instance: Die;

  static getInstance() {
    if (!this._instance) {
      this._instance = new Die();
    }

    return this._instance;
  }

  getValue(): number {
    return Math.floor(Math.random() * 6) + 1;
  }

  roll(count: number): number[] {
    return Array.from({ length: count }, () => this.getValue());
  }

  static flipValue(value: number): number {
    if (!Number.isInteger(value) || value < 1 || value > 6) {
      throw new Error('Valor de dado invalido');
    }

    return 7 - value;
  }
}
