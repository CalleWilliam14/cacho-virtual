import { ScoreChart } from './ScoreChart';

export class Player {
  private _name: string;
  private _scoreChart: ScoreChart;

  constructor(name: string) {
    this._name = name;
    this._scoreChart = new ScoreChart();
  }

  setName(name: string) {
    name = name.trim();

    if (name.length === 0) {
      throw new Error('The name must be valid');
    }

    this._name = name;
  }

  getName(): string {
    return this._name;
  }

  getScoreChart(): ScoreChart {
    return this._scoreChart;
  }
}
