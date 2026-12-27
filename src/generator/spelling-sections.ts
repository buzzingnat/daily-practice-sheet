import { RandomSource, SpellingSection, SpellingWord } from '../types';
import { shuffleInPlace } from './shuffled-deck';

const DEFINITION_WORDS_PER_SECTION = 4;
const COPY_WORDS_PER_SECTION = 3;

// A set shorter than this would test words it never got around to teaching
const MINIMUM_SECTIONS_FOR_CHECK = 5;

/**
 * Lays out one set's spelling in the order it prints: the whole list to meet the words, then
 * tracing with definitions and copying by turns, then a check to see what stuck. The middle
 * words come from passes through the shuffled list, so none is skipped and none is a favorite,
 * and no word appears twice in one section.
 */
export function planSpellingSections(
    words: readonly SpellingWord[],
    sectionCount: number,
    random: RandomSource
): SpellingSection[] {
    if (words.length === 0) {
        throw new Error('Spelling needs at least one word.');
    }

    let waiting: SpellingWord[] = [];
    const takeWords = (wanted: number): SpellingWord[] => {
        const taken: SpellingWord[] = [];
        const wordsToTake = Math.min(wanted, words.length);
        while (taken.length < wordsToTake) {
            const nextIndex = waiting.findIndex((word) => !taken.includes(word));
            const next = waiting[nextIndex];
            if (next) {
                waiting.splice(nextIndex, 1);
                taken.push(next);
            } else {
                const freshPass = [...words];
                shuffleInPlace(freshPass, random);
                waiting = [...waiting, ...freshPass];
            }
        }
        return taken;
    };

    const hasCheck = sectionCount >= MINIMUM_SECTIONS_FOR_CHECK;
    return Array.from({ length: sectionCount }, (unused, sectionIndex): SpellingSection => {
        if (sectionIndex === 0) {
            return { kind: 'list', words };
        } else if (hasCheck && sectionIndex === sectionCount - 1) {
            return { kind: 'check', words };
        } else if (sectionIndex % 2 === 1) {
            return { kind: 'definitions', words: takeWords(DEFINITION_WORDS_PER_SECTION) };
        } else {
            return { kind: 'copy', words: takeWords(COPY_WORDS_PER_SECTION) };
        }
    });
}
