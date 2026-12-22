// iPhones before iOS 16.4 can't read a regex lookbehind: one in a file stops that whole file from loading.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
test("no lookbehind in anything the page loads", () => {
  const root = new URL("../", import.meta.url);
  for (const d of ["app/", "data/"]) for (const f of fs.readdirSync(new URL(d, root))) assert.doesNotMatch(fs.readFileSync(new URL(d + f, root), "utf8"), /\(\?<[=!]/, d + f);
});
