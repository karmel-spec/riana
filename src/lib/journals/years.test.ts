import { test } from "node:test";
import assert from "node:assert/strict";
import { yearsOf } from "./years.ts";

test("a single year, a span, and a fallback to the title", () => {
  assert.deepEqual(yearsOf("2006"), [2006]);
  assert.deepEqual(yearsOf("March 2006 – January 2008"), [2006, 2007, 2008]);
  assert.deepEqual(yearsOf(null, "Journal, 1998"), [1998]);
  assert.deepEqual(yearsOf("undated", "A notebook"), []);
  assert.deepEqual(yearsOf("1992–1995 and 2006"), [1992, 1993, 1994, 1995, 2006]);
  assert.deepEqual(yearsOf("2006 and later"), [2006]);
});
