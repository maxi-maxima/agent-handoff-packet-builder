# Agent Handoff Packet Builder

Build a compact handoff packet so one AI coding agent can resume another agent's work without rereading the whole repository.

## Why Now

Current developer discussions and trending repositories show more teams running multiple coding agents, using local audit trails, creating reusable skills, and splitting planning from execution. The painful part is the handoff: the next agent needs the goal, changed files, verification status, and unresolved risks, not a long chat transcript.

This tool converts a git diff, command transcript, and short notes into a Markdown or JSON packet.

## Install

```bash
npm install -g agent-handoff-packet-builder
```

Or run from a clone:

```bash
npm test
node src/cli.js --goal "Finish the CLI" --diff examples/diff.patch --commands examples/commands.log
```

## Quick Start

Use the current git diff:

```bash
agent-handoff-packet-builder --goal "Finish the release notes" --notes "Tests pass; README still needs examples."
```

Use captured files:

```bash
agent-handoff-packet-builder \
  --goal "Finish the CLI" \
  --diff diff.patch \
  --commands commands.log \
  --notes "Parser is done; help text needs polish."
```

## Command Log Format

Use shell transcript lines that start with `$`:

```text
$ npm test
PASS 12 tests
$ npm run lint
FAIL lint error
```

## Output

The packet includes:

- Goal
- Resume status
- Changed files with addition/deletion counts
- Verification command status
- Notes
- Suggested next actions

## Reference Extraction

Packets include a `references` array and Markdown section when notes or command lines mention GitHub issues and pull requests, including `#12`, `owner/repo#34`, `gh pr view 42`, and full GitHub issue/PR URLs. This makes handoffs easier to audit across agents and CI comments.

## Roadmap

- Git status and untracked file capture
- Token budget estimates for handoff packets
- Direct export for common agent prompts

## Development

```bash
npm test
npm run check
```

## License

MIT
