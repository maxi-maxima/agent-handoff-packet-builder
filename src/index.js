export function buildHandoffPacket(input) {
  const changedFiles = parseDiff(input.diff ?? "");
  const commands = parseCommandLog(input.commandLog ?? "");
  const notes = input.notes ?? "";
  const references = extractReferences(`${notes}\n${commands.map((command) => command.command).join("\n")}`);
  const nextActions = inferNextActions(commands, notes);

  return {
    generatedAt: input.now ?? new Date().toISOString(),
    goal: input.goal ?? "Continue the current coding task.",
    status: commands.some((command) => command.status === "fail") ? "needs-attention" : "ready-to-resume",
    changedFiles,
    commands,
    notes,
    references,
    nextActions,
  };
}

export function parseDiff(diff) {
  const files = [];
  let current = null;

  for (const line of diff.split(/\r?\n/)) {
    const fileMatch = line.match(/^diff --git a\/(.+?) b\/(.+)$/);
    if (fileMatch) {
      current = {
        path: fileMatch[2],
        additions: 0,
        deletions: 0,
      };
      files.push(current);
      continue;
    }

    if (!current || line.startsWith("+++") || line.startsWith("---")) continue;
    if (line.startsWith("+")) current.additions += 1;
    else if (line.startsWith("-")) current.deletions += 1;
  }

  return files;
}

export function parseCommandLog(commandLog) {
  const commands = [];
  let current = null;

  for (const rawLine of commandLog.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith("$ ")) {
      current = { command: line.slice(2), output: [], status: "unknown" };
      commands.push(current);
      continue;
    }
    if (!current) continue;
    current.output.push(line);
    if (/\b(pass|passed|success|ok)\b/i.test(line)) current.status = "pass";
    if (/\b(fail|failed|error)\b/i.test(line)) current.status = "fail";
  }

  return commands.map((command) => ({
    ...command,
    output: command.output.join("\n"),
  }));
}

export function extractReferences(text) {
  const refs = new Set();
  for (const match of text.matchAll(/https:\/\/github\.com\/([^\s/]+\/[^\s/]+)\/(?:issues|pull)\/(\d+)/gi)) {
    refs.add(`${match[1]}#${match[2]}`);
  }
  for (const match of text.matchAll(/\b([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)#(\d+)\b/g)) {
    refs.add(`${match[1]}#${match[2]}`);
  }
  for (const match of text.matchAll(/(?:^|\s)#(\d+)\b/g)) {
    refs.add(`#${match[1]}`);
  }
  for (const match of text.matchAll(/\bgh\s+pr\s+view\s+(\d+)\b/g)) {
    refs.add(`#${match[1]}`);
  }
  return [...refs].sort((left, right) => left.localeCompare(right, undefined, { numeric: true }));
}

function inferNextActions(commands, notes) {
  const actions = [];
  if (commands.some((command) => command.status === "fail")) {
    actions.push("Start by fixing the failing verification command before adding new behavior.");
  }
  if (/cli|help/i.test(notes)) {
    actions.push("Review the CLI help text and option names for publish-ready ergonomics.");
  }
  if (actions.length === 0) {
    actions.push("Run the verification commands again, then continue with the next planned slice.");
  }
  return actions;
}

export function renderMarkdown(packet) {
  const lines = [
    "# Agent Handoff Packet",
    "",
    `Generated at: ${packet.generatedAt}`,
    `Goal: ${packet.goal}`,
    `Status: ${packet.status}`,
    "",
    "## Changed Files",
    "",
  ];

  if (packet.changedFiles.length === 0) {
    lines.push("- No changed files detected.");
  } else {
    for (const file of packet.changedFiles) {
      lines.push(`- ${file.path}: +${file.additions} / -${file.deletions}`);
    }
  }

  lines.push("", "## Verification Commands", "");
  if (packet.commands.length === 0) {
    lines.push("- No commands captured.");
  } else {
    for (const command of packet.commands) {
      lines.push(`- ${command.command}: ${command.status}`);
    }
  }

  if (packet.notes) {
    lines.push("", "## Notes", "", packet.notes);
  }

  if (packet.references.length > 0) {
    lines.push("", "## References", "");
    for (const reference of packet.references) {
      lines.push(`- ${reference}`);
    }
  }

  lines.push("", "## Next Actions", "");
  for (const action of packet.nextActions) {
    lines.push(`- ${action}`);
  }

  return `${lines.join("\n")}\n`;
}
