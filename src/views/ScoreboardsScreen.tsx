import { ScrollView, StyleSheet, Text } from 'react-native';
import { ScoreboardCard } from '../components/game/ScoreboardCard';
import { ScreenFrame } from '../components/layout/ScreenFrame';
import { ScreenHeader } from '../components/layout/ScreenHeader';
import type { GameEngine } from '../game/GameEngine';

interface ScoreboardsScreenProps {
  game: GameEngine;
  onBack: () => void;
}

export function ScoreboardsScreen({
  game,
  onBack,
}: ScoreboardsScreenProps) {
  const players = game.getPlayers();

  return (
    <ScreenFrame>
      <ScreenHeader onBack={onBack} title="TABLEROS" />
      <Text style={styles.subtitle}>Puntajes de todos los jugadores</Text>
      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        {players.map((player, index) => (
          <ScoreboardCard
            key={`${player.getName()}-${index}`}
            player={player}
          />
        ))}
      </ScrollView>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  subtitle: {
    color: '#555',
    fontSize: 14,
    marginBottom: 10,
    marginTop: 12,
    textAlign: 'center',
  },
  list: {
    alignItems: 'center',
    paddingBottom: 20,
  },
});
