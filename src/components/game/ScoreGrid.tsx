import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { CellOption, ScoreOption } from '../../game/ScoreChart';

interface ScoreGridProps {
  cells: CellOption[];
  grid: number[][];
  onSelectCell?: (cell: CellOption, score: ScoreOption | undefined) => void;
  pendingCell?: CellOption;
  pendingScoreCell?: CellOption;
  scoreOptions: ScoreOption[];
}

export function ScoreGrid({
  cells,
  grid,
  onSelectCell,
  pendingCell,
  pendingScoreCell,
  scoreOptions,
}: ScoreGridProps) {
  const renderCell = (row: number, col: number, isGrande = false) => {
    const cell = cells.find((item) => item.row === row && item.col === col);
    const value = grid[row][col];
    const option = scoreOptions.find(
      (item) => item.row === row && item.col === col,
    );
    const handleSelect =
      cell && onSelectCell
        ? () => onSelectCell(cell, option)
        : undefined;
    const canSelect = value === 0 && handleSelect !== undefined;
    const isPending = pendingCell?.row === row && pendingCell?.col === col;
    const isPendingScore =
      pendingScoreCell?.row === row && pendingScoreCell?.col === col;
    const cellValue =
      cell && value !== 0
        ? value === -1
          ? 'X'
          : value
        : option?.value;
    const buttonStyle = [
      styles.cellButton,
      isGrande && col === 0 && styles.grandeFirstButton,
      isGrande && col === 1 && styles.grandeSecondButton,
    ];

    return (
      <View
        key={`${row}-${col}`}
        style={[
          styles.cell,
          isGrande && styles.grandeCell,
          col < 2 && row < 3 && styles.verticalLine,
          row < 2 && styles.horizontalLine,
          isPending && styles.pendingCell,
        ]}
      >
        {canSelect ? (
          <Pressable
            accessibilityLabel={
              option
                ? `Casilla disponible, ${option.value} puntos`
                : 'Casilla disponible'
            }
            accessibilityRole="button"
            onPress={handleSelect}
            style={buttonStyle}
          >
            {cellValue !== undefined && (
              <Text
                style={[
                  styles.value,
                  option && styles.availableValue,
                  isPendingScore && styles.selectedValue,
                ]}
              >
                {cellValue}
              </Text>
            )}
          </Pressable>
        ) : (
          <View style={buttonStyle}>
            {cellValue !== undefined && (
              <Text
                style={[
                  styles.value,
                  option && styles.availableValue,
                  isPendingScore && styles.selectedValue,
                ]}
              >
                {cellValue}
              </Text>
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <View
      accessibilityLabel="Tablero de puntuación"
      style={styles.grid}
    >
      {Array.from({ length: 3 }, (_, row) => (
        <View key={row} style={styles.row}>
          {Array.from({ length: 3 }, (_, col) => renderCell(row, col))}
        </View>
      ))}
      <View style={[styles.row, styles.grandeRow]}>
        {Array.from({ length: 2 }, (_, col) => renderCell(3, col, true))}
        <View pointerEvents="none" style={styles.grandeDivider} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    aspectRatio: 0.9,
    marginTop: 26,
    width: '76%',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
  },
  grandeRow: {
    overflow: 'hidden',
    position: 'relative',
  },
  cell: {
    flex: 1,
    minWidth: 0,
  },
  grandeCell: {
    flex: 1,
  },
  verticalLine: {
    borderRightColor: '#222',
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  horizontalLine: {
    borderBottomColor: '#222',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pendingCell: {
    backgroundColor: '#d8f4f7',
  },
  cellButton: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  grandeFirstButton: {
    justifyContent: 'flex-start',
    paddingTop: 12,
  },
  grandeSecondButton: {
    justifyContent: 'flex-end',
    paddingBottom: 12,
  },
  grandeDivider: {
    backgroundColor: '#222',
    height: StyleSheet.hairlineWidth,
    left: '33%',
    position: 'absolute',
    top: '50%',
    transform: [{ rotate: '-31deg' }],
    width: '34%',
  },
  value: {
    color: '#333',
    fontSize: 18,
    textAlign: 'center',
  },
  availableValue: {
    color: '#258995',
  },
  selectedValue: {
    fontWeight: '700',
  },
});
