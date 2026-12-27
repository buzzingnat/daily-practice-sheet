import { QuadrantExercise, QuadrantContext } from '../worksheet/worksheet-layout';
import { getMessages } from '../text/messages';
import { MultiplicationSettings, RandomSource } from '../types';
import { pickFromWithRareZero } from './problem-numbers';
import { drawStackedProblems, StackedProblem } from './stacked-problems';
import { drawExerciseTitle } from '../worksheet/exercise-title';
import { createAnswerableExercise } from '../worksheet/answerable-exercise';

const PROBLEMS_COUNT = 3;
const LARGEST_TABLE_FACTOR = 12;

function pickBetween(smallest: number, largest: number, random: RandomSource): number {
    return Math.floor(random() * (largest - smallest + 1)) + smallest;
}

/**
 * Generates unique multiplication problems. Times tables draw both factors from
 * the chosen numbers, zero being rarer than the rest; a lone chosen number would offer one problem only, so it
 * meets partners from 1 to 12 and the sheet becomes that number's table.
 * The random source is a parameter so tests can hand in a seeded one; real sheets keep Math.random.
 * The draws come in the same order either way, which matters: a sheet's identifier hashes what it draws.
 */
export function generateMultiplicationProblems(
    settings: MultiplicationSettings,
    random: RandomSource = Math.random
): StackedProblem[] {
    const generatedProblems: StackedProblem[] = [];
    const seenProblemKeys = new Set<string>();

    while (generatedProblems.length < PROBLEMS_COUNT) {
        let topNumber = 0;
        let bottomNumber = 0;

        if (settings.mode === 'two-digit') {
            topNumber = pickBetween(10, 99, random);
            bottomNumber = pickBetween(2, 9, random);
        } else if (settings.factors.length === 1) {
            topNumber = pickFromWithRareZero(settings.factors, random);
            bottomNumber = pickBetween(1, LARGEST_TABLE_FACTOR, random);
        } else {
            topNumber = pickFromWithRareZero(settings.factors, random);
            bottomNumber = pickFromWithRareZero(settings.factors, random);
        }

        // Duplicate problems on one sheet teach copying, not arithmetic
        const problemKey = `${topNumber}x${bottomNumber}`;
        if (!seenProblemKeys.has(problemKey)) {
            seenProblemKeys.add(problemKey);
            generatedProblems.push({ topNumber, bottomNumber });
        }
    }

    return generatedProblems;
}

/**
 * Functional component generator for the Multiplication learning quadrant.
 * Lays out the same vertical stacks as addition and subtraction.
 */
export function createMultiplicationExercise(
    settings: MultiplicationSettings
): QuadrantExercise {
    const problems = generateMultiplicationProblems(settings);

    // One drawing routine serves both sheets; the answer sheet writes each result into its box
    function draw(quadrantContext: QuadrantContext, showAnswers: boolean): void {
        const context = quadrantContext.context;

        // Title text, with the level tag appended
        const messages = getMessages();
        drawExerciseTitle(context, messages.titleWithLevel(messages.exerciseTitles.multiplication, messages.levelTags.multiplication(settings)));

        drawStackedProblems(quadrantContext, problems, 'x', ({ topNumber, bottomNumber }) => topNumber * bottomNumber, showAnswers);
    }

    return createAnswerableExercise(draw);
}
