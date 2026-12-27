# daily-practice-sheet
This project is a Modular Educational Worksheet Generator. It produces high-resolution, print-ready PDF worksheets for learners of any age. The user selects which topics to include and how often each appears. It is a frontend vanilla TypeScript project that uses `servor` for development and `jspdf` for creating the printable worksheets.

## Running the Project
The project needs Node 22.12 or newer. Always start by running
`cd path/to/folder && nvm use`
in every terminal window to get to the correct folder and to use the node version in the .nvmrc file. If you forget, the scripts stop with a message saying so.

For development, run:
`npm run dev`
It starts four watchers in one terminal: the esbuild bundler (writes `dist/bundle.js` and copies `public/` into `dist/`), the local server at http://localhost:3000, and a TypeScript error check for the app and another for the tests.

To run the tests:
`npm test` <-- the quick suite (unit tests, under two seconds), once
`npm run test:watch` <-- reruns the quick tests as files change
`npm run test:full` <-- the full suite: the quick tests plus the slower ones (exhaustive sweeps, jsdom, file-system checks); run it before merging a branch, and CI runs it

`npm test`, `npm run test:full` and `npm run build` type-check the code first, so a type error stops them.

### Running one test file or one named test
To run a single test file, give `npm test` (or `npm run test:full`, for a file under `tests/dom/` or `tests/architecture/`, or a `*.full.test.ts` file) part of its path after a `--`:
`npm test -- tests/unit/settings/print-size.test.ts` <-- one file
`npm test -- topic-settings` <-- every file whose path contains "topic-settings"

To run a single named test, add `-t` and part of the test's name. The name is matched against the `describe` titles and the test title joined together:
`npx vitest run tests/unit/settings/print-size.test.ts -t "rounds a fraction"` <-- one test
`npx vitest run tests/unit/settings/print-size.test.ts -t "clampHalfPageCount"` <-- every test under that `describe`

`npx vitest run` skips the Node version check and the type check that `npm test` does first, so run `nvm use` before it.

### How `src/` is organized
`src/` is grouped by job, and imports may only flow downward, so the code stays easy to follow and nothing ends up tangled in a circle:
* `types.ts`, `constants.ts` and `asset-manager.ts` are shared leaves. They import nothing from the folders below.
* `text/` holds every word a person reads, as a catalog per language (`english.ts` today). It may import only the shared leaves, and every other folder may read it.
* `worksheet/` is the page layout and PDF assembly. `settings/` is the pure logic for what the user chooses. Both may import only `text/` and the shared leaves.
* `exercises/` (with `kana/` and `geography/` inside) holds one drawing module per topic. It may import `worksheet/`, `text/` and the shared leaves, and the topics do not import each other.
* `generator/` plans and deals the exercises. It may import `exercises/`, `worksheet/`, `text/` and the shared leaves.
* `ui/` is the DOM code. It may import `settings/`, `text/` and the shared leaves.
* `main.ts`, `make-example-sheet.ts` and `utils.ts` are the app-level files and may import anything. Nothing imports `main.ts`, and only these three files import `utils.ts`.

The purpose is to keep logic you can test in Node (`settings/`, `generator/`) apart from code that needs a browser (`ui/`), and to stop low-level folders from depending on high-level ones. `tests/architecture/src-folder-dependencies.test.ts` enforces it: any import that breaks the rule fails `npm run test:full` with one sentence naming the file and the import. The full rule is in `agents/AGENTS.md`, section 7.

### Adding a folder
* **A new topic under `exercises/`** (for example `exercises/letters/`) needs no setup. Put the files there and the check treats them as exercises. Add tests in the matching `tests/unit/exercises/letters/` folder.
* **A new top-level folder in `src/`** is rejected by the dependency check until it is added to the rule. Make one only for a distinct job with at least two files, and then:
    1. In `tests/support/folder-dependencies.ts`, add the folder to the `Area` type and to `FOLDER_AREAS`.
    2. Add its entry to `ALLOWED_TARGETS` (the compiler complains until you do), listing the folders it may import.
    3. Add the new area to the `ALLOWED_TARGETS` list of each folder that may import it. If nothing may, leave it out.
    4. In `tests/architecture/dependency-checker.test.ts`, add a file in the new folder to `PRETEND_PROJECT`, plus a few allowed and rejected import cases.
    5. Update the folder list in `agents/AGENTS.md` section 7 and the summary above.
    6. Move files with `git mv` (so history follows), fix the imports, mirror the tests under `tests/unit/<folder>/`, and run `npm test`, `npm run test:types` and `npx tsc --noEmit`.

## Deployment
To deploy, run:
`npm run build` <-- first runs `node build.js` which copies `public/` into `dist/`, then overwrites `dist/bundle.js` with the minified bundle
Then use everything in the `dist` folder.

## Matching worksheets to answer keys
Every half-page carries three words along its right edge, such as `drum.sock.oasis`, and its answer key carries the same three. The words come from a hash of what the half-page draws (`src/worksheet/half-page-identifier.ts`) and a 1,024-word list (`src/worksheet/identifier-words.ts`), so nothing is stored.

