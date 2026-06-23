#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { buildHandoffPacket, renderMarkdown } from "./index.js";

const args = parseArgs(process.argv.slice(2));

try {
  const diff = args.diff ? readFileSync(args.diff, "utf8") : captureGitDiff();
  const commandLog = args.commands ? readFileSync(args.commands, "utf8") : "";
  const packet = buildHandoffPacket({
    goal: args.goal,
    diff,
    commandLog,
    notes: args.notes,
  });

  if (args.format === "json") {
    console.log(JSON.stringify(packet, null, 2));
  } else {
    console.log(renderMarkdown(packet));
  }
} catch (error) {
  console.error(`agent-handoff-packet-builder: ${error.message}`);
  process.exitCode = 2;
}

function parseArgs(argv) {
  const parsed = { goal: "", diff: "", commands: "", notes: "", format: "markdown" };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--goal") parsed.goal = argv[++index] ?? "";
    else if (arg === "--diff") parsed.diff = argv[++index] ?? "";
    else if (arg === "--commands") parsed.commands = argv[++index] ?? "";
    else if (arg === "--notes") parsed.notes = argv[++index] ?? "";
    else if (arg === "--format") parsed.format = argv[++index] ?? "markdown";
    else if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    }
  }
  return parsed;
}

function captureGitDiff() {
  try {
    return execFileSync("git", ["diff", "--", "."], { encoding: "utf8" });
  } catch {
    return "";
  }
}

function printHelp() {
  console.log(`Agent Handoff Packet Builder

Usage:
  agent-handoff-packet-builder --goal "Finish the CLI" --diff diff.patch --commands commands.log

Options:
  --goal <text>       Current objective.
  --diff <file>       Diff file. Defaults to git diff.
  --commands <file>   Command transcript with lines starting "$ ".
  --notes <text>      Human notes to include.
  --format <format>   markdown or json. Default: markdown.
`);
}
