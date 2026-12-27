export type GradeLevel = '1st' | '2nd' | '3rd';

// One list, so the UI buttons and the generator cannot disagree about what exists.
export const TOPIC_KEYS = [
    'fractions', 'addition', 'subtraction', 'multiplication', 'division', 'skipCounting',
    'setTime', 'tellTime', 'hiragana', 'katakana', 'chineseCharacters',
    'cursiveLetters', 'spelling', 'continents', 'countries'
] as const;

export type TopicKey = typeof TOPIC_KEYS[number];

// How much of each topic card to show: the full card, or a thumbnail with short text.
export const VIEW_MODES = ['normal', 'compact'] as const;

export type ViewMode = typeof VIEW_MODES[number];

// Where the answer pages go: after all the questions, or each behind its own sheet when printed double-sided.
export const ANSWER_PLACEMENTS = ['at-the-end', 'on-the-back'] as const;

export type AnswerPlacement = typeof ANSWER_PLACEMENTS[number];

// A source of numbers in [0, 1). Checks pass a seeded one in place of Math.random,
// because a test that changes its mind every run proves very little.
export type RandomSource = () => number;

// Four topics in reading order: top left, top right, bottom left, bottom right.
export type QuadrantTopics = readonly [TopicKey, TopicKey, TopicKey, TopicKey];

// The continents where people live, with Central America and the Caribbean given a view of
// their own. Antarctica is left to the penguins.
export const POPULATED_REGIONS = [
    'Africa', 'Asia', 'Central America', 'Europe', 'North America', 'Oceania', 'South America'
] as const;

export type PopulatedRegion = typeof POPULATED_REGIONS[number];

// Degrees on the globe, longitude first, the way d3 insists on having them.
export type GeographicPoint = readonly [longitude: number, latitude: number];

// Two ways to write the same sounds: one for native words, one for borrowed ones.
export type KanaScript = 'hiragana' | 'katakana';

// One chip per row of the kana chart, whichever the script. The last row is wa, wo and the lone n.
export const KANA_ROWS = [
    'vowels', 'k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'wn'
] as const;

export type KanaRow = typeof KANA_ROWS[number];

// The Montessori sets for cursive lowercase, in the order they are introduced (after Cathie
// Perolman's color-coded groups): each set but the last holds one vowel and three consonants.
// first group is included as easier to write based on shape
export const CURSIVE_GROUPS = [
    'i-l-c-n', 's-m-a-t', 'c-r-i-p', 'b-f-o-g', 'h-j-u-l', 'd-w-e-n', 'k-q-v-x-y-z'
] as const;

export type CursiveGroup = typeof CURSIVE_GROUPS[number];

// How the cursive quadrant spends its practice area: one large line, or two lines of smaller letters
export const CURSIVE_LAYOUT_NAMES = ['one-large-line', 'two-lines'] as const;

export type CursiveLayoutName = typeof CURSIVE_LAYOUT_NAMES[number];

export const DEFAULT_CURSIVE_LAYOUT: CursiveLayoutName = 'one-large-line';

// The Chinese word groups, in the order a class meets them: fewest strokes and most useful words first,
// so a parent can say how far a child has come and mean everything before it too
export const CHINESE_GROUPS = [
    'numbers', 'describing', 'family', 'pronouns', 'greetings', 'verbs', 'things', 'colors', 'questions'
] as const;

export type ChineseGroup = typeof CHINESE_GROUPS[number];

// Which groups a sheet draws from: the chosen group and every earlier one, or the chosen group alone
export const CHINESE_SCOPES = ['up-to', 'only'] as const;

export type ChineseScope = typeof CHINESE_SCOPES[number];

// How hard the listed spelling words are, roughly. Preschool words can be sounded out and
// kindergarten words are known at a glance; from first grade on, the spelling has to be learned.
export const SPELLING_GRADES = ['preschool', 'kindergarten', '1st', '2nd', '3rd', '4th', '5th'] as const;

export type SpellingGrade = typeof SPELLING_GRADES[number];

// Where the words for the text box come from: a grade's week, or a theme that heeds no grade
export const SPELLING_MODES = ['grade', 'theme'] as const;

export type SpellingMode = typeof SPELLING_MODES[number];

// A word to spell, and what it means; the definition is empty when nobody supplied one
export interface SpellingWord {
    word: string;
    definition: string;
    // Words the ear could take it for, so whoever reads the answer key aloud can say which is meant
    soundAlikes?: readonly string[];
}

// The four things a spelling quadrant can be: the whole list to trace, a few words to trace beside their
// definitions, a few to trace and then copy, or the whole list again as blank lines
export interface SpellingSection {
    kind: 'list' | 'definitions' | 'copy' | 'check';
    words: readonly SpellingWord[];
    // The whole list, for the answer key to show whichever few words are being practiced
    allWords: readonly SpellingWord[];
}

// Topics that come with a settings panel
export const CONFIGURABLE_TOPICS = [
    'fractions', 'addition', 'subtraction', 'multiplication', 'division', 'skipCounting', 'hiragana', 'katakana', 'chineseCharacters',
    'cursiveLetters', 'spelling', 'countries'
] as const;

export type ConfigurableTopic = typeof CONFIGURABLE_TOPICS[number];

// Settings panels. A topic usually has one, named for the topic, but may have several.
export const PANEL_IDS = [
    'fractions', 'addition', 'subtraction', 'multiplication', 'division', 'skipCounting', 'hiragana', 'katakana', 'chineseCharacters',
    'chineseScope', 'cursiveLetters', 'cursiveLayout', 'spelling', 'countries'
] as const;

export type PanelId = typeof PANEL_IDS[number];

// Times tables use the numbers the user chose; the two-digit mode needs no numbers at all
export type MultiplicationSettings =
    | { mode: 'tables'; factors: readonly number[] }
    | { mode: 'two-digit' };

// What the generator reads: validated, typed, and never empty
export interface TopicSettings {
    fractions: { level: GradeLevel };
    addition: { level: GradeLevel };
    subtraction: { level: GradeLevel };
    multiplication: MultiplicationSettings;
    division: { level: GradeLevel };
    skipCounting: { level: GradeLevel };
    hiragana: { rows: readonly KanaRow[] };
    katakana: { rows: readonly KanaRow[] };
    chineseCharacters: { group: ChineseGroup; scope: ChineseScope };
    cursiveLetters: { groups: readonly CursiveGroup[]; layout: CursiveLayoutName };
    spelling: { words: readonly SpellingWord[] };
    countries: { regions: readonly PopulatedRegion[] };
}
