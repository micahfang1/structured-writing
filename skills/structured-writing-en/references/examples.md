# Examples

## 1. An explainer paragraph: before and after

Same content. The structured version only drops the connectives that the layout replaces.

#### Before

> Many people assume that scrolling before bed keeps them awake because of the blue light from the screen, and blue light does suppress melatonin and make you sleepy a little later, but studies find the effect is small, usually delaying sleep by around ten minutes. The real problem is the content itself: short videos and messages keep your brain stimulated, every new post brings a small hit of novelty so the more you scroll the more awake you feel, and while you scroll it's hard to notice how much time has passed, so you plan to look for five minutes and look up an hour later, with that hour taken straight out of your sleep. So rather than turning on night mode, put your phone out of reach half an hour before bed and switch to something that doesn't keep feeding you new stimulation, like a paper book or a podcast.

#### After

```
**Scrolling keeps you up because of the content, not the blue light.**

Blue light matters less than you'd think
    Blue light suppresses melatonin → you get sleepy later
    But it usually delays sleep by only about ten minutes

Content is the real cause, in two ways:
- It stimulates you: every new post is a small hit of novelty → the more you scroll, the more awake you get
- It eats your sleep: you lose track of time → you plan five minutes and look up an hour later

So instead of turning on night mode, put your phone out of reach half an hour before bed and switch to something that doesn't keep feeding you novelty, like a paper book or a podcast.
```

Rules used:
- Conclusion as a bold standalone line: the answer is the first line; in the original you have to reach the middle of the second sentence
- Concession indented, contrast at the start of a line: the blue-light block
- Parallel items as a list: the two ways; causes inside each item as arrows
- Blank lines for grouping: conclusion, rebuttal, main cause, advice
- The advice is one idea, so it stays one sentence instead of a numbered list

## 2. A letter urging readers to change how they live

The original is a long, personal letter. Half of it is information (numbers, history, the "school is a factory" analogy); half is persuasion (bragging, teasing, storytelling).

**Better after structuring:**
- Faster to skim: the margin lines and bold text give you the skeleton in a minute
- Parallel material gains the most: the five "school as assembly line" mappings barely need reading once split out
- Errors surface: `1 hour a day for 6–12 months → 365 hours` is plainly wrong once laid out; 6 months is about 180

**What the first pass got wrong, and why:**
- It went flat: the teasing ("if you have a longer attention span than a goldfish") and the asides ("Enjoy.") were deleted. The problem was cutting the voice, not the structure
- Flattened weight: the turning point "I believe this will flip again" looked like every other block
- Some parts chopped too fine: two-line blocks the original said in one sentence

**Fixes:**
- Turning point as a bold standalone line:

```
In the 20th century it flipped: "I'm so busy" became a badge of honor

**I believe it will flip again.**

Staring at a screen all day, messaging back and forth with Claude → seen as low status
Plenty of time to think and create → the new marker of status
```

- Chopped parts merged back into one sentence:

```
It was the same when I had a 9-to-5: my side business got 1–2 hours a day, a bit more on weekends.
```

- The teasing and asides put back; quotations kept word for word

**Lesson**: persuasive writing gets structured too, but the author's voice stays inside the structure.

## 3. AI fake structure

#### Before

> **Key Strategies for Boosting Learning Efficiency**
>
> Improving learning efficiency is a multifaceted challenge that requires a holistic approach:
> - **Planning**: A solid plan helps you clarify goals and focus your learning
> - **Active recall**: Practicing active recall deepens memory and improves outcomes
> - **Rest**: Taking breaks helps you maintain a productive learning state
> - **Feedback**: Timely feedback helps you identify gaps and improve
>
> **Ultimately, boosting learning efficiency means combining methods and finding what works for you.**

Translate the formatting back into what it claims:
- The list says "these four are equally important": false. Active recall is the main method, feedback is part of recall, planning and rest are support
- Every item bold says "each one is key": false
- The bold summary says "this is what to remember", but it says nothing

Cut the filler ("multifaceted", "holistic", "Ultimately…"), supply the connectives, rebuild:

#### After

```
**The one thing that works best is active recall: close the book and say it back.**

Recall and feedback are two halves of one move:
Try to recall → where you get stuck is what you haven't learned → go back to just that part

Planning and rest don't make learning more efficient by themselves; they keep you doing the recall.
```

Judgment notes (added judgments for the user to confirm):
- "Active recall is the main method; planning and rest are support": the original listed four equals; the priority is mine
- "Feedback is part of recall": the original treated them as separate

## 4. Common mistakes

**Fake parallels**: a claim, an example and a reason as three bullets

```
✗
- Structured writing matters
- For example, steps in a textbook
- Because readers have limited attention

✓
Structured writing matters because readers have limited attention
    In a textbook, numbered steps show at a glance what to do first
```

**Chopped too fine**: one or two ideas split up

```
✗
At my job
    little time
    1 hour a day

✓
At my job I had only an hour a day.
```

**Bold everywhere**: every bullet starts bold, so nothing stands out

```
✗
- **Blue light**: suppresses melatonin
- **Content**: stimulates the brain
- **Time**: gets eaten

✓
- Blue light: suppresses melatonin, but only a little
- Content: stimulates the brain, **and this is the main cause**
- Time: you lose track of it, and sleep gets squeezed out
```
