import { test } from "node:test";
import assert from "node:assert/strict";
import { coverFromHtml, isGooglePhotosLink, shortTitle } from "./album-cover.ts";

test("tile titles drop the bracketed or dashed note", () => {
  assert.equal(shortTitle("Rich's journals (Drive folder)"), "Rich's journals");
  assert.equal(shortTitle("Diana's blog (Blogger) — full history"), "Diana's blog");
  assert.equal(shortTitle("Health Directives (photos of the signed forms)"), "Health Directives");
  assert.equal(shortTitle("50th Wedding Anniversary"), "50th Wedding Anniversary");
  assert.equal(shortTitle("(Untitled)"), "(Untitled)");
});

test("Google Photos share links are recognised", () => {
  assert.equal(isGooglePhotosLink("https://photos.app.goo.gl/abc123"), true);
  assert.equal(isGooglePhotosLink("https://photos.google.com/share/xyz"), true);
  assert.equal(isGooglePhotosLink("https://drive.google.com/file/d/1/view"), false);
  assert.equal(isGooglePhotosLink("http://photos.app.goo.gl/abc"), false);
});

test("the cover is the page's og:image, cropped square", () => {
  const html = `<meta property="og:title" content="An album"><meta property="og:image" content="https://lh3.googleusercontent.com/pw/AbC-123=w600-h315-p-k">`;
  assert.equal(coverFromHtml(html), "https://lh3.googleusercontent.com/pw/AbC-123=w480-h480-c");
});

test("a cover without a size suffix still gets one", () => {
  const html = `<meta content="https://lh5.googleusercontent.com/pw/XyZ" property="og:image">`;
  assert.equal(coverFromHtml(html), "https://lh5.googleusercontent.com/pw/XyZ=w480-h480-c");
});

test("no og:image, or one on another host, gives no cover", () => {
  assert.equal(coverFromHtml("<html><head></head></html>"), null);
  assert.equal(coverFromHtml(`<meta property="og:image" content="https://example.com/a.jpg">`), null);
});
