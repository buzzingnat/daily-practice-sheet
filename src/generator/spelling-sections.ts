import { RandomSource, SpellingSection, SpellingWord } from '../types';
import { shuffleInPlace } from './shuffled-deck';

const DEFINITION_WORDS_PER_SECTION = 4;
const COPY_WORDS_PER_SECTION = 3;

// A set shorter than this would test words it never got around to teaching
const MINIMUM_SECTIONS_FOR_CHECK = 5;

/**
 * Lays out one set's spelling in the order it prints: the whole list to meet the words, then
 * tracing with definitions and copying by turns, then a check to see what stuck. Each practice
 * section takes the words its own kind has used least, then those practiced least overall, then
 * those that have waited longest. So no word is copied twice until every word has been copied once.
 */
export function planSpellingSections(
    words: readonly SpellingWord[],
    sectionCount: number,
    random: RandomSource
): SpellingSection[] {
    if (words.length === 0) {
        throw new Error('Spelling needs at least one word.');
    }

    const histories = words.map((word) => ({ word, uses: { definitions: 0, copy: 0 }, lastSection: 0 }));
    const takeWords = (kind: 'definitions' | 'copy', wanted: number, sectionIndex: number): SpellingWord[] => {
        // Shuffle first; the sort is stable, so whatever ties remain are settled by chance
        const candidates = [...histories];
        shuffleInPlace(candidates, random);
        candidates.sort((first, second) => {
            return first.uses[kind] - second.uses[kind]
                || (first.uses.definitions + first.uses.copy) - (second.uses.definitions + second.uses.copy)
                || first.lastSection - second.lastSection;
        });
        return candidates.slice(0, wanted).map((history) => {
            history.uses[kind] = history.uses[kind] + 1;
            history.lastSection = sectionIndex;
            return history.word;
        });
    };

    const hasCheck = sectionCount >= MINIMUM_SECTIONS_FOR_CHECK;
    return Array.from({ length: sectionCount }, (unused, sectionIndex): SpellingSection => {
        if (sectionIndex === 0) {
            return { kind: 'list', words, allWords: words };
        } else if (hasCheck && sectionIndex === sectionCount - 1) {
            return { kind: 'check', words, allWords: words };
        } else if (sectionIndex % 2 === 1) {
            return { kind: 'definitions', words: takeWords('definitions', DEFINITION_WORDS_PER_SECTION, sectionIndex), allWords: words };
        } else {
            return { kind: 'copy', words: takeWords('copy', COPY_WORDS_PER_SECTION, sectionIndex), allWords: words };
        }
    });
}
