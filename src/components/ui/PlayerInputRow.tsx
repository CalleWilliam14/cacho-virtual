import { Platform, StyleSheet, TextInput, View } from 'react-native';
import { OutlineButton } from './OutlineButton';

interface PlayerInputRowProps {
  index: number;
  name: string;
  onAdd: () => void;
  onChangeName: (name: string) => void;
  onRemove?: () => void;
}

export function PlayerInputRow({
  index,
  name,
  onAdd,
  onChangeName,
  onRemove,
}: PlayerInputRowProps) {
  return (
    <View style={styles.row}>
      <TextInput
        accessibilityLabel={`Nombre del jugador ${index + 1}`}
        autoCapitalize="words"
        onChangeText={onChangeName}
        placeholder={`Jugador #${index + 1}`}
        placeholderTextColor="#667"
        style={styles.input}
        underlineColorAndroid="transparent"
        value={name}
      />
      <OutlineButton
        accessibilityLabel={`Añadir jugador después del jugador ${index + 1}`}
        label="+"
        onPress={onAdd}
        variant="square"
      />
      {onRemove && (
        <OutlineButton
          accessibilityLabel={`Eliminar jugador ${index + 1}`}
          label="×"
          onPress={onRemove}
          variant="square"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    width: '78%',
  },
  input: {
    borderColor: '#777',
    borderRadius: 9,
    borderWidth: 1,
    color: '#171717',
    flex: 1,
    fontFamily: Platform.select({ ios: 'MarkerFelt-Wide', android: 'casual' }),
    fontSize: 17,
    height: 45,
    paddingHorizontal: 14,
    textAlign: 'center',
  },
});
