import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

interface IconTileProps extends PropsWithChildren {
  accessibilityLabel: string;
  onPress?: () => void;
}

export function IconTile({
  accessibilityLabel,
  children,
  onPress,
}: IconTileProps) {
  if (onPress) {
    return (
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessible
      style={styles.tile}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: '#222',
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    maxWidth: 88,
    width: '17%',
  },
  pressed: {
    backgroundColor: '#f2f2f2',
  },
});
