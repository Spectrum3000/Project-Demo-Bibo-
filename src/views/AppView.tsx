import React from 'react';
import {
  Animated,
  Easing,
  ScrollView,
  StatusBar,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavButton } from './components';
import { styles } from './styles';
import { useBiboViewModel } from '../viewmodels/useBiboViewModel';
import WelcomeScreen from './screens/WelcomeScreen';
import ExercisesScreen from './screens/ExercisesScreen';
import AccountScreen from './screens/AccountScreen';
import HomeScreen from './screens/HomeScreen';
import PracticeScreen from './screens/PracticeScreen';
import ExerciseResultScreen from './screens/ExerciseResultScreen';
import ResultsScreen from './screens/ResultsScreen';

function BiboApp() {
  const vm = useBiboViewModel();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const showBottomNavigation = ['home', 'exercises', 'account'].includes(vm.screen);
  const fixedPracticeScreen = vm.screen === 'passage' || vm.screen === 'question';
  const routedScreen = (
    <>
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
          imageId={vm.currentItem.content.id}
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
          compactLayout={height < 760}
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
          onNext={vm.goHome}
        />
      )}
    </>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.app}>
        {fixedPracticeScreen ? (
          <View style={[styles.fixedPracticeContent, { paddingBottom: Math.max(insets.bottom, 8) }]}>
            <ScreenTransition screen={vm.screen}>{routedScreen}</ScreenTransition>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={[
              styles.content,
              vm.screen === 'welcome' && styles.welcomeContent,
            ]}
            showsVerticalScrollIndicator={false}
          >
            <ScreenTransition screen={vm.screen}>{routedScreen}</ScreenTransition>
          </ScrollView>
        )}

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

function ScreenTransition({
  screen,
  children,
}: {
  screen: string;
  children: React.ReactNode;
}) {
  const progress = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: 210,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [progress, screen]);

  return (
    <Animated.View
      style={[
        styles.screenTransition,
        {
          opacity: progress,
          transform: [{
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [7, 0],
            }),
          }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export default function AppView() {
  return <BiboApp />;
}
