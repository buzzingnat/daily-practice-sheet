import { SpellingWord } from '../types';

// The spelling check prints one numbered line per word, and ten is all the quadrant holds
export const MAXIMUM_SPELLING_WORDS = 10;
export const MAXIMUM_WORD_LETTERS = 12;

// A definition always prints on two lines, shrinking to fit. Past these limits even the smallest
// readable type runs out of paper, so the person is warned while there is still time to edit.
export const MAXIMUM_DEFINITION_WORDS = 10;
export const MAXIMUM_DEFINITION_LETTERS = 65;

export type SpellingProblem =
    // Not a word the sheet can print: spaces, digits, accents, apostrophes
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

/**
 * Reads the typed list: one word per line, with an optional definition after a colon (or a tab,
 * which is what a pasted table brings). A line that cannot be used is reported and passed over;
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
        const separatorIndex = trimmedLine.search(/[:\t]/);
        const typedWord = separatorIndex === -1 ? trimmedLine : trimmedLine.slice(0, separatorIndex);
        const typedDefinition = separatorIndex === -1 ? '' : trimmedLine.slice(separatorIndex + 1);
        const word = typedWord.trim().toLowerCase();
        const definition = typedDefinition.trim().replace(/\s+/g, ' ');

        if (!/^[a-z]+$/.test(word)) {
            problems.push({ kind: 'unusable', text: typedWord.trim() || trimmedLine });
        } else if (word.length > MAXIMUM_WORD_LETTERS) {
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
