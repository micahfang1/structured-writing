#!/usr/bin/env node
// structure-lint.mjs — 结构化写作的机械检查（中英文 Markdown）。
// 用法：node structure-lint.mjs <file.md>...   (Node 18+)
// 每条命中是一个问题，不是判决：改掉，或者说得出为什么不改。
// 跳过一段：<!-- structure-lint:off --> ... <!-- structure-lint:on -->；代码框里的内容不查。
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const CJK = /[一-鿿]/;
const cjkCount = (s) => (s.match(/[一-鿿]/g) || []).length;
const wordCount = (s) => (s.match(/[A-Za-z]+(?:'[a-z]+)?/g) || []).length;
const strip = (s) => s.replace(/\*\*|`[^`]*`|\[([^\]]*)\]\([^)]*\)/g, '$1').trim();

const isListItem = (l) => /^\s*([-*+]|\d+\.)\s+/.test(l);
const isNested = (l) => /^ {2,}([-*+]|\d+\.)\s+/.test(l);
const isHeading = (l) => /^#{1,6}\s/.test(l);
const isTable = (l) => /^\s*\|/.test(l);
const isDateItem = (l) => /^\s*[-*+]\s+(\*\*)?(\d{4}|\d{1,2}\s*月|(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?[\s:：]|(Early|Mid|Late|Spring|Summer|Fall|Autumn|Winter)\b|(春|夏|秋|冬)天?|\d{1,2}\s*日)/i.test(l);
// 一行只是标签或名词并列（「结论 理由 证据」「Blue light」）时不算电报体的一部分
const isShortLine = (l) => {
  const t = strip(l.replace(/^\s*([-*+]|\d+\.)\s+/, ''));
  if (!t || isHeading(l) || isTable(l)) return false;
  return CJK.test(t) ? cjkCount(t) <= 5 && !/[，。：；？！]/.test(t) : wordCount(t) <= 3 && !/[,.:;?!]/.test(t);
};

/** 把正文切成「可查的行」：去掉代码框和 off 段，保留原行号 */
function visibleLines(text) {
  const out = [];
  let inFence = false, off = false;
  text.split('\n').forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; out.push({ n: i + 1, line: '', hidden: true }); return; }
    if (/<!--\s*structure-lint:off\s*-->/.test(line)) off = true;
    const hidden = inFence || off || /^\s*<!--/.test(line) || /^\s*>/.test(line);
    if (/<!--\s*structure-lint:on\s*-->/.test(line)) off = false;
    out.push({ n: i + 1, line: hidden ? '' : line, hidden });
  });
  // 多行 HTML 注释整段隐藏
  let inComment = false;
  for (const o of out) {
    const raw = text.split('\n')[o.n - 1];
    if (/<!--/.test(raw) && !/-->/.test(raw)) inComment = true;
    if (inComment) { o.line = ''; o.hidden = true; }
    if (/-->/.test(raw)) inComment = false;
  }
  return out;
}

/** 空行分块（标题自成一块） */
function blocks(lines) {
  const res = [];
  let cur = [];
  for (const o of lines) {
    if (!o.line.trim() || isHeading(o.line)) {
      if (cur.length) res.push(cur);
      cur = [];
      if (isHeading(o.line)) res.push([o]);
      continue;
    }
    cur.push(o);
  }
  if (cur.length) res.push(cur);
  return res;
}

export function lint(text) {
  const hits = [];
  const add = (n, rule, line) => hits.push({ line: n, rule, text: line.trim().slice(0, 80) });
  const lines = visibleLines(text);

  // 1. Markdown：二级列表挂在普通段落下面
  let prev = null;
  for (const o of lines) {
    if (!o.line.trim()) { if (!o.hidden) prev = null; continue; }
    if (isNested(o.line) && (!prev || !isListItem(prev.line))) add(o.n, 'md 嵌套挂错：二级列表上面不是列表项，渲染成普通列表', o.line);
    if (/^ {4,}\S/.test(o.line) && !isListItem(o.line) && (!prev || !isListItem(prev.line))) add(o.n, 'md 代码块陷阱：行首 4 个空格会变成代码块', o.line);
    prev = o;
  }

  for (const o of lines) {
    const l = o.line;
    if (!l.trim()) continue;
    // 2. 箭头
    if (/[^\s]→|→[^\s]/.test(l)) add(o.n, '箭头两边要有空格', l);
    if (/^\s*([-*+]\s+)?(如果|只要|要是|若|只想|想要|假如|If|When|Just want|Want)[^→\n]*→/i.test(l)) add(o.n, '箭头误用：条件用冒号，箭头只表示导致', l);
    if (/→\s*\**\s*(值得|不值|白费|这才是|才是|最重要|主因|正确|错误|worth it|not worth|wasted|the main cause|this is)/i.test(l)) add(o.n, '箭头误用：箭头后面是评价，不是结果', l);
    // 3. Markdown 加粗的坑：** 里以标点结尾，后面紧跟字
    // 按出现顺序两两配对 **，行内代码里的不算
    const noCode = l.replace(/`[^`]*`/g, 'x');
    for (const m of noCode.matchAll(/\*\*([^*\n]+?)\*\*/g)) {
      const after = noCode[m.index + m[0].length] || '';
      if (/[。！？，、；：」』）.!?,;:)]$/.test(m[1]) && /[一-鿿A-Za-z0-9]/.test(after)) {
        add(o.n, 'md 加粗不生效：把标点挪到 ** 外面', l);
        break;
      }
    }
    // 4. 中英文、数字之间的空格（去掉代码、链接、加粗记号再查）
    const plain = l.replace(/`[^`]*`|\]\([^)]*\)|https?:\S+|\*\*/g, ' ');
    if (/[一-鿿][A-Za-z0-9]|[A-Za-z0-9][一-鿿]/.test(plain)) add(o.n, 'zh 空格：中文和英文、数字之间加空格', l);
    // 5. 标题
    if (isHeading(l)) {
      const t = strip(l.replace(/^#{1,6}\s+/, ''));
      if (/^\d+、/.test(t)) add(o.n, '标题编号：用「1.」或「一、」，不用「1、」', l);
      if (/[。.]$/.test(t)) add(o.n, '标题结尾不加句号', l);
      if (CJK.test(t) && cjkCount(t) > 22) add(o.n, '标题太长：手机上一行放不下（约 20 字）', l);
    }
  }

  const bs = blocks(lines);
  let inRefs = false; // 参考文献、来源一类的节不查列表
  for (const b of bs) {
    if (isHeading(b[0].line)) { inRefs = /参考|来源|资料|注释|文献|引用|references|sources|notes|bibliography|citations/i.test(b[0].line); continue; }
    if (b.length === 1 && /^(参考|来源|资料|注释|参考文献|引用|references|sources|notes|bibliography)[：:]?$/i.test(strip(b[0].line).replace(/\*/g, ''))) { inRefs = true; continue; }
    if (inRefs) continue;
    const body = b.map((o) => o.line);
    const items = body.filter(isListItem);
    const timeline = items.length > 0 && items.filter(isDateItem).length >= items.length * 0.8;
    // 6. 一块里的加粗
    const bolds = body.join('\n').replace(/`[^`]*`/g, 'x').match(/\*\*[^*\n]+?\*\*/g) || [];
    const sentences = bolds.filter((s) => (CJK.test(s) ? cjkCount(s) >= 10 : wordCount(s) >= 6));
    const allBoldLeads = items.length >= 3 && !timeline && items.every((l) => /^\s*([-*+]|\d+\.)\s+\*\*/.test(l));
    if (allBoldLeads) add(b[0].n, '每条列表开头都加粗：查阅用的词条清单可以，论述里的要点别这样', items[0]);
    else if (sentences.length > 1) add(b[0].n, '加粗：一块里加粗句子超过一句', body[0]);
    else if (bolds.length > 3 && !timeline) add(b[0].n, '加粗：一块里加粗超过三处', body[0]);
    // 7. 一组要记住的列表超过 5 件（时间线不算）
    const top = items.filter((l) => !isNested(l) && !/^\s*\d+\.\s/.test(l)); // 编号步骤是照着做的，不用记住
    if (top.length > 5 && top.filter(isDateItem).length < top.length * 0.8) add(b[0].n, `列表 ${top.length} 件：超过 5 件先分组（查阅用的清单可以不分）`, top[0]);
    // 8. 电报体：连续 3 行都很短
    let run = [];
    for (const o of b) {
      if (isShortLine(o.line)) { run.push(o); continue; }
      if (run.length >= 3) add(run[0].n, '电报体：连续几行都只有三五个字', run[0].line);
      run = [];
    }
    if (run.length >= 3) add(run[0].n, '电报体：连续几行都只有三五个字', run[0].line);
  }

  // 9. 加粗的短行当标题用（「**没拆的地方**」）：该改成真标题；说话人标签（以冒号结尾）不算
  const boldOnly = (l) => /^\*\*[^*]+\*\*[。.？?！!]?$/.test(l.trim());
  const isFakeHeading = (l) => {
    const t = strip(l);
    if (!boldOnly(l) || /[：:]$/.test(t) || /[。.？?！!，,]/.test(t)) return false;
    return CJK.test(t) ? cjkCount(t) <= 12 : wordCount(t) <= 6;
  };
  for (const b of bs) if (b.length === 1 && isFakeHeading(b[0].line)) add(b[0].n, '加粗当标题用：改成真标题', b[0].line);

  // 10. 单独成行：每节最多两处（常态一处；两处只给问和答、转折和结论）；全文最后的收尾句另算
  const standalone = bs.filter((b) => b.length === 1 && boldOnly(b[0].line) && !isFakeHeading(b[0].line) && !/[：:]\**$/.test(b[0].line.trim()));
  const closer = standalone.length && bs.filter((b) => !isHeading(b[0].line)).at(-1) === standalone.at(-1) ? standalone.at(-1) : null;
  let count = 0, startLine = 1;
  const flush = () => { if (count > 2) add(startLine, `单独成行：这一节有 ${count} 处（最多两处）`, ''); };
  for (const b of bs) {
    if (isHeading(b[0].line)) {
      if (/^#{2,3}\s/.test(b[0].line)) { flush(); count = 0; startLine = b[0].n; }
      continue;
    }
    if (standalone.includes(b) && b !== closer) count++;
  }
  flush();

  return hits.sort((a, b) => a.line - b.line);
}

async function main() {
  const files = process.argv.slice(2).filter((a) => !a.startsWith('-'));
  if (!files.length || process.argv.includes('--help')) {
    console.log('用法：node structure-lint.mjs <file.md>...\n命中是问题不是判决；改掉，或者说得出为什么不改。退出码：有命中 1，没有 0。');
    process.exit(files.length ? 0 : 2);
  }
  let total = 0;
  for (const f of files) {
    const hits = lint(await readFile(f, 'utf8'));
    for (const h of hits) console.log(`${f}:${h.line}  [${h.rule}]  ${h.text}`);
    total += hits.length;
  }
  console.log(total ? `\n${total} 处待看` : '没有命中');
  process.exit(total ? 1 : 0);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
