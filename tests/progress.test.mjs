import assert from 'node:assert/strict';
import test from 'node:test';
import { recordSubmission } from '../src/lib/badges.ts';
import { problemOfTheDay } from '../src/lib/daily.ts';
import { addDays, dayKey, emptyProgress, levelOf, longestStreak, readProgress, statusOf, streakOf, xpOf } from '../src/lib/progress.ts';

const problems = ['Easy', 'Medium', 'Hard', 'Expert', 'Easy', 'Easy', 'Easy'].map((difficulty, i) => ({ id: i + 1, slug: 'p' + i, title: 'P' + i, difficulty, level: 1, topics: [] }));
const noon = new Date(2026, 2, 10, 12);
const submission = (verdict, date = noon) => ({ at: date.getTime(), verdict, passed: 1, total: 1, ms: 1, code: 'x' });
const copy = value => JSON.parse(JSON.stringify(value));

test('only the first accepted solve earns XP', () => {
  const failed = recordSubmission(emptyProgress, 'p1', submission('wrong'), problems);
  assert.equal(statusOf(failed.progress, 'p1'), 'attempted');
  assert.deepEqual(failed.reward, { xp: 0, levelUp: null, badges: [] });
  const solved = recordSubmission(failed.progress, 'p1', submission('accepted'), problems);
  assert.equal(solved.reward.xp, 25);
  assert.deepEqual(solved.reward.badges.map(badge => badge.id), ['first-solve', 'first-medium']);
  const again = recordSubmission(solved.progress, 'p1', submission('accepted'), problems);
  assert.deepEqual([again.reward.xp, again.reward.badges.length, xpOf(again.progress, problems)], [0, 0, 25]);
  assert.equal(again.progress.problems.p1.tries, 3);
  assert.equal(emptyProgress.problems.p1, undefined);
});

test('levels need more XP each time and level-ups are reported', () => {
  assert.deepEqual([0, 49, 50, 149, 150, 300].map(xp => levelOf(xp).level), [1, 1, 2, 2, 3, 4]);
  assert.equal(recordSubmission(emptyProgress, 'p3', submission('accepted'), problems).reward.levelUp, 2);
});

test('streaks survive an unfinished today and cross month ends', () => {
  const first = new Date(2026, 2, 2, 12);
  const activity = Object.fromEntries([0, 1, 2, 3].map(back => [dayKey(addDays(first, -back)), 1]));
  assert.equal(streakOf(activity, first), 4);
  assert.equal(streakOf(activity, addDays(first, 1)), 4);
  assert.equal(streakOf(activity, addDays(first, 2)), 0);
  assert.equal(longestStreak({ ...activity, '2026-03-20': 2 }), 4);
});

test('the daily problem is stable and visits every problem before repeating', () => {
  assert.equal(problemOfTheDay(new Date(2026, 0, 5, 1), problems).slug, problemOfTheDay(new Date(2026, 0, 5, 23), problems).slug);
  assert.equal(new Set(problems.map((_, i) => problemOfTheDay(addDays(noon, i), problems).slug)).size, problems.length);
});

test('progress survives export and import, and broken files are refused', () => {
  const { progress } = recordSubmission({ ...emptyProgress, name: 'Ada', last: 'p1' }, 'p1', submission('accepted'), problems);
  assert.deepEqual(copy(readProgress(copy(progress))), copy(progress));
  for (const broken of [null, {}, { ...progress, version: 2 }, { ...progress, activity: { day: 'x' } }, { ...progress, problems: { p1: { tries: 1, submissions: [{}] } } }]) {
    assert.equal(readProgress(broken), undefined);
  }
});
