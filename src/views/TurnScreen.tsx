import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { DieFace } from '../components/game/DieFace';
import { ScoreGrid } from '../components/game/ScoreGrid';
import { ScreenFrame } from '../components/layout/ScreenFrame';
import { IconTile } from '../components/ui/IconTile';
import { OutlineButton } from '../components/ui/OutlineButton';
import DiceOne from '../assets/dice-1-svgrepo-com.svg';
import DiceTwo from '../assets/dice-2-svgrepo-com.svg';
import DiceThree from '../assets/dice-3-face.svg';
import DiceFour from '../assets/dice-4-svgrepo-com.svg';
import DiceFive from '../assets/dice-5-svgrepo-com.svg';
import DiceSix from '../assets/dice-6-svgrepo-com.svg';
import GridIcon from '../assets/grid-1526-svgrepo-com.svg';
import type { GameEngine } from '../game/GameEngine';
import type { CellOption, ScoreOption } from '../game/ScoreChart';

type TurnPhase = 'initial' | 'reroll' | 'flip' | 'score';

type PendingScore =
  | { kind: 'score'; option: ScoreOption; cell: CellOption }
  | { kind: 'delete'; cell: CellOption };

interface TurnScreenProps {
  game: GameEngine;
  onGameUpdated: () => void;
  onResign: () => void;
  onShowBoards: () => void;
}

const diceFaces = [DiceOne, DiceTwo, DiceThree, DiceFour, DiceFive, DiceSix];

