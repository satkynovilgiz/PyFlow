import assert from 'node:assert/strict';
import test from 'node:test';
import { first } from '../content/course.ts';
import { rest } from '../content/lessons.ts';
import { extraNotes, noteCards } from '../content/note-cards.ts';
import { runPython } from './python.mjs';

const pages = new Set([first, ...rest].map(lesson => lesson.id).concat(extraNotes.map(note => note.id)));

test('every note page exists and extra pages have cards', () => {
  for (const id of Object.keys(noteCards)) assert(pages.has(id), 'unknown note page ' + id);
  for (const note of extraNotes) assert(noteCards[note.id]?.length >= 3, note.id + ' needs cards');
});

for (const [id, cards] of Object.entries(noteCards)) {
  test(`${id} cards print exactly what the notebook shows`, () => {
    assert(cards.length >= 3, 'at least three cards');
    for (const card of cards) {
      for (const text of [card.title, card.note]) {
        assert(text.en.trim());
        assert.match(text.ru, /[а-яё]/i);
      }
      const run = runPython(card.code);
      assert.equal(run.status, 0, run.stderr);
      assert.equal(run.stdout.replace(/\n$/, ''), card.output, card.title.en);
    }
  });
}
