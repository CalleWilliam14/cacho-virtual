import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
} from 'react-native';

interface OutlineButtonProps {
  accessibilityLabel?: string;
  compact?: boolean;
  label: string;
  onPress?: () => void;
  variant?: 'standard' | 'square' | 'large';
}

export function OutlineButton({
  accessibilityLabel,
  compact = false,
  label,
  onPress,
  variant = 'standard',
}: OutlineButtonProps) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'square' && styles.squareButton,
        variant === 'large' && styles.largeButton,
        compact && styles.compactButton,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[
          styles.label,
          variant === 'square' && styles.squareLabel,
          variant === 'large' && styles.largeLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderColor: '#777',
    borderRadius: 8,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: '70%',
    maxWidth: 290,
  },
  squareButton: {
    height: 40,
    width: 40,
  },
  largeButton: {
    height: 52,
    maxWidth: 360,
    width: '70%',
  },
  compactButton: {
    height: 32,
  },
  pressed: {
    backgroundColor: '#f2f2f2',
  },
  label: {
    color: '#171717',
    fontFamily: Platform.select({ ios: 'MarkerFelt-Wide', android: 'casual' }),
    fontSize: 13,
    letterSpacing: 0.5,
  },
  squareLabel: {
    fontSize: 20,
  },
  largeLabel: {
    fontSize: 24,
  },
});
