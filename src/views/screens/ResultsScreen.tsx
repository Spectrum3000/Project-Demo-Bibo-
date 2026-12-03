import React from 'react';
import { Pressable, View } from 'react-native';
import { difficultyLabels, type Difficulty, type Language } from '../../models/prompts';
import type { RoundSummary } from '../../models/rounds';
import { BiboFace, formatTime, PrimaryButton, SectionHeading, Text } from '../components';
import { colors, styles } from '../styles';

export default function ResultsScreen({
  language,
  summary,
  rollingAverage,
  nextDifficulty,
  adaptiveHint,
  difficultyLabel,
  onPlayAnswer,
  onNext,
}: {
  language: Language;
  summary: RoundSummary;
  rollingAverage: number;
  nextDifficulty: Difficulty;
  adaptiveHint: string;
  difficultyLabel: (level: Difficulty) => string;
  onPlayAnswer: (text: string) => void;
  onNext: () => void;
}) {
  const english = language === 'en';
  const scores = summary.vocabularyAverage;
  const interactionScore = summary.interactionAverage;
  const passageResults = summary.items.filter((item) => item.kind === 'readingPassage');
  const questionResults = summary.items.filter((item) => item.kind === 'openEndedQuestion');
  const readingDuration = passageResults.reduce((sum, item) => sum + item.durationSeconds, 0);
  const answerDuration = questionResults.reduce((sum, item) => sum + item.durationSeconds, 0);
  const [expandedCriteria, setExpandedCriteria] = React.useState<string[]>([]);
  const [detailsExpanded, setDetailsExpanded] = React.useState(false);
  const diagnosticBand = summary.difficulty === 0 ? scores?.band : undefined;
  const formatScore = (score: number | null | undefined) =>
    typeof score === 'number'
      ? `${Math.round(score * 100)}%`
      : english ? 'Unavailable' : 'Hindi available';
  const toggleCriterion = (criterion: string) => {
    setExpandedCriteria((expanded) =>
      expanded.includes(criterion)
        ? expanded.filter((value) => value !== criterion)
        : [...expanded, criterion],
    );
  };
  const vocabularyComponents = [
    {
      label: english ? 'Keyword match' : 'Pagtugma ng mga salita',
      score: scores?.keyword_score,
      note: english ? 'Expected topic words recognized' : 'Mga inaasahang salitang nakilala',
    },
    {
      label: english ? 'Vocabulary range' : 'Lawak ng bokabularyo',
      score: scores?.ttr_score,
      note: english ? 'Unique words compared with total words' : 'Natatanging salita kumpara sa kabuuang salita',
    },
  ];
  const interactionComponents = interactionScore
    ? [
        {
          label: english ? 'Responsiveness' : 'Pagtugon',
          score: interactionScore.responsiveness_score,
          note: english ? 'Answers with at least two words' : 'Mga sagot na may dalawa o higit pang salita',
        },
        {
          label: english ? 'Participation' : 'Pakikilahok',
          score: interactionScore.participation_score,
          note: english ? 'Turns with a transcript' : 'Mga sagot na may naitalang salita',
        },
        {
          label: english ? 'Relevance' : 'Kaugnayan',
          score: interactionScore.relevance_score,
          note: english ? 'Turns matching relevance keywords' : 'Mga sagot na tumutugma sa mga salitang may kaugnayan',
        },
      ]
    : [];
  const title = summary.difficulty === 0
    ? (english ? 'Diagnostic complete' : 'Tapos na ang diagnostic')
    : (english ? 'Quest complete!' : 'Tapos na ang Quest!');

  return (
    <View>
      {diagnosticBand ? (
        <DiagnosticResultHero
          band={diagnosticBand}
          language={language}
          nextLevel={difficultyLabel(nextDifficulty)}
        />
      ) : (
        <View style={styles.questCompleteHero}>
          <BiboFace size={94} color={colors.teal} />
          <Text style={styles.exerciseResultEyebrow}>
            {english ? `QUEST ${summary.roundNumber} COMPLETE` : `TAPOS NA ANG QUEST ${summary.roundNumber}`}
          </Text>
          <Text style={styles.resultsTitle}>{title}</Text>
          <Text style={styles.questCompleteLevel}>
            {difficultyLabels[summary.difficulty][language]}
            {english ? ' quest' : ' quest'}
          </Text>
        </View>
      )}

      <SectionHeading
        title={english ? 'YOUR QUEST RESULTS' : 'MGA RESULTA NG QUEST'}
        aside={english ? 'Tap to see details' : 'Pindutin para sa detalye'}
      />
      <View style={styles.scoreBreakdownCard}>
        <ScoreDisclosure
          title={english ? 'Vocabulary' : 'Bokabularyo'}
          value={formatScore(scores?.vocab_score)}
          detail={scores?.band ?? (english ? 'Band unavailable' : 'Hindi available ang band')}
          expanded={expandedCriteria.includes('vocabulary')}
          onPress={() => toggleCriterion('vocabulary')}
        >
          {scores ? (
            <View style={styles.disclosureContent}>
              {vocabularyComponents.map((component) => (
                <ScoreDetailRow
                  key={component.label}
                  label={component.label}
                  value={formatScore(component.score)}
                  note={component.note}
                />
              ))}
              {questionResults.map((item) => (
                <ScoreDetailRow
                  key={item.id}
                  label={item.label[language]}
                  value={formatScore(item.vocabulary?.vocab_score)}
                />
              ))}
            </View>
          ) : (
            <Text style={styles.criterionNote}>
              {english
                ? 'Vocabulary scoring is unavailable until answer keywords are configured.'
                : 'Hindi available ang pagmamarka ng bokabularyo hangga’t walang answer keywords.'}
            </Text>
          )}
        </ScoreDisclosure>

        <ScoreDisclosure
          title={english ? 'Interaction' : 'Pakikipag-ugnayan'}
          value={formatScore(interactionScore?.interaction_score)}
          detail={interactionScore?.band ?? (english ? 'Band unavailable' : 'Hindi available ang band')}
          expanded={expandedCriteria.includes('interaction')}
          onPress={() => toggleCriterion('interaction')}
        >
          {interactionScore ? (
            <View style={styles.disclosureContent}>
              {interactionComponents.map((component) => (
                <ScoreDetailRow
                  key={component.label}
                  label={component.label}
                  value={formatScore(component.score)}
                  note={component.note}
                />
              ))}
              {questionResults.map((item) => (
                <ScoreDetailRow
                  key={item.id}
                  label={item.label[language]}
                  value={formatScore(item.interaction?.interaction_score)}
                />
              ))}
            </View>
          ) : (
            <Text style={styles.criterionNote}>
              {english
                ? 'Interaction scoring is unavailable until relevance keywords are configured.'
                : 'Hindi available ang pagmamarka ng pakikipag-ugnayan hangga’t walang relevance keywords.'}
            </Text>
          )}
        </ScoreDisclosure>

        <ScoreDisclosure
          title={english ? 'Words Heard' : 'Mga Salitang Narinig'}
          value={formatScore(summary.readAloudAverage)}
          detail={english
            ? 'How many words from the story the app heard you read.'
            : 'Ilang salita mula sa kuwento ang narinig ng app habang nagbabasa ka.'}
          expanded={expandedCriteria.includes('words')}
          onPress={() => toggleCriterion('words')}
        >
          <View style={styles.disclosureContent}>
            {passageResults.map((item) => (
              <ScoreDetailRow
                key={item.id}
                label={item.label[language]}
                value={item.readAloudMatch?.status === 'no-reference'
                  ? (english ? 'No reference' : 'Walang sanggunian')
                  : item.readAloudMatch?.status === 'unavailable'
                    ? (english ? 'Unavailable' : 'Hindi available')
                    : formatScore(item.readAloudMatch?.score)}
                note={item.readAloudMatch?.status === 'unavailable'
                  ? english ? 'Speech recognition unavailable' : 'Hindi available ang pagkilala sa pagsasalita'
                  : item.transcript
                    ? `${english ? 'Heard' : 'Narinig'}: ${item.transcript}`
                    : english ? 'No words recognized' : 'Walang salitang nakilala'}
              />
            ))}
          </View>
        </ScoreDisclosure>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: detailsExpanded }}
        onPress={() => setDetailsExpanded((expanded) => !expanded)}
        style={styles.disclosureButton}
      >
        <Text style={styles.disclosureTitle}>
          {english ? 'Quest details and next level' : 'Detalye ng Quest at susunod na antas'}
        </Text>
        <Text style={styles.disclosureChevron}>{detailsExpanded ? '⌃' : '⌄'}</Text>
      </Pressable>
      {detailsExpanded && (
        <View style={styles.questDetailsCard}>
          <Text style={styles.signalText}>
            {english ? 'Exercises completed: ' : 'Mga natapos na pagsasanay: '}
            {summary.items.length}
          </Text>
          <Text style={styles.signalText}>
            {english ? 'Answer time: ' : 'Oras ng pagsagot: '}
            {formatTime(Math.round(answerDuration))}
            {english ? ' · reading time: ' : ' · oras ng pagbasa: '}
            {formatTime(Math.round(readingDuration))}
          </Text>
          <Text style={styles.disclosureTitle}>
            {english ? 'Question answers' : 'Mga sagot sa tanong'}
          </Text>
          {questionResults.map((item) => (
            <View key={item.id} style={styles.answerDetailCard}>
              <Text style={styles.criterionName}>{item.label[language]}</Text>
              <Text style={styles.answerDetailText}>
                {item.transcript || (english ? 'No words were recognized.' : 'Walang salitang nakilala.')}
              </Text>
              {!!item.transcript && (
                <Pressable onPress={() => onPlayAnswer(item.transcript)} style={styles.listenAgain}>
                  <Text style={styles.listenAgainText}>
                    {english ? '🔊 Listen again' : '🔊 Pakinggan muli'}
                  </Text>
                </Pressable>
              )}
            </View>
          ))}
          <Text style={styles.feedbackText}>{adaptiveHint}</Text>
          <Text style={styles.adaptiveNote}>
            {scores
              ? `${summary.difficulty === 0
                ? english ? 'Diagnostic vocabulary score' : 'Marka ng bokabularyo sa diagnostic'
                : english ? 'Recent quest vocabulary average' : 'Karaniwang bokabularyo sa mga quest'}: ${Math.round(rollingAverage)}`
              : english
                ? 'Difficulty unchanged because no question answer keywords were provided.'
                : 'Hindi nagbago ang antas dahil walang answer keywords sa mga tanong.'}
            {' · '}{english ? 'Next level' : 'Susunod na antas'}: {difficultyLabel(nextDifficulty)}
          </Text>
        </View>
      )}

      <View style={styles.nextRow}>
        <View />
        <PrimaryButton
          title={summary.difficulty === 0
            ? english ? 'Continue to Home  →' : 'Magpatuloy sa Home  →'
            : english ? 'Back to Home  →' : 'Bumalik sa Home  →'}
          onPress={onNext}
        />
      </View>
    </View>
  );
}

