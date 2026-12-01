import test from 'node:test';
import assert from 'node:assert/strict';
import { lanternScrollIntent } from '../src/lantern/edge-scroll.js';
import { galleryArtworkLight, galleryReadPoint } from '../src/lantern/gallery-focus.js';
import { galleryGeometry, loopOffset, lanternLoopVelocity } from '../src/page/gallery-motion.js';

test('the vertical edges win while the cursor is within the gallery', () => {
  for (const height of [600, 800, 1000]) {
    for (const position of [0, .5, 1]) {
      const top = lanternScrollIntent({ y: 48 }, height, position);
      const bottom = lanternScrollIntent({ y: height - 24 }, height, position);
      assert.ok(top.velocity < 0);
      assert.ok(bottom.velocity > 0);
      assert.equal(top.galleryPosition, null);
      assert.equal(bottom.galleryPosition, null);
    }
  }
});

test('the middle of the screen keeps the original horizontal controls', () => {
  assert.deepEqual(lanternScrollIntent(null, 800, 1), { velocity: 0, galleryPosition: null });
  for (const position of [0, .5, 1, null]) {
    assert.deepEqual(lanternScrollIntent({ y: 400 }, 800, position), { velocity: 0, galleryPosition: position });
  }
  assert.ok(lanternLoopVelocity(0) < 0);
  assert.ok(lanternLoopVelocity(1) > 0);
  assert.equal(lanternLoopVelocity(.5), 0);
});

test('the gallery light stays on its wall and dims smoothly with distance', () => {
  const track = { top: 2000, bottom: 2500 };
  assert.equal(galleryReadPoint(track, 1710, 800), 2054);
  assert.equal(galleryReadPoint(track, 2250, 800), null);
  assert.equal(galleryArtworkLight(0, 200), 1);
  assert.equal(galleryArtworkLight(200, 200), .5625);
  let last = 1;
  for (let d = 1; d <= 300; d++) {
    const next = galleryArtworkLight(d, 200);
    assert.ok(next <= last && last - next <= 1 / 32);
    last = next;
  }
});

test('the horizontal frame wrap is off screen even at a wide viewport', () => {
  const widths = [290, 395, 650, 450, 325, 600, 650], viewport = 1600;
  const { centers, period } = galleryGeometry(widths, viewport);
  for (const [i, center] of centers.entries()) {
    const phase = center + period / 2;
    assert.ok(Math.abs(loopOffset(center, phase - .1, period)) - widths[i] / 2 > viewport / 2);
    assert.ok(Math.abs(loopOffset(center, phase + .1, period)) - widths[i] / 2 > viewport / 2);
  }
});
