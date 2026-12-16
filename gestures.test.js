import test from "node:test";
import assert from "node:assert";
import { detectGesture, GestureTracker } from "./gestures.js";

// Tangan tiruan: pergelangan di (.5,.5); `up` = jari yang lurus.
function hand(up, thumbY = 0.5) {
  const lm = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5 }));
  lm[9] = { x: 0.5, y: 0.4 };
  lm[17] = { x: 0.6, y: 0.45 };
  lm[3] = { x: 0.5, y: thumbY === 0.5 ? 0.45 : 0.55 };
  lm[4] = { x: thumbY === 0.5 ? 0.55 : 0.45, y: thumbY };
  for (const [tip, pip] of [[8, 6], [12, 10], [16, 14], [20, 18]]) {
    lm[pip] = { x: 0.5, y: 0.4 };
    lm[tip] = { x: 0.5, y: up.includes(tip) ? 0.2 : 0.45 };
  }
  return lm;
}
const see = (...hands) => detectGesture(hands, 100, 100);

test("tiap gestur dikenali", () => {
  assert.equal(see(hand([8, 20])), "rock");
  assert.equal(see(hand([], 0.75)), "thumbs_down");
  assert.equal(see(hand([]), hand([])), "love");
  assert.equal(see(hand([8, 12, 16, 20])), null);
});

test("aktif setelah 4 bacaan, lepas setelah 10", () => {
  const t = new GestureTracker();
  for (let i = 0; i < 3; i++) assert.equal(t.update("rock"), null);
  assert.equal(t.update("rock"), "rock");
  for (let i = 0; i < 9; i++) assert.equal(t.update(null), "rock");
  assert.equal(t.update(null), null);
});
