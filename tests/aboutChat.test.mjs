import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aboutChatQuestions, getAboutChatSuggestions, initialAboutChatQuestion } from '../src/data/aboutChat.ts';

test('all questions have unique IDs and valid follow-up references', () => {
  const ids = new Set(aboutChatQuestions.map(({ id }) => id));
  assert.equal(ids.size, aboutChatQuestions.length);
  for (const { id, followUps } of aboutChatQuestions) {
    assert.equal(new Set(followUps).size, followUps.length, id);
    for (const followUp of followUps) assert.ok(ids.has(followUp), followUp);
  }
});

test('the opening suggestions and next branch use the configured order', () => {
  const opening = getAboutChatSuggestions([initialAboutChatQuestion]);
  assert.deepEqual(opening.map(({ id }) => id), ['strengths', 'skills']);
  assert.deepEqual(
    getAboutChatSuggestions([initialAboutChatQuestion, opening[1]]).map(({ id }) => id),
    ['ai', 'process'],
  );
});

test('every suggestion path can reach the last unread question without repeats', () => {
  function verify(history) {
    const remaining = aboutChatQuestions.length - history.length;
    const suggestions = getAboutChatSuggestions(history);
    assert.ok(suggestions.length >= Math.min(2, remaining));
    assert.ok(suggestions.length <= Math.min(3, remaining));
    assert.equal(new Set(suggestions).size, suggestions.length);
    for (const suggestion of suggestions) {
      assert.ok(!history.includes(suggestion), suggestion.id);
      verify([...history, suggestion]);
    }
  }

  verify([initialAboutChatQuestion]);
});
