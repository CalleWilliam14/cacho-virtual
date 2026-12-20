import { StyleSheet, View } from 'react-native';
import { ScreenFrame } from '../components/layout/ScreenFrame';
import { ScreenHeader } from '../components/layout/ScreenHeader';
import { OutlineButton } from '../components/ui/OutlineButton';

interface GameModeScreenProps {
  onBack: () => void;
  onLocalPlay: () => void;
  onMultiplayer: () => void;
}

export function GameModeScreen({
  onBack,
  onLocalPlay,
  onMultiplayer,
}: GameModeScreenProps) {
  return (
    <ScreenFrame>
      <ScreenHeader onBack={onBack} title="MODO DE JUEGO" />
      <View style={styles.options}>
        <OutlineButton label="LOCAL" onPress={onLocalPlay} />
        <OutlineButton label="MULTIJUGADOR" onPress={onMultiplayer} />
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  options: {
    alignItems: 'center',
    flex: 1,
    gap: 24,
    justifyContent: 'center',
    paddingBottom: 52,
  },
});
