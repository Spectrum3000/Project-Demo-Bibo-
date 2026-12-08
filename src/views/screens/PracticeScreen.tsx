import { useEffect, useRef } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
} from 'react-native';
import { type Difficulty, type Language } from '../../models/prompts';
import { formatTime, BiboFace, PrimaryButton, Text } from '../components';
import { type Part } from '../../viewmodels/useBiboViewModel';
import { styles, colors } from '../styles';

const diagnosticQuestionImages: Record<string, ImageSourcePropType> = {
  prototype_question_001: require('../../assets/diagnostic/diagQuestion1.png'),
  prototype_question_002: require('../../assets/diagnostic/diagQuestion2.png'),
  prototype_question_003: require('../../assets/diagnostic/diagQuestion3.png'),
};

export default function PracticeScreen({
  part,
  imageId,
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
  compactLayout,
  onBack,
  onToggleRecording,
  onPlay,
  onNext,
}: {
  part: Part;
  imageId: string;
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
  compactLayout: boolean;
  onBack: () => void;
  onToggleRecording: () => void;
  onPlay: () => void;
  onNext: () => void;
}) {
  const english = language === 'en';
  const passagePart = part === 'passage';
  const diagnosticImage = !passagePart && currentDifficulty === 0
    ? diagnosticQuestionImages[imageId]
    : undefined;
  const { width: windowWidth } = useWindowDimensions();
  const imageDimensions = diagnosticImage
    ? Image.resolveAssetSource(diagnosticImage)
    : null;
  const maxImageWidth = Math.max(1, Math.min(windowWidth, 430) - 52);
  const maxImageHeight = compactLayout ? 110 : 150;
  const sourceWidth = imageDimensions?.width ?? maxImageHeight;
  const sourceHeight = imageDimensions?.height ?? maxImageHeight;
  const imageScale = imageDimensions?.width && imageDimensions.height
    ? Math.min(
        1,
        maxImageWidth / sourceWidth,
        maxImageHeight / sourceHeight,
      )
    : 1;
  const diagnosticImageSize = diagnosticImage
    ? {
        width: sourceWidth * imageScale,
        height: sourceHeight * imageScale,
      }
    : undefined;
  const lastAutoPlayedItem = useRef<string | null>(null);
  const onPlayRef = useRef(onPlay);
  onPlayRef.current = onPlay;
  const canContinue = !isRecording && !isRecognitionStopping;

  useEffect(() => {
    const itemKey = `${part}:${imageId}`;
    if (lastAutoPlayedItem.current === itemKey) return;
    lastAutoPlayedItem.current = itemKey;
    onPlayRef.current();
  }, [imageId, part]);

  return (
    <View style={[
      styles.practiceScreen,
      !passagePart && styles.questionPracticeScreen,
      compactLayout && styles.practiceScreenCompact,
    ]}>
      <View>
        <View style={[styles.screenHeading, compactLayout && styles.practiceHeadingCompact]}>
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
                ? `DIAGNOSTIC · QUEST ${roundNumber}`
                : english
                  ? `QUEST ${roundNumber} · LEVEL ${currentLevelLabel}`
                  : `QUEST ${roundNumber} · ANTAS ${currentLevelLabel}`}
            </Text>
            <Text style={[styles.screenTitle, !passagePart && styles.questionScreenTitle]}>
              {passagePart
                ? english ? 'Read aloud' : 'Basahin nang malakas'
                : english ? 'Open-ended question' : 'Bukas na tanong'}
            </Text>
          </View>
          <Text style={[styles.stepCount, !passagePart && styles.questionEyebrow]}>
            {`${stepNumber}/${totalSteps}`}
          </Text>
        </View>

        <View style={[styles.progressTrack, compactLayout && styles.practiceProgressCompact]}>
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
      </View>

      <View style={[styles.practicePromptArea, compactLayout && styles.practicePromptAreaCompact]}>
        {diagnosticImage ? (
          <Image
            source={diagnosticImage}
            resizeMode="contain"
            accessibilityLabel={english ? 'Picture for the question' : 'Larawan para sa tanong'}
            style={[
              styles.diagnosticQuestionImage,
              compactLayout && styles.diagnosticQuestionImageCompact,
              diagnosticImageSize,
            ]}
          />
        ) : !passagePart && !imagePlaceholder ? (
          <View style={[styles.questionIllustration, compactLayout && styles.questionIllustrationCompact]}>
            <BiboFace size={compactLayout ? 62 : 76} />
          </View>
        ) : null}

        {!passagePart && !!imagePlaceholder && !diagnosticImage && (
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

        <View style={[
          styles.promptCard,
          passagePart ? styles.readingTextCard : styles.questionTextCard,
          compactLayout && styles.practicePromptCardCompact,
        ]}>
          <View style={[
            styles.promptContent,
            passagePart ? styles.readingTextContent : styles.questionPromptContent,
          ]}>
            <Text style={[
              styles.promptLabel,
              passagePart && styles.readingPromptLabel,
              !passagePart && styles.questionPromptLabel,
            ]}>
              {passagePart
                ? english ? 'READ THE STORY OUT LOUD' : 'BASAHIN NANG MALAKAS'
                : english ? 'OPEN-ENDED QUESTION' : 'BUKAS NA TANONG'}
            </Text>
            <Text style={[
              styles.promptText,
              passagePart && styles.readingPromptText,
              !passagePart && styles.questionPromptText,
              compactLayout && styles.practicePromptTextCompact,
            ]}>{promptText}</Text>
            <Pressable
              onPress={onPlay}
              style={[
                styles.playButton,
                passagePart ? styles.readingPlayButton : styles.questionPlayButton,
                compactLayout && styles.practicePlayButtonCompact,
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
      </View>

      <View style={styles.practiceControls}>
        <View style={[styles.recordZone, compactLayout && styles.recordZoneCompact]}>
          <View style={[styles.waveform, compactLayout && styles.waveformCompact]}>
            {[14, 28, 36, 20, 30, 16].map((barHeight, index) => (
              <View
                key={index}
                style={[
                  styles.waveformBar,
                  { height: compactLayout ? Math.min(barHeight, 19) : barHeight, backgroundColor: passagePart ? colors.teal : colors.white },
                ]}
              />
            ))}
          </View>
          <View style={[styles.recordOrbit, compactLayout && styles.recordOrbitCompact]}>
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
                compactLayout && styles.recordButtonCompact,
                isRecording && styles.recordingButton,
                isRecognitionStopping && styles.recordButtonDisabled,
              ]}
            >
              {isRecording ? (
                <View style={styles.recordStop} />
              ) : (
                <View style={styles.recordMicIcon}>
                  <View style={styles.recordMicArc} />
                  <View style={styles.recordMicHead} />
                  <View style={styles.recordMicStem} />
                  <View style={styles.recordMicBase} />
                </View>
              )}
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
          <Text style={[styles.recordTime, compactLayout && styles.recordTimeCompact]}>
            {formatTime(elapsedSeconds)}
          </Text>
        </View>

        <View style={styles.practiceFeedback}>
          {(transcript || recognitionUnavailable) && (
            <View style={[styles.transcriptCard, compactLayout && styles.transcriptCardCompact]}>
              <Text style={styles.transcriptLabel}>
                {english ? 'I HEARD' : 'NARINIG KO'}
              </Text>
              <ScrollView
                style={[styles.transcriptScroll, compactLayout && styles.transcriptScrollCompact]}
                nestedScrollEnabled
                showsVerticalScrollIndicator
              >
                <Text style={styles.transcriptText}>
                  {transcript || (english ? 'Speech recognition is unavailable.' : 'Hindi available ang pagkilala sa pagsasalita.')}
                </Text>
              </ScrollView>
            </View>
          )}
          <Text style={[styles.hint, !passagePart && styles.questionHint, compactLayout && styles.practiceHintCompact]}>
            {passagePart
              ? english
                ? 'The app listens for words from the story as you read.'
                : 'Nakikinig ang app sa mga salita mula sa kuwento habang nagbabasa ka.'
              : english
                ? 'Answer in your own words. There is no single required answer.'
                : 'Sumagot gamit ang sarili mong mga salita. Walang iisang tamang sagot.'}
          </Text>
          {(isPlaceholder || recognitionUnavailable) && (
            <Text style={[styles.practiceNotice, !passagePart && styles.questionHint]}>
              {recognitionUnavailable
                ? english
                  ? 'Speech recognition is unavailable. This reading score will be unavailable.'
                  : 'Hindi available ang speech recognition; walang reading score.'
                : english
                  ? 'This content is not calibrated to this level yet.'
                  : 'Hindi pa iniangkop ang nilalamang ito sa antas na ito.'}
            </Text>
          )}
          {!!message && <Text style={[styles.errorMessage, compactLayout && styles.practiceErrorCompact]}>{message}</Text>}
        </View>

        <View style={[styles.practiceNextRow, compactLayout && styles.practiceNextRowCompact]}>
          <PrimaryButton
            title={isRecognitionStopping
              ? english ? 'Finishing…' : 'Tinatapos…'
              : !transcript.trim()
              ? english ? 'Skip item' : 'Laktawan ang item'
              : isLastStep
                ? english ? 'View my result' : 'Tingnan ang resulta'
                : english ? 'Next exercise' : 'Susunod na pagsasanay'}
            disabled={!canContinue}
            fullWidth
            onPress={onNext}
          />
        </View>
      </View>
    </View>
  );
}
