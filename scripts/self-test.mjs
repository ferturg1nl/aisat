import assert from "node:assert/strict";
import { isAnswered, isCorrect, toNumber, estimateSectionScore } from "../src/lib/store.js";

// toNumber
assert.equal(toNumber("42"), 42);
assert.equal(toNumber("3/4"), 0.75);
assert.ok(Number.isNaN(toNumber("abc")));

// isCorrect for MC
const mc = { type: "mc", options: ["a", "b", "c"], answer: 1 };
assert.equal(isCorrect(mc, 1), true);
assert.equal(isCorrect(mc, 0), false);
assert.equal(isAnswered(mc, null), false);

// isCorrect for SPR
const spr = { type: "spr", answer: "3/4" };
assert.equal(isCorrect(spr, "0.75"), true);
assert.equal(isCorrect(spr, "1"), false);

// estimateSectionScore
assert.equal(estimateSectionScore(0, 10), 200);
assert.equal(estimateSectionScore(10, 10), 800);

console.log("self-test: all checks passed");