export function TurnScreen({
  game,
  onGameUpdated,
  onResign,
  onShowBoards,
}: TurnScreenProps) {
  const [selectedDice, setSelectedDice] = useState<number[]>([]);
  const [pendingScore, setPendingScore] = useState<PendingScore | null>(null);
  const [rollSequences, setRollSequences] = useState([0, 0, 0, 0, 0]);
  const diceValues = game.getDice();
  const phase: TurnPhase = diceValues.length === 0
    ? 'initial'
    : game.canReroll()
      ? 'reroll'
      : game.canFlip()
        ? 'flip'
        : 'score';
  const currentPlayer = game.getCurrentPlayer();
  const chart = currentPlayer.getScoreChart();
  const availableScores =
    (phase === 'score' || (phase === 'reroll' && game.isFirstRoll())) &&
    !game.isFinished()
      ? game.getAvailableScores()
      : [];

  useEffect(() => {
    setSelectedDice([]);
    setPendingScore(null);
  }, [phase, currentPlayer]);

  const toggleDie = (index: number) => {
    setSelectedDice((current) => {
      if (current.includes(index)) {
        return current.filter((selected) => selected !== index);
      }

      if (phase === 'flip' && current.length >= 2) {
        Alert.alert('Máximo de dados', 'Solo puedes voltear hasta dos dados.');
        return current;
      }

      return [...current, index];
    });
  };

  const roll = () => {
    try {
      let rolledIndices: number[] = [];
      if (phase === 'initial') {
        game.rollInitialDice();
        rolledIndices = [0, 1, 2, 3, 4];
      } else if (phase === 'reroll') {
        if (selectedDice.length === 0) {
          game.keepCurrentDice();
        } else {
          game.rerollDice(selectedDice);
          rolledIndices = selectedDice;
        }
      } else if (phase === 'flip') {
        if (selectedDice.length === 0) {
          game.keepCurrentDice();
        } else {
          game.flipDice(selectedDice);
          rolledIndices = selectedDice;
        }
      }

      setRollSequences((sequences) =>
        sequences.map((sequence, index) =>
          rolledIndices.includes(index) ? sequence + 1 : sequence,
        ),
      );
      setSelectedDice([]);
      onGameUpdated();
    } catch (error) {
      Alert.alert(
        'No se pudo completar el lanzamiento',
        error instanceof Error ? error.message : 'Intenta de nuevo.',
      );
    }
  };

  const chooseCell = (cell: CellOption, option: ScoreOption | undefined) => {
    const buttons: {
      text: string;
      style?: 'cancel' | 'destructive';
      onPress?: () => void;
    }[] = [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borre',
        style: 'destructive',
        onPress: () => setPendingScore({ kind: 'delete', cell }),
      },
    ];

    if (option) {
      buttons.push({
        text: `Anotar ${option.value} pts`,
        onPress: () => setPendingScore({ kind: 'score', option, cell }),
      });
    }

    Alert.alert(
      'Seleccionar acción',
      option
        ? `Puedes anotar ${option.value} puntos o borrar esta casilla.`
        : 'No hay puntaje disponible para esta casilla.',
      buttons,
    );
  };

  const finishTurn = () => {
    if (!pendingScore) {
      Alert.alert('Selecciona una casilla', 'Elige una casilla del tablero primero.');
      return;
    }

    try {
      if (pendingScore.kind === 'score') {
        game.recordTurnScore(
          pendingScore.option.value,
          pendingScore.option.scoreType,
        );
      } else {
        game.deleteTurnScore(pendingScore.cell.row, pendingScore.cell.col);
      }
      setPendingScore(null);
      onGameUpdated();
    } catch (error) {
      Alert.alert(
        'No se pudo terminar el turno',
        error instanceof Error ? error.message : 'Intenta de nuevo.',
      );
    }
  };

  const isScoring = phase === 'score';
  const instruction =
    phase === 'initial'
      ? 'Lanza los dados para comenzar tu turno'
      : phase === 'reroll'
        ? 'Selecciona los dados para el segundo lanzamiento'
        : phase === 'flip'
          ? 'Selecciona hasta dos dados para voltear'
          : 'Selecciona una casilla para marcar el puntaje';
  const actionLabel =
    phase === 'initial'
      ? '1° LANZAMIENTO'
      : phase === 'reroll'
        ? selectedDice.length === 0
          ? 'MANTENER DADOS'
          : '2° LANZAMIENTO'
        : phase === 'flip'
          ? selectedDice.length === 0
            ? 'MANTENER DADOS'
            : 'VOLTEAR DADOS'
          : 'TERMINAR TURNO';

  return (
    <ScreenFrame>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>
          TURNO <Text style={styles.playerName}>{currentPlayer.getName()}</Text>
        </Text>

        <ScoreGrid
          cells={chart.getCells()}
          grid={chart.getGrid()}
          onSelectCell={
            isScoring && !game.isFinished() ? chooseCell : undefined
          }
          pendingCell={pendingScore?.cell}
          pendingScoreCell={
            pendingScore?.kind === 'score' ? pendingScore.cell : undefined
          }
          scoreOptions={availableScores}
        />

        <View style={styles.diceSpacer} />

        {diceValues.length > 0 && (
          <View style={styles.diceRow}>
            {diceValues.map((face, index) => {
              const DiceIcon = diceFaces[face - 1];
              const canSelect = phase === 'reroll' || phase === 'flip';

              return (
                <DieFace
                  face={face}
                  icon={DiceIcon}
                  key={index}
                  onPress={canSelect ? () => toggleDie(index) : undefined}
                  rollSequence={rollSequences[index]}
                  selected={selectedDice.includes(index)}
                />
              );
            })}
          </View>
        )}

        <Text style={styles.instruction}>{instruction}</Text>

        <OutlineButton
          label={actionLabel}
          onPress={
            phase === 'score'
              ? pendingScore
                ? finishTurn
                : undefined
              : roll
          }
          variant="large"
        />

        <View style={styles.bottomActions}>
          <IconTile
            accessibilityLabel="Ver tableros de todos los jugadores"
            onPress={onShowBoards}
          >
            <GridIcon height="58%" width="58%" />
          </IconTile>
          <IconTile
            accessibilityLabel="Rendirse y abandonar la partida"
            onPress={onResign}
          >
            <Image
              resizeMode="contain"
              source={require('../assets/flip-dice.png')}
              style={styles.flipIcon}
            />
          </IconTile>
        </View>
      </ScrollView>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    paddingBottom: 24,
    width: '100%',
  },
  title: {
    color: '#171717',
    fontFamily: Platform.select({ ios: 'MarkerFelt-Wide', android: 'casual' }),
    fontSize: 24,
    marginTop: 28,
    textAlign: 'center',
  },
  playerName: {
    fontSize: 24,
  },
  diceSpacer: {
    height: 66,
  },
  diceRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    width: '94%',
  },
  instruction: {
    color: '#171717',
    fontFamily: Platform.select({ ios: 'MarkerFelt-Wide', android: 'casual' }),
    fontSize: 15,
    marginTop: 12,
    textAlign: 'center',
  },
  bottomActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 22,
    justifyContent: 'center',
    marginTop: 24,
    width: '100%',
  },
  flipIcon: {
    height: '80%',
    width: '80%',
  },
});
