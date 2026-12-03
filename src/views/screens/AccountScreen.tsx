import { View } from 'react-native';
import { type Difficulty, type Language } from '../../models/prompts';
import { BiboFace, Text } from '../components';
import { colors, styles } from '../styles';

export default function AccountScreen({
  language,
  difficulty,
  localizedDifficulty,
}: {
  language: Language;
  difficulty: Difficulty;
  localizedDifficulty: (level: Difficulty) => string;
}) {
  const english = language === 'en';
  return (
    <View>
      <View style={styles.accountProfile}>
        <BiboFace size={84} color={colors.coral} />
        <Text style={styles.accountName}>Mia</Text>
        <Text style={styles.accountLevel}>
          {english ? `Level ${difficulty} · ${localizedDifficulty(difficulty)}` : `Antas ${difficulty} · ${localizedDifficulty(difficulty)}`}
        </Text>
      </View>

      <View style={styles.accountProgressCard}>
        <View style={styles.accountProgressHeading}>
          <Text style={styles.accountProgressLabel}>
            {english ? 'Progress to the next level' : 'Pag-usad sa susunod na antas'}
          </Text>
          <Text style={styles.accountProgressValue}>70%</Text>
        </View>
        <View style={styles.accountProgressTrack}>
          <View style={styles.accountProgressFill} />
        </View>
      </View>

      <View style={styles.accountStats}>
        {[
          { value: '42', label: english ? 'Questions' : 'Mga tanong', color: colors.teal },
          { value: '28', label: english ? 'Readings' : 'Mga binasa', color: colors.coral },
          { value: '5', label: english ? 'Day streak' : 'Araw na sunod-sunod', color: colors.orange },
        ].map((stat) => (
          <View key={stat.label} style={styles.accountStatCard}>
            <Text style={[styles.accountStatValue, { color: stat.color }]}>{stat.value}</Text>
            <Text style={styles.accountStatLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.accountSectionTitle}>
        {english ? 'My Badges' : 'Aking mga Badge'}
      </Text>
      <View style={styles.accountBadges}>
        {[colors.teal, colors.coral, colors.orange, '#E6E0F0'].map((color, index) => (
          <View key={index} style={[styles.accountBadge, { backgroundColor: color }]}>
            <Text style={styles.accountBadgeStar}>★</Text>
          </View>
        ))}
      </View>

      <Text style={styles.accountSectionTitle}>
        {english ? 'Days I Practiced' : 'Mga Araw na Nagsanay Ako'}
      </Text>
      <View style={styles.accountChart}>
        {[40, 65, 30, 85, 50, 70, 95].map((height, index) => (
          <View
            key={index}
            style={[
              styles.accountChartBar,
              { height: `${height}%`, backgroundColor: index === 3 || index === 6 ? colors.teal : '#CDEFEA' },
            ]}
          />
        ))}
      </View>
      <Text style={styles.demoNote}>
        {english ? 'Sample progress for display only.' : 'Halimbawang progreso para sa pagpapakita lamang.'}
      </Text>
    </View>
  );
}
