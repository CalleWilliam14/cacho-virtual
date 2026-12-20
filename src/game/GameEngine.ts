import { Die } from './Die';
import { Player } from './Player';
import { CellOption, ScoreChart, ScoreOption } from './ScoreChart';
import { ScoreType } from './ScoreType';

export interface PlayerStanding {
  player: Player;
  score: number;
}

export interface GameResult {
  dormidaWinner: Player | null;
  standings: PlayerStanding[];
  winners: Player[];
  isTie: boolean;
}

export interface RollResult {
  dice: number[];
  isDormida: boolean;
}

export class GameEngine {
  private die = Die.getInstance();
  private players: Player[] = [];
  private currentPlayerIndex = 0;
  private dice: number[] = [];
  private firstRoll = true;
  private hasRolled = false;
  private hasRerolled = false;
  private hasFlipped = false;
  private dormidaWinner: Player | null = null;
  private finished = false;

  startNewGame(playerNames: string[]): void {
    if (playerNames.length < 2) {
      throw new Error('Se requieren al menos 2 jugadores');
    }

    this.players = playerNames.map((name) => {
      const player = new Player('temp');
      player.setName(name);
      return player;
    });

    this.currentPlayerIndex = 0;
    this.dice = [];
    this.firstRoll = true;
    this.hasRolled = false;
    this.hasRerolled = false;
    this.hasFlipped = false;
    this.dormidaWinner = null;
    this.finished = false;
  }

  getPlayers(): Player[] {
    return [...this.players];
  }

  getCurrentPlayer(): Player {
    this.ensureGameStarted();
    return this.players[this.currentPlayerIndex];
  }

  getDice(): number[] {
    return [...this.dice];
  }

  isFirstRoll(): boolean {
    return this.firstRoll;
  }

  canReroll(): boolean {
    return !this.finished && this.hasRolled && !this.hasRerolled;
  }

  canFlip(): boolean {
    return !this.finished && this.hasRolled && this.hasRerolled && !this.hasFlipped;
  }

  isFinished(): boolean {
    return this.finished;
  }

  getDormidaWinner(): Player | null {
    return this.dormidaWinner;
  }

  resignCurrentPlayer(): Player {
    this.ensureTurnActive();

    const resignedIndex = this.currentPlayerIndex;
    const resignedPlayer = this.players[resignedIndex];
    this.players.splice(resignedIndex, 1);
    this.dice = [];
    this.firstRoll = true;
    this.hasRolled = false;
    this.hasRerolled = false;
    this.hasFlipped = false;

    if (this.players.length === 1) {
      this.currentPlayerIndex = 0;
      this.finished = true;
      return resignedPlayer;
    }

    this.currentPlayerIndex =
      (resignedIndex - 1 + this.players.length) % this.players.length;
    this.advanceTurn();

    return resignedPlayer;
  }

  rollInitialDice(): RollResult {
    this.ensureTurnActive();
    if (this.hasRolled) {
      throw new Error('Ya realizaste el lanzamiento inicial en este turno');
    }

    this.dice = this.die.roll(5);
    this.firstRoll = true;
    this.hasRolled = true;
    this.hasRerolled = false;
    this.hasFlipped = false;

    const isDormida = ScoreChart.isFiveOfAKind(this.dice);
    if (isDormida) {
      this.dormidaWinner = this.getCurrentPlayer();
      this.finished = true;
    }

    return { dice: [...this.dice], isDormida };
  }

  rerollDice(indices: number[]): number[] {
    this.ensureTurnActive();
    if (!this.canReroll()) {
      throw new Error('No puedes relanzar dados en este momento');
    }

    const uniqueIndices = Array.from(new Set(indices));
    for (const idx of uniqueIndices) {
      if (!Number.isInteger(idx) || idx < 0 || idx > 4) {
        throw new Error('Indice de dado invalido');
      }
    }

    if (uniqueIndices.length === 0) {
      throw new Error('Selecciona al menos un dado para el segundo lanzamiento');
    }

    this.firstRoll = false;
    for (const idx of uniqueIndices) {
      this.dice[idx] = this.die.getValue();
    }

    this.hasRerolled = true;
    return [...this.dice];
  }

