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

test('hands every section the whole list, for the answer key', () => {
    const sections = planSpellingSections(TEN_WORDS, 6, createSeededRandom(1));
    expect(sections.filter((section) => section.allWords.length !== TEN_WORDS.length)).toEqual([]);
});

test('fills only as many rows as a short list has words', () => {
    const twoWords = TEN_WORDS.slice(0, 2);
    const sizes = planSpellingSections(twoWords, 5, createSeededRandom(1)).map((section) => section.words.length);
    expect(sizes).toEqual([2, 2, 2, 2, 2]);
});

test('repeats a word within one kind of exercise only once every word has had its turn there', () => {
    const offenders: string[] = [];
    for (let seed = 1; seed <= 50; seed++) {
        for (const sectionCount of [6, 8, 20]) {
            const sections = planSpellingSections(TEN_WORDS, sectionCount, createSeededRandom(seed));
            (['definitions', 'copy'] as const).forEach((kind) => {
                const dealt = sections.filter((section) => section.kind === kind).flatMap((section) => section.words);
                const counts = countBy(dealt);
                const perWord = TEN_WORDS.map((word) => counts.get(word) ?? 0);
                if (Math.max(...perWord) - Math.min(...perWord) > 1) {
                    offenders.push(`seed ${seed}, ${sectionCount} sections: ${kind} dealt ${perWord.join(' ')}`);
                }
            });
        }
        // Six sections hold fourteen practice words, so four must come twice, and none three times
        const practice = planSpellingSections(TEN_WORDS, 6, createSeededRandom(seed)).slice(1, -1);
        if (Math.max(...countBy(practice.flatMap((section) => section.words)).values()) > 2) {
            offenders.push(`seed ${seed}: a word came three times in six sections`);
        }
    }
    expect(offenders).toEqual([]);
});
