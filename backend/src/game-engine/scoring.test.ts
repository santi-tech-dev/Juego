import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateAnswerScore } from './scoring';
import { evaluateQuestionTimer } from './timer';

test('calculateAnswerScore: acierto instantáneo da +100 base y +50 velocidad', () => {
  const res = calculateAnswerScore({
    isCorrect: true,
    timedOut: false,
    responseTimeMs: 0,
    previousStreak: 0,
  });
  assert.equal(res.pointsAwarded, 150);
  assert.equal(res.speedBonus, 50);
  assert.equal(res.streakBonus, 0);
  assert.equal(res.newStreak, 1);
});

test('calculateAnswerScore: racha de 3 otorga +100 una sola vez', () => {
  const res = calculateAnswerScore({
    isCorrect: true,
    timedOut: false,
    responseTimeMs: 30_000,
    previousStreak: 2,
  });
  assert.equal(res.speedBonus, 0);
  assert.equal(res.streakBonus, 100);
  assert.equal(res.pointsAwarded, 200);
  assert.equal(res.newStreak, 3);
});

test('calculateAnswerScore: racha de 4 no duplica bono de racha de 3', () => {
  const res = calculateAnswerScore({
    isCorrect: true,
    timedOut: false,
    responseTimeMs: 30_000,
    previousStreak: 3,
  });
  assert.equal(res.streakBonus, 0);
  assert.equal(res.pointsAwarded, 100);
  assert.equal(res.newStreak, 4);
});

test('calculateAnswerScore: racha de 5 otorga +200', () => {
  const res = calculateAnswerScore({
    isCorrect: true,
    timedOut: false,
    responseTimeMs: 15_000,
    previousStreak: 4,
  });
  assert.equal(res.speedBonus, 25);
  assert.equal(res.streakBonus, 200);
  assert.equal(res.pointsAwarded, 325);
  assert.equal(res.newStreak, 5);
});

test('calculateAnswerScore: error resta 50 y reinicia racha', () => {
  const res = calculateAnswerScore({
    isCorrect: false,
    timedOut: false,
    responseTimeMs: 3_000,
    previousStreak: 4,
  });
  assert.equal(res.pointsAwarded, -50);
  assert.equal(res.newStreak, 0);
});

test('calculateAnswerScore: tiempo agotado resta 75 y reinicia racha', () => {
  const res = calculateAnswerScore({
    isCorrect: true,
    timedOut: true,
    responseTimeMs: 30_000,
    previousStreak: 3,
  });
  assert.equal(res.pointsAwarded, -75);
  assert.equal(res.newStreak, 0);
});

test('evaluateQuestionTimer: detecta vencimiento después de 30s + gracia', () => {
  const start = new Date('2026-12-07T10:00:00.000Z');
  const within = new Date('2026-12-07T10:00:25.000Z');
  const expired = new Date('2026-12-07T10:00:32.000Z');

  const ok = evaluateQuestionTimer(start, within);
  assert.equal(ok.isExpired, false);
  assert.equal(ok.remainingSeconds, 5);

  const late = evaluateQuestionTimer(start, expired);
  assert.equal(late.isExpired, true);
  assert.equal(late.remainingSeconds, 0);
});
