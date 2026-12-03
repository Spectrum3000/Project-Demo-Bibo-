import React from 'react';
import { Pressable, View } from 'react-native';
import { difficultyLabels, type Difficulty, type Language } from '../../models/prompts';
import type { RoundDefinition, RoundSummary, RoundTemplate } from '../../models/rounds';
import { PrimaryButton, SectionHeading, Text } from '../components';
import { styles } from '../styles';

export default function ExercisesScreen({
  language,
  difficulty,
  templates,
  completedSummaries,
  activeRound,
  completedItemCount,
  currentItemIndex,
  currentItemLabel,
  isLoading,
  isLoadingRound,
  message,
  onStart,
  onResume,
}: {
  language: Language;
  difficulty: Difficulty;
  templates: RoundTemplate[];
  completedSummaries: RoundSummary[];
  activeRound: RoundDefinition | null;
  completedItemCount: number;
  currentItemIndex: number;
  currentItemLabel: string;
  isLoading: boolean;
  isLoadingRound: boolean;
  message: string;
  onStart: (template: RoundTemplate) => void;
  onResume: () => void;
}) {
  const english = language === 'en';
  const [currentProgressExpanded, setCurrentProgressExpanded] = React.useState(false);
  const [expandedCompletedRound, setExpandedCompletedRound] = React.useState<number | null>(null);
  const completedTemplateIds = new Set(completedSummaries.map((summary) => summary.templateId));
  const currentTemplate = activeRound
    ? templates.find((template) => template.id === activeRound.id) ?? null
    : templates.find((template) =>
        template.difficulty === difficulty && !completedTemplateIds.has(template.id),
      ) ?? templates.find((template) => template.difficulty === difficulty) ?? null;
  const currentDifficulty = activeRound?.difficulty ?? difficulty;
  const currentLevel = difficultyLabels[currentDifficulty][language];
  const totalItems = activeRound?.items.length ?? (
    currentTemplate ? currentTemplate.passageIds.length + currentTemplate.questionIds.length : 0
  );
  const progressCount = activeRound ? Math.min(completedItemCount, totalItems) : 0;
  const formatScore = (score: number | null) =>
    score === null ? (english ? 'Not available' : 'Hindi available') : `${Math.round(score * 100)}%`;

  return (
    <View>
      <Text style={styles.screenTitle}>
        {english ? 'Exercises' : 'Mga Pagsasanay'}
      </Text>
      <Text style={styles.exerciseIntro}>
        {english
          ? 'Pick up where you left off or see what you have completed.'
          : 'Ipagpatuloy ang iyong quest o tingnan ang mga natapos mo na.'}
      </Text>

      {difficulty === 0 && completedSummaries.length === 0 && (
        <View style={styles.diagnosticNotice}>
          <Text style={styles.diagnosticNoticeTitle}>
            {english ? 'Start with your check-in' : 'Magsimula sa diagnostic'}
          </Text>
          <Text style={styles.diagnosticNoticeText}>
            {english
              ? 'Complete the diagnostic quest to find your starting level.'
              : 'Tapusin ang diagnostic quest para malaman ang panimulang antas mo.'}
          </Text>
        </View>
      )}

      {isLoading && (
        <Text style={styles.loadingText}>
          {english ? 'Loading your quests…' : 'Inihahanda ang mga quest…'}
        </Text>
      )}
      {!isLoading && (activeRound || currentTemplate) && (
        <View style={styles.exerciseCard}>
          <View style={styles.exerciseCardTop}>
            <View style={styles.exerciseIcon}>
              <Text style={styles.exerciseIconText}>✦</Text>
            </View>
            <View style={styles.exerciseCopy}>
              <Text style={styles.exerciseLevel}>
                {english ? 'CURRENT QUEST' : 'KASALUKUYANG QUEST'}
              </Text>
              <Text style={styles.exerciseTitle}>
                {currentDifficulty === 0
                  ? (english ? 'Diagnostic check-in' : 'Diagnostic')
                  : `${currentLevel} ${english ? 'Quest' : 'Quest'}`}
              </Text>
            </View>
          </View>
          <View style={styles.exerciseCounts}>
            <Text style={styles.exerciseCount}>
              {english ? '3 passages' : '3 babasahin'}
            </Text>
            <Text style={styles.exerciseCount}>
              {english ? '3 questions' : '3 tanong'}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: currentProgressExpanded }}
            onPress={() => setCurrentProgressExpanded((expanded) => !expanded)}
            style={styles.disclosureButton}
          >
            <Text style={styles.disclosureTitle}>
              {english ? 'Quest progress' : 'Pag-usad sa quest'}
            </Text>
            <Text style={styles.disclosureChevron}>
              {currentProgressExpanded ? '⌃' : '⌄'}
            </Text>
          </Pressable>
          {currentProgressExpanded && (
            <View style={styles.exerciseProgressDetails}>
              <View style={styles.exerciseProgressHeading}>
                <Text style={styles.criterionNote}>
                  {activeRound
                    ? english ? 'Exercises completed' : 'Mga natapos na pagsasanay'
                    : english ? 'Ready to begin' : 'Handa nang magsimula'}
                </Text>
                <Text style={styles.criterionValue}>{`${progressCount}/${totalItems}`}</Text>
              </View>
              <View style={styles.exerciseProgressTrack}>
                <View
                  style={[
                    styles.exerciseProgressFill,
                    { width: `${totalItems ? progressCount / totalItems * 100 : 0}%` },
                  ]}
                />
              </View>
              {activeRound && currentItemLabel && (
                <Text style={styles.criterionNote}>
                  {english ? 'Current exercise: ' : 'Kasalukuyang pagsasanay: '}
                  {currentItemLabel} · item {currentItemIndex + 1}
                </Text>
              )}
            </View>
          )}
          <PrimaryButton
            title={isLoadingRound
              ? (english ? 'Loading…' : 'Inihahanda…')
              : activeRound
                ? (english ? 'Resume this quest' : 'Ipagpatuloy ang quest')
                : currentDifficulty === 0
                  ? (english ? 'Start My Check-In' : 'Simulan ang Diagnostic')
                  : (english ? 'Start this quest' : 'Simulan ang quest')}
            fullWidth
            disabled={isLoadingRound}
            onPress={() => activeRound ? onResume() : currentTemplate && onStart(currentTemplate)}
          />
        </View>
      )}

      {!isLoading && completedSummaries.length > 0 && (
        <>
          <SectionHeading
            title={english ? 'COMPLETED QUESTS' : 'MGA NATAPOS NA QUEST'}
            aside={`${completedSummaries.length}`}
          />
          {completedSummaries.map((summary) => {
            const expanded = expandedCompletedRound === summary.roundNumber;
            const title = summary.difficulty === 0
              ? (english ? 'Diagnostic check-in' : 'Diagnostic')
              : `${difficultyLabels[summary.difficulty][language]} ${english ? 'Quest' : 'Quest'}`;
            return (
              <View key={`${summary.roundNumber}-${summary.templateId}`} style={styles.completedQuestCard}>
                <View style={styles.exerciseCardTop}>
                  <View style={styles.exerciseIcon}>
                    <Text style={[styles.exerciseIconText, styles.completedIconText]}>✓</Text>
                  </View>
                  <View style={styles.exerciseCopy}>
                    <Text style={styles.exerciseLevel}>
                      {english ? `COMPLETED · QUEST ${summary.roundNumber}` : `TAPOS · QUEST ${summary.roundNumber}`}
                    </Text>
                    <Text style={styles.exerciseTitle}>{title}</Text>
                  </View>
                </View>
                <Text style={styles.completedQuestProgress}>
                  {english
                    ? `${summary.items.length} exercises completed`
                    : `${summary.items.length} pagsasanay ang natapos`}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded }}
                  onPress={() => setExpandedCompletedRound(expanded ? null : summary.roundNumber)}
                  style={styles.disclosureButton}
                >
                  <Text style={styles.disclosureTitle}>
                    {english ? 'View quest details' : 'Tingnan ang detalye ng quest'}
                  </Text>
                  <Text style={styles.disclosureChevron}>{expanded ? '⌃' : '⌄'}</Text>
                </Pressable>
                {expanded && (
                  <View style={styles.completedScoreDetails}>
                    <Text style={styles.criterionNote}>
                      {english ? 'Vocabulary' : 'Bokabularyo'} · {formatScore(summary.vocabularyAverage?.vocab_score ?? null)}
                    </Text>
                    <Text style={styles.criterionNote}>
                      {english ? 'Interaction' : 'Pakikipag-ugnayan'} · {formatScore(summary.interactionAverage?.interaction_score ?? null)}
                    </Text>
                    <Text style={styles.criterionNote}>
                      {english ? 'Words Heard' : 'Mga Salitang Narinig'} · {formatScore(summary.readAloudAverage)}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </>
      )}
      {!isLoading && !activeRound && !currentTemplate && !message && (
        <Text style={styles.emptyState}>
          {english
            ? 'No current quest is available for this level yet.'
            : 'Wala pang kasalukuyang quest para sa antas na ito.'}
        </Text>
      )}
      {!!message && <Text style={styles.errorMessage}>{message}</Text>}
    </View>
  );
}
