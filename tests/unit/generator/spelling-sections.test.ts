import { expect, test } from 'vitest';
import { planSpellingSections } from '../../../src/generator/spelling-sections';
import { countBy } from '../../support/count-by';
import { createSeededRandom } from '../../support/seeded-random';

const TEN_WORDS = 'abcdefghij'.split('').map((word) => ({ word, definition: '' }));

function planKinds(sectionCount: number): string[] {
    return planSpellingSections(TEN_WORDS, sectionCount, createSeededRandom(1)).map((section) => section.kind);
}

test('opens with the list, and closes with a check once a set is long enough to teach every word', () => {
    expect(planKinds(1)).toEqual(['list']);
    expect(planKinds(4)).toEqual(['list', 'definitions', 'copy', 'definitions']);
    expect(planKinds(5)).toEqual(['list', 'definitions', 'copy', 'definitions', 'check']);
});

test('practices all ten words before the check in five sections, never one twice in a section', () => {
    const offenders: string[] = [];
    for (let seed = 1; seed <= 50; seed++) {
        const practice = planSpellingSections(TEN_WORDS, 5, createSeededRandom(seed)).slice(1, -1);
        if (countBy(practice.flatMap((section) => section.words)).size !== TEN_WORDS.length) {
            offenders.push(`seed ${seed}: a word was never practiced`);
        }
        if (practice.some((section) => new Set(section.words).size !== section.words.length)) {
            offenders.push(`seed ${seed}: a section repeats a word`);
        }
    }
    expect(offenders).toEqual([]);
});

test('fills only as many rows as a short list has words', () => {
    const twoWords = TEN_WORDS.slice(0, 2);
    const sizes = planSpellingSections(twoWords, 5, createSeededRandom(1)).map((section) => section.words.length);
    expect(sizes).toEqual([2, 2, 2, 2, 2]);
});
