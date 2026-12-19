# English content guide (命理内容英文化)

The app 天机 (English name **Tianji**) computes BaZi (Four Pillars) charts. Its core library
`packages/bazi-core` generates all reading text in Chinese. We are adding an **English content
mode**: the same functions return English text when the content language is `'en'`.

Architecture (owned by Claude):

- `src/lang.ts` — `setContentLang('zh' | 'en')`, `contentLang()`, `L(zh, en)`.
- `src/en/terms.ts` — **the naming standard** for every BaZi term. Always use these names.
- `src/en/*.ts` — English versions of the big static text tables. Typed stubs exist; each table's
  doc comment says which Chinese table it mirrors.
- Template sentences (strings built with `${...}`) are translated by Claude inside each module.
- `test/en.test.ts` checks every English table is complete (same keys as the Chinese table) and
  contains no Chinese characters. `test/zhSnapshot.test.ts` guarantees Chinese output never changes.

## Rules for translators

1. **Edit only the files you are assigned.** Do not modify Chinese tables, modules, tests or types.
   Replace each `{} as never; // TODO` / `[]; // TODO` stub with the full table.
2. **Keys stay exactly as in the Chinese table** (Chinese keys like `甲`, `正官`, `魁罡` are fine as keys).
   Values must contain **no Chinese characters** at all.
3. **Terminology** — use `src/en/terms.ts`:
   - Stems/branches: toneless pinyin — Jia, Yi, Bing … ; Zi, Chou, Yin …; a stem-branch pair is `Jia-Zi`.
   - A Day Master is written stem + element: "Ding Fire", "Geng Metal".
   - Elements capitalized: Wood, Fire, Earth, Metal, Water. Yin / Yang capitalized.
   - Ten Gods: Companion, Rob Wealth, Eating God, Hurting Officer, Indirect Wealth, Direct Wealth,
     Seven Killings, Direct Officer, Indirect Resource, Direct Resource.
   - Groups: Peers (比劫), Output (食伤), Wealth stars (财星), Power stars (官杀), Resource stars (印星).
   - Symbolic stars (神煞), Nayin, life stages, structures (格局): the names in `terms.ts`.
   - Zodiac animals: Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog, Pig.
4. **Two registers**:
   - *Professional* fields (`nature`, `description`, `paragraphs`, `*_TEXT`, `SHEN_SHA_DESC`, glossary):
     concise, may use BaZi terms with the standard names.
   - *Plain* fields (anything named `plain`, `who`, `good`, `watch`, `*_PLAIN`, `life`, `jiTip`, `motto`):
     warm, everyday English, second person ("you"), no jargon (or explain it in a few words).
5. **Faithful meaning, natural English.** Do not add predictions or drop caveats. Keep hedges
   ("traditionally", "tends to", "for reference only"). Keep medical/legal disclaimers.
   Modern, respectful tone; never fatalistic. American spelling.
6. **Length**: roughly as long as the Chinese meaning needs — don't pad. Tags/keywords: 1–3 words,
   sentence case ("Independent", "Strong will").
7. **Punctuation**: English punctuation only (no `、，。「」`). Lists use commas / "and".
   Quote with "double quotes" inside text if needed. In TypeScript, use double-quoted string literals
   or template literals for values that contain apostrophes (e.g. "you're").
8. **Poems**: translate as short verse lines (loose rhyme welcome, ≤ 45 characters per line), keeping
   the imagery. For the 称骨 songs (`SONGS_EN.poem`) put the four lines in one string separated by `\n`.
9. **Gender-specific text** (e.g. `loveMale` / `loveFemale`, `male ? … : …`): keep the same distinction.
10. When done, run from the repo root:
    ```
    npx tsc --noEmit -p packages/bazi-core
    npx vitest run --root packages/bazi-core test/en.test.ts -t "<your test name>"
    ```
    Your table tests must pass. (The `corpus` test and other people's tables will still fail — that's expected.)
