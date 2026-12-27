import { SpellingWord } from '../types';

// The spelling check prints one numbered line per word, and ten is all the quadrant holds
export const MAXIMUM_SPELLING_WORDS = 10;
export const MAXIMUM_WORD_LETTERS = 14;

// A definition always prints on two lines, shrinking to fit. Past these limits even the smallest
// readable type runs out of paper, so the person is warned while there is still time to edit.
export const MAXIMUM_DEFINITION_WORDS = 10;
export const MAXIMUM_DEFINITION_LETTERS = 65;

export type SpellingProblem =
    // Not a word the sheet can print: spaces, digits, accents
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

// Words that are never without their capital
const CAPITALIZED_WORDS = [
    'I',
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
    'January', 'February', 'April', 'June', 'July', 'August', 'September', 'October', 'November', 'December'
];

// These lead double lives, as months and as ordinary words, so the typed capital decides
const SOMETIMES_CAPITALIZED_WORDS = ['March', 'May'];

/**
 * One spelling for one word, however it was typed: lowercase, but for "I" and the calendar, and with the curly
 * apostrophe, which phones type unasked and keyboards never do.
 */
export function normalizeSpellingWord(typedWord: string): string {
    const trimmedWord = typedWord.trim();
    if (SOMETIMES_CAPITALIZED_WORDS.includes(trimmedWord)) {
        return trimmedWord;
    }
    const word = trimmedWord.toLowerCase().replace(/['\u2018\u2019]/g, '\u2019');
    return CAPITALIZED_WORDS.find((capitalized) => capitalized.toLowerCase() === word) ?? word;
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

        if (!/^(?:I|[A-Z]?[a-z]+(?:\u2019[a-z]+)*)$/.test(word)) {
            problems.push({ kind: 'unusable', text: typedWord || trimmedLine });
        } else if (word.replace(/\u2019/g, '').length > MAXIMUM_WORD_LETTERS) {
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
