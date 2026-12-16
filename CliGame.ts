import * as readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import { GameEngine } from './GameEngine';
import { ScoreChart } from './ScoreChart';

export class CliGame {
  private rl = readline.createInterface({ input, output });
  private engine = new GameEngine();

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

    const names: string[] = [];
    for (let i = 1; i <= count; i++) {
      let validName = '';
      while (!validName) {
        const candidate = (await this.rl.question(`Nombre del jugador ${i}: `)).trim();
        if (candidate.length > 0) {
          validName = candidate;
        } else {
          console.log('El nombre no puede estar vacio.');
        }
      }
      names.push(validName);
    }

    this.engine.startNewGame(names);
  }

  private async playGame(): Promise<void> {
    while (!this.engine.isFinished()) {
      await this.playTurn();
    }

    this.announceWinner();
  }

  private async playTurn(): Promise<void> {
    const player = this.engine.getCurrentPlayer();
    console.log(`\n----------------------------------------`);
    console.log(`Turno de: ${player.getName()}`);
    this.printScoreChart(player.getScoreChart());

    const rollResult = this.engine.rollInitialDice();
    console.log(`Primer lanzamiento: ${this.formatDice(rollResult.dice)}`);

    if (rollResult.isDormida) {
      console.log('DORMIDA! Cinco dados iguales en el primer lanzamiento.');
      return;
    }

    const rerollIndices = await this.askRerollIndices();
    if (rerollIndices.length > 0) {
      const updatedDice = this.engine.rerollDice(rerollIndices);
      console.log(`Segundo lanzamiento: ${this.formatDice(updatedDice)}`);
    } else {
      this.engine.rerollDice([]);
    }

    const flipIndices = await this.askFlipIndices();
    if (flipIndices.length > 0) {
      const flippedDice = this.engine.flipDice(flipIndices);
      console.log(`Dados despues de voltear: ${this.formatDice(flippedDice)}`);
    } else {
      this.engine.flipDice([]);
    }

    await this.applyTurnScore();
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

  private async askFlipIndices(): Promise<number[]> {
    while (true) {
      const answer = (
        await this.rl.question(
          'Dados a voltear (maximo 2, ej. "1 3", o Enter para omitir): '
        )
      ).trim();

      if (answer === '') {
        return [];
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

      if (valid && indices.size > 0 && indices.size <= 2) {
        return Array.from(indices);
      }

      console.log('Entrada invalida. Elige maximo 2 dados del 1 al 5, o Enter.');
    }
  }

  private async applyTurnScore(): Promise<void> {
    const availableScores = this.engine.getAvailableScores();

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
          this.engine.recordTurnScore(selected.value, selected.scoreType);
          console.log(`Anotado ${selected.value} pts en ${selected.label}.`);
          return;
        } catch (err) {
          console.log((err as Error).message);
        }
      } else if (choice === deleteOptionIndex) {
        const deleted = await this.chooseCellToDelete();
        if (deleted) {
          return;
        }
      } else {
        console.log('Opcion invalida.');
      }
    }
  }

  private async chooseCellToDelete(): Promise<boolean> {
    const emptyCells = this.engine.getEmptyCells();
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
          this.engine.deleteTurnScore(cell.row, cell.col);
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

  private announceWinner(): void {
    const result = this.engine.getResult();
    console.log('\n========================================');
    console.log('FIN DEL JUEGO');
    console.log('========================================');

    if (result.dormidaWinner) {
      console.log(`Ganador por Dormida: ${result.dormidaWinner.getName()}!`);
      return;
    }

    console.log('Resultados finales:');
    result.standings.forEach((entry, index) => {
      console.log(`${index + 1}. ${entry.player.getName()}: ${entry.score} pts`);
    });

    const topScore = result.standings[0].score;
    if (!result.isTie) {
      console.log(`\nGanador: ${result.winners[0].getName()} con ${topScore} puntos!`);
    } else {
      const names = result.winners.map((w) => w.getName()).join(', ');
      console.log(`\nEmpate entre: ${names} con ${topScore} puntos!`);
    }
  }
}

new CliGame().start();
