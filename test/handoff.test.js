import assert from "node:assert/strict";
import { test } from "node:test";
import { buildHandoffPacket, renderMarkdown } from "../src/index.js";

test("summarizes changed files and verification logs into a handoff packet", () => {
  const diff = `
diff --git a/src/index.js b/src/index.js
@@ -1,2 +1,4 @@
 export function run() {
+  return "ok";
 }
`;
  const commandLog = `
$ npm test
PASS 3 tests
$ npm run lint
FAIL lint error
`;

  const packet = buildHandoffPacket({
    goal: "Finish the CLI",
    diff,
    commandLog,
    notes: "Parser is implemented; CLI help still needs polish.",
    now: "2026-06-23T20:00:00.000Z",
  });

  assert.equal(packet.changedFiles.length, 1);
  assert.equal(packet.changedFiles[0].path, "src/index.js");
  assert.equal(packet.changedFiles[0].additions, 1);
  assert.equal(packet.commands[0].status, "pass");
  assert.equal(packet.commands[1].status, "fail");

  const markdown = renderMarkdown(packet);
  assert.match(markdown, /Finish the CLI/);
  assert.match(markdown, /npm run lint/);
  assert.match(markdown, /Parser is implemented/);
});
