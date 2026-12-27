import { RandomSource, SpellingGrade, SpellingWord } from '../types';
import { MAXIMUM_SPELLING_WORDS } from './spelling-list';
import {
    completeSpellingWord,
    findBaseWord,
    isInGrade,
    isInGradeOrYounger,
    listPatterns,
    listWithPartners,
    TaughtPattern
} from './spelling-word-lookup';

const REVIEW_SEATS = 4;
// The last list, then the one three back: soon enough to stick, then late enough to be a test
const FIRST_REVIEW_DISTANCES = [1, 3];
const SEATS_PER_REVIEWED_LIST = 2;

// One suggested list, as the history remembers it
export interface SuggestedList {
    grade: SpellingGrade;
    pattern: string;
    newWords: string[];
    reviewWords: string[];
    // True when the grade had run out of new words, and began again with this list
    startsOver: boolean;
}

export interface SpellingSuggestion {
    words: SpellingWord[];
    // Whose words are new; more than one when the first pattern ran short
    patternNames: string[];
    ruleBreaker?: string;
    reviewWords: string[];
    listToRemember: SuggestedList;
}

interface Turn {
    // The pattern being taught, then those that lend words if it runs short
    patterns: TaughtPattern[];
    usedWords: ReadonlySet<string>;
    startsOver: boolean;
}

function shuffle(words: readonly string[], random: RandomSource): string[] {
    return words
        .map((word) => ({ word, position: random() }))
        .sort((first, second) => first.position - second.position)
        .map(({ word }) => word);
}

function chooseTurn(grade: SpellingGrade, history: readonly SuggestedList[], isSamePattern: boolean): Turn {
    const patterns = listPatterns(grade);
    const gradeLists = history.filter((list) => list.grade === grade);
    const lastPatternIndex = patterns.findIndex(({ name }) => name === gradeLists[gradeLists.length - 1]?.pattern);
    const restartIndex = gradeLists.map((list) => list.startsOver).lastIndexOf(true);
    const usedWords = new Set(gradeLists.slice(Math.max(restartIndex, 0)).flatMap((list) => list.newWords));

    const startFrom = (index: number): TaughtPattern[] => [...patterns.slice(index), ...patterns.slice(0, index)];
    if (isSamePattern && lastPatternIndex >= 0) {
        return { patterns: startFrom(lastPatternIndex), usedWords, startsOver: false };
    }
    const nextPattern = startFrom(lastPatternIndex + 1).find(({ words }) => words.some((word) => !usedWords.has(word)));
    return nextPattern
        ? { patterns: startFrom(patterns.indexOf(nextPattern)), usedWords, startsOver: false }
        : { patterns, usedWords: new Set(), startsOver: true };
}

/**
 * A list of ten the way the spelling guide builds one: about five new words of the next pattern in
 * teaching order, one word that breaks its rule, and four to review. A young history has little to
 * review, so new words fill those seats. Sound-alikes never travel alone.
 */
export function suggestSpellingWords(
    grade: SpellingGrade,
    history: readonly SuggestedList[],
    isSamePattern: boolean,
    random: RandomSource
): SpellingSuggestion {
    const { patterns, usedWords, startsOver } = chooseTurn(grade, history, isSamePattern);
    const taughtPattern = patterns[0];
    if (!taughtPattern) {
        throw new Error(`No spelling patterns for ${grade}.`);
    }
    const newWords: string[] = [];
    const reviewWords: string[] = [];

    // A different rule breaker each time the pattern comes around
    const earlierTurns = history.filter((list) => list.grade === grade && list.pattern === taughtPattern.name).length;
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

    const listUnusedWords = ({ words }: TaughtPattern): string[] => shuffle(words.filter((word) => !usedWords.has(word)), random);
    // A pattern asked for again repeats itself before it borrows; otherwise the next pattern lends unseen words
    const repeatedWords = isSamePattern ? shuffle(taughtPattern.words, random) : [];
    const candidates = [...listUnusedWords(taughtPattern), ...repeatedWords, ...patterns.slice(1).flatMap(listUnusedWords)];
    const newSeats = MAXIMUM_SPELLING_WORDS - REVIEW_SEATS - ruleBreakers.length;
    addNewWords(candidates, newSeats, REVIEW_SEATS);

    addReviewWords(newWords.map(findBaseWord).filter((word) => word !== undefined), REVIEW_SEATS);

    const everReviewed = new Set(history.flatMap((list) => list.reviewWords));
    const reviewable = history
        .map((list) => list.newWords.filter((word) => isInGradeOrYounger(word, grade)))
        .filter((words) => words.length > 0)
        .reverse()
        .map((words) => {
            const shuffled = shuffle(words, random);
            return [...shuffled.filter((word) => !everReviewed.has(word)), ...shuffled.filter((word) => everReviewed.has(word))];
        });
    FIRST_REVIEW_DISTANCES.forEach((distance) => addReviewWords(reviewable[distance - 1] ?? [], SEATS_PER_REVIEWED_LIST));
    addReviewWords(reviewable.flat(), REVIEW_SEATS);

    // Whatever is still empty goes to more new words, and in the last resort to any of the grade's
    const gradeWords = shuffle(patterns.flatMap(({ words }) => words), random);
    addNewWords([...candidates, ...gradeWords], MAXIMUM_SPELLING_WORDS, MAXIMUM_SPELLING_WORDS);

    const isNewFrom = (pattern: TaughtPattern): boolean => pattern.words.some((word) => newWords.includes(word));
    return {
        words: [...newWords, ...ruleBreakers, ...reviewWords].map((word) => completeSpellingWord({ word, definition: '' })),
        patternNames: patterns.filter(isNewFrom).map(({ name }) => name),
        ...(ruleBreaker !== undefined ? { ruleBreaker } : {}),
        reviewWords,
        listToRemember: { grade, pattern: taughtPattern.name, newWords, reviewWords, startsOver }
    };
}

// The suggestion as the person would have typed it, ready to edit
export function writeSpellingList(words: readonly SpellingWord[]): string {
    return words.map(({ word, definition }) => `${word}: ${definition}`).join('\n');
}
