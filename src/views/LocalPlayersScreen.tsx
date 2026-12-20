import { useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { ScreenFrame } from '../components/layout/ScreenFrame';
import { ScreenHeader } from '../components/layout/ScreenHeader';
import { OutlineButton } from '../components/ui/OutlineButton';
import { PlayerInputRow } from '../components/ui/PlayerInputRow';

interface PlayerDraft {
  id: number;
  name: string;
}

interface LocalPlayersScreenProps {
  onBack: () => void;
  onStart: (playerNames: string[]) => void;
}

const animalNames = [
  'Bear',
  'Monkey',
  'Panda',
  'Tiger',
  'Fox',
  'Otter',
  'Falcon',
  'Fish',
];

const namePrefixes = ['Fast', 'Happy', 'Clever', 'Brave', 'Swift', 'Lucky'];

const generateDefaultName = (usedNames: string[], id: number) => {
  const usedNamesLowercase = new Set(
    usedNames.map((name) => name.toLocaleLowerCase()),
  );

  for (let attempt = 0; attempt < 50; attempt += 1) {
    const animal = animalNames[Math.floor(Math.random() * animalNames.length)];
    const candidate =
      Math.random() < 0.4
        ? animal
        : `${namePrefixes[Math.floor(Math.random() * namePrefixes.length)]}${animal}${String(id).padStart(4, '0')}`;

    if (!usedNamesLowercase.has(candidate.toLocaleLowerCase())) {
      return candidate;
    }
  }

  return `Player${String(id).padStart(4, '0')}`;
};

export function LocalPlayersScreen({
  onBack,
  onStart,
}: LocalPlayersScreenProps) {
  const nextId = useRef(3);
  const [players, setPlayers] = useState<PlayerDraft[]>(() => {
    const first = { id: 1, name: generateDefaultName([], 1) };
    const second = {
      id: 2,
      name: generateDefaultName([first.name], 2),
    };

    return [first, second];
  });

  const changePlayerName = (id: number, name: string) => {
    setPlayers((current) =>
      current.map((player) =>
        player.id === id ? { ...player, name } : player,
      ),
    );
  };

  const addPlayerAfter = (index: number) => {
    const id = nextId.current;
    nextId.current += 1;
    const player: PlayerDraft = {
      id,
      name: generateDefaultName(
        players.map((existingPlayer) => existingPlayer.name),
        id,
      ),
    };

    setPlayers((current) => [
      ...current.slice(0, index + 1),
      player,
      ...current.slice(index + 1),
    ]);
  };

  const removePlayer = (id: number) => {
    setPlayers((current) =>
      current.length > 2
        ? current.filter((player) => player.id !== id)
        : current,
    );
  };

  const startGame = () => {
    const playerNames = players
      .map((player) => player.name.trim())
      .filter(Boolean);

    if (playerNames.length < 2) {
      Alert.alert('Faltan jugadores', 'Ingresa al menos dos nombres para comenzar.');
      return;
    }

    onStart(playerNames);
  };

  return (
    <ScreenFrame>
      <ScreenHeader onBack={onBack} title="INICIALIZAR JUGADORES" />
      <ScrollView
        contentContainerStyle={styles.playerList}
        keyboardShouldPersistTaps="handled"
        style={styles.scroll}
      >
        {players.map((player, index) => (
          <PlayerInputRow
            index={index}
            key={player.id}
            name={player.name}
            onAdd={() => addPlayerAfter(index)}
            onChangeName={(name) => changePlayerName(player.id, name)}
            onRemove={
              players.length > 2 ? () => removePlayer(player.id) : undefined
            }
          />
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <OutlineButton label="COMENZAR" onPress={startGame} />
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    marginTop: 42,
  },
  playerList: {
    alignItems: 'center',
    gap: 8,
    paddingBottom: 24,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 72,
    paddingTop: 12,
  },
});
