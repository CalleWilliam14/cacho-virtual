import { ScoreType } from './ScoreType';

export interface CellOption {
  label: string;
  scoreType: ScoreType;
  row: number;
  col: number;
}

export interface ScoreOption extends CellOption {
  value: number;
}

const SCORE_CELLS: CellOption[] = [
  { label: 'Balas (1)', scoreType: ScoreType.ONES, row: 0, col: 0 },
  { label: 'Tontos (2)', scoreType: ScoreType.TWOS, row: 1, col: 0 },
  { label: 'Trenes (3)', scoreType: ScoreType.THREES, row: 2, col: 0 },
  { label: 'Cuadras (4)', scoreType: ScoreType.FOURS, row: 0, col: 2 },
  { label: 'Quinas (5)', scoreType: ScoreType.FIVES, row: 1, col: 2 },
  { label: 'Senas (6)', scoreType: ScoreType.SIXES, row: 2, col: 2 },
  { label: 'Escalera', scoreType: ScoreType.STRAIGHT, row: 0, col: 1 },
  { label: 'Full', scoreType: ScoreType.FULL_HOUSE, row: 1, col: 1 },
  { label: 'Poker', scoreType: ScoreType.FOUR_OF_A_KIND, row: 2, col: 1 },
  { label: 'Grande #1', scoreType: ScoreType.FIVE_OF_A_KIND, row: 3, col: 0 },
  { label: 'Grande #2', scoreType: ScoreType.FIVE_OF_A_KIND, row: 3, col: 1 },
];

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

  private ensureCellEmpty(row: number, col: number) {
    if (this._grid[row][col] !== 0) {
      throw new Error('Esta casilla ya tiene un valor');
    }
  }

  recordScore(value: number, scoreType: ScoreType, firstRoll?: boolean) {
    switch (scoreType) {
      case ScoreType.ONES:
        this.ensureCellEmpty(0, 0);
        this.validateValue(value, 1, 5);
        this._grid[0][0] = value;
        break;
      case ScoreType.TWOS:
        this.ensureCellEmpty(1, 0);
        this.validateValue(value, 2, 10);
        this._grid[1][0] = value;
        break;
      case ScoreType.THREES:
        this.ensureCellEmpty(2, 0);
        this.validateValue(value, 3, 15);
        this._grid[2][0] = value;
        break;
      case ScoreType.FOURS:
        this.ensureCellEmpty(0, 2);
        this.validateValue(value, 4, 20);
        this._grid[0][2] = value;
        break;
      case ScoreType.FIVES:
        this.ensureCellEmpty(1, 2);
        this.validateValue(value, 5, 25);
        this._grid[1][2] = value;
        break;
      case ScoreType.SIXES:
        this.ensureCellEmpty(2, 2);
        this.validateValue(value, 6, 30);
        this._grid[2][2] = value;
        break;
      case ScoreType.STRAIGHT:
        this.ensureCellEmpty(0, 1);
        this.validateValue(value, 25, 25);
        this._grid[0][1] = value;
        break;
      case ScoreType.FULL_HOUSE:
        this.ensureCellEmpty(1, 1);
        if (firstRoll) {
          this.validateValue(value, 35, 35);
        } else {
          this.validateValue(value, 30, 30);
        }
        this._grid[1][1] = value;
        break;
      case ScoreType.FOUR_OF_A_KIND:
        this.ensureCellEmpty(2, 1);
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
        } else if (this._grid[3][1] === 0) {
          this._grid[3][1] = value;
        } else {
          throw new Error('Esta casilla ya tiene un valor');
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
    return this._grid.map((row) => [...row]);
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

  getEmptyCells(): CellOption[] {
    return SCORE_CELLS.filter((cell) => this._grid[cell.row][cell.col] === 0);
  }

  getCells(): CellOption[] {
    return SCORE_CELLS.map((cell) => ({ ...cell }));
  }

  isComplete(): boolean {
    return this.getEmptyCells().length === 0;
  }

  getAvailableScores(dice: number[], firstRoll: boolean): ScoreOption[] {
    const counts = ScoreChart.getDieCounts(dice);
    const results: ScoreOption[] = [];

    const numberCategories: { type: ScoreType; dieFace: number }[] = [
      { type: ScoreType.ONES, dieFace: 1 },
      { type: ScoreType.TWOS, dieFace: 2 },
      { type: ScoreType.THREES, dieFace: 3 },
      { type: ScoreType.FOURS, dieFace: 4 },
      { type: ScoreType.FIVES, dieFace: 5 },
      { type: ScoreType.SIXES, dieFace: 6 },
    ];

    for (const cat of numberCategories) {
      const cell = SCORE_CELLS.find((c) => c.scoreType === cat.type)!;
      const sum = (counts.get(cat.dieFace) ?? 0) * cat.dieFace;
      if (this._grid[cell.row][cell.col] === 0 && sum > 0) {
        results.push({ ...cell, value: sum });
      }
    }

    const straightCell = SCORE_CELLS.find((c) => c.scoreType === ScoreType.STRAIGHT)!;
    if (this._grid[straightCell.row][straightCell.col] === 0 && ScoreChart.isStraight(dice)) {
      results.push({ ...straightCell, value: 25 });
    }

    const fullCell = SCORE_CELLS.find((c) => c.scoreType === ScoreType.FULL_HOUSE)!;
    if (this._grid[fullCell.row][fullCell.col] === 0 && ScoreChart.isFullHouse(counts)) {
      results.push({ ...fullCell, value: firstRoll ? 35 : 30 });
    }

    const pokerCell = SCORE_CELLS.find((c) => c.scoreType === ScoreType.FOUR_OF_A_KIND)!;
    if (this._grid[pokerCell.row][pokerCell.col] === 0 && ScoreChart.hasAtLeastOfAKind(counts, 4)) {
      results.push({ ...pokerCell, value: firstRoll ? 45 : 40 });
    }

    const grande1 = SCORE_CELLS.find((c) => c.row === 3 && c.col === 0)!;
    const grande2 = SCORE_CELLS.find((c) => c.row === 3 && c.col === 1)!;
    if (ScoreChart.isFiveOfAKind(dice)) {
      if (this._grid[grande1.row][grande1.col] === 0) {
        results.push({ ...grande1, value: 50 });
      } else if (this._grid[grande2.row][grande2.col] === 0) {
        results.push({ ...grande2, value: 50 });
      }
    }

    return results;
  }

  static isFiveOfAKind(dice: number[]): boolean {
    return dice.every((value) => value === dice[0]);
  }

  private static getDieCounts(dice: number[]): Map<number, number> {
    const counts = new Map<number, number>();
    for (const value of dice) {
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return counts;
  }

  private static isStraight(dice: number[]): boolean {
    const sorted = Array.from(new Set(dice)).sort((a, b) => a - b);
    if (sorted.length !== 5) {
      return false;
    }
    return (
      (sorted[0] === 1 && sorted[4] === 5) ||
      (sorted[0] === 2 && sorted[4] === 6)
    );
  }

  private static isFullHouse(counts: Map<number, number>): boolean {
    const freq = Array.from(counts.values()).sort((a, b) => a - b);
    return freq.length === 2 && freq[0] === 2 && freq[1] === 3;
  }

  private static hasAtLeastOfAKind(counts: Map<number, number>, target: number): boolean {
    return Array.from(counts.values()).some((count) => count >= target);
  }
}
