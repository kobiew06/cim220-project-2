import test from 'node:test';
import assert from 'node:assert/strict';
import { caveTravelDirection, isVerticalTravel } from '../src/page/cave-handoff.js';

const travel = (scroll, deltaY) => caveTravelDirection({ scroll, deltaY, caveEnd: 1472, title: 1592 });

test('downward travel enters the cave from outside or part-way through', () => {
  assert.equal(travel(0, 8), 'in');
  assert.equal(travel(850, 650), 'in');
  assert.equal(travel(850, 4), 'in');
  assert.equal(travel(1472, 20), null);
  assert.equal(travel(1592, 20), null);
});

test('upward travel reverses only when it reaches the title or the cave', () => {
  assert.equal(travel(1792, -10), null);
  assert.equal(travel(1650, -75), 'out');
  assert.equal(travel(1592, -8), 'out');
  assert.equal(travel(900, -8), 'out');
  assert.equal(travel(0, -8), null);
});

test('ignore horizontal, stationary and browser zoom gestures', () => {
  assert.equal(isVerticalTravel(0, 8), true);
  assert.equal(isVerticalTravel(0, -8), true);
  assert.equal(isVerticalTravel(8, -3), false);
  assert.equal(isVerticalTravel(0, 0), false);
  assert.equal(isVerticalTravel(0, 8, true), false);
});
