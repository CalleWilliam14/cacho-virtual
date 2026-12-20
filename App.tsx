import { useState } from 'react';
import { Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GameEngine } from './src/game/GameEngine';
import { GameModeScreen } from './src/views/GameModeScreen';
import { LocalPlayersScreen } from './src/views/LocalPlayersScreen';
import { MainMenuScreen } from './src/views/MainMenuScreen';
import { ScoreboardsScreen } from './src/views/ScoreboardsScreen';
import { TurnScreen } from './src/views/TurnScreen';

type AppScreen =
  | 'home'
  | 'game-mode'
  | 'local-players'
  | 'turn'
  | 'scoreboards';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('home');
  const [game, setGame] = useState<GameEngine | null>(null);
  const [, setGameRevision] = useState(0);

  const startLocalGame = (playerNames: string[]) => {
    const newGame = new GameEngine();
    newGame.startNewGame(playerNames);
    setGame(newGame);
    setScreen('turn');
  };

  const handleGameUpdated = () => {
    setGameRevision((revision) => revision + 1);
    if (!game?.isFinished()) {
      return;
    }

    const result = game.getResult();
    const winnerNames = result.winners
      .map((player) => player.getName())
      .join(', ');
    const message = result.dormidaWinner
      ? `${result.dormidaWinner.getName()} ganó por dormida.`
      : result.isTie
        ? `Empate entre ${winnerNames}.`
        : `Ganó ${winnerNames}.`;

    setScreen('scoreboards');
    Alert.alert('Partida finalizada', message);
  };

  const confirmResignation = () => {
    if (!game) {
      Alert.alert('No hay partida activa', 'Inicia una partida antes de rendirte.');
      return;
    }

    const currentPlayerName = game.getCurrentPlayer().getName();
    Alert.alert(
      'Rendirse',
      `${currentPlayerName} abandonará la partida. ¿Continuar?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Rendirse',
          style: 'destructive',
          onPress: () => {
            const resignedPlayer = game.resignCurrentPlayer();
            setGameRevision((revision) => revision + 1);

            if (game.isFinished()) {
              const result = game.getResult();
              const winners = result.winners
                .map((player) => player.getName())
                .join(', ');
              const message = result.isTie
                ? `Empate entre ${winners}.`
                : `Gana ${winners}.`;

              setScreen('scoreboards');
              Alert.alert(
                'Partida finalizada',
                `${resignedPlayer.getName()} se rindió. ${message}`,
              );
              return;
            }

            Alert.alert(
              'Jugador eliminado',
              `${resignedPlayer.getName()} se rindió. Sigue ${game.getCurrentPlayer().getName()}.`,
            );
          },
        },
      ],
    );
  };

  return (
    <SafeAreaProvider>
      <StatusBar hidden />
      {screen === 'home' && (
        <MainMenuScreen onPlay={() => setScreen('game-mode')} />
      )}
      {screen === 'game-mode' && (
        <GameModeScreen
          onBack={() => setScreen('home')}
          onLocalPlay={() => setScreen('local-players')}
          onMultiplayer={() =>
            Alert.alert('Multijugador', 'Esta opción estará disponible próximamente.')
          }
        />
      )}
      {screen === 'local-players' && (
        <LocalPlayersScreen
          onBack={() => setScreen('game-mode')}
          onStart={startLocalGame}
        />
      )}
      {screen === 'turn' && game && (
        <TurnScreen
          game={game}
          onGameUpdated={handleGameUpdated}
          onResign={confirmResignation}
          onShowBoards={() => setScreen('scoreboards')}
        />
      )}
      {screen === 'scoreboards' && game && (
        <ScoreboardsScreen
          game={game}
          onBack={() => setScreen(game.isFinished() ? 'home' : 'turn')}
        />
      )}
    </SafeAreaProvider>
  );
}
