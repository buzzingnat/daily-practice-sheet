import { SpellingWord } from '../types';

// The spelling check prints one numbered line per word, and ten is all the quadrant holds
export const MAXIMUM_SPELLING_WORDS = 10;
export const MAXIMUM_WORD_LETTERS = 14;

// A definition always prints on two lines, shrinking to fit. Past these limits even the smallest
// readable type runs out of paper, so the person is warned while there is still time to edit.
export const MAXIMUM_DEFINITION_WORDS = 10;
export const MAXIMUM_DEFINITION_LETTERS = 65;

export type SpellingProblem =
    // Not a word the sheet can print: digits, stray marks, letters the cursive font lacks
    | { kind: 'unusable'; text: string }
    | { kind: 'long-word'; word: string }
    | { kind: 'repeated'; word: string }
    | { kind: 'too-many'; word: string }
    // The word is kept; only the tail of its definition is at risk. Few but long words are a trouble of their own.
    | { kind: 'long-definition'; word: string; wordCount: number }
    | { kind: 'long-definition-words'; word: string };

export interface SpellingList {
    words: SpellingWord[];
    problems: SpellingProblem[];
}

// Letters with or without accents, as many as the cursive font can write. Names and places may join
// several with an apostrophe, a hyphen, a space or a full stop: Mary-Kate, New York, St. Louis.
const LETTERS = '[A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u00FF]+';
const USABLE_WORD = new RegExp(`^${LETTERS}(?:(?:[\\u2019-]|\\. ?| )${LETTERS})*$`);

// Only a name may end in a full stop, as in "Jr."; after any other word it is a slip
function isUsableWord(word: string): boolean {
    return USABLE_WORD.test(/\p{Lu}.*\.$/u.test(word) ? word.slice(0, -1) : word);
}

/**
 * The word as typed, capitals and all, since only the person knows whether a rose is a Rose. Tidied where
 * it cannot matter: single spaces, and the curly apostrophe, which phones type unasked and keyboards never do.
 */
export function normalizeSpellingWord(typedWord: string): string {
    return typedWord.trim().normalize('NFC').replace(/\s+/g, ' ').replace(/['\u2018\u2019]/g, '\u2019');
}

function countLetters(word: string): number {
    return word.replace(/[\u2019\-. ]/g, '').length;
}

// A colon parts the word from its definition, or a tab, which is what a pasted table brings
export function splitSpellingLine(line: string): { typedWord: string; definition: string } {
    const separatorIndex = line.search(/[:\t]/);
    if (separatorIndex === -1) {
        return { typedWord: line.trim(), definition: '' };
    }
    return {
        typedWord: line.slice(0, separatorIndex).trim(),
        definition: line.slice(separatorIndex + 1).trim().replace(/\s+/g, ' ')
    };
}

/**
 * Reads the typed list: one word per line, with an optional definition. A line that cannot be used is reported and passed over;
 * the person's text is theirs, and is never edited behind their back.
 */
export function parseSpellingList(text: string): SpellingList {
    const words: SpellingWord[] = [];
    const problems: SpellingProblem[] = [];

    text.split(/\r?\n/).forEach((line) => {
        const trimmedLine = line.trim();
        if (trimmedLine === '') {
            return;
        }
        const { typedWord, definition } = splitSpellingLine(trimmedLine);
        const word = normalizeSpellingWord(typedWord);

        if (!isUsableWord(word)) {
            problems.push({ kind: 'unusable', text: typedWord || trimmedLine });
        } else if (countLetters(word) > MAXIMUM_WORD_LETTERS) {
            problems.push({ kind: 'long-word', word });
        } else if (words.some((kept) => kept.word === word)) {
            problems.push({ kind: 'repeated', word });
        } else if (words.length === MAXIMUM_SPELLING_WORDS) {
            problems.push({ kind: 'too-many', word });
        } else {
            words.push({ word, definition });
            const definitionWordCount = definition === '' ? 0 : definition.split(' ').length;
            if (definitionWordCount > MAXIMUM_DEFINITION_WORDS) {
                problems.push({ kind: 'long-definition', word, wordCount: definitionWordCount });
            } else if (definition.length > MAXIMUM_DEFINITION_LETTERS) {
                problems.push({ kind: 'long-definition-words', word });
            }
        }
    });

    return { words, problems };
}

// A list as the person would have typed it, ready to edit
export function writeSpellingList(words: readonly SpellingWord[]): string {
    return words.map(({ word, definition }) => `${word}: ${definition}`).join('\n');
}
