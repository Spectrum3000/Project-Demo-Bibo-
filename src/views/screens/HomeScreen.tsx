import { Pressable, View } from 'react-native';
import { difficultyLabels, type Difficulty, type Language } from '../../models/prompts';
import { BiboFace, PrimaryButton, Text } from '../components';
import { colors, styles } from '../styles';

export default function HomeScreen({
  language,
  difficulty,
  roundNumber,
  hasResume,
  message,
  isLoading,
  onStart,
  onResume,
  onExercises,
}: {
  language: Language;
  difficulty: Difficulty;
  roundNumber: number;
  hasResume: boolean;
  message: string;
  isLoading: boolean;
  onStart: () => void;
  onResume: () => void;
  onExercises: () => void;
}) {
  const english = language === 'en';
  if (difficulty === 0) {
    return (
      <View style={styles.dayOneHome}>
        <View style={styles.homeGreeting}>
          <BiboFace size={52} />
          <View style={styles.homeGreetingCopy}>
            <Text style={styles.homeGreetingTitle}>
              {english ? 'Hi, Mia!' : 'Kumusta, Mia!'}
            </Text>
            <Text style={styles.homeGreetingSubtitle}>
              {english ? 'Welcome to BIBO' : 'Maligayang pagdating sa BIBO'}
            </Text>
          </View>
        </View>
        <View style={styles.dayOneCenter}>
          <View style={styles.dayOneMascot}>
            <BiboFace size={100} />
          </View>
          <Text style={styles.dayOneTitle}>
            {english ? "Let's find your level!" : 'Alamin natin ang antas mo!'}
          </Text>
          <Text style={styles.dayOneDescription}>
            {english
              ? 'A short, fun check-in helps BIBO find a good place to start.'
              : 'Tutulungan tayo ng maikling diagnostic na malaman kung saan magsisimula.'}
          </Text>
          <PrimaryButton
            title={isLoading
              ? (english ? 'Getting your check-in…' : 'Inihahanda ang diagnostic…')
              : (english ? 'Start My Check-In' : 'Simulan ang Diagnostic')}
            tone="coral"
            fullWidth
            disabled={isLoading}
            onPress={onStart}
          />
          <Pressable onPress={onExercises} style={styles.secondaryLink}>
            <Text style={styles.secondaryLinkText}>
              {english ? 'See available exercises' : 'Tingnan ang mga pagsasanay'}
            </Text>
          </Pressable>
        </View>
        {!!message && <Text style={styles.errorMessage}>{message}</Text>}
      </View>
    );
  }

  return (
    <View>
      <View style={styles.dashboardGreeting}>
        <View style={styles.homeGreeting}>
          <BiboFace size={52} />
          <View style={styles.homeGreetingCopy}>
            <Text style={styles.homeGreetingTitle}>
              {english ? 'Hi, Mia!' : 'Kumusta, Mia!'}
            </Text>
            <Text style={styles.homeGreetingSubtitle}>
              {english ? 'Ready to talk today?' : 'Handa ka na bang magsalita?'}
            </Text>
          </View>
        </View>
        <View style={styles.streakPill}>
          <Text style={styles.streakFlame}>🔥</Text>
          <Text style={styles.streakNumber}>5</Text>
        </View>
      </View>

      {hasResume && (
        <Pressable onPress={onResume} style={styles.resumeCard}>
          <View style={styles.resumeIcon}><Text style={styles.resumeIconText}>Ⅱ</Text></View>
          <View style={styles.resumeCopy}>
            <Text style={styles.resumeEyebrow}>
              {english ? 'PAUSED · RESUME WHERE YOU LEFT OFF' : 'NAHINTO · IPAGPATULOY ANG PAGSASANAY'}
            </Text>
            <Text style={styles.resumeTitle}>
              {english
                ? `Quest ${roundNumber} · ${difficultyLabels[difficulty].en}`
                : `Quest ${roundNumber} · ${difficultyLabels[difficulty].fil}`}
            </Text>
          </View>
          <Text style={styles.resumeArrow}>›</Text>
        </Pressable>
      )}

      <Text style={styles.dashboardSectionTitle}>
        {english ? 'Pick an exercise' : 'Pumili ng pagsasanay'}
      </Text>
      <View style={styles.exerciseShortcuts}>
        <Pressable onPress={onExercises} style={[styles.shortcutCard, styles.shortcutTeal]}>
          <Text style={styles.shortcutIcon}>◉</Text>
          <Text style={styles.shortcutTitle}>
            {english ? 'Answer this Question' : 'Sagutin ang Tanong'}
          </Text>
        </Pressable>
        <Pressable onPress={onExercises} style={[styles.shortcutCard, styles.shortcutCoral]}>
          <Text style={styles.shortcutIcon}>●</Text>
          <Text style={styles.shortcutTitle}>
            {english ? 'Read Aloud' : 'Basahin nang Malakas'}
          </Text>
        </Pressable>
      </View>

      <Pressable onPress={onExercises} style={styles.currentLevelCard}>
        <Text style={styles.currentLevelLabel}>
          {english ? 'CURRENT LEVEL' : 'KASALUKUYANG ANTAS'}
        </Text>
        <Text style={styles.currentLevelName}>{difficultyLabels[difficulty][language]}</Text>
        <Text style={styles.currentLevelHint}>
          {english ? 'Choose a quest to keep practicing.' : 'Pumili ng quest para magpatuloy sa pagsasanay.'}
        </Text>
      </Pressable>

      <View style={styles.weekCard}>
        <Text style={styles.dashboardSectionTitle}>
          {english ? 'This week' : 'Ngayong linggo'}
        </Text>
        <View style={styles.weekChart}>
          {[40, 65, 30, 85, 50, 20, 20].map((height, index) => (
            <View
              key={index}
              style={[
                styles.weekBar,
                { height: `${height}%`, backgroundColor: index === 3 ? colors.teal : '#CDEFEA' },
              ]}
            />
          ))}
        </View>
      </View>
      {!!message && <Text style={styles.errorMessage}>{message}</Text>}
    </View>
  );
}