function ScoreDisclosure({
  title,
  value,
  detail,
  expanded,
  onPress,
  children,
}: {
  title: string;
  value: string;
  detail: string;
  expanded: boolean;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.scoreDisclosure}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={onPress}
        style={styles.scoreDisclosureHeader}
      >
        <View style={styles.scoreDisclosureCopy}>
          <Text style={styles.scoreDisclosureTitle}>{title}</Text>
          <Text style={styles.scoreDisclosureDetail}>{detail}</Text>
        </View>
        <Text style={styles.scoreDisclosureValue}>{value}</Text>
        <Text style={styles.disclosureChevron}>{expanded ? '⌃' : '⌄'}</Text>
      </Pressable>
      {expanded && <View style={styles.scoreDisclosureBody}>{children}</View>}
    </View>
  );
}

function ScoreDetailRow({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <View style={styles.scoreDetailRow}>
      <View style={styles.scoreDetailCopy}>
        <Text style={styles.criterionName}>{label}</Text>
        {!!note && <Text style={styles.criterionNote}>{note}</Text>}
      </View>
      <Text style={styles.criterionValue}>{value}</Text>
    </View>
  );
}

function DiagnosticResultHero({
  band,
  language,
  nextLevel,
}: {
  band: NonNullable<RoundSummary['vocabularyAverage']>['band'];
  language: Language;
  nextLevel: string;
}) {
  const english = language === 'en';
  const presentation = {
    'Pre-A1': {
      title: english ? 'Starter Speaker' : 'Baguhang Tagapagsalita',
      description: english
        ? "You're just getting started — that's great! We'll begin with easy words."
        : 'Nagsisimula ka pa lang — ayos iyan! Magsisimula tayo sa mga madaling salita.',
      color: '#CDEFEA',
      accent: colors.teal,
      stars: 1,
      firstStep: english ? 'First up: an easy speaking quest' : 'Una: isang madaling speaking quest',
      hint: english ? 'Start with short, simple words' : 'Magsimula sa maiikli at simpleng salita',
    },
    A1: {
      title: english ? 'Growing Talker' : 'Umuunlad na Tagapagsalita',
      description: english
        ? "You know lots of words already! Let's try a mix of easy and trickier ones."
        : 'Marami ka nang alam na salita! Subukan natin ang madali at medyo mahirap.',
      color: colors.orange,
      accent: colors.coral,
      stars: 2,
      firstStep: english ? 'First up: a mixed speaking quest' : 'Una: halo-halong pagsasanay sa pagsasalita',
      hint: english ? 'A mix of familiar and new words' : 'Halo ng pamilyar at bagong salita',
    },
    A2: {
      title: english ? 'Super Speaker' : 'Bida sa Pagsasalita',
      description: english
        ? 'Wow, you already know lots of words! Try some bigger challenges next.'
        : 'Ang dami mo nang alam na salita! Subukan naman natin ang mas mahirap.',
      color: colors.coral,
      accent: colors.orange,
      stars: 3,
      firstStep: english ? 'First up: a bigger speaking challenge' : 'Una: mas malaking hamon sa pagsasalita',
      hint: english ? 'You are ready for a challenge' : 'Handa ka na sa isang hamon',
    },
  }[band];

  return (
    <View style={[styles.diagnosticHero, { backgroundColor: presentation.color }]}>
      <View style={styles.diagnosticMascot}>
        <BiboFace
          size={140}
          color={band === 'Pre-A1' ? colors.teal : colors.white}
        />
      </View>
      <Text style={[styles.diagnosticPill, { color: presentation.accent }]}>
        {english ? 'YOUR LEVEL' : 'IYONG ANTAS'}
      </Text>
      <Text style={styles.diagnosticTitle}>{presentation.title}</Text>
      <Text style={styles.diagnosticDescription}>{presentation.description}</Text>
      <Text style={[styles.diagnosticStars, { color: presentation.accent }]}>
        {'★'.repeat(presentation.stars)}{'☆'.repeat(3 - presentation.stars)}
      </Text>
      <View style={styles.diagnosticFirstStep}>
        <View style={styles.diagnosticFirstStepIcon}>
          <Text style={styles.diagnosticFirstStepEmoji}>✦</Text>
        </View>
        <View style={styles.diagnosticFirstStepCopy}>
          <Text style={styles.diagnosticFirstStepTitle}>{presentation.firstStep}</Text>
          <Text style={styles.diagnosticFirstStepHint}>{presentation.hint}</Text>
          <Text style={styles.diagnosticNextLevel}>
            {english ? `Next level: ${nextLevel}` : `Susunod na antas: ${nextLevel}`}
          </Text>
        </View>
      </View>
    </View>
  );
}
