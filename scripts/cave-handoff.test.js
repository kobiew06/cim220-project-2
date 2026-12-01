import test from 'node:test';
import assert from 'node:assert/strict';
import { caveSwipeSkipsReveal, desktopWheelStartsCave } from '../src/page/cave-handoff.js';

const sample = { scroll: 850, target: 850, deltaY: 90, velocity: 0, isRelease: false, length: 1650 };

test('a fast down-swipe cannot jump past the title reveal', () => {
  assert.equal(caveSwipeSkipsReveal({ ...sample, deltaY: 650 }), true);
  assert.equal(caveSwipeSkipsReveal(sample), false);
  assert.equal(caveSwipeSkipsReveal({ ...sample, target: 1420 }), true);
});

test('consider the inertial distance on release', () => {
  assert.equal(caveSwipeSkipsReveal({ ...sample, velocity: 250, isRelease: true }), true);
  assert.equal(caveSwipeSkipsReveal({ ...sample, velocity: 20, isRelease: true }), false);
});

test('do not capture upward swipes or ordinary scrolling below the cave', () => {
  assert.equal(caveSwipeSkipsReveal({ ...sample, deltaY: -900 }), false);
  assert.equal(caveSwipeSkipsReveal({ ...sample, scroll: 1600, target: 1600, deltaY: 900 }), false);
  assert.equal(caveSwipeSkipsReveal({ ...sample, length: 0, deltaY: 900 }), false);
});

test('only downward desktop wheel gestures start the cave travel', () => {
  assert.equal(desktopWheelStartsCave(0, 8), true);
  assert.equal(desktopWheelStartsCave(3, 8), true);
  assert.equal(desktopWheelStartsCave(8, 3), false);
  assert.equal(desktopWheelStartsCave(0, -8), false);
  assert.equal(desktopWheelStartsCave(0, 8, true), false);
});
