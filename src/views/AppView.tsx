import React from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text as NativeText,
  type TextProps,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  difficultyLabels,
  type Difficulty,
  type Language,
} from '../models/prompts';
import type {
  RoundDefinition,
  RoundItemResult,
  RoundSummary,
  RoundTemplate,
} from '../models/rounds';
import {
  useBiboViewModel,
  type Part,
} from '../viewmodels/useBiboViewModel';

const colors = {
  background: '#FFF8EC',
  cream: '#FFF8EC',
  ink: '#3A2E39',
  muted: '#8E7DBE',
  purple: '#8E7DBE',
  purpleDark: '#3A2E39',
  teal: '#2EC4B6',
  coral: '#FF6F59',
  orange: '#FFC843',
  white: '#FFFFFF',
  track: '#F2EBD6',
};

function Text({ style, ...props }: TextProps) {
  const resolvedStyle = StyleSheet.flatten(style);
  const weight = resolvedStyle?.fontWeight;
  const fontFamily = resolvedStyle?.fontFamily ?? (
      weight === undefined || weight === '400' || weight === 400
      ? 'Nunito_400Regular'
      : Number(weight) >= 800
        ? 'Nunito_800ExtraBold'
        : 'Nunito_700Bold'
  );
  return <NativeText {...props} style={[style, { fontFamily }]} />;
}

