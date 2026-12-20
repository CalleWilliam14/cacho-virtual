import { StyleSheet, Text, View } from 'react-native';
import type { Player } from '../../game/Player';

interface ScoreboardCardProps {
  player: Player;
}

export function ScoreboardCard({ player }: ScoreboardCardProps) {
  const chart = player.getScoreChart();
  const values = chart.getGrid();

  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <Text style={styles.playerName}>{player.getName()}</Text>
        <Text style={styles.total}>Total: {chart.getScore()}</Text>
      </View>

      <View style={styles.table}>
        {values.slice(0, 3).map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((value, columnIndex) => {
              return (
                <View
                  key={`${rowIndex}-${columnIndex}`}
                  style={styles.cell}
                >
                  {value !== 0 ? (
                    <Text style={styles.value}>
                      {value === -1 ? 'X' : value}
                    </Text>
                  ) : null}
                </View>
              );
            })}
          </View>
        ))}
        <View style={[styles.row, styles.grandeRow]}>
          {values[3].slice(0, 2).map((value, columnIndex) => (
            <View
              key={columnIndex}
              style={[
                styles.cell,
                styles.grandeCell,
                columnIndex === 0 && styles.grandeFirstCell,
                columnIndex === 1 && styles.grandeSecondCell,
              ]}
            >
              {value !== 0 && (
                <Text style={styles.value}>
                  {value === -1 ? 'X' : value}
                </Text>
              )}
            </View>
          ))}
          <View pointerEvents="none" style={styles.grandeDivider} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderColor: '#777',
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 16,
    padding: 12,
    width: '100%',
  },
  heading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  playerName: {
    color: '#171717',
    fontSize: 17,
    fontWeight: '600',
  },
  total: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
  },
  table: {
    borderColor: '#bbb',
    borderLeftWidth: 1,
    borderTopWidth: 1,
  },
  row: {
    flexDirection: 'row',
  },
  grandeRow: {
    overflow: 'hidden',
    position: 'relative',
  },
  cell: {
    alignItems: 'center',
    borderBottomColor: '#bbb',
    borderBottomWidth: 1,
    borderRightColor: '#bbb',
    borderRightWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: 3,
    paddingVertical: 5,
  },
  grandeCell: {
    flex: 1,
  },
  grandeFirstCell: {
    borderRightWidth: 0,
    justifyContent: 'flex-start',
    paddingTop: 10,
  },
  grandeSecondCell: {
    justifyContent: 'flex-end',
    paddingBottom: 10,
  },
  grandeDivider: {
    backgroundColor: '#bbb',
    height: StyleSheet.hairlineWidth,
    left: '33%',
    position: 'absolute',
    top: '50%',
    transform: [{ rotate: '-31deg' }],
    width: '34%',
  },
  value: {
    color: '#171717',
    fontSize: 16,
    marginTop: 3,
  },
});
