import assert from 'node:assert/strict';
import test from 'node:test';
import {
  parseOpenEndedQuestion,
  parseReadingPassage,
  parseRoundTemplate,
  orderRoundItems,
  nextRoundItemIndex,
  summarizeRound,
  type RoundItem,
} from './rounds';

test('advances through all six round items before completion', () => {
  const itemCount = 6;

  assert.deepEqual(
    Array.from({ length: itemCount }, (_, index) => nextRoundItemIndex(index, itemCount)),
    [1, 2, 3, 4, 5, null],
  );
});

test('validates bilingual passage and open-ended question documents', () => {
  const passage = parseReadingPassage('passage_1', {
    active_status: true,
    difficulty: 0,
    is_placeholder: true,
    image_placeholder: {
      en: 'Insert the scene picture from page 26.',
      fil: 'Ilagay ang larawan ng eksena mula sa pahina 26.',
    },
    title: { en: 'The Seed', fil: 'Ang Binhi' },
    passage: { en: 'A seed grows.', fil: 'Lumalaki ang binhi.' },
  });
  const question = parseOpenEndedQuestion('question_1', {
    active_status: true,
    difficulty: 0,
    is_placeholder: true,
    image_placeholder: {
      en: 'Insert the scene picture from page 26.',
      fil: 'Ilagay ang larawan ng eksena mula sa pahina 26.',
    },
    prompt: { en: 'What would you grow?', fil: 'Ano ang itatanim mo?' },
    hints: { en: 'A plant, or another idea.', fil: 'Halaman o ibang ideya.' },
  });

  assert.equal(passage.passage.en, 'A seed grows.');
  assert.equal(passage.is_placeholder, true);
  assert.equal(passage.image_placeholder?.fil, 'Ilagay ang larawan ng eksena mula sa pahina 26.');
  assert.equal(question.hints?.fil, 'Halaman o ibang ideya.');
  assert.equal(question.image_placeholder?.en, 'Insert the scene picture from page 26.');
  assert.equal(question.answerKeywords, undefined);
});

test('accepts A2 difficulty 3 for placeholder rounds', () => {
  const template = parseRoundTemplate('a2-template', {
    difficulty: 3,
    passageIds: ['passage_1', 'passage_2', 'passage_3'],
    questionIds: ['question_1', 'question_2', 'question_3'],
    itemOrder: [
      { kind: 'openEndedQuestion', id: 'question_1' },
      { kind: 'readingPassage', id: 'passage_1' },
      { kind: 'openEndedQuestion', id: 'question_2' },
      { kind: 'readingPassage', id: 'passage_2' },
      { kind: 'openEndedQuestion', id: 'question_3' },
      { kind: 'readingPassage', id: 'passage_3' },
    ],
  });

  assert.equal(template.difficulty, 3);
  assert.equal(template.itemOrder?.[0].kind, 'openEndedQuestion');
});

test('orders loaded passage and question documents using the template item order', () => {
  const template = parseRoundTemplate('ordered-template', {
    difficulty: 1,
    passageIds: ['passage_1', 'passage_2', 'passage_3'],
    questionIds: ['question_1', 'question_2', 'question_3'],
    itemOrder: [
      { kind: 'openEndedQuestion', id: 'question_1' },
      { kind: 'readingPassage', id: 'passage_1' },
      { kind: 'openEndedQuestion', id: 'question_2' },
      { kind: 'readingPassage', id: 'passage_2' },
      { kind: 'openEndedQuestion', id: 'question_3' },
      { kind: 'readingPassage', id: 'passage_3' },
    ],
  });
  const items: RoundItem[] = [
    ...['passage_1', 'passage_2', 'passage_3'].map((id) => ({
      kind: 'readingPassage' as const,
      content: {
        id,
        active_status: true as const,
        difficulty: 1 as const,
        title: { en: 'Title', fil: 'Pamagat' },
        passage: { en: 'Text', fil: 'Teksto' },
      },
    })),
    ...Array.from({ length: 3 }, (_, index) => ({
      kind: 'openEndedQuestion' as const,
      content: {
        id: `question_${index + 1}`,
        active_status: true as const,
        difficulty: 1 as const,
        prompt: { en: 'Question?', fil: 'Tanong?' },
      },
    })),
  ];

  assert.deepEqual(
    orderRoundItems(template, items).map((item) => `${item.kind}:${item.content.id}`),
    template.itemOrder?.map((item) => `${item.kind}:${item.id}`),
  );
});

