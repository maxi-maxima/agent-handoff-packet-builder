# Agent Handoff Packet Builder

生成紧凑的 agent 交接包，让一个 AI 编程代理可以接手另一个代理的工作，而不用重新阅读整个仓库。

## 为什么现在需要

当前开发者讨论和趋势仓库都显示：越来越多团队在并行运行多个 coding agent，记录本地审计轨迹，创建可复用技能，把规划和执行拆开。痛点在交接：下一个 agent 需要目标、改过哪些文件、验证状态和未解决风险，而不是一长串聊天记录。

这个工具把 git diff、命令记录和简短备注转换成 Markdown 或 JSON 交接包。

## 安装

```bash
npm install -g agent-handoff-packet-builder
```

或在克隆后的目录中运行：

```bash
npm test
node src/cli.js --goal "Finish the CLI" --diff examples/diff.patch --commands examples/commands.log
```

## 快速开始

使用当前 git diff：

```bash
agent-handoff-packet-builder --goal "Finish the release notes" --notes "Tests pass; README still needs examples."
```

使用已保存文件：

```bash
agent-handoff-packet-builder \
  --goal "Finish the CLI" \
  --diff diff.patch \
  --commands commands.log \
  --notes "Parser is done; help text needs polish."
```

## 命令日志格式

命令行记录用 `$` 开头：

```text
$ npm test
PASS 12 tests
$ npm run lint
FAIL lint error
```

## 输出内容

交接包包含：

- 当前目标
- 接手状态
- 已改文件及增删行数
- 验证命令状态
- 备注
- 建议下一步

## 路线图

- 捕获 git status 和未跟踪文件
- 估算交接包 token 成本
- 直接导出常见 agent prompt

## 开发

```bash
npm test
npm run check
```

## 许可证

MIT
