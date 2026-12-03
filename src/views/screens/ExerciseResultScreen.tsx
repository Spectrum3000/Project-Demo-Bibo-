import { Pressable, View } from 'react-native';
import { type Language } from '../../models/prompts';
import type { RoundItemResult } from '../../models/rounds';
import { BiboFace, PrimaryButton, Text } from '../components';
import { colors, styles } from '../styles';

export default function ExerciseResultScreen({
  language,
  result,
  itemIndex,
  totalItems,
  isLastItem,
  passageText,
  onPlayAnswer,
  onNext,
}: {
  language: Language;
  result: RoundItemResult;
  itemIndex: number;
  totalItems: number;
  isLastItem: boolean;
  passageText: string;
  onPlayAnswer: (text: string) => void;
  onNext: () => void;
}) {
  const english = language === 'en';
  const isReading = result.kind === 'readingPassage';
  const match = result.readAloudMatch;
  const matchValue = !match || match.status === 'unavailable'
    ? (english ? 'Unavailable' : 'Hindi available')
    : match.status === 'no-reference'
      ? (english ? 'No story text to compare' : 'Walang tekstong paghahambingan')
      : match.score === null
        ? (english ? 'Unavailable' : 'Hindi available')
        : `${Math.round(match.score * 100)}/100`;

  return (
    <View>
      <View style={styles.exerciseResultHero}>
        <BiboFace size={82} color={isReading ? colors.teal : colors.coral} />
        <Text style={styles.exerciseResultEyebrow}>
          {english ? `EXERCISE ${itemIndex + 1} OF ${totalItems}` : `PAGSASANAY ${itemIndex + 1} SA ${totalItems}`}
        </Text>
        <Text style={styles.exerciseResultTitle}>
          {isReading
            ? english ? 'Reading result' : 'Resulta ng pagbasa'
            : english ? 'Your answer' : 'Sagot mo'}
        </Text>
        <Text style={styles.exerciseResultPrompt}>{result.label[language]}</Text>
      </View>

      {isReading ? (
        <View style={styles.exerciseResultCard}>
          <Text style={styles.resultMetricLabel}>
            {english ? 'WORDS HEARD' : 'MGA SALITANG NARINIG'}
          </Text>
          <Text style={styles.resultMetricValue}>{matchValue}</Text>
          <Text style={styles.criterionNote}>
            {english
              ? 'How many words from the story the app heard you read.'
              : 'Ilang salita mula sa kuwento ang narinig ng app habang nagbabasa ka.'}
          </Text>
          {!!passageText && (
            <View style={styles.resultTranscriptBlock}>
              <Text style={styles.answerResultLabel}>
                {english ? 'WORDS THE APP HEARD' : 'MGA SALITANG NARINIG NG APP'}
              </Text>
              <Text style={styles.resultTranscript}>
                {result.transcript || (english ? 'No words were recognized.' : 'Walang salitang nakilala.')}
              </Text>
            </View>
          )}
          {!!passageText && (
            <View style={styles.resultTranscriptBlock}>
                <Text style={styles.answerResultLabel}>
                  {english ? 'STORY' : 'KUWENTO'}
                </Text>
                <Text style={styles.resultTranscript}>{passageText}</Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.questionResultCard}>
          <Text style={styles.answerResultTitle}>
            {result.transcript
              ? english ? 'Thanks for sharing!' : 'Salamat sa pagbabahagi!'
              : english ? 'Thanks for trying!' : 'Salamat sa pagsubok!'}
          </Text>
          <Text style={styles.answerResultLabel}>
            {english ? 'WHAT YOU SAID' : 'ANG SINABI MO'}
          </Text>
          <View style={styles.answerBubble}>
            <Text style={styles.answerText}>
              {result.transcript || (english ? 'No words were recognized.' : 'Walang salitang nakilala.')}
            </Text>
          </View>
          <View style={styles.answerFeedback}>
            <Text style={styles.answerFeedbackText}>
              {result.transcript
                ? english ? 'Thanks for sharing your ideas with BIBO!' : 'Salamat sa pagbabahagi ng mga ideya mo kay BIBO!'
                : english ? 'You can try speaking again in another exercise.' : 'Maaari kang sumubok magsalita muli sa ibang pagsasanay.'}
            </Text>
          </View>
          {!!result.transcript && (
            <Pressable onPress={() => onPlayAnswer(result.transcript)} style={styles.listenAgain}>
              <Text style={styles.listenAgainText}>
                {english ? '🔊 Listen again' : '🔊 Pakinggan muli'}
              </Text>
            </Pressable>
          )}
        </View>
      )}

      <View style={styles.nextRow}>
        <View />
        <PrimaryButton
          title={isLastItem
            ? english ? 'Complete Quest  →' : 'Tapusin ang Quest  →'
            : english ? 'Next Exercise  →' : 'Susunod na Pagsasanay  →'}
          onPress={onNext}
        />
      </View>
    </View>
  );
}
