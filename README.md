# structured-writing

Agent skills for writing text whose layout carries meaning. One for English, one for Chinese, plus a lint script both share. Built for [Claude Code](https://claude.com/claude-code); the skills are plain Markdown, so other agents can read them too.

**AI made fluent prose cheap. What's still scarce is the reader's attention.**

For textbooks, explainers, docs and opinion pieces, a reader has to dig the relations out of long sentences: which things are parallel, what causes what, where the turn is. Structured writing does that digging for them. A list, an arrow, an indent, a blank line: each one says how ideas relate.

The core rule:

**Every format is a claim. The form must match the real relationship. If it doesn't, don't use it.**

That rule is also what separates this from the bullet-and-bold style AI drafts are full of. AI formatting usually makes false claims: a reason, an example and a conclusion lined up as three "equal" bullets, every bullet bold, a heading over three sentences. The skills fix that too.

## What's inside

| Path | What it is |
|---|---|
| `skills/structured-writing-en/` | English skill: rules, how-to, checklist, examples |
| `skills/structured-writing/` | Chinese skill, same rules plus Chinese typography (CJK–Latin spacing, heading numbering, Markdown bold quirks) |
| `skills/*/scripts/structure-lint.mjs` | Lint for the mechanical parts. Node 18+, no dependencies |

Writing:
- Which format for which relationship: parallel, steps, cause, timeline, comparison, contrast, concession
- Showing weight: standalone lines, one bold sentence per block, bold words
- When not to split: one or two ideas stay one sentence; no telegram style
- Keeping the author's voice: stories, asides and rhetorical questions stay, inside the structure
- Heading hierarchy, and when to number at all (a number is an address; only number what readers will refer to)

Rewriting:
- Fixing AI fake structure: flatten to prose, cut filler, supply the missing "because / but / for example", then rebuild
- Someone else's text: change the form only, and report the errors that structure exposes (bad arithmetic, claims stronger than the evidence, titles more certain than the body) instead of silently fixing them

Only fiction, poetry and lyrical essays are left alone.

## Install

As a Claude Code plugin:

```
/plugin marketplace add micahfang1/structured-writing
/plugin install structured-writing@structured-writing
```

Or copy the folders by hand:

```bash
git clone https://github.com/micahfang1/structured-writing
cp -R structured-writing/skills/* ~/.claude/skills/
```

Then ask for it: "make this structured", "rewrite this with the structured-writing rules", "fix the fake structure in this AI draft".

## Lint

```bash
node skills/structured-writing-en/scripts/structure-lint.mjs draft.md
```

It checks nested lists that won't render as nested, 4-space lines that turn into code blocks, arrows used for conditions or verdicts, bold that won't render, list overload, telegram style, too much bold, and heading format. Code blocks, `<!-- structure-lint:off -->` sections and reference lists are skipped.

A hit is a question, not a verdict. Whether a relation is right, or whether the voice survived, no script can tell.

Tests: `node --test skills/structured-writing/scripts/structure-lint.test.mjs`

## Status

**Early.** The rules went through two rounds of testing: seven real texts (op-eds, opinion posts, a Q&A column, explainers), each rewritten by a fresh agent that had only the skill, followed by fixes for every rule they got stuck on. What that proves is that an agent can follow the rules consistently. Nobody has yet measured whether human readers actually read faster or understand more. If you run that test, I'd like to hear the result.

The thresholds (group lists over five items, at most two standalone lines per section, headings that fit one phone line) each come with a reason in the skill. They're still calibrated on a small sample.

## 中文说明

结构化写作：让排版本身带信息。列表、箭头、缩进、空行，每一种都在告诉读者「这几件事是什么关系」。

核心一句：**每个格式都是一个断言，形式要对得上真实的关系，对不上就别用。**

- 中文 skill 在 `skills/structured-writing/`，规则和英文版一样，另外管中文排版：中英文之间加空格、标题编号（一、（一）1.（1））、Markdown 加粗遇到中文标点不生效
- 除了小说、诗歌、抒情散文，都适用，包括观点文章和劝说的文字。作者的口吻留在结构里
- 能把 AI 写的假结构改对：先拆回散文，删空话，补上缺的「因为」「但是」「比如」，再重建
- 自动检查：`node skills/structured-writing/scripts/structure-lint.mjs 文件.md`

## License

MIT
