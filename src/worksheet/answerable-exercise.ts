import { QuadrantContext, QuadrantExercise } from './worksheet-layout';

/**
 * Builds an exercise that has answers from its one drawing routine: the worksheet asks, and the key,
 * drawn by the same hand, tells. An exercise with nothing to answer should return a plain `render`
 * instead, since having `renderAnswers` at all is what earns a batch its answer key.
 */
export function createAnswerableExercise(
    draw: (quadrantContext: QuadrantContext, showAnswers: boolean) => void
): QuadrantExercise {
    return {
        render(quadrantContext: QuadrantContext): void {
            draw(quadrantContext, false);
        },
        renderAnswers(quadrantContext: QuadrantContext): void {
            draw(quadrantContext, true);
        }
    };
}
