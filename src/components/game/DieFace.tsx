import { useEffect, useRef } from 'react';
import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

interface DieFaceProps {
  face: number;
  icon: ComponentType<SvgProps>;
  onPress?: () => void;
  rolling?: boolean;
  rollSequence: number;
  selected?: boolean;
}

export function DieFace({
  face,
  icon: Icon,
  onPress,
  rolling = true,
  rollSequence,
  selected = false,
}: DieFaceProps) {
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (rollSequence === 0 || !rolling) {
      return;
    }

    spin.setValue(0);
    Animated.timing(spin, {
      duration: 420,
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [rollSequence, rolling, spin]);

  const rotation = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Pressable
      accessibilityLabel={`Dado con ${face}`}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={onPress ? { selected } : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={[styles.container, selected && styles.selected]}
    >
      <Animated.View style={[styles.icon, { transform: [{ rotate: rotation }] }]}>
        <Icon height="100%" width="100%" />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    aspectRatio: 1,
    borderColor: 'transparent',
    borderRadius: 9,
    borderWidth: 2,
    width: '17%',
  },
  icon: {
    flex: 1,
  },
  selected: {
    backgroundColor: '#cdeff2',
    borderColor: '#83cbd2',
  },
});
