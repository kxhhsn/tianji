# English content guide (命理内容英文写法)

The core library `packages/bazi-core` produces every reading in Chinese and in English.
Chinese UI languages show the Chinese text; all other UI languages show the English text.

## Where things live

- `src/lang.ts`: `setContentLang('zh' | 'en')`, `withContentLang()`, and `L(zh, en)`, which picks the text for the current language.
- `src/en/terms.ts`: **the naming standard** for every BaZi term. Always use these names.
- `src/en/*.ts`: English versions of the large static text tables. Each table's comment says which Chinese table it mirrors.
- Sentences built from templates (`${...}`) are written side by side in the module itself: `L('中文…', 'English…')`.
- `test/en.test.ts` checks that every English table has the same keys as the Chinese one and that no Chinese characters leak into English output.
  `test/zhSnapshot.test.ts` guards the Chinese output.

When you add or change a piece of content, write both languages and add new functions to `test/corpus.ts` so the checks cover them.

## Rules

1. **Keys stay in Chinese** (`甲`, `正官`, `魁罡`): they are identifiers used by the logic. Values contain **no Chinese characters** at all.
2. **Terminology** (from `src/en/terms.ts`):
   - Stems and branches: toneless pinyin (Jia, Yi, Bing …; Zi, Chou, Yin …). A stem-branch pair is `Jia-Zi`.
   - A Day Master is stem + element: "Ding Fire", "Geng Metal".
   - Elements are capitalized: Wood, Fire, Earth, Metal, Water. So are Yin and Yang.
   - Ten Gods: Companion, Rob Wealth, Eating God, Hurting Officer, Indirect Wealth, Direct Wealth,
     Seven Killings, Direct Officer, Indirect Resource, Direct Resource.
   - Groups: Peers (比劫), Output (食伤), Wealth stars (财星), Power stars (官杀), Resource stars (印星).
   - Symbolic stars (神煞), Nayin, life stages, structures (格局): the names in `terms.ts`.
   - Zodiac animals: Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog, Pig.
3. **Two registers**:
   - *Professional* fields (`nature`, `description`, `paragraphs`, `*_TEXT`, `SHEN_SHA_DESC`, glossary):
     concise, may use BaZi terms with the standard names.
   - *Plain* fields (`plain`, `who`, `good`, `watch`, `*_PLAIN`, `life`, `jiTip`, `motto`):
     warm, everyday English, second person ("you"), no jargon (or explain it in a few words).
4. **Faithful meaning, natural English.** Do not add predictions or drop caveats. Keep hedges
   ("traditionally", "tends to", "for reference only") and the medical and legal disclaimers.
   Modern, respectful tone; never fatalistic. American spelling.
5. **Length**: as long as the meaning needs, no padding. Tags and keywords: 1–3 words, sentence case ("Independent", "Strong will").
6. **Punctuation**: English punctuation only (no `、，。「」`). In TypeScript, use double-quoted strings or
   template literals for text that contains apostrophes ("you're").
7. **Poems**: short verse lines (loose rhyme welcome, up to 45 characters per line), keeping the imagery.
   For the 称骨 songs (`SONGS_EN.poem`), put the four lines in one string separated by `\n`.
8. **Gender-specific text** (`loveMale` / `loveFemale`, `male ? … : …`): keep the same distinction.

Run `npm test` and `npm run typecheck` when you are done.
