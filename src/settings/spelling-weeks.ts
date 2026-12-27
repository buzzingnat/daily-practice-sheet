import { SpellingGrade, SpellingWord } from '../types';
import { MAXIMUM_SPELLING_WORDS } from './spelling-list';
import {
    completeSpellingWord,
    findBaseWord,
    isInGrade,
    listPatterns,
    listWithPartners,
    TaughtPattern
} from './spelling-word-lookup';

const REVIEW_SEATS = 4;
// Last week, then three weeks back: soon enough to stick, then late enough to be a test
const FIRST_REVIEW_DISTANCES = [1, 3];
const SEATS_PER_REVIEWED_WEEK = 2;

// Any number would do, but changing it deals every family a new Week 5
const SHUFFLE_SEED = 2026;

export interface SpellingWeek {
    words: SpellingWord[];
    // Whose words are new, the week's own pattern first; more than one when it ran short
    patternNames: string[];
    newWords: string[];
    ruleBreaker?: string;
    reviewWords: string[];
}

type Shuffler = (words: readonly string[]) => string[];

// The same shuffle on every computer, so Week 4 is Week 4 for everyone. A Lehmer generator, small and plenty.
function createFixedShuffler(): Shuffler {
    let state = SHUFFLE_SEED;
    const next = (): number => {
        state = (state * 48271) % 2147483647;
        return state;
    };
    return (words) => words
        .map((word) => ({ word, position: next() }))
        .sort((first, second) => first.position - second.position)
        .map(({ word }) => word);
}

/**
 * One week the way the spelling guide builds one: about five new words of the pattern, one word that
 * breaks its rule, and four to review. The first weeks have little to review, so new words fill those
 * seats. Sound-alikes never travel alone.
 */
function buildWeek(
    grade: SpellingGrade,
    patterns: readonly TaughtPattern[],
    taughtPattern: TaughtPattern,
    earlierWeeks: readonly SpellingWeek[],
    shuffle: Shuffler
): SpellingWeek {
    const usedWords = new Set(earlierWeeks.flatMap((week) => week.newWords));
    const newWords: string[] = [];
    const reviewWords: string[] = [];

    // A different rule breaker each time the pattern comes around
    const earlierTurns = earlierWeeks.filter((week) => week.patternNames[0] === taughtPattern.name).length;
    const ruleBreaker = taughtPattern.ruleBreakers[earlierTurns % taughtPattern.ruleBreakers.length];
    const ruleBreakers = ruleBreaker !== undefined ? [ruleBreaker] : [];
    const isSeated = (word: string): boolean => [...newWords, ...ruleBreakers, ...reviewWords].includes(word);

    const addNewWords = (offered: readonly string[], newSeats: number, reviewSeats: number): void => {
        offered.forEach((candidate) => {
            const company = listWithPartners(candidate, grade);
            const newCompany = company.filter((word) => isInGrade(word, grade));
            const youngerCompany = company.filter((word) => !isInGrade(word, grade));
            const fits = newWords.length + newCompany.length <= newSeats
                && reviewWords.length + youngerCompany.length <= reviewSeats
                && newWords.length + ruleBreakers.length + reviewWords.length + company.length <= MAXIMUM_SPELLING_WORDS;
            if (fits && !company.some(isSeated)) {
                newWords.push(...newCompany);
                reviewWords.push(...youngerCompany);
            }
        });
    };
    const addReviewWords = (offered: readonly string[], seats: number): void => {
        const seatLimit = Math.min(reviewWords.length + seats, REVIEW_SEATS);
        offered.forEach((candidate) => {
            const company = listWithPartners(candidate, grade);
            if (reviewWords.length + company.length <= seatLimit && !company.some(isSeated)) {
                reviewWords.push(...company);
            }
        });
    };

    // The week's own pattern first, then those after it, which lend words if it runs short
    const patternIndex = patterns.indexOf(taughtPattern);
    const unusedWords = [...patterns.slice(patternIndex), ...patterns.slice(0, patternIndex)]
        .flatMap(({ words }) => shuffle(words.filter((word) => !usedWords.has(word))));
    addNewWords(unusedWords, MAXIMUM_SPELLING_WORDS - REVIEW_SEATS - ruleBreakers.length, REVIEW_SEATS);

    addReviewWords(newWords.map(findBaseWord).filter((word) => word !== undefined), REVIEW_SEATS);

    const everReviewed = new Set(earlierWeeks.flatMap((week) => week.reviewWords));
    const reviewable = [...earlierWeeks].reverse().map((week) => {
        const shuffled = shuffle(week.newWords);
        return [...shuffled.filter((word) => !everReviewed.has(word)), ...shuffled.filter((word) => everReviewed.has(word))];
    });
    FIRST_REVIEW_DISTANCES.forEach((distance) => addReviewWords(reviewable[distance - 1] ?? [], SEATS_PER_REVIEWED_WEEK));
    addReviewWords(reviewable.flat(), REVIEW_SEATS);

    // Whatever is still empty goes to more new words, and in the last resort to old ones
    addNewWords(unusedWords, MAXIMUM_SPELLING_WORDS, MAXIMUM_SPELLING_WORDS);
    addReviewWords(reviewable.flat(), REVIEW_SEATS);
    const seatsLeft = MAXIMUM_SPELLING_WORDS - newWords.length - ruleBreakers.length - reviewWords.length;
    reviewWords.push(...reviewable.flat().filter((word) => !isSeated(word) && listWithPartners(word, grade).length === 1).slice(0, seatsLeft));

    const isNewFrom = (pattern: TaughtPattern): boolean => pattern.words.some((word) => newWords.includes(word));
    const lendingPatterns = patterns.filter((pattern) => pattern !== taughtPattern && isNewFrom(pattern));
    return {
        words: [...newWords, ...ruleBreakers, ...reviewWords].map((word) => completeSpellingWord({ word, definition: '' })),
        patternNames: [taughtPattern, ...lendingPatterns].map(({ name }) => name),
        newWords,
        ...(ruleBreaker !== undefined ? { ruleBreaker } : {}),
        reviewWords
    };
}

function buildWeeks(grade: SpellingGrade): SpellingWeek[] {
    const patterns = listPatterns(grade);
    const shuffle = createFixedShuffler();
    const weeks: SpellingWeek[] = [];
    let lastIndex = -1;
    for (;;) {
        const usedWords = new Set(weeks.flatMap((week) => week.newWords));
        const nextInOrder = [...patterns.slice(lastIndex + 1), ...patterns.slice(0, lastIndex + 1)];
        const taughtPattern = nextInOrder.find(({ words }) => words.some((word) => !usedWords.has(word)));
        if (!taughtPattern) {
            return weeks;
        }
        lastIndex = patterns.indexOf(taughtPattern);
        const week = buildWeek(grade, patterns, taughtPattern, weeks, shuffle);
        // Every week must teach something, or the grade would never end
        if (week.newWords.every((word) => usedWords.has(word))) {
            throw new Error(`${taughtPattern.name} has words left that fit in no week.`);
        }
        weeks.push(week);
    }
}

const WEEKS_BY_GRADE = new Map<SpellingGrade, readonly SpellingWeek[]>();

/**
 * A grade's lists of ten, patterns in teaching order and around again until every word has been taught.
 * Worked out once, the first time somebody asks.
 */
export function listSpellingWeeks(grade: SpellingGrade): readonly SpellingWeek[] {
    const weeks = WEEKS_BY_GRADE.get(grade) ?? buildWeeks(grade);
    WEEKS_BY_GRADE.set(grade, weeks);
    return weeks;
}
