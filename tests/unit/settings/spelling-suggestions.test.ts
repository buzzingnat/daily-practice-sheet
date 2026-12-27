import { expect, test } from 'vitest';
import { BASE_WORDS, SOUND_ALIKES, SPELLING_PATTERNS } from '../../../src/settings/spelling-dictionary';
import { MAXIMUM_SPELLING_WORDS, normalizeSpellingWord, parseSpellingList } from '../../../src/settings/spelling-list';
import { SuggestedList, suggestSpellingWords, writeSpellingList } from '../../../src/settings/spelling-suggestions';
import { SPELLING_GRADES, SpellingGrade } from '../../../src/types';
import { createSeededRandom } from '../../support/seeded-random';

const REVIEW_WORDS = 4;
const PATTERNS = SPELLING_PATTERNS.map(({ grade, name, list, ruleBreakers }) => {
    const lines = list.trim().split('\n').map((line) => line.trim());
    return { grade, name, lines, words: lines.map((line) => parseSpellingList(line).words[0]?.word ?? ''), ruleBreakers: ruleBreakers ?? [] };
});
const RANKS = new Map(PATTERNS.flatMap(({ grade, words }) => words.map((word) => [word, SPELLING_GRADES.indexOf(grade)] as const)));
const GROUPS = SOUND_ALIKES.map((group) => group.map(normalizeSpellingWord));

function isKnownBy(word: string, grade: SpellingGrade): boolean {
    return (RANKS.get(word) ?? Infinity) <= SPELLING_GRADES.indexOf(grade);
}

function listMissingPartners(words: readonly string[], grade: SpellingGrade): string[] {
    return GROUPS
        .filter((group) => group.some((word) => words.includes(word)))
        .flatMap((group) => group.filter((word) => isKnownBy(word, grade) && !words.includes(word)));
}

test('holds only words the sheet can print, each once and defined, with rule breakers and base words a grade knows', () => {
    const offenders = PATTERNS.flatMap(({ lines }) => lines.filter((line) => {
        const { words, problems } = parseSpellingList(line);
        return problems.length > 0 || !words[0]?.definition;
    }));
    const known = PATTERNS.flatMap(({ words }) => words);
    offenders.push(...known.filter((word, index) => known.indexOf(word) !== index));
    offenders.push(...GROUPS.flat().filter((word) => !known.includes(word)));
    PATTERNS.forEach(({ grade, name, words, ruleBreakers }) => {
        offenders.push(...ruleBreakers
            .filter((word) => !isKnownBy(word, grade) || words.includes(word) || GROUPS.flat().includes(word))
            .map((word) => `${name}: ${word}`));
    });
    Object.entries(BASE_WORDS).forEach(([word, baseWord]) => {
        if ((RANKS.get(baseWord) ?? Infinity) > (RANKS.get(word) ?? -1)) {
            offenders.push(`${word} from ${baseWord}`);
        }
    });
    expect(offenders).toEqual([]);
});

test('teaches every pattern in order, repeats no new word until the grade runs out, and mixes in review', () => {
    const offenders: string[] = [];
    SPELLING_GRADES.forEach((grade, gradeIndex) => {
        const random = createSeededRandom(gradeIndex + 1);
        const patterns = PATTERNS.filter((pattern) => pattern.grade === grade);
        const gradeWords = patterns.flatMap(({ words }) => words);
        const history: SuggestedList[] = [];
        let usedWords: string[] = [];
        let restartCount = 0;
        for (let round = 0; restartCount < 1 && round < 100; round++) {
            const { words: suggestedWords, ruleBreaker, reviewWords, listToRemember } = suggestSpellingWords(grade, history, false, random);
            const words = suggestedWords.map(({ word }) => word);
            const { newWords, startsOver, pattern } = listToRemember;
            const where = `${grade}, list ${round + 1} (${words.join(' ')})`;
            const pastWords = history.flatMap((list) => [...list.newWords, ...list.reviewWords]);
            const company = newWords.flatMap((word) => [BASE_WORDS[word] ?? '', ...GROUPS.filter((group) => group.includes(word)).flat()]);

            if (new Set(words).size !== MAXIMUM_SPELLING_WORDS || words.some((word) => !isKnownBy(word, grade))) {
                offenders.push(`${where} is not ten different words this grade knows`);
            }
            if (parseSpellingList(writeSpellingList(suggestedWords)).problems.length > 0) {
                offenders.push(`${where} does not fit the box`);
            }
            if (listMissingPartners(words, grade).length > 0) {
                offenders.push(`${where} leaves a sound-alike behind`);
            }
            if (round < patterns.length && pattern !== patterns[round]?.name) {
                offenders.push(`${where} teaches ${pattern} out of order`);
            }
            if (round < patterns.length && (patterns[round]?.ruleBreakers.length ?? 0) > 0 && ruleBreaker === undefined) {
                offenders.push(`${where} has no rule breaker`);
            }
            if (round >= 3 && (reviewWords.length !== REVIEW_WORDS || reviewWords.some((word) => !pastWords.includes(word) && !company.includes(word)))) {
                offenders.push(`${where} does not review four words seen before`);
            }
            const isBaseWordMissing = newWords.some((word) => BASE_WORDS[word] && !words.includes(BASE_WORDS[word]));
            if (round >= 3 && isBaseWordMissing && reviewWords.some((word) => !company.includes(word))) {
                offenders.push(`${where} reviews an older word before a base word`);
            }
            if (startsOver !== gradeWords.every((word) => usedWords.includes(word))) {
                offenders.push(`${where} starts over at the wrong time`);
            }
            if (!startsOver && round >= 3 && usedWords.length + MAXIMUM_SPELLING_WORDS < gradeWords.length && newWords.some((word) => usedWords.includes(word))) {
                offenders.push(`${where} calls an old word new`);
            }
            restartCount = restartCount + (startsOver ? 1 : 0);
            usedWords = startsOver ? newWords : [...usedWords, ...newWords];
            history.push(listToRemember);
        }
        if (restartCount === 0) {
            offenders.push(`${grade} never ran out of words`);
        }
        const nextList = suggestSpellingWords(grade, history, false, random).listToRemember;
        if (nextList.startsOver || nextList.pattern !== patterns[1]?.name) {
            offenders.push(`${grade} does not go on to its second pattern after starting over`);
        }
    });
    expect(offenders).toEqual([]);
});

test('stays on a pattern when asked, with unseen words and another rule breaker', () => {
    const random = createSeededRandom(7);
    const history: SuggestedList[] = [];
    const suggest = (isSamePattern: boolean): ReturnType<typeof suggestSpellingWords> => {
        const suggestion = suggestSpellingWords('1st', history, isSamePattern, random);
        history.push(suggestion.listToRemember);
        return suggestion;
    };
    // Nothing to repeat yet, so it starts at the beginning
    suggest(true);
    const first = suggest(false);
    const again = suggest(true);
    expect(again.patternNames).toEqual([first.listToRemember.pattern]);
    expect(again.listToRemember.newWords.filter((word) => first.listToRemember.newWords.includes(word))).toEqual([]);
    expect(again.ruleBreaker).not.toBe(first.ruleBreaker);
    // Long after its words have run out, the pattern still answers
    for (let press = 0; press < 12; press++) {
        expect(suggest(true).words).toHaveLength(MAXIMUM_SPELLING_WORDS);
    }
    expect(suggest(true).listToRemember.pattern).toBe(first.listToRemember.pattern);
});