## Printing the answers
The Key menu beside the Make button chooses where the answer pages go:
* **At the end** (the default): every question page, then every answer page.
* **On the back:** each question page is followed by its own answers, so a double-sided print has questions on the front of every sheet and their answers behind them. Flip on the **long** edge; a short-edge flip puts the answers upside down behind the wrong half.

Tracing topics (hiragana, katakana, Chinese characters, cursive) have no answers, and nor does the first spelling page. When nothing else is chosen, the PDF holds question pages only, whichever is picked.

## Spelling words
Type up to ten words in the box on the Spelling card, one per line, each with an optional definition after a colon:

`friend: a person you like and enjoy spending time with`

Names and places work too, and capitals print as typed: `Maya`, `New York`, `Mary-Kate`, `St. Louis`, `José`. A word can have up to 14 letters, not counting spaces and marks, and no digits. Definitions print on two lines, so ten words or fewer is best; the box says which ones may be cut off. A word typed without a definition gets one from the built-in dictionary, or a line to write one on if the dictionary does not know it. A word typed with a capital is taken for a name, so Rose does not get the flower's definition. The list is saved in the browser until it is changed.

Spelling takes one space on every half-page. Print a set at once and use it in order, at any pace: the whole list to trace comes first, then a few words at a time, and in sets of five or more half-pages a blank spelling check comes last. An adult reads the words aloud from the answer key, which says which word is meant when two sound alike: "write (not right)". The answer pages of the practice in between show the whole list in small type, for review on any day.

### Choosing words from a list
The switch on the Spelling card offers two kinds of list. **Use these words** puts the chosen one in the box, where it can still be edited.
* **By grade:** pick a level, preschool to fifth grade, and a week. Every week is a fixed list of ten: about five new words of one spelling pattern, one that breaks the rule when there is a good one, and four from earlier weeks to review. Week 4 is the same for everyone, and a grade has 27 to 33 weeks (kindergarten 17). The browser remembers the week of each grade; it never moves on by itself.
* **By theme:** parts of the body, a flower, a dog or a building, and words about Martin Luther King Jr. The level does not matter here, and things go by their proper names, such as sepal and threshold.

Preschool words can be sounded out, and kindergarten words are short ones worth knowing at a glance. The 1,086 words by grade are listed in `agents/spelling-words.md`, and `agents/spelling-guide.md` explains the choices. The grades and the teaching order are a rough measure and our own judgment, not research.

### Spelling word credits
Most of the words come from the [Basic English ordered wordlist](https://simple.wikipedia.org/wiki/Wikipedia:Basic_English_ordered_wordlist) on Simple English Wikipedia, after C. K. Ogden, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Changes made: the words are sorted into grades and patterns, some are left out, others are added, and the definitions were written for this project. `src/settings/spelling-dictionary.ts` and `agents/spelling-words.md` are shared under the same license, unlike the rest of the code. The sight words follow Edward William Dolch's "A Basic Sight Vocabulary" (*The Elementary School Journal*, 1936).

## Kana stroke-order images and credits
The guide characters are cropped from two tables on Wikimedia Commons, both used under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/):
* **Hiragana:** `public/img/hiragana-stroke-order.png`, from [Table hiragana.svg](https://commons.wikimedia.org/wiki/File:Table_hiragana.svg) (February 2007), by User:Pmx, based on "Table hiragana.jpg" by Karine Widmer of [escale-japon.com](http://www.escale-japon.com).
* **Katakana:** `public/img/katakana-stroke-order.png`, from [Table katakana-be.svg](https://commons.wikimedia.org/wiki/File:Table_katakana-be.svg) (29 December 2014), by Paganetz. Its Belarusian labels fall outside the crop.

Changes made: each table is a 3840 x 2320 PNG copy, and single characters are cropped from it and scaled. In the katakana table, two stroke numbers were corrected before copying: the 1 and 2 of メ (me) were the wrong way round, and the third stroke of ヲ (wo) had no number. The license asks for the credits in the page footer, and asks that adapted versions of the images be shared under the same license.

The drawings behind both images are in `source-art/`, for remaking them at another size; the app does not load them. `Table_hiragana.svg` is as downloaded, and `Table_katakana-be-fixed-stroke-order.svg` carries the two corrections above. A new size also means new crop measurements in `src/exercises/kana/kana-exercise.ts`.

## Mascot art and credits
Each half-page carries a black-and-white animal in a speech bubble, to be colored in. The animals come from the sheet at `public/img/mascots/various-animals.svg`, from [abbythepup.com](https://www.abbythepup.com). Its About Us page (read 2026-10-19) says: "The content is provided under a Creative Commons Public Domain Dedication (CC0)." The credit in the page footer is a courtesy, not a requirement. The site's Terms and Conditions page carries standard all-rights-reserved wording that does not match; this project follows the explicit CC0 statement.

`scripts/split-mascots.mjs` cuts the sheet into one outline-only SVG per animal in `public/img/mascots/animals/`. Run it again after changing its settings:
`node scripts/split-mascots.mjs`

`public/img/mascots/bear.svg`, `owl.svg` and `robot.svg` are hand-drawn spares that nothing uses yet.
