import { useEffect, useMemo, useRef, useState } from 'react';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import {
  difficultyLabels,
  type Difficulty,
  type Language,
} from '../models/prompts';
import {
  nextRoundItemIndex,
  summarizeRound,
  type RoundDefinition,
  type RoundItem,
  type RoundItemResult,
  type RoundSummary,
  type RoundTemplate,
} from '../models/rounds';
import {
  computeInteractionScore,
  computeReadAloudMatchScore,
  computeVocabularyScore,
  diagnosticPlacementForBand,
  updateDifficulty,
  type TargetLanguage,
} from '../models/scoring';
import { loadRound, loadRoundTemplates } from '../services/exercises';

type RecognitionResultEvent = {
  isFinal: boolean;
  results: Array<{ transcript: string }>;
};

type RecognitionErrorEvent = {
  error?: string;
  message?: string;
};

type SpeechRecognitionModule = {
  isRecognitionAvailable: () => boolean;
  requestPermissionsAsync: () => Promise<{ granted: boolean }>;
  getSpeechRecognitionServices: () => string[];
  getSupportedLocales: (options: {
    androidRecognitionServicePackage?: string;
  }) => Promise<{ locales: string[]; installedLocales: string[] }>;
  start: (options: Record<string, unknown>) => void;
  stop: () => void;
};

type SpeechRecognitionEventName = 'result' | 'error' | 'end';
type SpeechRecognitionEventListener = (
  event: RecognitionResultEvent | RecognitionErrorEvent | undefined,
) => void;

export type Screen =
  | 'welcome'
  | 'home'
  | 'exercises'
  | 'account'
  | 'passage'
  | 'question'
  | 'itemResults'
  | 'results';
export type Part = 'passage' | 'question';

let ExpoSpeechRecognitionModule: SpeechRecognitionModule | null = null;
let nativeUseSpeechRecognitionEvent: (
  eventName: SpeechRecognitionEventName,
  listener: SpeechRecognitionEventListener,
) => void = () => undefined;

try {
  const speechRecognition = require('expo-speech-recognition') as {
    ExpoSpeechRecognitionModule: SpeechRecognitionModule;
    useSpeechRecognitionEvent: (
      eventName: SpeechRecognitionEventName,
      listener: SpeechRecognitionEventListener,
    ) => void;
  };
  ExpoSpeechRecognitionModule = speechRecognition.ExpoSpeechRecognitionModule;
  nativeUseSpeechRecognitionEvent = speechRecognition.useSpeechRecognitionEvent;
} catch {
  // Expo Go does not include this native module.
}

function partForItem(item: RoundItem): Part {
  return item.kind === 'readingPassage' ? 'passage' : 'question';
}

type RecognitionLocale = {
  requested: string;
  languageCodes: string[];
};

const recognitionLocales: RecognitionLocale[] = [
  { requested: 'en-PH', languageCodes: ['en'] },
  { requested: 'fil-PH', languageCodes: ['fil', 'tl'] },
];

function localeForLanguage(locales: string[], language: RecognitionLocale): string | undefined {
  const normalize = (locale: string) => locale.replace(/_/g, '-').toLowerCase();
  const matchingLocales = locales.filter((locale) => (
    language.languageCodes.includes(normalize(locale).split('-')[0])
  ));
  return matchingLocales.find((locale) => (
    normalize(locale) === normalize(language.requested)
  )) ?? matchingLocales[0];
}

function appendTranscript(base: string, addition: string): string {
  return [base.trim(), addition.trim()].filter(Boolean).join(' ');
}

