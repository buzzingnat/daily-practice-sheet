import { expect, test } from 'vitest';
import { BASE_WORDS, SOUND_ALIKES, SPELLING_PATTERNS } from '../../../src/settings/spelling-dictionary';
import { MAXIMUM_SPELLING_WORDS, normalizeSpellingWord, parseSpellingList, writeSpellingList } from '../../../src/settings/spelling-list';
import { listSpellingWeeks } from '../../../src/settings/spelling-weeks';
import { listThemes } from '../../../src/settings/spelling-word-lookup';
import { SPELLING_GRADES, SpellingGrade } from '../../../src/types';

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

test('every theme has ten different words that fit the box, each defined', () => {
    const offenders = listThemes().filter(({ words }) => {
        const reading = parseSpellingList(writeSpellingList(words));
        return reading.problems.length > 0 || reading.words.length !== MAXIMUM_SPELLING_WORDS || words.some(({ definition }) => definition === '');
    });
    expect(offenders.map(({ name }) => name)).toEqual([]);
});

test('teaches every pattern in order and every word of the grade, and mixes in review', () => {
    const offenders: string[] = [];
    SPELLING_GRADES.forEach((grade) => {
        const patterns = PATTERNS.filter((pattern) => pattern.grade === grade);
        const gradeWords = patterns.flatMap(({ words }) => words);
        const taughtWords: string[] = [];
        const pastWords: string[] = [];
        listSpellingWeeks(grade).forEach(({ words: weekWords, patternNames, newWords, ruleBreaker, reviewWords }, index) => {
            const words = weekWords.map(({ word }) => word);
            const where = `${grade}, week ${index + 1} (${words.join(' ')})`;
            const company = newWords.flatMap((word) => [BASE_WORDS[word] ?? '', ...GROUPS.filter((group) => group.includes(word)).flat()]);

            if (new Set(words).size !== MAXIMUM_SPELLING_WORDS || words.some((word) => !isKnownBy(word, grade))) {
                offenders.push(`${where} is not ten different words this grade knows`);
            }
            if (parseSpellingList(writeSpellingList(weekWords)).problems.length > 0) {
                offenders.push(`${where} does not fit the box`);
            }
            if (listMissingPartners(words, grade).length > 0) {
                offenders.push(`${where} leaves a sound-alike behind`);
            }
            const expectedPattern = patterns[index];
            if (expectedPattern && patternNames[0] !== expectedPattern.name) {
                offenders.push(`${where} teaches ${patternNames[0]} out of order`);
            }
            if (expectedPattern && expectedPattern.ruleBreakers.length > 0 && ruleBreaker === undefined) {
                offenders.push(`${where} has no rule breaker`);
            }
            if (index >= 3 && (reviewWords.length < REVIEW_WORDS || reviewWords.some((word) => !pastWords.includes(word) && !company.includes(word)))) {
                offenders.push(`${where} does not review four words seen before`);
            }
            const isBaseWordMissing = newWords.some((word) => BASE_WORDS[word] && !words.includes(BASE_WORDS[word]));
            if (index >= 3 && isBaseWordMissing && reviewWords.some((word) => !company.includes(word))) {
                offenders.push(`${where} reviews an older word before a base word`);
            }
            if (newWords.some((word) => taughtWords.includes(word) || !gradeWords.includes(word))) {
                offenders.push(`${where} calls an old word new`);
            }
            taughtWords.push(...newWords);
            pastWords.push(...newWords, ...reviewWords);
        });
        offenders.push(...gradeWords.filter((word) => !taughtWords.includes(word)).map((word) => `${grade} never teaches ${word}`));
    });
    expect(offenders).toEqual([]);
});

test('brings another rule breaker when a pattern comes around again, and deals the same weeks on every computer', () => {
    const breakers = listSpellingWeeks('1st').filter(({ patternNames }) => patternNames[0] === 'Silent e').map(({ ruleBreaker }) => ruleBreaker);
    expect(breakers.length).toBeGreaterThan(1);
    expect(new Set(breakers.slice(0, 4)).size).toBe(Math.min(breakers.length, 4));
    // A new dictionary moves these words, and that is fine. The same dictionary must not.
    expect(listSpellingWeeks('2nd')[3]?.words.map(({ word }) => word)).toEqual(['flight', 'high', 'hi', 'mind', 'tight', 'right', 'sweet', 'chief', 'strange', 'should']);
});
