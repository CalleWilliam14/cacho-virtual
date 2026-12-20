import { Platform, StyleSheet, Text, View } from 'react-native';
import { OutlineButton } from '../ui/OutlineButton';

interface ScreenHeaderProps {
  onBack: () => void;
  title: string;
}

export function ScreenHeader({ onBack, title }: ScreenHeaderProps) {
  return (
    <View style={styles.row}>
      <OutlineButton
        accessibilityLabel="Volver"
        label="‹"
        onPress={onBack}
        variant="square"
      />
      <Text style={styles.title}>{title}</Text>
      <View style={styles.spacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 32,
  },
  title: {
    color: '#161616',
    flex: 1,
    fontFamily: Platform.select({ ios: 'MarkerFelt-Wide', android: 'casual' }),
    fontSize: 20,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  spacer: {
    width: 40,
  },
});
