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

test("extracts issue and pull request references from notes and commands", () => {
  const packet = buildHandoffPacket({
    commandLog: "$ gh pr view 42\nchecks passed\n$ gh issue view https://github.com/example/repo/issues/7\nopen bug\n",
    notes: "Fixes #12 and relates to https://github.com/example/repo/pull/34 plus owner/tool#56.",
    now: "2026-06-23T20:00:00.000Z",
  });

  assert.deepEqual(packet.references, ["#12", "#42", "example/repo#7", "example/repo#34", "owner/tool#56"]);
  assert.match(renderMarkdown(packet), /#42/);
  assert.match(renderMarkdown(packet), /example\/repo#34/);
});
