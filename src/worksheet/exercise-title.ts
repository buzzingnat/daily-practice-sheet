import { COLOR_BLACK, EXERCISE_TITLE_FONT } from '../constants';

const TITLE_LEFT = 15;
const TITLE_TOP = 12;

/**
 * Writes an exercise's title in the corner where every quadrant keeps one. The settings go in this order
 * and no other: a half-page's three words come from a hash of every setting made, in turn, so a tidier
 * order would rename every sheet.
 */
export function drawExerciseTitle(context: CanvasRenderingContext2D, title: string): void {
    context.fillStyle = COLOR_BLACK;
    context.font = EXERCISE_TITLE_FONT;
    context.textBaseline = 'top';
    context.textAlign = 'left';
    context.fillText(title, TITLE_LEFT, TITLE_TOP);
}
