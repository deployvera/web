import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { SHOT_HEIGHTS, SHOT_WIDTH, SHOT_WIDTHS, shotPath } from "../../app/company/blog/shots.ts";

/** Lossy WebP (what cwebp writes): 14-bit width and height follow the VP8 start code. */
const size = (file) => {
  const data = readFileSync(file);
  assert.equal(data.toString("ascii", 12, 16), "VP8 ");
  return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff];
};

test("every blog screenshot exists in every language with the declared size", () => {
  for (const [shot, heights] of Object.entries(SHOT_HEIGHTS))
    for (const [lang, height] of Object.entries(heights)) assert.deepEqual(size(`public${shotPath(shot, lang)}`), [SHOT_WIDTHS[shot] ?? SHOT_WIDTH, height], `${shot}-${lang}`);
});
