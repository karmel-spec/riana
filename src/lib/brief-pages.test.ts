import { test } from "node:test";
import assert from "node:assert/strict";
import { inBriefView } from "./brief-pages.ts";

test("Brief view pages are recognised, anchors and queries ignored", () => {
  assert.equal(inBriefView("/contacts"), true);
  assert.equal(inBriefView("/collections/photos"), true);
  assert.equal(inBriefView("/"), true);
  assert.equal(inBriefView("/calendar#next"), true);
  assert.equal(inBriefView("/journals/diana-2006/3"), true);
});

test("everything else belongs to the Full view", () => {
  assert.equal(inBriefView("/bills"), false);
  assert.equal(inBriefView("/health/diana#timeline"), false);
  assert.equal(inBriefView("/collections/love-letters"), false);
  assert.equal(inBriefView("/questions#abc"), false);
});
