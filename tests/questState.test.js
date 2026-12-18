import test from 'node:test';
import assert from 'node:assert/strict';
import { completeChapter, createQuestState, getQuestProgress } from '../src/lib/questState.js';

test('completed chapters are unique and progress is bounded by the map size', () => {
  let quest = createQuestState(['first-steps']);
  quest = completeChapter(quest, 'first-steps');
  quest = completeChapter(quest, 'the-long-road');

  assert.deepEqual(quest.completed, ['first-steps', 'the-long-road']);
  assert.deepEqual(getQuestProgress(quest, 6), { completed: 2, total: 6, percent: 33 });
});

test('an empty chapter map reports zero progress', () => {
  assert.deepEqual(getQuestProgress(createQuestState(), 0), { completed: 0, total: 0, percent: 0 });
});