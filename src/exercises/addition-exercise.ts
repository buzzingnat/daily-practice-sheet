import { QuadrantExercise, QuadrantContext } from '../worksheet/worksheet-layout';
import { getMessages } from '../text/messages';
import { GradeLevel, RandomSource } from '../types';
import { pickRandomWithRareZero } from './problem-numbers';
import { drawStackedProblems, StackedProblem } from './stacked-problems';
import { drawExerciseTitle } from '../worksheet/exercise-title';
import { createAnswerableExercise } from '../worksheet/answerable-exercise';

/**
 * Generates an array of unique addition problems tailored to curriculum difficulty tiers.
 * Three problems fit the quadrant; a fourth would be crowding the room.
 * The random source is a parameter so tests can hand in a seeded one; real sheets keep Math.random.
 * The draws come in the same order either way, which matters: a sheet's identifier hashes what it draws.
 */
export function generateAdditionProblems(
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
            // Grade 1: Single digits, no carrying into the tens place
            topNumber = Math.floor(random() * 10) + 1;    // 1 to 10

            // Early learners meet carrying later, so the bottom number leaves the ones place short of ten.
            // A top of 9 leaves room only for zero, and a sheet of "9 + 0" helps nobody: draw again.
            while (topNumber % 10 === 9) {
                topNumber = Math.floor(random() * 10) + 1;
            }
            bottomNumber = pickRandomWithRareZero(9 - (topNumber % 10), random);
        } else if (gradeLevel === '2nd') {
            // Grade 2: Double digits, basic carrying allowed
            topNumber = Math.floor(random() * 70) + 15;     // 15 to 84
            bottomNumber = Math.floor(random() * 14) + 10;  // 10 to 23
        } else {
            // Grade 3: Triple digits with multi-column carrying
            topNumber = Math.floor(random() * 600) + 150;   // 150 to 749
            bottomNumber = Math.floor(random() * 200) + 40; // 40 to 239
        }

        // Duplicate problems on one sheet teach copying, not arithmetic
        const problemKey = `${topNumber}+${bottomNumber}`;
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
 * Functional component generator for the Addition learning quadrant.
 * Evaluates the gradeLevel constraint to build randomized vertical arithmetic stacks.
 */
export function createAdditionExercise(
    gradeLevel: GradeLevel
): QuadrantExercise {
    const problems = generateAdditionProblems(gradeLevel);

    // One drawing routine serves both sheets; the answer sheet writes each result into its box
    function draw(quadrantContext: QuadrantContext, showAnswers: boolean): void {
        const context = quadrantContext.context;

        // Title text, with the grade tag appended
        const messages = getMessages();
        drawExerciseTitle(context, messages.titleWithLevel(messages.exerciseTitles.addition, messages.levelTags.addition(gradeLevel)));

        drawStackedProblems(quadrantContext, problems, '+', ({ topNumber, bottomNumber }) => topNumber + bottomNumber, showAnswers);
    }

    return createAnswerableExercise(draw);
}