export function useBiboViewModel() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [language, setLanguage] = useState<Language>('en');
  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [nextDifficulty, setNextDifficulty] = useState<Difficulty>(0);
  const [recentRoundScores, setRecentRoundScores] = useState<number[]>([]);
  const [rollingAverage, setRollingAverage] = useState(0);
  const [roundNumber, setRoundNumber] = useState(0);
  const [round, setRound] = useState<RoundDefinition | null>(null);
  const [roundTemplates, setRoundTemplates] = useState<RoundTemplate[]>([]);
  const [itemIndex, setItemIndex] = useState(0);
  const [itemResults, setItemResults] = useState<RoundItemResult[]>([]);
  const [currentItemResult, setCurrentItemResult] = useState<RoundItemResult | null>(null);
  const [roundSummary, setRoundSummary] = useState<RoundSummary | null>(null);
  const [completedRoundSummaries, setCompletedRoundSummaries] = useState<RoundSummary[]>([]);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [currentDuration, setCurrentDuration] = useState(0);
  const [recognitionUnavailable, setRecognitionUnavailable] = useState(false);
  const [isLoadingRound, setIsLoadingRound] = useState(false);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isRecognitionStopping, setIsRecognitionStopping] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [message, setMessage] = useState('');
  const activePart = useRef<Part | null>(null);
  const startedAt = useRef(0);
  const durationBase = useRef(0);
  const currentTranscriptRef = useRef('');
  const transcriptBase = useRef('');
  const finishedItemKey = useRef<string | null>(null);
  const continuedItemKey = useRef<string | null>(null);

  const currentItem = round?.items[itemIndex] ?? null;
  const currentPart = currentItem ? partForItem(currentItem) : null;
  const currentPrompt = currentItem
    ? currentItem.kind === 'readingPassage'
      ? currentItem.content.passage[language]
      : currentItem.content.prompt[language]
    : '';
  const currentImagePlaceholder = currentItem?.content.image_placeholder?.[language] ?? '';

  useEffect(() => {
    if (!isRecording) return undefined;
    const timer = setInterval(() => {
      setCurrentDuration(durationBase.current + (Date.now() - startedAt.current) / 1000);
    }, 250);
    return () => clearInterval(timer);
  }, [isRecording]);

  nativeUseSpeechRecognitionEvent('result', (event) => {
    if (!event || !('results' in event) || !activePart.current) return;
    const recognizedText = event.results.map((result) => result.transcript).join(' ').trim();
    const transcript = appendTranscript(transcriptBase.current, recognizedText);
    if (event.isFinal) transcriptBase.current = transcript;
    currentTranscriptRef.current = transcript;
    setCurrentTranscript(transcript);
    if (recognizedText) setMessage('');
  });

  nativeUseSpeechRecognitionEvent('error', (event) => {
    if (!event || !('error' in event)) return;
    if (startedAt.current !== 0) {
      const duration = durationBase.current + (Date.now() - startedAt.current) / 1000;
      durationBase.current = duration;
      setCurrentDuration(duration);
    }
    startedAt.current = 0;
    activePart.current = null;
    setIsRecording(false);
    setIsRecognitionStopping(false);
    if (event.error !== 'no-speech') setRecognitionUnavailable(true);
    if (event.error === 'language-not-supported') {
      setMessage('This device does not support speech recognition for the selected language.');
    } else if (event.error === 'not-allowed') {
      setMessage('Allow microphone and speech recognition access in device settings.');
    } else if (event.error === 'no-speech') {
      setMessage('No speech was detected. You can try again or skip this item.');
    } else {
      setMessage(event.message || 'Speech recognition stopped. Please try again or skip this item.');
    }
  });

  nativeUseSpeechRecognitionEvent('end', () => {
    if (startedAt.current !== 0) {
      const duration = durationBase.current + (Date.now() - startedAt.current) / 1000;
      durationBase.current = duration;
      setCurrentDuration(duration);
    }
    startedAt.current = 0;
    activePart.current = null;
    setIsRecording(false);
    setIsRecognitionStopping(false);
  });

  async function startRound(template?: RoundTemplate) {
    if (isLoadingRound) return;
    if (isRecording || isRecognitionStopping) {
      setMessage('Wait for speech recognition to stop before starting a new quest.');
      return;
    }
    Speech.stop();
    setIsSpeaking(false);
    setMessage('');
    finishedItemKey.current = null;
    continuedItemKey.current = null;
    setIsLoadingRound(true);
    const roundDifficulty = template?.difficulty ?? difficulty;
    setScreen(template ? 'exercises' : 'home');
    try {
      const loadedRound = await loadRound(roundDifficulty, template?.id);
      if (roundDifficulty !== difficulty) {
        setRecentRoundScores([]);
        setRollingAverage(0);
      }
      setDifficulty(roundDifficulty);
      setRound(loadedRound);
      setItemIndex(0);
      setItemResults([]);
      setCurrentItemResult(null);
      setRoundSummary(null);
      currentTranscriptRef.current = '';
      transcriptBase.current = '';
      setCurrentTranscript('');
      durationBase.current = 0;
      setCurrentDuration(0);
      setRecognitionUnavailable(false);
      setRoundNumber((current) => current + 1);
      setScreen(partForItem(loadedRound.items[0]) === 'passage' ? 'passage' : 'question');
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Unknown Firestore error.';
      setMessage(`Could not load a quest: ${detail}`);
    } finally {
      setIsLoadingRound(false);
    }
  }

  async function openExercises() {
    setScreen('exercises');
    setMessage('');
    if (roundTemplates.length > 0 || isLoadingTemplates) return;

    setIsLoadingTemplates(true);
    try {
      setRoundTemplates(await loadRoundTemplates());
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Unknown Firestore error.';
      setMessage(`Could not load exercises: ${detail}`);
    } finally {
      setIsLoadingTemplates(false);
    }
  }

  async function startRecording(part: Part) {
    Speech.stop();
    setIsSpeaking(false);
    setMessage('');
    try {
      if (!ExpoSpeechRecognitionModule || !ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
        setRecognitionUnavailable(true);
        setMessage('Speech recognition requires a BIBO development build, not Expo Go.');
        return;
      }
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        setRecognitionUnavailable(true);
        setMessage('Allow microphone and speech recognition access to begin.');
        return;
      }
      const recognitionOptions: Record<string, unknown> = {
        lang: language === 'en' ? 'en-PH' : 'fil-PH',
        interimResults: true,
        continuous: true,
        maxAlternatives: 1,
        addsPunctuation: true,
        contextualStrings: ['um', 'umm', 'uh', 'uhm', 'hmm', 'ano', 'kasi', 'like', 'then', 'but', 'because', 'tapos', 'pero', 'kaya'],
      };
      let recognitionNotice = '';
      if (Platform.OS === 'android') {
        if (Number(Platform.Version) < 34) {
          recognitionNotice = 'Bilingual recognition needs Android 14 or newer; recognizing the selected language only.';
        } else {
          const recognitionService = 'com.google.android.as';
          try {
            const services = ExpoSpeechRecognitionModule.getSpeechRecognitionServices();
            if (!services.includes(recognitionService)) {
              recognitionNotice = 'Google on-device speech recognition is unavailable; recognizing the selected language only.';
            } else {
              const { locales, installedLocales } =
                await ExpoSpeechRecognitionModule.getSupportedLocales({
                  androidRecognitionServicePackage: recognitionService,
                });
              const supportedLocales = recognitionLocales.map((locale) => (
                localeForLanguage(locales, locale)
              ));
              const installedRecognitionLocales = recognitionLocales.map((locale) => (
                localeForLanguage(installedLocales, locale)
              ));
              const selectedLocaleIndex = language === 'en' ? 0 : 1;
              recognitionOptions.lang = installedRecognitionLocales[selectedLocaleIndex]
                ?? supportedLocales[selectedLocaleIndex]
                ?? recognitionOptions.lang;
              if (supportedLocales.some((locale) => !locale)) {
                recognitionNotice = 'This device does not support both English (Philippines) and Filipino for Google on-device recognition; recognizing the selected language only.';
              } else if (installedRecognitionLocales.some((locale) => !locale)) {
                recognitionNotice = 'Download the English (Philippines) and Filipino speech models for Google on-device recognition; recognizing the selected language only.';
              } else {
                const requiredLocales = installedRecognitionLocales.filter(
                  (locale): locale is string => locale !== undefined,
                );
                recognitionOptions.androidRecognitionServicePackage = recognitionService;
                recognitionOptions.requiresOnDeviceRecognition = true;
                recognitionOptions.androidIntentOptions = {
                  EXTRA_ENABLE_LANGUAGE_DETECTION: true,
                  EXTRA_ENABLE_LANGUAGE_SWITCH: 'balanced',
                  EXTRA_LANGUAGE_DETECTION_ALLOWED_LANGUAGES: requiredLocales,
                  EXTRA_LANGUAGE_SWITCH_ALLOWED_LANGUAGES: requiredLocales,
                };
              }
            }
          } catch (error) {
            const detail = error instanceof Error ? error.message : 'Unknown support-check error.';
            recognitionNotice = `Could not verify bilingual speech support (${detail}); recognizing the selected language only.`;
          }
        }
      } else {
        recognitionNotice = 'Bilingual speech switching is currently supported only on compatible Android devices; recognizing the selected language only.';
      }
      if (recognitionNotice) setMessage(recognitionNotice);
      activePart.current = part;
      startedAt.current = Date.now();
      durationBase.current = currentDuration;
      transcriptBase.current = currentTranscriptRef.current;
      setRecognitionUnavailable(false);
      setIsRecognitionStopping(false);
      setIsRecording(true);
      ExpoSpeechRecognitionModule.start(recognitionOptions);
    } catch {
      activePart.current = null;
      startedAt.current = 0;
      setRecognitionUnavailable(true);
      setIsRecording(false);
      setIsRecognitionStopping(false);
      setMessage('Could not start speech recognition. Please try again.');
    }
  }

  function stopRecording() {
    if (!isRecording) return;
    const duration = durationBase.current + (Date.now() - startedAt.current) / 1000;
    durationBase.current = duration;
    setCurrentDuration(duration);
    setIsRecording(false);
    setIsRecognitionStopping(true);
    startedAt.current = 0;
    try {
      ExpoSpeechRecognitionModule?.stop();
    } catch {
      activePart.current = null;
      setIsRecognitionStopping(false);
      setMessage('Speech recognition could not be stopped cleanly.');
    }
  }

  function toggleRecording(part: Part) {
    if (isRecording) stopRecording();
    else if (!isRecognitionStopping) void startRecording(part);
  }

  function playText(text: string) {
    if (isRecording) stopRecording();
    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
      return;
    }
    Speech.speak(text, {
      language: language === 'en' ? 'en-PH' : 'fil-PH',
      rate: 0.9,
      onDone: () => setIsSpeaking(false),
      onStopped: () => setIsSpeaking(false),
      onError: () => {
        setIsSpeaking(false);
        setMessage('Voice playback is not available on this device.');
      },
    });
    setIsSpeaking(true);
  }

  function finishCurrentItem() {
    if (!round || !currentItem || isRecording || isRecognitionStopping || screen === 'itemResults') return;
    Speech.stop();
    setIsSpeaking(false);
    const itemKey = `${round.id}:${itemIndex}`;
    if (finishedItemKey.current === itemKey) return;
    finishedItemKey.current = itemKey;
    const result: RoundItemResult = {
      kind: currentItem.kind,
      id: currentItem.content.id,
      label: currentItem.kind === 'readingPassage'
        ? currentItem.content.title
        : currentItem.content.prompt,
      transcript: currentTranscript,
      durationSeconds: currentDuration,
    };

    if (currentItem.kind === 'readingPassage') {
      result.readAloudMatch = computeReadAloudMatchScore(
        recognitionUnavailable ? null : currentTranscript,
        currentItem.content.passage[language],
      );
    } else {
      const targetLanguage: TargetLanguage = language === 'en' ? 'english' : 'filipino';
      const answerKeywords = currentItem.content.answerKeywords?.[language] ?? [];
      const relevanceKeywords = currentItem.content.relevanceKeywords?.[language]
        ?? currentItem.content.answerKeywords?.[language]
        ?? [];
      if (answerKeywords.length > 0) {
        result.vocabulary = computeVocabularyScore(
          currentTranscript,
          answerKeywords,
          targetLanguage,
          {
            english: [
              currentItem.content.prompt.en,
              currentItem.content.hints?.en ?? '',
              ...(currentItem.content.answerKeywords?.en ?? []),
            ],
            filipino: [
              currentItem.content.prompt.fil,
              currentItem.content.hints?.fil ?? '',
              ...(currentItem.content.answerKeywords?.fil ?? []),
            ],
          },
        );
      }
      if (relevanceKeywords.length > 0) {
        result.interaction = computeInteractionScore([currentTranscript], relevanceKeywords, 1);
      }
    }

    const updatedResults = [...itemResults, result];
    setItemResults(updatedResults);
    setCurrentItemResult(result);
    setMessage('');
    setScreen('itemResults');
  }

  function continueAfterItemResult() {
    if (!round || !currentItemResult || isRecording || isRecognitionStopping) return;
    const itemKey = `${round.id}:${itemIndex}`;
    if (continuedItemKey.current === itemKey) return;
    continuedItemKey.current = itemKey;
    const nextIndex = nextRoundItemIndex(itemIndex, round.items.length);
    if (nextIndex !== null) {
      const nextItem = round.items[nextIndex];
      setItemIndex(nextIndex);
      setCurrentItemResult(null);
      currentTranscriptRef.current = '';
      transcriptBase.current = '';
      setCurrentTranscript('');
      durationBase.current = 0;
      setCurrentDuration(0);
      setRecognitionUnavailable(false);
      setScreen(partForItem(nextItem) === 'passage' ? 'passage' : 'question');
      return;
    }

    const summary = summarizeRound(
      roundNumber,
      round.id,
      round.difficulty,
      itemResults,
    );
    setRoundSummary(summary);
    setCompletedRoundSummaries((completed) => [...completed, summary]);
    if (summary.vocabularyAverage && round.difficulty === 0) {
      const placement = diagnosticPlacementForBand(summary.vocabularyAverage.band);
      setRecentRoundScores([]);
      setNextDifficulty(placement);
      setRollingAverage(summary.vocabularyAverage.vocab_score * 100);
      setDifficulty(placement);
    } else if (summary.vocabularyAverage) {
      const updatedRoundScores = [
        ...recentRoundScores,
        summary.vocabularyAverage.vocab_score * 100,
      ].slice(-3);
      const adaptation = updateDifficulty(round.difficulty, updatedRoundScores);
      setRecentRoundScores(updatedRoundScores);
      setNextDifficulty(adaptation.next);
      setRollingAverage(adaptation.rollingAverage);
      setDifficulty(adaptation.next);
    } else {
      setNextDifficulty(round.difficulty);
      setRollingAverage(updateDifficulty(round.difficulty, recentRoundScores).rollingAverage);
    }
    setScreen('results');

    const stars = summary.vocabularyAverage
      ? Math.max(1, Math.ceil(summary.vocabularyAverage.vocab_score * 100 / 20))
      : null;
    const feedback = stars === null
      ? language === 'en' ? 'Quest complete!' : 'Tapos na ang quest!'
      : language === 'en'
        ? `Quest complete! You earned ${stars} ${stars === 1 ? 'star' : 'stars'}.`
        : `Tapos na ang quest! Nakakuha ka ng ${stars} na bituin.`;
    Speech.speak(feedback, {
      language: language === 'en' ? 'en-PH' : 'fil-PH',
      onDone: () => setIsSpeaking(false),
      onStopped: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
    setIsSpeaking(true);
  }

  function resumeCurrentItem() {
    if (!currentItem) return;
    setScreen(partForItem(currentItem) === 'passage' ? 'passage' : 'question');
  }

  const localizedDifficulty = (level: Difficulty) =>
    difficultyLabels[level][language];

  const adaptiveHint = useMemo(() => {
    const completedDifficulty = roundSummary?.difficulty ?? difficulty;
    if (roundSummary?.difficulty === 0) {
      if (!roundSummary.vocabularyAverage) {
        return language === 'en'
          ? 'Diagnostic complete, but a level could not be assigned because no vocabulary score was available.'
          : 'Tapos na ang diagnostic, pero walang maitakdang antas dahil walang marka sa bokabularyo.';
      }
      const placement = difficultyLabels[nextDifficulty][language];
      return language === 'en'
        ? `Your diagnostic places you at ${placement}. Your next quest will use this level.`
        : `Itinalaga ka ng diagnostic sa antas na ${placement}. Gagamitin ang antas na ito sa susunod na quest.`;
    }
    if (nextDifficulty > completedDifficulty) {
      return language === 'en'
        ? `Your recent vocabulary results earned a level-up to ${difficultyLabels[nextDifficulty].en}.`
        : `Umakyat ka sa antas na ${difficultyLabels[nextDifficulty].fil} dahil sa iyong mga resulta sa bokabularyo.`;
    }
    if (nextDifficulty < completedDifficulty) {
      return language === 'en'
        ? `Your next quest moves to ${difficultyLabels[nextDifficulty].en} for more support.`
        : `Lilipat sa ${difficultyLabels[nextDifficulty].fil} ang susunod na quest para sa dagdag na gabay.`;
    }
    return language === 'en'
      ? `Keep practicing at ${difficultyLabels[nextDifficulty].en}.`
      : `Magpatuloy sa pagsasanay sa antas na ${difficultyLabels[nextDifficulty].fil}.`;
  }, [difficulty, language, nextDifficulty, roundSummary]);

  function goHome() {
    if (isRecording) stopRecording();
    Speech.stop();
    setIsSpeaking(false);
    setScreen('home');
  }

  function changeLanguage(next: Language) {
    if (next === language) return;
    if (isRecording) stopRecording();
    Speech.stop();
    setIsSpeaking(false);
    setLanguage(next);
    if (screen === 'passage' || screen === 'question') {
      activePart.current = null;
      currentTranscriptRef.current = '';
      transcriptBase.current = '';
      setCurrentTranscript('');
      durationBase.current = 0;
      setCurrentDuration(0);
      setRecognitionUnavailable(false);
      setMessage('');
      if (currentItem) {
        setScreen(partForItem(currentItem) === 'passage' ? 'passage' : 'question');
      }
    }
  }

  return {
    screen,
    setScreen,
    language,
    difficulty,
    nextDifficulty,
    rollingAverage,
    roundNumber,
    round,
    currentItem,
    currentPart,
    currentPrompt,
    currentImagePlaceholder,
    currentTranscript,
    currentDuration,
    recognitionUnavailable,
    itemIndex,
    itemResults,
    currentItemResult,
    roundSummary,
    completedRoundSummaries,
    isLoadingRound,
    isRecording,
    isRecognitionStopping,
    isSpeaking,
    message,
    setMessage,
    adaptiveHint,
    localizedDifficulty,
    roundTemplates,
    isLoadingTemplates,
    startRound,
    openExercises,
    finishCurrentItem,
    continueAfterItemResult,
    toggleRecording,
    playText,
    resumeCurrentItem,
    goHome,
    changeLanguage,
  };
}