function BiboApp() {
  const vm = useBiboViewModel();
  const insets = useSafeAreaInsets();
  const showBottomNavigation = ['home', 'exercises', 'account'].includes(vm.screen);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.app}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            vm.screen === 'welcome' && styles.welcomeContent,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {vm.screen !== 'welcome' && (
            <View style={styles.languageRow}>
            <View style={styles.languageSwitch}>
              <LanguageButton
                label="EN"
                selected={vm.language === 'en'}
                onPress={() => vm.changeLanguage('en')}
              />
              <LanguageButton
                label="FIL"
                selected={vm.language === 'fil'}
                onPress={() => vm.changeLanguage('fil')}
              />
            </View>
            </View>
          )}

          {vm.screen === 'welcome' && (
            <WelcomeScreen
              language={vm.language}
              onContinue={() => vm.setScreen('home')}
            />
          )}

          {vm.screen === 'home' && (
            <HomeScreen
              language={vm.language}
              difficulty={vm.difficulty}
              roundNumber={vm.roundNumber}
              hasResume={Boolean(vm.currentItem && !vm.roundSummary)}
              message={vm.message}
              isLoading={vm.isLoadingRound}
              onStart={vm.startRound}
              onResume={vm.resumeCurrentItem}
              onExercises={vm.openExercises}
            />
          )}

          {vm.screen === 'exercises' && (
            <ExercisesScreen
              language={vm.language}
              difficulty={vm.difficulty}
              templates={vm.roundTemplates}
              completedSummaries={vm.completedRoundSummaries}
              activeRound={vm.round && !vm.roundSummary ? vm.round : null}
              completedItemCount={vm.itemResults.length}
              currentItemIndex={vm.itemIndex}
              currentItemLabel={vm.currentItem
                ? vm.currentItem.kind === 'readingPassage'
                  ? vm.currentItem.content.title[vm.language]
                  : vm.currentItem.content.prompt[vm.language]
                : ''}
              isLoading={vm.isLoadingTemplates}
              isLoadingRound={vm.isLoadingRound}
              message={vm.message}
              onStart={vm.startRound}
              onResume={vm.resumeCurrentItem}
            />
          )}

          {vm.screen === 'account' && (
            <AccountScreen
              language={vm.language}
              difficulty={vm.difficulty}
              localizedDifficulty={vm.localizedDifficulty}
            />
          )}

          {(vm.screen === 'passage' || vm.screen === 'question')
            && vm.currentPart && vm.currentItem && (
            <PracticeScreen
              part={vm.currentPart}
              language={vm.language}
              promptText={vm.currentPrompt}
              imagePlaceholder={vm.currentImagePlaceholder}
              transcript={vm.currentTranscript}
              elapsedSeconds={vm.currentDuration}
              stepNumber={vm.itemIndex + 1}
              totalSteps={vm.round?.items.length ?? 6}
              isLastStep={vm.itemIndex + 1 === (vm.round?.items.length ?? 6)}
              recognitionUnavailable={vm.recognitionUnavailable}
              isRecording={vm.isRecording}
              isRecognitionStopping={vm.isRecognitionStopping}
              isSpeaking={vm.isSpeaking}
              roundNumber={vm.roundNumber}
              currentDifficulty={vm.round?.difficulty ?? vm.difficulty}
              currentLevelLabel={vm.localizedDifficulty(vm.round?.difficulty ?? vm.difficulty)}
              isPlaceholder={vm.currentItem.content.is_placeholder === true}
              message={vm.message}
              onBack={vm.goHome}
              onToggleRecording={() => {
                if (vm.currentPart) vm.toggleRecording(vm.currentPart);
              }}
              onPlay={() => vm.playText(vm.currentPrompt)}
              onNext={vm.finishCurrentItem}
            />
          )}

          {vm.screen === 'itemResults' && vm.currentItemResult && vm.currentItem && (
            <ExerciseResultScreen
              language={vm.language}
              result={vm.currentItemResult}
              itemIndex={vm.itemIndex}
              totalItems={vm.round?.items.length ?? 6}
              isLastItem={vm.itemIndex + 1 === (vm.round?.items.length ?? 6)}
              passageText={vm.currentItem.kind === 'readingPassage'
                ? vm.currentItem.content.passage[vm.language]
                : ''}
              onPlayAnswer={vm.playText}
              onNext={vm.continueAfterItemResult}
            />
          )}

          {vm.screen === 'results' && vm.roundSummary && (
            <ResultsScreen
              language={vm.language}
              summary={vm.roundSummary}
              rollingAverage={vm.rollingAverage}
              nextDifficulty={vm.nextDifficulty}
              adaptiveHint={vm.adaptiveHint}
              difficultyLabel={vm.localizedDifficulty}
              onPlayAnswer={vm.playText}
              onNext={vm.startRound}
            />
          )}
        </ScrollView>

        {showBottomNavigation && (
          <View style={[styles.bottomNav, { paddingBottom: Math.max(insets.bottom, 10) }]}>
            <NavButton
              icon="⌂"
              label={vm.language === 'en' ? 'Home' : 'Bahay'}
              active={vm.screen === 'home'}
              onPress={vm.goHome}
            />
            <NavButton
              icon="▦"
              label={vm.language === 'en' ? 'Exercises' : 'Mga Pagsasanay'}
              active={vm.screen === 'exercises'}
              onPress={vm.openExercises}
            />
            <NavButton
              icon="●"
              label={vm.language === 'en' ? 'Me' : 'Ako'}
              active={vm.screen === 'account'}
              onPress={() => vm.setScreen('account')}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

function BiboFace({
  size,
  color = colors.teal,
}: {
  size: number;
  color?: string;
}) {
  return (
    <View style={[styles.biboFace, {
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: color,
    }]}>
      <View style={[styles.biboEye, {
        top: size * 0.27,
        left: size * 0.16,
        width: size * 0.27,
        height: size * 0.31,
      }]}>
        <View style={[styles.biboPupil, {
          width: size * 0.12,
          height: size * 0.12,
          borderRadius: size * 0.06,
        }]} />
      </View>
      <View style={[styles.biboEye, {
        top: size * 0.27,
        right: size * 0.16,
        width: size * 0.27,
        height: size * 0.31,
      }]}>
        <View style={[styles.biboPupil, {
          width: size * 0.12,
          height: size * 0.12,
          borderRadius: size * 0.06,
        }]} />
      </View>
      <View style={[styles.biboBeak, {
        top: size * 0.52,
        borderLeftWidth: size * 0.08,
        borderRightWidth: size * 0.08,
        borderTopWidth: size * 0.1,
      }]} />
      {size > 100 && <View style={styles.biboBase} />}
    </View>
  );
}

function WelcomeScreen({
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

function ExercisesScreen({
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
          : 'Ipagpatuloy ang iyong round o tingnan ang mga natapos mo na.'}
      </Text>

      {difficulty === 0 && completedSummaries.length === 0 && (
        <View style={styles.diagnosticNotice}>
          <Text style={styles.diagnosticNoticeTitle}>
            {english ? 'Start with your check-in' : 'Magsimula sa diagnostic'}
          </Text>
          <Text style={styles.diagnosticNoticeText}>
            {english
              ? 'Complete the diagnostic round to find your starting level.'
              : 'Tapusin ang diagnostic round para malaman ang panimulang antas mo.'}
          </Text>
        </View>
      )}

      {isLoading && (
        <Text style={styles.loadingText}>
          {english ? 'Loading your rounds…' : 'Inihahanda ang mga round…'}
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
              {english ? 'Round progress' : 'Pag-usad sa round'}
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
                      {english ? `COMPLETED · ROUND ${summary.roundNumber}` : `TAPOS · ROUND ${summary.roundNumber}`}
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

function AccountScreen({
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

function HomeScreen({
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
                ? `Round ${roundNumber} · ${difficultyLabels[difficulty].en}`
                : `Round ${roundNumber} · ${difficultyLabels[difficulty].fil}`}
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
          {english ? 'Choose a round to keep practicing.' : 'Pumili ng round para magpatuloy sa pagsasanay.'}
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

function PracticeScreen({
  part,
  language,
  promptText,
  imagePlaceholder,
  transcript,
  elapsedSeconds,
  stepNumber,
  totalSteps,
  isLastStep,
  recognitionUnavailable,
  isRecording,
  isRecognitionStopping,
  isSpeaking,
  roundNumber,
  currentDifficulty,
  currentLevelLabel,
  isPlaceholder,
  message,
  onBack,
  onToggleRecording,
  onPlay,
  onNext,
}: {
  part: Part;
  language: Language;
  promptText: string;
  imagePlaceholder: string;
  transcript: string;
  elapsedSeconds: number;
  stepNumber: number;
  totalSteps: number;
  isLastStep: boolean;
  recognitionUnavailable: boolean;
  isRecording: boolean;
  isRecognitionStopping: boolean;
  isSpeaking: boolean;
  roundNumber: number;
  currentDifficulty: Difficulty;
  currentLevelLabel: string;
  isPlaceholder: boolean;
  message: string;
  onBack: () => void;
  onToggleRecording: () => void;
  onPlay: () => void;
  onNext: () => void;
}) {
  const english = language === 'en';
  const passagePart = part === 'passage';
  const canContinue = !isRecording && !isRecognitionStopping;
  return (
    <View style={[styles.practiceScreen, !passagePart && styles.questionPracticeScreen]}>
      <View style={styles.screenHeading}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={english ? 'Back to home' : 'Bumalik sa bahay'}
          onPress={onBack}
          style={styles.backButton}
        >
          <Text style={styles.backText}>×</Text>
        </Pressable>
        <View style={styles.headingCopy}>
          <Text style={[styles.eyebrowSmall, !passagePart && styles.questionEyebrow]}>
            {currentDifficulty === 0
              ? `DIAGNOSTIC · ROUND ${roundNumber}`
              : english
                ? `ROUND ${roundNumber} · LEVEL ${currentLevelLabel}`
                : `ROUND ${roundNumber} · ANTAS ${currentLevelLabel}`}
          </Text>
          <Text style={[styles.screenTitle, !passagePart && styles.questionScreenTitle]}>
            {passagePart
              ? english ? 'Read aloud' : 'Basahin nang malakas'
              : english ? 'Open-ended question' : 'Bukas na tanong'}
          </Text>
        </View>
        <Text style={[styles.stepCount, !passagePart && styles.questionEyebrow]}>{`${stepNumber}/${totalSteps}`}</Text>
      </View>

      <View style={styles.progressTrack}>
        {Array.from({ length: totalSteps }, (_, index) => (
          <View
            key={index}
            style={[
              styles.progressDone,
              !passagePart && styles.questionProgressDone,
              index === stepNumber - 1 && styles.progressActive,
              index >= stepNumber && (passagePart ? styles.progressEmpty : styles.questionProgressEmpty),
            ]}
          />
        ))}
      </View>

      {passagePart ? (
        <View style={styles.readingIllustration}>
          <View style={styles.readingIllustrationShape} />
        </View>
      ) : !imagePlaceholder ? (
        <View style={styles.questionIllustration}>
          <BiboFace size={100} />
        </View>
      ) : null}

      {!!imagePlaceholder && (
        <View style={styles.imagePlaceholderCard}>
          <Text style={styles.imagePlaceholderIcon}>🖼️</Text>
          <View style={styles.imagePlaceholderCopy}>
            <Text style={styles.imagePlaceholderLabel}>
              {english ? 'IMAGE NEEDED' : 'KAILANGAN NG LARAWAN'}
            </Text>
            <Text style={styles.imagePlaceholderText}>{imagePlaceholder}</Text>
          </View>
        </View>
      )}

      <View style={[styles.promptCard, passagePart ? styles.readingTextCard : styles.questionTextCard]}>
        {!passagePart && <Text style={styles.promptAvatar}>💬</Text>}
        <View style={[styles.promptContent, passagePart && styles.readingTextContent]}>
          <Text style={[styles.promptLabel, passagePart && styles.readingPromptLabel]}>
            {passagePart
              ? english ? 'READ THE STORY OUT LOUD' : 'BASAHIN NANG MALAKAS'
              : english ? 'OPEN-ENDED QUESTION' : 'BUKAS NA TANONG'}
          </Text>
          <Text style={[
            styles.promptText,
            passagePart && styles.readingPromptText,
            !passagePart && styles.questionPromptText,
          ]}>{promptText}</Text>
          <Pressable
            onPress={onPlay}
            style={[
              styles.playButton,
              passagePart ? styles.readingPlayButton : styles.questionPlayButton,
            ]}
          >
            <Text style={[
              styles.playButtonText,
              !passagePart && styles.questionPlayButtonText,
            ]}>
              {isSpeaking
                ? english ? '⏹ Stop' : '⏹ Ihinto'
                : passagePart
                  ? english ? '▶ Replay the story' : '▶ Pakinggan muli ang kuwento'
                  : english ? '▶ Hear the question' : '▶ Pakinggan ang tanong'}
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.recordZone}>
        <View style={styles.waveform}>
          {[14, 28, 36, 20, 30, 16].map((height, index) => (
            <View
              key={index}
              style={[
                styles.waveformBar,
                { height, backgroundColor: passagePart ? colors.teal : colors.white },
              ]}
            />
          ))}
        </View>
        <View style={styles.recordOrbit}>
          <Pressable
            accessibilityRole="button"
            disabled={isRecognitionStopping}
            accessibilityLabel={
              isRecording
                ? english ? 'Stop recording' : 'Ihinto ang pag-record'
                : english ? 'Start recording' : 'Simulan ang pag-record'
            }
            onPress={onToggleRecording}
            style={[
              styles.recordButton,
              isRecording && styles.recordingButton,
              isRecognitionStopping && styles.recordButtonDisabled,
            ]}
          >
            <View style={[styles.recordDot, isRecording && styles.recordStop]} />
          </Pressable>
        </View>
        <Text style={[styles.recordInstruction, !passagePart && styles.questionRecordInstruction]}>
          {isRecognitionStopping
            ? english ? 'Finishing recognition…' : 'Tinatapos ang pagkilala…'
            : isRecording
            ? english ? 'Listening… tap when you are done' : 'Nakikinig… tapikin kapag tapos na'
            : passagePart
              ? english ? 'Tap and read it out loud' : 'Pindutin at basahin nang malakas'
              : english ? 'Tap and tell BIBO what you think' : 'Pindutin at sabihin kay BIBO ang sagot mo'}
        </Text>
        <Text style={styles.recordTime}>{formatTime(elapsedSeconds)}</Text>
      </View>

      {(transcript || recognitionUnavailable) && (
        <View style={styles.transcriptCard}>
          <Text style={styles.transcriptLabel}>
            {english ? 'I HEARD' : 'NARINIG KO'}
          </Text>
          <Text style={styles.transcriptText}>
            {transcript || (english ? 'Speech recognition is unavailable.' : 'Hindi available ang pagkilala sa pagsasalita.')}
          </Text>
        </View>
      )}
      <Text style={[styles.hint, !passagePart && styles.questionHint]}>
        {passagePart
          ? english
            ? 'The app listens for words from the story as you read.'
            : 'Nakikinig ang app sa mga salita mula sa kuwento habang nagbabasa ka.'
          : english
            ? 'Answer in your own words. There is no single required answer.'
            : 'Sumagot gamit ang sarili mong mga salita. Walang iisang tamang sagot.'}
      </Text>
      {isPlaceholder && (
        <Text style={[styles.hint, !passagePart && styles.questionHint]}>
          {english
            ? 'Prototype placeholder: this content is not calibrated to this level yet.'
            : 'Placeholder ito: hindi pa iniangkop ang nilalaman sa antas na ito.'}
        </Text>
      )}
      {recognitionUnavailable && (
        <Text style={[styles.hint, !passagePart && styles.questionHint]}>
          {english
            ? 'Speech recognition is unavailable. This read-aloud score will be marked unavailable.'
            : 'Hindi available ang speech recognition. Mamarkahang hindi available ang puntos sa pagbasa.'}
        </Text>
      )}
      {!!message && <Text style={styles.errorMessage}>{message}</Text>}

      <View style={styles.nextRow}>
        <View />
        <PrimaryButton
          title={isRecognitionStopping
            ? english ? 'Finishing…' : 'Tinatapos…'
            : !transcript.trim()
            ? english ? 'Skip item  →' : 'Laktawan  →'
            : isLastStep
              ? english ? 'View my result  →' : 'Tingnan ang resulta  →'
              : english ? 'Next item  →' : 'Susunod  →'}
          disabled={!canContinue}
          onPress={onNext}
        />
      </View>
    </View>
  );
}

function ExerciseResultScreen({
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

function ResultsScreen({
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
            {english ? `ROUND ${summary.roundNumber} COMPLETE` : `TAPOS NA ANG ROUND ${summary.roundNumber}`}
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
                : english ? 'Recent round vocabulary average' : 'Karaniwang bokabularyo sa mga round'}: ${Math.round(rollingAverage)}`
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
          title={english ? 'Continue  →' : 'Magpatuloy  →'}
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
      firstStep: english ? 'First up: an easy speaking round' : 'Una: isang madaling speaking round',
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
      firstStep: english ? 'First up: a mixed speaking round' : 'Una: halo-halong pagsasanay sa pagsasalita',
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

function localizedLevelTitle(level: Difficulty, language: Language): string {
  const titles = [
    { en: 'Diagnostic Round', fil: 'Diagnostic' },
    { en: 'Pre-A1 Starter', fil: 'Simula ng Pre-A1' },
    { en: 'A1 Story Builder', fil: 'Tagabuo ng Kuwento A1' },
    { en: 'A2 Challenge', fil: 'Hamon A2' },
  ];
  return titles[level][language];
}

function LanguageButton({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.languageButton, selected && styles.languageButtonActive]}
    >
      <Text style={[styles.languageText, selected && styles.languageTextActive]}>{label}</Text>
    </Pressable>
  );
}

function NavButton({
  icon,
  label,
  active,
  onPress,
}: {
  icon: string;
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={styles.navItem}
    >
      <Text style={[styles.navIcon, active && styles.navIconActive]}>{icon}</Text>
      <Text style={[styles.navLabel, active && styles.navLabelActive]}>{label}</Text>
    </Pressable>
  );
}

function SectionHeading({ title, aside }: { title: string; aside: string }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionAside}>{aside}</Text>
    </View>
  );
}

function PrimaryButton({
  title,
  onPress,
  disabled = false,
  tone = 'teal',
  fullWidth = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'teal' | 'coral' | 'ink';
  fullWidth?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => onPress()}
      style={({ pressed }) => [
        styles.primaryButton,
        tone === 'coral' && styles.primaryButtonCoral,
        tone === 'ink' && styles.primaryButtonInk,
        fullWidth && styles.primaryButtonFullWidth,
        disabled && styles.primaryButtonDisabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text style={[styles.primaryButtonText, disabled && styles.primaryButtonTextDisabled]}>
        {title}
      </Text>
    </Pressable>
  );
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

export default function AppView() {
  return <BiboApp />;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  app: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 26,
    paddingTop: 24,
    paddingBottom: 110,
  },
  welcomeContent: {
    paddingHorizontal: 32,
    paddingTop: 48,
    paddingBottom: 56,
  },
  practiceScreen: {
    marginHorizontal: -26,
    paddingHorizontal: 26,
    paddingTop: 12,
    paddingBottom: 26,
    backgroundColor: colors.cream,
  },
  questionPracticeScreen: {
    backgroundColor: colors.purple,
  },
  questionEyebrow: {
    color: colors.white,
  },
  questionScreenTitle: {
    color: colors.white,
  },
  questionProgressDone: {
    backgroundColor: colors.white,
  },
  questionProgressEmpty: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  readingIllustration: {
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderRadius: 16,
    backgroundColor: '#CDEFEA',
  },
  readingIllustrationShape: {
    width: 50,
    height: 60,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    backgroundColor: colors.teal,
  },
  questionIllustration: {
    height: 190,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    borderRadius: 24,
    backgroundColor: colors.white,
  },
  readingTextCard: {
    justifyContent: 'center',
    padding: 22,
  },
  readingTextContent: {
    alignItems: 'center',
  },
  readingPromptLabel: {
    textAlign: 'center',
  },
  questionTextCard: {
    alignItems: 'center',
    padding: 18,
  },
  waveform: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 22,
  },
  waveformBar: {
    width: 6,
    borderRadius: 3,
  },
  questionRecordInstruction: {
    color: colors.white,
  },
  questionHint: {
    color: 'rgba(255,255,255,0.85)',
  },
  languageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 10,
  },
  welcomeScreen: {
    flex: 1,
    minHeight: 690,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 0,
    paddingBottom: 8,
    overflow: 'hidden',
  },
  welcomeDecorationTop: {
    position: 'absolute',
    top: -34,
    left: -28,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#FFE3A8',
  },
  welcomeDecorationBottom: {
    position: 'absolute',
    right: -40,
    bottom: 110,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#CDEFEA',
  },
  welcomeCenter: {
    alignItems: 'center',
    zIndex: 1,
  },
  biboFace: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  biboEye: {
    position: 'absolute',
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  biboPupil: {
    backgroundColor: colors.ink,
  },
  biboBeak: {
    position: 'absolute',
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.coral,
    borderStyle: 'solid',
  },
  biboBase: {
    position: 'absolute',
    bottom: 14,
    left: 40,
    width: 70,
    height: 34,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
    backgroundColor: colors.orange,
  },
  welcomeBrand: {
    marginTop: 4,
    color: colors.coral,
    fontSize: 44,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  welcomeTagline: {
    marginTop: 6,
    color: colors.ink,
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  homeGreeting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  homeGreetingCopy: {
    flex: 1,
  },
  homeGreetingTitle: {
    color: colors.ink,
    fontSize: 20,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  homeGreetingSubtitle: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  dayOneHome: {
    flex: 1,
    minHeight: 660,
  },
  dayOneCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
  },
  dayOneMascot: {
    width: 190,
    height: 190,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 26,
    borderRadius: 32,
    backgroundColor: '#CDEFEA',
  },
  dayOneTitle: {
    marginBottom: 8,
    color: colors.ink,
    fontSize: 22,
    textAlign: 'center',
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  dayOneDescription: {
    maxWidth: 280,
    marginBottom: 26,
    color: colors.ink,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    fontWeight: '700',
    opacity: 0.8,
  },
  secondaryLink: {
    marginTop: 16,
    padding: 8,
  },
  secondaryLinkText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  dashboardGreeting: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#FFE1C9',
  },
  streakFlame: {
    color: colors.coral,
    fontSize: 16,
  },
  streakNumber: {
    color: colors.ink,
    fontSize: 16,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  resumeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 20,
    padding: 18,
    borderRadius: 22,
    backgroundColor: colors.white,
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  resumeIcon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: '#CDEFEA',
  },
  resumeIconText: {
    color: colors.teal,
    fontSize: 26,
    fontWeight: '900',
  },
  resumeCopy: {
    flex: 1,
  },
  resumeEyebrow: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '800',
  },
  resumeTitle: {
    marginTop: 2,
    color: colors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  resumeArrow: {
    color: colors.ink,
    fontSize: 28,
  },
  dashboardSectionTitle: {
    marginTop: 0,
    marginBottom: 12,
    color: colors.ink,
    fontSize: 16,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  exerciseShortcuts: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 18,
  },
  shortcutCard: {
    flex: 1,
    minHeight: 140,
    justifyContent: 'flex-end',
    padding: 16,
    borderRadius: 24,
    shadowOpacity: 0.18,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  shortcutTeal: {
    backgroundColor: colors.teal,
    shadowColor: '#22968B',
  },
  shortcutCoral: {
    backgroundColor: colors.coral,
    shadowColor: '#D9543F',
  },
  shortcutIcon: {
    marginBottom: 12,
    color: colors.white,
    fontSize: 34,
  },
  shortcutTitle: {
    color: colors.white,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '800',
  },
  currentLevelCard: {
    marginBottom: 18,
    padding: 18,
    borderRadius: 22,
    backgroundColor: colors.white,
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  currentLevelLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '800',
  },
  currentLevelName: {
    marginTop: 3,
    marginBottom: 8,
    color: colors.ink,
    fontSize: 18,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  currentLevelHint: {
    marginTop: 8,
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  weekCard: {
    padding: 18,
    borderRadius: 22,
    backgroundColor: colors.white,
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  weekChart: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  weekBar: {
    flex: 1,
    borderRadius: 6,
  },
  exerciseIntro: {
    marginTop: 5,
    marginBottom: 20,
    color: colors.muted,
    fontSize: 14,
    fontWeight: '700',
  },
  diagnosticNotice: {
    marginBottom: 16,
    padding: 15,
    borderRadius: 18,
    backgroundColor: '#E8F7F2',
  },
  diagnosticNoticeTitle: {
    color: colors.ink,
    fontSize: 15,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  diagnosticNoticeText: {
    marginTop: 4,
    color: colors.ink,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
  },
  exerciseCard: {
    gap: 14,
    marginBottom: 14,
    padding: 18,
    borderRadius: 22,
    backgroundColor: colors.white,
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  exerciseCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  exerciseIcon: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: '#CDEFEA',
  },
  exerciseIconText: {
    color: colors.teal,
    fontSize: 30,
  },
  exerciseCopy: {
    flex: 1,
  },
  exerciseLevel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '800',
  },
  exerciseTitle: {
    marginTop: 2,
    color: colors.ink,
    fontSize: 17,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  exerciseCounts: {
    flexDirection: 'row',
    gap: 9,
  },
  exerciseCount: {
    paddingVertical: 6,
    paddingHorizontal: 9,
    borderRadius: 12,
    backgroundColor: colors.cream,
    color: colors.ink,
    fontSize: 11,
    fontWeight: '800',
  },
  completedQuestCard: {
    gap: 9,
    marginBottom: 12,
    padding: 15,
    borderRadius: 20,
    backgroundColor: colors.white,
  },
  completedIconText: {
    color: colors.teal,
    fontSize: 24,
    fontWeight: '900',
  },
  completedQuestProgress: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  disclosureButton: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    borderRadius: 13,
    backgroundColor: colors.cream,
  },
  disclosureTitle: {
    flex: 1,
    color: colors.ink,
    fontSize: 12,
    fontWeight: '800',
  },
  disclosureChevron: {
    marginLeft: 8,
    color: colors.purple,
    fontSize: 18,
    fontWeight: '900',
  },
  exerciseProgressDetails: {
    gap: 8,
    paddingHorizontal: 3,
  },
  exerciseProgressHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  exerciseProgressTrack: {
    height: 8,
    overflow: 'hidden',
    borderRadius: 8,
    backgroundColor: colors.track,
  },
  exerciseProgressFill: {
    height: '100%',
    borderRadius: 8,
    backgroundColor: colors.teal,
  },
  completedScoreDetails: {
    gap: 7,
    padding: 11,
    borderRadius: 13,
    backgroundColor: colors.cream,
  },
  loadingText: {
    marginVertical: 20,
    color: colors.muted,
    textAlign: 'center',
    fontWeight: '700',
  },
  emptyState: {
    marginTop: 18,
    padding: 18,
    borderRadius: 18,
    backgroundColor: colors.white,
    color: colors.muted,
    textAlign: 'center',
    fontWeight: '700',
  },
  accountProfile: {
    alignItems: 'center',
    marginBottom: 20,
  },
  accountName: {
    marginTop: 10,
    color: colors.ink,
    fontSize: 22,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  accountLevel: {
    marginTop: 2,
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  accountProgressCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.white,
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  accountProgressHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  accountProgressLabel: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '800',
  },
  accountProgressValue: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '800',
  },
  accountProgressTrack: {
    height: 12,
    overflow: 'hidden',
    borderRadius: 7,
    backgroundColor: colors.track,
  },
  accountProgressFill: {
    width: '70%',
    height: '100%',
    borderRadius: 7,
    backgroundColor: colors.orange,
  },
  accountStats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  accountStatCard: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderRadius: 18,
    backgroundColor: colors.white,
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  accountStatValue: {
    fontSize: 20,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  accountStatLabel: {
    marginTop: 2,
    color: colors.muted,
    fontSize: 10,
    textAlign: 'center',
    fontWeight: '800',
  },
  accountSectionTitle: {
    marginBottom: 10,
    color: colors.ink,
    fontSize: 16,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  accountBadges: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  accountBadge: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  accountBadgeStar: {
    color: colors.white,
    fontSize: 25,
  },
  accountChart: {
    height: 90,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    padding: 14,
    borderRadius: 20,
    backgroundColor: colors.white,
  },
  accountChartBar: {
    flex: 1,
    borderRadius: 8,
  },
  demoNote: {
    marginTop: 9,
    color: colors.muted,
    fontSize: 10,
    textAlign: 'center',
    fontWeight: '700',
  },
  diagnosticHero: {
    alignItems: 'center',
    marginBottom: 16,
    padding: 20,
    borderRadius: 24,
  },
  diagnosticMascot: {
    marginBottom: 16,
  },
  diagnosticPill: {
    marginBottom: 10,
    paddingVertical: 6,
    paddingHorizontal: 16,
    overflow: 'hidden',
    borderRadius: 16,
    backgroundColor: colors.white,
    fontSize: 12,
    fontWeight: '800',
  },
  diagnosticTitle: {
    marginBottom: 8,
    color: colors.ink,
    fontSize: 26,
    textAlign: 'center',
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  diagnosticDescription: {
    maxWidth: 275,
    marginBottom: 17,
    color: colors.ink,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    fontWeight: '700',
  },
  diagnosticStars: {
    marginBottom: 18,
    fontSize: 26,
  },
  diagnosticFirstStep: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 15,
    borderRadius: 20,
    backgroundColor: colors.white,
  },
  diagnosticFirstStepIcon: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: '#FFE1C9',
  },
  diagnosticFirstStepEmoji: {
    color: colors.coral,
    fontSize: 24,
  },
  diagnosticFirstStepCopy: {
    flex: 1,
  },
  diagnosticFirstStepTitle: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  diagnosticFirstStepHint: {
    marginTop: 2,
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  diagnosticNextLevel: {
    marginTop: 5,
    color: colors.teal,
    fontSize: 10,
    fontWeight: '800',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  brandMark: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.orange,
    color: colors.white,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontSize: 20,
    fontWeight: '900',
  },
  brandName: {
    color: colors.purpleDark,
    fontSize: 18,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '900',
    letterSpacing: 2,
  },
  languageSwitch: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 14,
    backgroundColor: colors.white,
    gap: 3,
  },
  languageButton: {
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 11,
  },
  languageButtonActive: {
    backgroundColor: colors.purple,
  },
  languageText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '900',
  },
  languageTextActive: {
    color: colors.white,
  },
  heroCopy: {
    paddingHorizontal: 6,
    paddingTop: 8,
    paddingBottom: 22,
  },
  eyebrow: {
    color: colors.purple,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  heroTitle: {
    marginTop: 12,
    color: colors.ink,
    fontSize: 39,
    lineHeight: 43,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
    letterSpacing: -1,
  },
  heroAccent: {
    color: colors.purple,
  },
  heroSubtitle: {
    maxWidth: 340,
    marginTop: 13,
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '700',
  },
  levelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 22,
    backgroundColor: '#746CDB',
    shadowColor: '#5C62B6',
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  levelIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    overflow: 'hidden',
    borderColor: colors.white,
    borderWidth: 3,
    backgroundColor: colors.orange,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontSize: 25,
  },
  levelInfo: {
    flex: 1,
    gap: 3,
  },
  levelName: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '900',
  },
  levelDescription: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '700',
    opacity: 0.9,
  },
  levelTrack: {
    height: 7,
    marginTop: 5,
    overflow: 'hidden',
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  levelProgress: {
    height: '100%',
    borderRadius: 8,
    backgroundColor: '#FFD55B',
  },
  levelStar: {
    alignSelf: 'flex-start',
    fontSize: 18,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 25,
    marginBottom: 11,
  },
  sectionTitle: {
    flex: 1,
    color: colors.muted,
    fontSize: 11,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  sectionAside: {
    color: colors.purple,
    fontSize: 11,
    fontWeight: '800',
  },
  questCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 22,
    backgroundColor: colors.white,
    shadowColor: colors.purpleDark,
    shadowOpacity: 0.08,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  questIcon: {
    width: 56,
    height: 56,
    marginRight: 13,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#FFE2CF',
    textAlign: 'center',
    textAlignVertical: 'center',
    fontSize: 27,
  },
  questCopy: {
    flex: 1,
    gap: 4,
  },
  questTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '900',
  },
  questSubtitle: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  questArrow: {
    color: '#AEA2C7',
    fontSize: 31,
    lineHeight: 34,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 17,
  },
  statCard: {
    flex: 1,
    gap: 5,
    padding: 16,
    borderRadius: 20,
  },
  coralStat: {
    backgroundColor: colors.coral,
  },
  purpleStat: {
    backgroundColor: colors.purpleDark,
  },
  statValue: {
    color: colors.white,
    fontSize: 21,
    fontWeight: '900',
  },
  statLabel: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '700',
  },
  tipStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 17,
    padding: 13,
    borderRadius: 14,
    backgroundColor: '#FFF1C9',
  },
  tipIcon: {
    fontSize: 18,
  },
  tipText: {
    flex: 1,
    color: '#886C35',
    fontSize: 12,
    fontWeight: '800',
  },
  screenHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 18,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backText: {
    color: '#B7ABCD',
    fontSize: 30,
    lineHeight: 34,
  },
  headingCopy: {
    flex: 1,
  },
  eyebrowSmall: {
    marginBottom: 3,
    color: colors.purple,
    fontSize: 10,
    fontWeight: '900',
  },
  screenTitle: {
    color: colors.ink,
    fontSize: 24,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  stepCount: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '900',
  },
  progressTrack: {
    flexDirection: 'row',
    gap: 5,
    marginBottom: 17,
  },
  progressDone: {
    flex: 1,
    height: 8,
    borderRadius: 8,
    backgroundColor: colors.teal,
  },
  progressActive: {
    backgroundColor: colors.teal,
  },
  progressEmpty: {
    flex: 1,
    height: 8,
    borderRadius: 8,
    backgroundColor: colors.track,
  },
  promptCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    borderRadius: 22,
    backgroundColor: colors.white,
    shadowColor: colors.purpleDark,
    shadowOpacity: 0.08,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  imagePlaceholderCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#D5C9F0',
    backgroundColor: '#F6F1FF',
  },
  imagePlaceholderIcon: {
    fontSize: 24,
  },
  imagePlaceholderCopy: {
    flex: 1,
  },
  imagePlaceholderLabel: {
    color: colors.purpleDark,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  imagePlaceholderText: {
    marginTop: 4,
    color: colors.ink,
    fontSize: 13,
    lineHeight: 19,
  },
  promptAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    overflow: 'hidden',
    backgroundColor: '#4DB88F',
    textAlign: 'center',
    textAlignVertical: 'center',
    fontSize: 22,
  },
  promptContent: {
    flex: 1,
  },
  promptLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  promptText: {
    marginTop: 5,
    marginBottom: 11,
    color: colors.ink,
    fontSize: 15,
    lineHeight: 22,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  readingPromptText: {
    fontSize: 21,
    lineHeight: 31,
    textAlign: 'center',
  },
  questionPromptText: {
    fontSize: 23,
    lineHeight: 31,
    textAlign: 'center',
  },
  playButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
    backgroundColor: '#3DB4DC',
  },
  readingPlayButton: {
    alignSelf: 'center',
    backgroundColor: colors.white,
  },
  questionPlayButton: {
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  playButtonText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '900',
  },
  questionPlayButtonText: {
    color: colors.white,
  },
  recordZone: {
    alignItems: 'center',
    gap: 8,
    marginTop: 28,
    marginBottom: 13,
  },
  recordOrbit: {
    width: 108,
    height: 108,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 54,
    backgroundColor: '#FFE0D9',
  },
  recordButton: {
    width: 92,
    height: 92,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 7,
    borderColor: colors.white,
    borderRadius: 46,
    backgroundColor: colors.coral,
    shadowColor: colors.coral,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  recordingButton: {
    backgroundColor: '#E54C3A',
  },
  recordButtonDisabled: {
    opacity: 0.55,
  },
  recordDot: {
    width: 30,
    height: 40,
    borderRadius: 15,
    backgroundColor: colors.white,
  },
  recordStop: {
    width: 24,
    height: 24,
    borderRadius: 5,
  },
  recordInstruction: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
  },
  recordTime: {
    color: colors.coral,
    fontSize: 20,
    fontWeight: '900',
  },
  transcriptCard: {
    padding: 13,
    borderRadius: 15,
    backgroundColor: colors.white,
  },
  transcriptLabel: {
    marginBottom: 5,
    color: colors.purple,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  transcriptText: {
    color: colors.ink,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '700',
  },
  transcriptPlaceholder: {
    color: colors.muted,
  },
  hint: {
    marginTop: 9,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
    fontWeight: '700',
  },
  errorMessage: {
    marginTop: 10,
    color: '#AD3F32',
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '800',
  },
  nextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 19,
  },
  primaryButton: {
    minHeight: 58,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    borderRadius: 26,
    backgroundColor: colors.teal,
    shadowColor: '#164E3A',
    shadowOpacity: 0.18,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  primaryButtonCoral: {
    backgroundColor: colors.coral,
    shadowColor: '#D9543F',
  },
  primaryButtonInk: {
    backgroundColor: colors.ink,
    shadowColor: '#22181F',
  },
  primaryButtonFullWidth: {
    width: '100%',
  },
  primaryButtonDisabled: {
    backgroundColor: '#D6D1CA',
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 18,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  primaryButtonTextDisabled: {
    color: '#9E9890',
  },
  pressed: {
    opacity: 0.82,
  },
  bottomNav: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 0,
    minHeight: 86,
    paddingTop: 12,
    paddingHorizontal: 12,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.white,
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -3 },
    elevation: 5,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  navIcon: {
    fontSize: 22,
    opacity: 0.65,
  },
  navIconActive: {
    opacity: 1,
  },
  navLabel: {
    color: '#B6B0C4',
    fontSize: 10,
    fontWeight: '900',
  },
  navLabelActive: {
    color: colors.coral,
  },
  resultsTitle: {
    marginTop: 5,
    color: colors.ink,
    fontSize: 27,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  exerciseResultHero: {
    alignItems: 'center',
    gap: 7,
    marginBottom: 16,
    padding: 18,
    borderRadius: 24,
    backgroundColor: '#DDF5EF',
  },
  exerciseResultEyebrow: {
    marginTop: 8,
    color: colors.purple,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  exerciseResultTitle: {
    color: colors.ink,
    fontSize: 24,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
    textAlign: 'center',
  },
  exerciseResultPrompt: {
    color: colors.ink,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '800',
    textAlign: 'center',
  },
  exerciseResultCard: {
    gap: 9,
    padding: 17,
    borderRadius: 21,
    backgroundColor: colors.white,
  },
  resultMetricLabel: {
    color: colors.purple,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  resultMetricValue: {
    color: colors.ink,
    fontSize: 30,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  resultTranscriptBlock: {
    gap: 7,
    marginTop: 8,
    padding: 12,
    borderRadius: 14,
    backgroundColor: colors.cream,
  },
  resultTranscript: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
  },
  questCompleteHero: {
    alignItems: 'center',
    gap: 5,
    marginBottom: 18,
    padding: 18,
    borderRadius: 25,
    backgroundColor: '#FFF0C9',
  },
  questCompleteLevel: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  scoreBreakdownCard: {
    gap: 9,
    padding: 12,
    borderRadius: 21,
    backgroundColor: colors.white,
  },
  scoreDisclosure: {
    overflow: 'hidden',
    borderRadius: 15,
    backgroundColor: colors.cream,
  },
  scoreDisclosureHeader: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  scoreDisclosureCopy: {
    flex: 1,
    gap: 3,
  },
  scoreDisclosureTitle: {
    color: colors.ink,
    fontSize: 14,
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  scoreDisclosureDetail: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '700',
  },
  scoreDisclosureValue: {
    color: colors.teal,
    fontSize: 16,
    fontWeight: '900',
  },
  scoreDisclosureBody: {
    gap: 10,
    paddingHorizontal: 13,
    paddingBottom: 13,
  },
  disclosureContent: {
    gap: 10,
  },
  scoreDetailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#DED7C8',
  },
  scoreDetailCopy: {
    flex: 1,
    gap: 3,
  },
  questDetailsCard: {
    gap: 9,
    marginTop: 9,
    padding: 14,
    borderRadius: 18,
    backgroundColor: colors.white,
  },
  answerDetailCard: {
    gap: 5,
    padding: 11,
    borderRadius: 13,
    backgroundColor: colors.cream,
  },
  answerDetailText: {
    color: colors.ink,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
  },
  badgeCard: {
    flexDirection: 'row',
    gap: 13,
    marginTop: 19,
    padding: 16,
    borderRadius: 21,
    backgroundColor: '#FFB04A',
  },
  badgeEmoji: {
    fontSize: 33,
  },
  badgeCopy: {
    flex: 1,
  },
  badgeName: {
    marginTop: 4,
    color: colors.purpleDark,
    fontSize: 15,
    fontWeight: '900',
  },
  badgeNote: {
    marginTop: 4,
    color: colors.purpleDark,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
  },
  scoreHero: {
    alignItems: 'center',
    marginTop: 14,
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.white,
    shadowColor: colors.purpleDark,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 1,
  },
  scoreNumber: {
    color: colors.purple,
    fontSize: 48,
    lineHeight: 54,
    fontWeight: '900',
  },
  scoreCaption: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 11,
    fontWeight: '800',
  },
  cefrBadge: {
    marginTop: 9,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: '#E2F7EE',
    color: '#258765',
    fontSize: 11,
    fontWeight: '900',
  },
  starRating: {
    marginTop: 7,
    fontSize: 20,
  },
  interactionCard: {
    gap: 13,
    padding: 14,
    borderRadius: 20,
    backgroundColor: colors.white,
  },
  interactionSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.track,
  },
  interactionNumber: {
    color: colors.purple,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '900',
  },
  interactionCaption: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '800',
  },
  interactionBand: {
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#E2F7EE',
    color: '#258765',
    fontSize: 12,
    fontWeight: '900',
  },
  interactionComponent: {
    gap: 5,
  },
  readAloudAverage: {
    color: colors.purple,
    fontSize: 24,
    fontWeight: '900',
  },
  roundResultItem: {
    gap: 4,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.track,
  },
  criteriaCard: {
    padding: 14,
    borderRadius: 20,
    backgroundColor: colors.white,
    gap: 13,
  },
  criterion: {
    gap: 5,
  },
  criterionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  criterionName: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '900',
  },
  criterionValue: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '900',
  },
  criterionTrack: {
    height: 7,
    overflow: 'hidden',
    borderRadius: 7,
    backgroundColor: colors.track,
  },
  criterionFill: {
    height: '100%',
    borderRadius: 7,
    backgroundColor: colors.teal,
  },
  criterionNote: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  answerQuote: {
    marginTop: 13,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: colors.purple,
    borderRadius: 14,
    backgroundColor: '#F3EFFF',
  },
  questionResultCard: {
    gap: 8,
    marginTop: 13,
    padding: 14,
    borderRadius: 20,
    backgroundColor: '#FFF8EC',
  },
  answerResultTitle: {
    marginBottom: 4,
    color: colors.ink,
    fontSize: 16,
    textAlign: 'center',
    fontFamily: 'Baloo2_700Bold',
    fontWeight: '700',
  },
  answerQuestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 5,
  },
  answerQuestionIcon: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#CDEFEA',
  },
  answerQuestionEmoji: {
    fontSize: 26,
  },
  answerQuestionCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.white,
  },
  answerResultPrompt: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '800',
  },
  answerResultLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '800',
  },
  answerBubble: {
    padding: 14,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 18,
    borderBottomLeftRadius: 4,
    backgroundColor: colors.teal,
  },
  answerFeedback: {
    padding: 14,
    borderRadius: 18,
    backgroundColor: colors.white,
  },
  answerFeedbackText: {
    color: colors.ink,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
  },
  answerText: {
    color: colors.white,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },
  listenAgain: {
    alignSelf: 'flex-start',
    marginTop: 9,
  },
  listenAgainText: {
    color: colors.purple,
    fontSize: 11,
    fontWeight: '900',
  },
  signalCard: {
    gap: 6,
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.white,
  },
  signalTitle: {
    marginBottom: 2,
    color: colors.ink,
    fontSize: 12,
    fontWeight: '900',
  },
  signalText: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    fontWeight: '700',
  },
  feedbackBox: {
    marginTop: 13,
    padding: 14,
    borderRadius: 17,
    backgroundColor: '#FFF1C9',
  },
  feedbackTitle: {
    marginBottom: 5,
    color: '#6F5C39',
    fontSize: 13,
    fontWeight: '900',
  },
  feedbackText: {
    color: '#6F5C39',
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
  },
  adaptiveNote: {
    marginTop: 9,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(111,92,57,0.2)',
    color: '#6F5C39',
    fontSize: 10,
    lineHeight: 15,
    fontWeight: '700',
  },
});
