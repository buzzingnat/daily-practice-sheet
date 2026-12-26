import { COLOR_BLACK, SANS_SERIF_FONT } from '../../constants';
import { RandomSource } from '../../types';
import { EXERCISE_WIDTH } from '../../worksheet/worksheet-layout';

export interface AnswerChoices {
    // In printed order
    names: readonly string[];
    correctIndex: number;
    fontSize: number;
}

export type TextMeasurer = (text: string, fontSize: number) => number;

export const CHOICE_FONT_SIZE = 10;

const CHOICE_COUNT = 3;
const SIDE_MARGIN = 15;
const CIRCLE_RADIUS = 4;
const CIRCLE_TEXT_GAP = 3;
const MINIMUM_CHOICE_GAP = 8;

// Clear of the map above and of the pencil below, whose answer reaches 10pt over its line
const BASELINE_ABOVE_BOTTOM = 24;
// Half the height of a capital, so each circle sits level with its name
const CIRCLE_CENTER_ABOVE_BASELINE = 3.5;

function buildChoiceFont(fontSize: number): string {
    return `normal ${fontSize}px ${SANS_SERIF_FONT}`;
}

// What is left for the gaps once the margins, circles and names have taken their share
function measureSpareWidth(textWidths: readonly number[], width: number): number {
    const markWidth = (CIRCLE_RADIUS * 2) + CIRCLE_TEXT_GAP;
    const choicesWidth = textWidths.reduce((total, textWidth) => total + markWidth + textWidth, 0);
    return width - (SIDE_MARGIN * 2) - choicesWidth;
}

/**
 * Picks two wrong answers to stand beside the right one, then seats all three.
 * Every pair that fits the row is listed first and one is drawn from the list, so a
 * long name meets only short company and no pair is favored over another.
 */
export function pickAnswerChoices(
    answer: string,
    otherNames: readonly string[],
    fontSize: number,
    measureText: TextMeasurer,
    random: RandomSource
): AnswerChoices {
    const answerWidth = measureText(answer, fontSize);
    const candidates = otherNames.map((name) => ({ name, textWidth: measureText(name, fontSize) }));
    const smallestSpareWidth = MINIMUM_CHOICE_GAP * (CHOICE_COUNT - 1);

    const fittingPairs = candidates.flatMap((first, firstIndex) => {
        return candidates
            .slice(firstIndex + 1)
            .filter((second) => {
                const textWidths = [answerWidth, first.textWidth, second.textWidth];
                return measureSpareWidth(textWidths, EXERCISE_WIDTH) >= smallestSpareWidth;
            })
            .map((second) => [first.name, second.name]);
    });

    const wrongAnswers = fittingPairs[Math.floor(random() * fittingPairs.length)];
    if (!wrongAnswers) {
        throw new Error(`No two wrong answers fit beside ${answer}.`);
    }

    // The pair is listed in the order of the names, which would be a pattern; a coin decides instead
    const names = random() < 0.5 ? [...wrongAnswers] : [...wrongAnswers].reverse();
    const correctIndex = Math.floor(random() * CHOICE_COUNT);
    names.splice(correctIndex, 0, answer);
    return { names, correctIndex, fontSize };
}

// Made on first use and kept, since a scratch canvas per name would be a wasteful sort of notebook
let measuringContext: CanvasRenderingContext2D | null = null;

/**
 * The width a name will take on the worksheet. Quicksand must already be loaded, as it is at startup.
 */
export function measureChoiceText(text: string, fontSize: number): number {
    if (!measuringContext) {
        measuringContext = document.createElement('canvas').getContext('2d');
    }
    if (!measuringContext) {
        throw new Error('Could not get a 2D context to measure the answer choices.');
    }
    measuringContext.font = buildChoiceFont(fontSize);
    return measuringContext.measureText(text).width;
}

/**
 * The row of circles and names between the map and the answer line, spread from margin
 * to margin. The answer sheet fills in the right circle.
 */
export function drawAnswerChoices(
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
    choices: AnswerChoices,
    showAnswers: boolean
): void {
    const baseline = height - BASELINE_ABOVE_BOTTOM;
    context.font = buildChoiceFont(choices.fontSize);
    context.textBaseline = 'alphabetic';
    context.textAlign = 'left';
    context.fillStyle = COLOR_BLACK;
    context.strokeStyle = COLOR_BLACK;
    context.lineWidth = 1;

    const textWidths = choices.names.map((name) => context.measureText(name).width);
    const gap = measureSpareWidth(textWidths, width) / (choices.names.length - 1);

    let choiceLeft = SIDE_MARGIN;
    choices.names.forEach((name, index) => {
        context.beginPath();
        context.arc(choiceLeft + CIRCLE_RADIUS, baseline - CIRCLE_CENTER_ABOVE_BASELINE, CIRCLE_RADIUS, 0, Math.PI * 2);
        if (showAnswers && index === choices.correctIndex) {
            context.fill();
        }
        context.stroke();

        const textLeft = choiceLeft + (CIRCLE_RADIUS * 2) + CIRCLE_TEXT_GAP;
        context.fillText(name, textLeft, baseline);
        choiceLeft = textLeft + (textWidths[index] ?? 0) + gap;
    });
}
