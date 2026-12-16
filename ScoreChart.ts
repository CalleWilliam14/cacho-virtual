import { ScoreType } from './ScoreType';

export class ScoreChart {
  private DELETE_VALUE = -1;
  private _grid: number[][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, this.DELETE_VALUE]
  ];

  private validateValue(value: number, min: number, max: number) {
    if (value < min || value > max) {
      throw new Error('Valor incorrecto');
    }
  }

  recordScore(value: number, scoreType: ScoreType, firstRoll?: boolean) {
    switch (scoreType) {
      case ScoreType.ONES:
        this.validateValue(value, 1, 5);
        this._grid[0][0] = value;
        break;
      case ScoreType.TWOS:
        this.validateValue(value, 2, 10);
        this._grid[1][0] = value;
        break;
      case ScoreType.THREES:
        this.validateValue(value, 3, 15);
        this._grid[2][0] = value;
        break;
      case ScoreType.FOURS:
        this.validateValue(value, 4, 20);
        this._grid[0][2] = value;
        break;
      case ScoreType.FIVES:
        this.validateValue(value, 5, 25);
        this._grid[1][2] = value;
        break;
      case ScoreType.SIXES:
        this.validateValue(value, 6, 30);
        this._grid[2][2] = value;
        break;
      case ScoreType.STRAIGHT:
        this.validateValue(value, 25, 25);
        this._grid[0][1] = value;
        break;
      case ScoreType.FULL_HOUSE:
        if (firstRoll) {
          this.validateValue(value, 35, 35);
        } else {
          this.validateValue(value, 30, 30);
        }
        this._grid[1][1] = value;
        break;
      case ScoreType.FOUR_OF_A_KIND:
        if (firstRoll) {
          this.validateValue(value, 45, 45);
        } else {
          this.validateValue(value, 40, 40);
        }
        this._grid[2][1] = value;
        break;
      case ScoreType.FIVE_OF_A_KIND:
        if (this._grid[3][0] === 0) {
          this._grid[3][0] = value;
        } else {
          this._grid[3][1] = value;
        }
        break;
    }
  }

  deleteScore(i: number, j: number) {
    if (this._grid[i][j] !== 0) {
      throw new Error('No puedes eliminar este valor');
    }

    this._grid[i][j] = this.DELETE_VALUE;
  }

  getGrid(): number[][] {
    return this._grid;
  }

  getScore(): number {
    let total = 0;

    for (let i = 0; i < this._grid.length; i++) {
      for (let j = 0; j < this._grid[i].length; j++) {
        if (this._grid[i][j] !== this.DELETE_VALUE) {
          total += this._grid[i][j];
        }
      }
    }

    return total;
  }
}
