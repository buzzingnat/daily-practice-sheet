import { SPELLING_GRADES, SpellingGrade, SpellingWord } from '../types';
import { BASE_WORDS, SOUND_ALIKES, SPELLING_PATTERNS } from './spelling-dictionary';
import { normalizeSpellingWord, splitSpellingLine } from './spelling-list';
import { SPELLING_THEMES } from './spelling-themes';

export interface TaughtPattern {
    name: string;
    words: string[];
    ruleBreakers: string[];
}

export interface SpellingThemeWords {
    name: string;
    words: SpellingWord[];
}

function readList(list: string): SpellingWord[] {
    return list.trim().split('\n').map((line) => {
        const { typedWord, definition } = splitSpellingLine(line.trim());
        return { word: normalizeSpellingWord(typedWord), definition };
    });
}

const ENTRIES = SPELLING_PATTERNS.map(({ grade, name, list, ruleBreakers }) => {
    return { grade, name, words: readList(list), ruleBreakers: (ruleBreakers ?? []).map(normalizeSpellingWord) };
});

const THEME_ENTRIES = SPELLING_THEMES.map(({ name, list }) => ({ name, words: readList(list) }));

// Where a theme and a grade both define a word, the grade's meaning is the everyday one, and the last entry wins
const DEFINITIONS = new Map([...THEME_ENTRIES, ...ENTRIES].flatMap(({ words }) => {
    return words.filter(({ definition }) => definition !== '').map(({ word, definition }) => [word, definition] as const);
}));

// The words that always have a capital, by how they look without it: "monday" still means Monday
const CAPITALIZED_WORDS = new Map([...DEFINITIONS.keys()].map((word) => [word.toLowerCase(), word] as const).filter(([plain, word]) => {
    return plain !== word && !DEFINITIONS.has(plain);
}));

const GRADES = new Map(ENTRIES.flatMap(({ grade, words }) => words.map(({ word }) => [word, grade] as const)));

const PARTNERS = new Map(SOUND_ALIKES.map((group) => group.map(normalizeSpellingWord)).flatMap((group) => {
    return group.map((word) => [word, group.filter((other) => other !== word)] as const);
}));

// A capital the dictionary does not have marks a name, so Mark is not handed a scribble's definition
function findDictionaryForm(word: string): string {
    return DEFINITIONS.has(word) ? word : CAPITALIZED_WORDS.get(word) ?? word;
}

function findSoundAlikes(word: string): readonly string[] {
    return PARTNERS.get(word) ?? [];
}

/**
 * Fills in what the dictionary knows about a typed word: a definition where none was typed, and the
 * words it could be mistaken for by ear. What the person typed always wins.
 */
export function completeSpellingWord({ word, definition }: SpellingWord): SpellingWord {
    const dictionaryForm = findDictionaryForm(word);
    const soundAlikes = findSoundAlikes(dictionaryForm);
    const completed = { word, definition: definition !== '' ? definition : DEFINITIONS.get(dictionaryForm) ?? '' };
    return soundAlikes.length > 0 ? { ...completed, soundAlikes } : completed;
}

export function listThemes(): SpellingThemeWords[] {
    return THEME_ENTRIES.map(({ name, words }) => ({ name, words: words.map(completeSpellingWord) }));
}

// The patterns of one grade, in teaching order
export function listPatterns(grade: SpellingGrade): TaughtPattern[] {
    return ENTRIES
        .filter((entry) => entry.grade === grade)
        .map(({ name, words, ruleBreakers }) => ({ name, words: words.map(({ word }) => word), ruleBreakers }));
}

export function isInGrade(word: string, grade: SpellingGrade): boolean {
    return GRADES.get(word) === grade;
}

function isInGradeOrYounger(word: string, grade: SpellingGrade): boolean {
    const wordGrade = GRADES.get(word);
    return wordGrade !== undefined && SPELLING_GRADES.indexOf(wordGrade) <= SPELLING_GRADES.indexOf(grade);
}

// The word itself, then every word it sounds like that this grade is old enough for
export function listWithPartners(word: string, grade: SpellingGrade): string[] {
    return [word, ...findSoundAlikes(word).filter((other) => isInGradeOrYounger(other, grade))];
}

export function findBaseWord(word: string): string | undefined {
    return BASE_WORDS[word];
}
