import * as readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import { Die } from './Die';
import { Player } from './Player';
import { ScoreChart } from './ScoreChart';
import { ScoreType } from './ScoreType';

interface CellOption {
  label: string;
  scoreType: ScoreType;
  row: number;
  col: number;
}

interface ScoreOption extends CellOption {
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

export class CliGame {
  private rl = readline.createInterface({ input, output });
  private die = Die.getInstance();
  private players: Player[] = [];

  async start(): Promise<void> {
    try {
      let running = true;
      while (running) {
        console.log('\n=== CACHO ===');
        console.log('1. Iniciar juego');
        console.log('2. Salir');

        const option = (await this.rl.question('Elige una opcion: ')).trim();
        if (option === '1') {
          await this.setupPlayers();
          await this.playGame();
        } else if (option === '2') {
          console.log('Hasta luego!');
          running = false;
        } else {
          console.log('Opcion invalida. Intenta de nuevo.');
        }
      }
    } finally {
      this.rl.close();
    }
  }

  private async setupPlayers(): Promise<void> {
    this.players = [];
    let count = 0;

    while (count < 2) {
      const raw = (await this.rl.question('Numero de jugadores (minimo 2): ')).trim();
      const parsed = Number.parseInt(raw, 10);
      if (Number.isInteger(parsed) && parsed >= 2) {
        count = parsed;
      } else {
        console.log('Ingresa un numero entero mayor o igual a 2.');
      }
    }

    for (let i = 1; i <= count; i++) {
      let player: Player | null = null;
      while (!player) {
        const name = await this.rl.question(`Nombre del jugador ${i}: `);
        try {
          const candidate = new Player('temp');
          candidate.setName(name);
          player = candidate;
        } catch {
          console.log('El nombre no puede estar vacio.');
        }
      }
      this.players.push(player);
    }
  }

  private async playGame(): Promise<void> {
    let dormidaWinner: Player | null = null;

    while (!dormidaWinner && !this.allPlayersFinished()) {
      for (const player of this.players) {
        if (this.isChartComplete(player.getScoreChart())) {
          continue;
        }

        const wonByDormida = await this.playTurn(player);
        if (wonByDormida) {
          dormidaWinner = player;
          break;
        }
      }
    }

    this.announceWinner(dormidaWinner);
  }

  private async playTurn(player: Player): Promise<boolean> {
    console.log(`\n----------------------------------------`);
    console.log(`Turno de: ${player.getName()}`);
    this.printScoreChart(player.getScoreChart());

    let dice = this.rollDice(5);
    let firstRoll = true;
    console.log(`Primer lanzamiento: ${this.formatDice(dice)}`);

    if (this.isFiveOfAKind(dice)) {
      console.log('DORMIDA! Cinco dados iguales en el primer lanzamiento.');
      return true;
    }

    const rerollIndices = await this.askRerollIndices();
    if (rerollIndices.length > 0) {
      firstRoll = false;
      for (const idx of rerollIndices) {
        dice[idx] = this.die.getValue();
      }
      console.log(`Segundo lanzamiento: ${this.formatDice(dice)}`);
    }

    await this.applyTurnScore(player, dice, firstRoll);
    return false;
  }

  private rollDice(count: number): number[] {
    return Array.from({ length: count }, () => this.die.getValue());
  }

  private formatDice(dice: number[]): string {
    return dice.map((value, index) => `[${index + 1}: ${value}]`).join(' ');
  }

  private async askRerollIndices(): Promise<number[]> {
    while (true) {
      const answer = (
        await this.rl.question(
          'Dados a relanzar (ej. "1 3 5", "todos", o Enter para mantener): '
        )
      )
        .trim()
        .toLowerCase();

      if (answer === '') {
        return [];
      }
      if (answer === 'todos') {
        return [0, 1, 2, 3, 4];
      }

      const tokens = answer.split(/[\s,]+/).filter(Boolean);
      const indices = new Set<number>();
      let valid = true;

      for (const token of tokens) {
        const pos = Number.parseInt(token, 10);
        if (!Number.isInteger(pos) || pos < 1 || pos > 5) {
          valid = false;
          break;
        }
        indices.add(pos - 1);
      }

      if (valid && indices.size > 0) {
        return Array.from(indices);
      }

      console.log('Entrada invalida. Usa numeros del 1 al 5, "todos", o Enter.');
    }
  }

