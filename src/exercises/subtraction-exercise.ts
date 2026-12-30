import { QuadrantExercise, QuadrantContext } from '../worksheet/worksheet-layout';
import { getMessages } from '../text/messages';
import { GradeLevel, RandomSource } from '../types';
import { pickRandomWithRareZero } from './problem-numbers';
import { drawStackedProblems, StackedProblem } from './stacked-problems';
import { drawExerciseTitle } from '../worksheet/exercise-title';
import { createAnswerableExercise } from '../worksheet/answerable-exercise';

/**
 * Generates an array of unique subtraction problems tailored to curriculum difficulty tiers.
 * Ensures no negative answers are generated.
 * The random source is a parameter so tests can hand in a seeded one; real sheets keep Math.random.
 * The draws come in the same order either way, which matters: a sheet's identifier hashes what it draws.
 */
export function generateSubtractionProblems(
    gradeLevel: GradeLevel,
    random: RandomSource = Math.random
): StackedProblem[] {
    const problemsCount = 3;
    const generatedProblems: StackedProblem[] = [];
    const seenProblemKeys = new Set<string>();

    while (generatedProblems.length < problemsCount) {
        let topNumber = 0;
        let bottomNumber = 0;

        if (gradeLevel === '1st') {
            // Grade 1: Single/double digits up to 20, no borrowing/regrouping required
            topNumber = Math.floor(random() * 11) + 10; // 10 to 20

            // A top of 10 or 20 leaves room only for zero, and a sheet of "10 - 0" helps nobody: draw again
            while (topNumber % 10 === 0) {
                topNumber = Math.floor(random() * 11) + 10;
            }
            // Keep the bottom within the units place so nothing is borrowed or regrouped
            bottomNumber = pickRandomWithRareZero(topNumber % 10, random);
        } else if (gradeLevel === '2nd') {
            // Grade 2: Full double digits up to 99, occasional basic regrouping allowed
            topNumber = Math.floor(random() * 80) + 20;    // 20 to 99
            bottomNumber = Math.floor(random() * (topNumber - 5)) + 5; // Valid positive range
        } else if (gradeLevel === '3rd') {
            // Grade 3: Triple-digit challenge calculations up to 999 with regrouping
            topNumber = Math.floor(random() * 800) + 150;  // 150 to 999
            bottomNumber = Math.floor(random() * (topNumber - 50)) + 40;
        }

        // Check unique structure constraint signature to avoid duplicate problems
        const problemKey = `${topNumber}-${bottomNumber}`;
        if (!seenProblemKeys.has(problemKey)) {
            seenProblemKeys.add(problemKey);
            generatedProblems.push({
                topNumber: topNumber,
                bottomNumber: bottomNumber
            });
        }
    }

    return generatedProblems;
}

/**
 * Functional component generator for the Subtraction learning quadrant.
 * Evaluates the gradeLevel string constraint to build randomized vertical arithmetic stacks.
 */
export function createSubtractionExercise(
    gradeLevel: GradeLevel
): QuadrantExercise {
    const problems = generateSubtractionProblems(gradeLevel);

    // One drawing routine serves both sheets; the answer sheet writes each result into its box
    function draw(quadrantContext: QuadrantContext, showAnswers: boolean): void {
        const context = quadrantContext.context;

        // Title Text Rendering (Appends Grade Tag)
        const messages = getMessages();
        drawExerciseTitle(context, messages.titleWithLevel(messages.exerciseTitles.subtraction, messages.levelTags.subtraction(gradeLevel)));

        drawStackedProblems(quadrantContext, problems, '-', ({ topNumber, bottomNumber }) => topNumber - bottomNumber, showAnswers);
    }

    return createAnswerableExercise(draw);
}
