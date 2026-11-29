import { test } from "node:test";
import assert from "node:assert/strict";
import { doubts, plain, segments } from "./markup.ts";

test("a line splits into plain and marked pieces", () => {
  assert.deepEqual(segments("Went ~~home~~ ^back^ to Dr. Smith[?] and [illegible] today"), [
    { kind: "text", text: "Went " }, { kind: "struck", text: "home" }, { kind: "text", text: " " },
    { kind: "inserted", text: "back" }, { kind: "text", text: " to Dr. " }, { kind: "unsure", text: "Smith" },
    { kind: "text", text: " and " }, { kind: "illegible", text: "illegible" }, { kind: "text", text: " today" },
  ]);
  assert.deepEqual(segments("Nothing marked"), [{ kind: "text", text: "Nothing marked" }]);
  assert.deepEqual(segments(""), []);
});

test("plain text drops struck words and keeps the rest", () => {
  assert.equal(plain("Went ~~home~~ ^back^ to Smith[?]"), "Went back to Smith");
});

test("doubts counts unsure and unreadable words", () => {
  assert.equal(doubts("a[?] b [illegible] c[?]"), 3);
  assert.equal(doubts("all clear"), 0);
});