  private async applyTurnScore(
    player: Player,
    dice: number[],
    firstRoll: boolean
  ): Promise<void> {
    const chart = player.getScoreChart();
    const availableScores = this.getAvailableScores(chart, dice, firstRoll);
    const emptyCells = this.getEmptyCells(chart);

    while (true) {
      console.log('\nOpciones disponibles:');
      availableScores.forEach((opt, index) => {
        console.log(`${index + 1}. Anotar ${opt.label}: ${opt.value} pts`);
      });
      const deleteOptionIndex = availableScores.length + 1;
      console.log(`${deleteOptionIndex}. Tachar (eliminar) una casilla`);

      const rawChoice = (await this.rl.question('Elige una opcion: ')).trim();
      const choice = Number.parseInt(rawChoice, 10);

      if (choice >= 1 && choice <= availableScores.length) {
        const selected = availableScores[choice - 1];
        try {
          chart.recordScore(selected.value, selected.scoreType, firstRoll);
          console.log(`Anotado ${selected.value} pts en ${selected.label}.`);
          return;
        } catch (err) {
          console.log((err as Error).message);
        }
      } else if (choice === deleteOptionIndex) {
        const deleted = await this.chooseCellToDelete(chart, emptyCells);
        if (deleted) {
          return;
        }
      } else {
        console.log('Opcion invalida.');
      }
    }
  }

  private async chooseCellToDelete(
    chart: ScoreChart,
    emptyCells: CellOption[]
  ): Promise<boolean> {
    console.log('\nCasillas disponibles para tachar:');
    emptyCells.forEach((cell, index) => {
      console.log(`${index + 1}. ${cell.label}`);
    });
    console.log('0. Volver');

    while (true) {
      const raw = (await this.rl.question('Elige una casilla: ')).trim();
      const choice = Number.parseInt(raw, 10);

      if (choice === 0) {
        return false;
      }

      if (choice >= 1 && choice <= emptyCells.length) {
        const cell = emptyCells[choice - 1];
        try {
          chart.deleteScore(cell.row, cell.col);
          console.log(`Casilla ${cell.label} tachada.`);
          return true;
        } catch (err) {
          console.log((err as Error).message);
        }
      } else {
        console.log('Opcion invalida.');
      }
    }
  }

  private getAvailableScores(
    chart: ScoreChart,
    dice: number[],
    firstRoll: boolean
  ): ScoreOption[] {
    const grid = chart.getGrid();
    const counts = this.getDieCounts(dice);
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
      if (grid[cell.row][cell.col] === 0 && sum > 0) {
        results.push({ ...cell, value: sum });
      }
    }

    const straightCell = SCORE_CELLS.find((c) => c.scoreType === ScoreType.STRAIGHT)!;
    if (grid[straightCell.row][straightCell.col] === 0 && this.isStraight(dice)) {
      results.push({ ...straightCell, value: 25 });
    }

    const fullCell = SCORE_CELLS.find((c) => c.scoreType === ScoreType.FULL_HOUSE)!;
    if (grid[fullCell.row][fullCell.col] === 0 && this.isFullHouse(counts)) {
      results.push({ ...fullCell, value: firstRoll ? 35 : 30 });
    }

    const pokerCell = SCORE_CELLS.find((c) => c.scoreType === ScoreType.FOUR_OF_A_KIND)!;
    if (grid[pokerCell.row][pokerCell.col] === 0 && this.hasAtLeastOfAKind(counts, 4)) {
      results.push({ ...pokerCell, value: firstRoll ? 45 : 40 });
    }

