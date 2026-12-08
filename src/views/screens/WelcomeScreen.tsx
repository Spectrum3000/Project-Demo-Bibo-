import { View } from 'react-native';
import { type Language } from '../../models/prompts';
import { BiboFace, PrimaryButton, Text } from '../components';
import { styles } from '../styles';

export default function WelcomeScreen({
  language,
  onContinue,
}: {
  language: Language;
  onContinue: () => void;
}) {
  const english = language === 'en';
  return (
    <View style={styles.welcomeScreen}>
      <View style={styles.welcomeDecorationTop} />
      <View style={styles.welcomeDecorationBottom} />
      <View style={styles.welcomeCenter}>
        <BiboFace size={150} />
        <Text style={styles.welcomeBrand}>BIBO</Text>
        <Text style={styles.welcomeTagline}>
          {english ? "Let's learn to talk together!" : 'Sabay-sabay tayong matutong magsalita!'}
        </Text>
      </View>
      <PrimaryButton
        title={english ? 'Tap to Play!' : 'Pindutin para Maglaro!'}
        tone="coral"
        fullWidth
        onPress={onContinue}
      />
    </View>
  );
}
