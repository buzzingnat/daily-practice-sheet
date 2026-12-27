import { SPELLING_GRADES, SpellingGrade, SpellingWord } from '../types';
import { BASE_WORDS, SOUND_ALIKES, SPELLING_PATTERNS } from './spelling-dictionary';
import { normalizeSpellingWord, splitSpellingLine } from './spelling-list';

export interface TaughtPattern {
    name: string;
    words: string[];
    ruleBreakers: string[];
}

const ENTRIES = SPELLING_PATTERNS.map(({ grade, name, list, ruleBreakers }) => {
    const words = list.trim().split('\n').map((line): SpellingWord => {
        const { typedWord, definition } = splitSpellingLine(line.trim());
        return { word: normalizeSpellingWord(typedWord), definition };
    });
    return { grade, name, words, ruleBreakers: (ruleBreakers ?? []).map(normalizeSpellingWord) };
});

const DEFINITIONS = new Map(ENTRIES.flatMap(({ words }) => words.map(({ word, definition }) => [word, definition] as const)));

const GRADES = new Map(ENTRIES.flatMap(({ grade, words }) => words.map(({ word }) => [word, grade] as const)));

const PARTNERS = new Map(SOUND_ALIKES.map((group) => group.map(normalizeSpellingWord)).flatMap((group) => {
    return group.map((word) => [word, group.filter((other) => other !== word)] as const);
}));

function findSoundAlikes(word: string): readonly string[] {
    return PARTNERS.get(word) ?? [];
}

/**
 * Fills in what the dictionary knows about a typed word: a definition where none was typed, and the
 * words it could be mistaken for by ear. What the person typed always wins.
 */
export function completeSpellingWord({ word, definition }: SpellingWord): SpellingWord {
    const soundAlikes = findSoundAlikes(word);
    const completed = { word, definition: definition !== '' ? definition : DEFINITIONS.get(word) ?? '' };
    return soundAlikes.length > 0 ? { ...completed, soundAlikes } : completed;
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

export function isInGradeOrYounger(word: string, grade: SpellingGrade): boolean {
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
