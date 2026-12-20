import { useState } from 'react';
import {
  Alert,
  BackHandler,
  Modal,
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { DiceLogo } from '../components/brand/DiceLogo';
import { ScreenFrame } from '../components/layout/ScreenFrame';
import { OutlineButton } from '../components/ui/OutlineButton';

interface MainMenuScreenProps {
  onPlay: () => void;
}

export function MainMenuScreen({ onPlay }: MainMenuScreenProps) {
  const [showInstructions, setShowInstructions] = useState(false);
  const { height } = useWindowDimensions();
  const compact = height < 600;

  const showComingSoon = (feature: string) => {
    Alert.alert(feature, 'Esta opción estará disponible próximamente.');
  };

  const exitApp = () => {
    if (Platform.OS === 'android') {
      BackHandler.exitApp();
      return;
    }

    Alert.alert('Salir', 'Cierra la aplicación desde los controles de tu dispositivo.');
  };

  return (
    <ScreenFrame>
      <View style={styles.content}>
        <View
          accessibilityLabel="Logo de Cacho Virtual"
          style={[styles.logo, compact ? styles.compactLogo : styles.largeLogo]}
        >
          <DiceLogo />
        </View>

        <Text style={[styles.title, compact && styles.compactTitle]}>
          CACHO VIRTUAL
        </Text>

        <View style={[styles.menu, compact && styles.compactMenu]}>
          <OutlineButton
            compact={compact}
            label="JUGAR"
            onPress={onPlay}
          />
          <OutlineButton
            compact={compact}
            label="PERFIL"
            onPress={() => showComingSoon('Perfil')}
          />
          <OutlineButton
            compact={compact}
            label="¿CÓMO JUGAR?"
            onPress={() => setShowInstructions(true)}
          />
          <OutlineButton compact={compact} label="SALIR" onPress={exitApp} />
        </View>
      </View>

      <Modal
        animationType="fade"
        onRequestClose={() => setShowInstructions(false)}
        transparent
        visible={showInstructions}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>¿CÓMO JUGAR?</Text>
            <Text style={styles.instructions}>
              {'Lanza cinco dados. Puedes relanzar los que quieras una vez y luego voltear hasta dos.\n\n'}
              {'Anota una categoría válida o tacha una casilla vacía. Gana quien suma más puntos.\n\n'}
              {'Cinco dados iguales en el primer lanzamiento: ¡dormida y victoria inmediata!'}
            </Text>
            <OutlineButton
              label="ENTENDIDO"
              onPress={() => setShowInstructions(false)}
            />
          </View>
        </View>
      </Modal>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  logo: {
    alignSelf: 'center',
  },
  compactLogo: {
    height: 102,
    width: 104,
  },
  largeLogo: {
    height: 154,
    width: 128,
  },
  title: {
    color: '#161616',
    fontFamily: Platform.select({ ios: 'MarkerFelt-Wide', android: 'casual' }),
    fontSize: 20,
    letterSpacing: 0.7,
    marginBottom: 32,
    marginTop: 12,
    textAlign: 'center',
  },
  compactTitle: {
    fontSize: 18,
    marginBottom: 20,
    marginTop: 8,
  },
  menu: {
    alignItems: 'center',
    gap: 13,
    width: '100%',
  },
  compactMenu: {
    gap: 10,
  },
  modalBackdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderColor: '#858585',
    borderRadius: 12,
    borderWidth: 1,
    maxWidth: 360,
    padding: 24,
    width: '100%',
  },
  modalTitle: {
    color: '#161616',
    fontFamily: Platform.select({ ios: 'MarkerFelt-Wide', android: 'casual' }),
    fontSize: 20,
    marginBottom: 18,
  },
  instructions: {
    color: '#222',
    fontSize: 16,
    lineHeight: 23,
    marginBottom: 22,
    textAlign: 'left',
    width: '100%',
  },
});