    const grande1 = SCORE_CELLS.find((c) => c.row === 3 && c.col === 0)!;
    const grande2 = SCORE_CELLS.find((c) => c.row === 3 && c.col === 1)!;
    if (this.isFiveOfAKind(dice)) {
      if (grid[grande1.row][grande1.col] === 0) {
        results.push({ ...grande1, value: 50 });
      } else if (grid[grande2.row][grande2.col] === 0) {
        results.push({ ...grande2, value: 50 });
      }
    }

    return results;
  }

  private getEmptyCells(chart: ScoreChart): CellOption[] {
    const grid = chart.getGrid();
    return SCORE_CELLS.filter((cell) => grid[cell.row][cell.col] === 0);
  }

  private isChartComplete(chart: ScoreChart): boolean {
    return this.getEmptyCells(chart).length === 0;
  }

  private allPlayersFinished(): boolean {
    return this.players.every((player) => this.isChartComplete(player.getScoreChart()));
  }

  private getDieCounts(dice: number[]): Map<number, number> {
    const counts = new Map<number, number>();
    for (const value of dice) {
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return counts;
  }

  private isStraight(dice: number[]): boolean {
    const sorted = Array.from(new Set(dice)).sort((a, b) => a - b);
    if (sorted.length !== 5) {
      return false;
    }
    return (
      (sorted[0] === 1 && sorted[4] === 5) ||
      (sorted[0] === 2 && sorted[4] === 6)
    );
  }

  private isFullHouse(counts: Map<number, number>): boolean {
    const freq = Array.from(counts.values()).sort((a, b) => a - b);
    return freq.length === 2 && freq[0] === 2 && freq[1] === 3;
  }

  private hasAtLeastOfAKind(counts: Map<number, number>, target: number): boolean {
    return Array.from(counts.values()).some((count) => count >= target);
  }

  private isFiveOfAKind(dice: number[]): boolean {
    return dice.every((value) => value === dice[0]);
  }

  private printScoreChart(chart: ScoreChart): void {
    const grid = chart.getGrid();
    const fmt = (val: number) => (val === -1 ? ' X ' : String(val).padStart(2, ' ') + ' ');

    console.log('Tablero actual:');
    console.log(`  Balas:   ${fmt(grid[0][0])} | Escalera: ${fmt(grid[0][1])} | Cuadras: ${fmt(grid[0][2])}`);
    console.log(`  Tontos:  ${fmt(grid[1][0])} | Full:     ${fmt(grid[1][1])} | Quinas:  ${fmt(grid[1][2])}`);
    console.log(`  Trenes:  ${fmt(grid[2][0])} | Poker:    ${fmt(grid[2][1])} | Senas:   ${fmt(grid[2][2])}`);
    console.log(`  Grande1: ${fmt(grid[3][0])} | Grande2:  ${fmt(grid[3][1])}`);
    console.log(`  Puntaje total: ${chart.getScore()}`);
  }

  private announceWinner(dormidaWinner: Player | null): void {
    console.log('\n========================================');
    console.log('FIN DEL JUEGO');
    console.log('========================================');

    if (dormidaWinner) {
      console.log(`Ganador por Dormida: ${dormidaWinner.getName()}!`);
      return;
    }

    const standings = this.players
      .map((player) => ({
        player,
        score: player.getScoreChart().getScore(),
      }))
      .sort((a, b) => b.score - a.score);

    console.log('Resultados finales:');
    standings.forEach((entry, index) => {
      console.log(`${index + 1}. ${entry.player.getName()}: ${entry.score} pts`);
    });

    const topScore = standings[0].score;
    const winners = standings.filter((entry) => entry.score === topScore);

    if (winners.length === 1) {
      console.log(`\nGanador: ${winners[0].player.getName()} con ${topScore} puntos!`);
    } else {
      const names = winners.map((w) => w.player.getName()).join(', ');
      console.log(`\nEmpate entre: ${names} con ${topScore} puntos!`);
    }
  }
}

new CliGame().start();