  flipDice(indices: number[]): number[] {
    this.ensureTurnActive();
    if (!this.canFlip()) {
      throw new Error('No puedes voltear dados en este momento');
    }

    const uniqueIndices = Array.from(new Set(indices));
    if (uniqueIndices.length > 2) {
      throw new Error('Puedes voltear maximo 2 dados');
    }

    for (const idx of uniqueIndices) {
      if (!Number.isInteger(idx) || idx < 0 || idx > 4) {
        throw new Error('Indice de dado invalido');
      }
    }

    if (uniqueIndices.length > 0) {
      this.firstRoll = false;
      for (const idx of uniqueIndices) {
        this.dice[idx] = Die.flipValue(this.dice[idx]);
      }
    }

    this.hasFlipped = true;
    return [...this.dice];
  }

  keepCurrentDice(): void {
    this.ensureTurnActive();
    if (!this.hasRolled || (!this.canReroll() && !this.canFlip())) {
      throw new Error('No puedes mantener los dados en este momento');
    }

    this.hasRerolled = true;
    this.hasFlipped = true;
  }

  getAvailableScores(): ScoreOption[] {
    this.ensureTurnActive();
    if (!this.hasRolled) {
      return [];
    }

    return this.getCurrentPlayer()
      .getScoreChart()
      .getAvailableScores(this.dice, this.firstRoll);
  }

  getEmptyCells(): CellOption[] {
    this.ensureTurnActive();
    return this.getCurrentPlayer().getScoreChart().getEmptyCells();
  }

  recordTurnScore(value: number, scoreType: ScoreType): void {
    this.ensureScoredActionAllowed();
    this.getCurrentPlayer()
      .getScoreChart()
      .recordScore(value, scoreType, this.firstRoll);
    this.advanceTurn();
  }

  deleteTurnScore(row: number, col: number): void {
    this.ensureScoredActionAllowed();
    this.getCurrentPlayer().getScoreChart().deleteScore(row, col);
    this.advanceTurn();
  }

  getStandings(): PlayerStanding[] {
    return this.players
      .map((player) => ({
        player,
        score: player.getScoreChart().getScore(),
      }))
      .sort((a, b) => b.score - a.score);
  }

  getResult(): GameResult {
    this.ensureGameStarted();
    const standings = this.getStandings();

    if (this.dormidaWinner) {
      return {
        dormidaWinner: this.dormidaWinner,
        standings,
        winners: [this.dormidaWinner],
        isTie: false,
      };
    }

    const topScore = standings[0].score;
    const winners = standings
      .filter((entry) => entry.score === topScore)
      .map((entry) => entry.player);

    return {
      dormidaWinner: null,
      standings,
      winners,
      isTie: winners.length > 1,
    };
  }

  private ensureGameStarted(): void {
    if (this.players.length === 0) {
      throw new Error('El juego no ha sido iniciado');
    }
  }

  private ensureTurnActive(): void {
    this.ensureGameStarted();
    if (this.finished) {
      throw new Error('El juego ya ha finalizado');
    }
  }

  private ensureScoredActionAllowed(): void {
    this.ensureTurnActive();
    if (!this.hasRolled) {
      throw new Error('Debes lanzar los dados primero');
    }
  }

  private advanceTurn(): void {
    if (this.players.every((player) => player.getScoreChart().isComplete())) {
      this.finished = true;
      return;
    }

    const totalPlayers = this.players.length;
    for (let offset = 1; offset <= totalPlayers; offset++) {
      const nextIndex = (this.currentPlayerIndex + offset) % totalPlayers;
      if (!this.players[nextIndex].getScoreChart().isComplete()) {
        this.currentPlayerIndex = nextIndex;
        break;
      }
    }

    this.dice = [];
    this.firstRoll = true;
    this.hasRolled = false;
    this.hasRerolled = false;
    this.hasFlipped = false;
  }
}