test('rejects round templates that do not contain exactly three unique passages and questions', () => {
  assert.throws(
    () => parseRoundTemplate('small-template', {
      difficulty: 1,
      passageIds: ['passage_1', 'passage_2'],
      questionIds: Array.from({ length: 7 }, (_, index) => `question_${index + 1}`),
    }),
    /three unique passage IDs/u,
  );
  assert.throws(
    () => parseRoundTemplate('duplicate-template', {
      difficulty: 1,
      passageIds: ['passage_1', 'passage_2', 'passage_3'],
      questionIds: ['question_1', 'question_2', 'question_2'],
    }),
    /three unique question IDs/u,
  );
  assert.throws(
    () => parseRoundTemplate('too-many-questions', {
      difficulty: 1,
      passageIds: ['passage_1', 'passage_2', 'passage_3'],
      questionIds: ['question_1', 'question_2', 'question_3', 'question_4'],
    }),
    /three unique question IDs/u,
  );
  assert.throws(
    () => parseRoundTemplate('invalid-order-template', {
      difficulty: 1,
      passageIds: ['passage_1', 'passage_2', 'passage_3'],
      questionIds: ['question_1', 'question_2', 'question_3'],
      itemOrder: [
        { kind: 'readingPassage', id: 'passage_1' },
        { kind: 'readingPassage', id: 'passage_1' },
        { kind: 'openEndedQuestion', id: 'question_1' },
        { kind: 'openEndedQuestion', id: 'question_2' },
        { kind: 'openEndedQuestion', id: 'question_3' },
        { kind: 'readingPassage', id: 'passage_2' },
      ],
    }),
    /itemOrder must reference each configured item once/u,
  );
});

test('summarizes each round score separately and excludes unavailable read-aloud scores', () => {
  const summary = summarizeRound(
    1,
    'template_0',
    0,
    [
      {
        kind: 'readingPassage',
        id: 'passage_1',
        label: { en: 'The Seed', fil: 'Ang Binhi' },
        transcript: 'A seed grows.',
        durationSeconds: 8,
        readAloudMatch: {
          score: 0.8,
          editErrors: 1,
          referenceWords: 5,
          status: 'scored',
        },
      },
      {
        kind: 'readingPassage',
        id: 'passage_2',
        label: { en: 'The Bird', fil: 'Ang Ibon' },
        transcript: '',
        durationSeconds: 0,
        readAloudMatch: {
          score: null,
          editErrors: 0,
          referenceWords: 5,
          status: 'unavailable',
        },
      },
      {
        kind: 'openEndedQuestion',
        id: 'question_1',
        label: { en: 'What would you grow?', fil: 'Ano ang itatanim mo?' },
        transcript: 'I would grow a plant.',
        durationSeconds: 4,
        vocabulary: {
          keyword_score: 0.5,
          ttr_score: 0.6,
          vocab_score: 0.54,
          band: 'A1',
        },
        interaction: {
          responsiveness_score: 1,
          participation_score: 1,
          relevance_score: 0,
          interaction_score: 0.7,
          band: 'A2',
        },
      },
    ],
  );

  assert.equal(summary.readAloudAverage, 0.8);
  assert.equal(summary.vocabularyAverage?.vocab_score, 0.54);
  assert.equal(summary.interactionAverage?.interaction_score, 0.7);
  assert.equal(summary.items.length, 3);
});

test('leaves score types unavailable when no scoring guidance or ASR result exists', () => {
  const summary = summarizeRound(
    1,
    'template_0',
    0,
    [{
      kind: 'readingPassage',
      id: 'passage_1',
      label: { en: 'The Seed', fil: 'Ang Binhi' },
      transcript: '',
      durationSeconds: 0,
      readAloudMatch: {
        score: null,
        editErrors: 0,
        referenceWords: 4,
        status: 'unavailable',
      },
    }],
  );

  assert.equal(summary.readAloudAverage, null);
  assert.equal(summary.vocabularyAverage, null);
  assert.equal(summary.interactionAverage, null);
});
