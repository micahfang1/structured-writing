// node --test structure-lint.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lint } from './structure-lint.mjs';

const rules = (text) => lint(text).map((h) => h.rule);
const has = (text, part) => rules(text).some((r) => r.includes(part));

test('二级列表挂在普通段落下面会报', () => {
  assert.ok(has('这是一句话\n  - 从属的一行', '嵌套挂错'));
});
test('二级列表挂在列表项下面不报', () => {
  assert.ok(!has('- 一项\n  - 从属的一行', '嵌套挂错'));
});
test('行首四个空格的普通行会报代码块陷阱', () => {
  assert.ok(has('主张\n    支撑的一行', '代码块陷阱'));
});
test('代码框里的内容不查', () => {
  assert.deepEqual(lint('```\n这是一句话\n  - 从属\n条件→结果\n```'), []);
});
test('off 段不查', () => {
  assert.deepEqual(lint('<!-- structure-lint:off -->\n如果想要 → 跳过\n<!-- structure-lint:on -->'), []);
});
test('条件后面接箭头会报', () => {
  assert.ok(has('只想要方法 → 直接跳到最后一节', '条件用冒号'));
  assert.ok(has('If you only want the method → skip ahead', '条件用冒号'));
});
test('因果箭头不报误用', () => {
  assert.ok(!has('蓝光会抑制褪黑素 → 晚一点犯困', '箭头误用'));
});
test('箭头后面接评价会报', () => {
  assert.ok(has('- 内容：让大脑兴奋 → **这才是主因**', '后面是评价'));
});
test('箭头两边没空格会报', () => {
  assert.ok(has('蓝光→犯困', '箭头两边'));
  assert.ok(!has('蓝光 → 犯困', '箭头两边'));
});
test('加粗以标点结尾紧跟汉字会报', () => {
  assert.ok(has('**这句很重要。**然后继续', '加粗不生效'));
  assert.ok(!has('**这句很重要**。然后继续', '加粗不生效'));
});
test('中英文之间没空格会报，代码和链接里不算', () => {
  assert.ok(has('学Python很快', 'zh 空格'));
  assert.ok(!has('学 Python 很快', 'zh 空格'));
  assert.ok(!has('运行 `print(1)` 看结果', 'zh 空格'));
});
test('标题：1、 句号 太长', () => {
  assert.ok(has('## 1、开头', '不用「1、」'));
  assert.ok(has('## 历史上最忙的人地位最低。', '句号'));
  assert.ok(has('## 这是一个非常非常非常非常非常非常非常长的标题放不下', '标题太长'));
  assert.ok(!has('## 历史上最忙的人地位最低', '标题'));
});
test('一块里两句加粗句子会报，一句不报', () => {
  assert.ok(has('**这是第一句很重要的话呀呀呀**，然后**这是第二句也很重要的话呀**', '超过一句'));
  assert.ok(!has('**这是第一句很重要的话呀呀呀**，然后普通的话', '超过一句'));
});
test('每条列表开头都加粗会报', () => {
  assert.ok(has('- **蓝光**：抑制褪黑素\n- **内容**：让大脑兴奋\n- **时间**：被挤掉', '每条列表开头都加粗'));
});
test('超过 5 件的列表会报，时间线不报', () => {
  const six = Array.from({ length: 6 }, (_, i) => `- 第${i}件事情要做`).join('\n');
  assert.ok(has(six, '超过 5 件'));
  const timeline = Array.from({ length: 6 }, (_, i) => `- ${i + 1} 月：发生了一件事`).join('\n');
  assert.ok(!has(timeline, '超过 5 件'));
});
test('连续三行只有三五个字是电报体', () => {
  assert.ok(has('上班时\n时间少\n每天一小时', '电报体'));
  assert.ok(!has('上班时我每天只有一小时，周末多一点。', '电报体'));
  assert.ok(has('At my job\nlittle time\none hour daily', '电报体'));
});
test('两行短句不算电报体', () => {
  assert.ok(!has('上班时\n时间少', '电报体'));
});
test('单独成行：一节两处不报，三处报；全文收尾句另算；一级标题不算分节', () => {
  assert.ok(!has('# 标题\n\n**问题是什么？**\n\n普通段落\n\n**答案在这里。**', '单独成行'));
  assert.ok(has('**一句话。**\n\n**二句话。**\n\n**三句话。**\n\n正文', '最多两处'));
  assert.ok(!has('导语\n\n## 第一节\n\n**甲句话。**\n\n**乙句话。**\n\n正文\n\n**收尾句。**', '单独成行'));
});
test('加粗短行当标题会报，说话人标签不报', () => {
  assert.ok(has('**没拆的地方**\n\n正文', '加粗当标题'));
  assert.ok(!has('**老师：**\n\n正文', '加粗当标题'));
  assert.ok(!has('**但很多文章读完以后，什么也没留下。**', '加粗当标题'));
});
test('时间线里夹一项「时间未定」仍算时间线', () => {
  const tl = ['- 11 月 17 日：财报', '- 12 月 1 日：问询', '- 12 月 3 日：作证', '- 12 月：法案', '- 2027 年 1 月 3 日：开会', '- 时间未定：调查结论'].join('\n');
  assert.ok(!has(tl, '超过 5 件'));
});
test('多行 HTML 注释不查', () => {
  assert.deepEqual(lint('<!--\n这是一句话\n  - 从属\n-->'), []);
});
test('参考文献一节的长列表不报', () => {
  const refs = '## References\n\n' + Array.from({ length: 8 }, (_, i) => `${i + 1}. Source ${i}, https://example.com/${i}`).join('\n');
  assert.ok(!has(refs, '超过 5 件'));
});
test('日期加粗的时间线不算每条开头都加粗', () => {
  const tl = ['- **November 17:** earnings', '- **December 1:** interview', '- **December:** bill', '- **January 3, 2027:** new Congress'].join('\n');
  assert.ok(!has(tl, '每条列表开头都加粗'));
  assert.ok(!has(tl, '加粗超过三处'));
});
test('「来源」单独一行后面的长列表不报', () => {
  const refs = '正文\n\n来源\n\n' + Array.from({ length: 8 }, (_, i) => `* 作者${i}，2025，某论文`).join('\n');
  assert.ok(!has(refs, '超过 5 件'));
});
test('编号步骤超过 5 步不报', () => {
  const steps = Array.from({ length: 7 }, (_, i) => `${i + 1}. 做第${i}步`).join('\n');
  assert.ok(!has(steps, '超过 5 件'));
});
test('行尾提到箭头符号不报空格', () => {
  assert.ok(!has('条件、对应全用 →', '箭头两边'));
});
test('两段加粗之间的标点不误报加粗不生效', () => {
  assert.ok(!has('- **因果** → 箭头。每步短，不带句号。**箭头只表示导致**。只有先后', '加粗不生效'));
});
test('行内代码里的加粗示例不算', () => {
  assert.ok(!has('写成 `**这句很重要。**然后` 会出错', '加粗不生效'));
});
