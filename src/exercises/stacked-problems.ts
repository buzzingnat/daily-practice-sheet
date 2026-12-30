import { QuadrantContext } from '../worksheet/worksheet-layout';
import { COLOR_BLACK, COLOR_LIGHT_GREY, EXERCISE_MATH_NUMBER_FONT } from '../constants';

export interface StackedProblem {
    topNumber: number;
    bottomNumber: number;
}

const STACK_TOP = 40;
const BOX_WIDTH = 55;
const BOX_HEIGHT = 26;

/**
 * Draws problems the way a child writes them by hand: one number over the other, the operator to the
 * left, a line beneath and a box for the answer. They share the quadrant's width evenly. The key
 * has `solve` work each one out and writes the result in its box.
 */
export function drawStackedProblems(
    quadrantContext: QuadrantContext,
    problems: readonly StackedProblem[],
    operator: string,
    solve: (problem: StackedProblem) => number,
    showAnswers: boolean
): void {
    const { context, width } = quadrantContext;
    const sectionWidth = width / problems.length;

    problems.forEach((problem, problemIndex) => {
        const columnCenterX = (sectionWidth * problemIndex) + (sectionWidth / 2);

        context.fillStyle = COLOR_BLACK;
        context.font = EXERCISE_MATH_NUMBER_FONT;
        context.textAlign = 'right';
        context.textBaseline = 'alphabetic';

        // Right-aligning keeps the digits in tidy columns, whether one or three
        const alignmentOffset = columnCenterX + 20;

        // Numbers and the operator
        context.fillText(problem.topNumber.toString(), alignmentOffset, STACK_TOP + 22);
        context.fillText(operator, alignmentOffset - 38, STACK_TOP + 46);
        context.fillText(problem.bottomNumber.toString(), alignmentOffset, STACK_TOP + 46);

        // Solid line beneath the numbers
        context.strokeStyle = COLOR_BLACK;
        context.lineWidth = 1.5;
        context.lineCap = 'round';
        context.beginPath();
        context.moveTo(alignmentOffset - 50, STACK_TOP + 54);
        context.lineTo(alignmentOffset + 5, STACK_TOP + 54);
        context.stroke();

        // Answer box in light grey: present for the student, quiet for the printer
        context.strokeStyle = COLOR_LIGHT_GREY;
        context.lineWidth = 1;
        context.strokeRect(alignmentOffset - BOX_WIDTH + 5, STACK_TOP + 62, BOX_WIDTH, BOX_HEIGHT);
        if (showAnswers) {
            context.fillStyle = COLOR_BLACK;
            context.font = EXERCISE_MATH_NUMBER_FONT;
            context.textAlign = 'right';
            context.textBaseline = 'alphabetic';
            context.fillText(solve(problem).toString(), alignmentOffset, STACK_TOP + 82);
        }
    });
}
