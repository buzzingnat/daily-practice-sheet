import { QuadrantContext, QuadrantExercise } from '../../worksheet/worksheet-layout';
import { getMessages } from '../../text/messages';
import {
    COLOR_BLACK,
    COLOR_MEDIUM_GREY,
    CURSIVE_REGULAR_FONT,
    EXERCISE_TITLE_FONT,
    SANS_SERIF_FONT
} from '../../constants';
import { SpellingSection, SpellingWord } from '../../types';
import { areCursiveFontsLoaded, measureFontMetrics, measureLetterInk } from './cursive-fonts';
import { FontMetrics } from './cursive-layout';
import { fitDefinition, wrapWords } from './definition-fit';

const LEFT_EDGE = 15;
const RIGHT_EDGE = 251;
const GUIDE_LINE_WIDTH = 0.75;
const MIDLINE_DASH = [3, 2];
// Room between a ruled line's start and the first letter's entry stroke
const WORD_INSET = 3;

// Every last baseline leaves room for a descender above the 149pt the mascot is promised
const COPY = { firstBaseline: 62, rowSpacing: 37, fontSize: 30, traceRight: 129, copyLeft: 137 };
const DEFINITIONS = { firstBaseline: 53, rowSpacing: 28, fontSize: 26, traceRight: 121, textLeft: 129 };
// The key's rows huddle together, to leave two lines at the bottom for the whole list
const COPY_KEY = { ...COPY, firstBaseline: 58, rowSpacing: 32, fontSize: 26 };
const DEFINITIONS_KEY = { ...DEFINITIONS, firstBaseline: 51, rowSpacing: 23.5, fontSize: 22 };
const ALL_WORDS = { firstBaseline: 137.5, lineSpacing: 9.5, lineCount: 2, largestFontSize: 8, smallestFontSize: 4 };
const LIST = { firstBaseline: 51, rowSpacing: 22, fontSize: 21, rowsPerColumn: 5, columnSpacing: 122, lineLeft: 16, lineRight: 113 };
const LIST_NUMBER_FONT = `normal 9px ${SANS_SERIF_FONT}`;
const CHECK_ANSWER_FONT_SIZE = 12;

function drawLine(context: CanvasRenderingContext2D, left: number, right: number, lineY: number, dash: number[] = []): void {
    context.strokeStyle = COLOR_MEDIUM_GREY;
    context.lineWidth = GUIDE_LINE_WIDTH;
    context.setLineDash(dash);
    context.beginPath();
    context.moveTo(left, lineY);
    context.lineTo(right, lineY);
    context.stroke();
    context.setLineDash([]);
}

// A word to trace. A long one shrinks to its line rather than running off it.
function drawTracingWord(
    context: CanvasRenderingContext2D,
    word: string,
    left: number,
    right: number,
    baselineY: number,
    fontSize: number
): void {
    const ink = measureLetterInk(context, word);
    const fittedSize = Math.min(fontSize, (right - left - WORD_INSET) / (ink.left + ink.right));
    context.font = `${fittedSize}px ${CURSIVE_REGULAR_FONT}`;
    // Letters this small have thin strokes, and the light tracing grey all but vanishes from them
    context.fillStyle = COLOR_MEDIUM_GREY;
    context.textAlign = 'left';
    context.textBaseline = 'alphabetic';
    context.fillText(word, left + WORD_INSET + ink.left * fittedSize, baselineY);
}

function drawCopyRows(context: CanvasRenderingContext2D, words: readonly SpellingWord[], metrics: FontMetrics, layout: typeof COPY): void {
    words.forEach(({ word }, rowIndex) => {
        const baselineY = layout.firstBaseline + rowIndex * layout.rowSpacing;
        [[LEFT_EDGE, layout.traceRight] as const, [layout.copyLeft, RIGHT_EDGE] as const].forEach(([left, right]) => {
            drawLine(context, left, right, baselineY - metrics.ascender * layout.fontSize);
            drawLine(context, left, right, baselineY - metrics.xHeight * layout.fontSize, MIDLINE_DASH);
            drawLine(context, left, right, baselineY);
        });
        drawTracingWord(context, word, LEFT_EDGE, layout.traceRight, baselineY, layout.fontSize);
    });
}

// Without a definition the child gets a line to write one on
function drawDefinition(context: CanvasRenderingContext2D, definition: string, baselineY: number): void {
    if (definition === '') {
        drawLine(context, DEFINITIONS.textLeft, RIGHT_EDGE, baselineY);
        return;
    }
    const fontFor = (fontSize: number): string => `normal ${fontSize}px ${SANS_SERIF_FONT}`;
    const { fontSize, lines } = fitDefinition(definition, RIGHT_EDGE - DEFINITIONS.textLeft, (text, size) => {
        context.font = fontFor(size);
        return context.measureText(text).width;
    });
    const lineHeight = fontSize * 1.2;
    // One line sits on the word's middle; two straddle it
    const firstLineY = lines.length === 1 ? baselineY - 3 : baselineY - lineHeight + 2;
    context.font = fontFor(fontSize);
    context.fillStyle = COLOR_BLACK;
    context.textAlign = 'left';
    context.textBaseline = 'alphabetic';
    lines.forEach((line, lineIndex) => {
        context.fillText(line, DEFINITIONS.textLeft, firstLineY + lineIndex * lineHeight);
    });
}

function drawDefinitionRows(context: CanvasRenderingContext2D, words: readonly SpellingWord[], metrics: FontMetrics, layout: typeof DEFINITIONS): void {
    words.forEach(({ word, definition }, rowIndex) => {
        const baselineY = layout.firstBaseline + rowIndex * layout.rowSpacing;
        drawLine(context, LEFT_EDGE, layout.traceRight, baselineY - metrics.xHeight * layout.fontSize, MIDLINE_DASH);
        drawLine(context, LEFT_EDGE, layout.traceRight, baselineY);
        drawTracingWord(context, word, LEFT_EDGE, layout.traceRight, baselineY, layout.fontSize);
        drawDefinition(context, definition, baselineY);
    });
}

// The numbered list, with each line filled in by whoever is asking: words to trace, nothing, or answers
function drawNumberedLines(
    context: CanvasRenderingContext2D,
    words: readonly SpellingWord[],
    fillLine: (entry: SpellingWord, left: number, right: number, baselineY: number) => void
): void {
    words.forEach((entry, wordIndex) => {
        const columnLeft = LEFT_EDGE + Math.floor(wordIndex / LIST.rowsPerColumn) * LIST.columnSpacing;
        const baselineY = LIST.firstBaseline + (wordIndex % LIST.rowsPerColumn) * LIST.rowSpacing;
        context.font = LIST_NUMBER_FONT;
        context.fillStyle = COLOR_BLACK;
        context.textAlign = 'left';
        context.textBaseline = 'alphabetic';
        context.fillText(`${wordIndex + 1}.`, columnLeft, baselineY);
        drawLine(context, columnLeft + LIST.lineLeft, columnLeft + LIST.lineRight, baselineY);
        fillLine(entry, columnLeft + LIST.lineLeft, columnLeft + LIST.lineRight, baselineY);
    });
}

// An answer in plain type, shrunk like the tracing words when its line is too short for it. A word the
// ear could mistake says which one it is, so whoever reads it aloud can put it in a sentence.
function drawCheckAnswer(
    context: CanvasRenderingContext2D,
    { word, soundAlikes }: SpellingWord,
    left: number,
    right: number,
    baselineY: number
): void {
    const answer = soundAlikes ? getMessages().worksheet.soundAlikeAnswer(word, soundAlikes) : word;
    context.font = `normal ${CHECK_ANSWER_FONT_SIZE}px ${SANS_SERIF_FONT}`;
    const room = right - left - WORD_INSET;
    const fittedSize = CHECK_ANSWER_FONT_SIZE * Math.min(1, room / context.measureText(answer).width);
    context.font = `normal ${fittedSize}px ${SANS_SERIF_FONT}`;
    context.fillText(answer, left + WORD_INSET, baselineY - 3);
}

// Every word of the set in small type, for a quick review on any day. It shrinks before it loses a word.
function drawAllWords(context: CanvasRenderingContext2D, words: readonly SpellingWord[]): void {
    const items = words.map(({ word }, wordIndex) => (wordIndex < words.length - 1 ? `${word},` : word));
    const wrapAt = (fontSize: number): string[] => {
        context.font = `normal ${fontSize}px ${SANS_SERIF_FONT}`;
        return wrapWords([getMessages().worksheet.allSpellingWords, ...items], (line) => context.measureText(line).width <= RIGHT_EDGE - LEFT_EDGE);
    };
    let fontSize = ALL_WORDS.largestFontSize;
    while (wrapAt(fontSize).length > ALL_WORDS.lineCount && fontSize > ALL_WORDS.smallestFontSize) {
        fontSize = fontSize - 0.5;
    }
    context.fillStyle = COLOR_BLACK;
    context.textAlign = 'left';
    context.textBaseline = 'alphabetic';
    wrapAt(fontSize).forEach((line, lineIndex) => {
        context.fillText(line, LEFT_EDGE, ALL_WORDS.firstBaseline + lineIndex * ALL_WORDS.lineSpacing);
    });
}

function drawTitle(context: CanvasRenderingContext2D, title: string): void {
    context.fillStyle = COLOR_BLACK;
    context.font = EXERCISE_TITLE_FONT;
    context.textBaseline = 'top';
    context.textAlign = 'left';
    context.fillText(title, LEFT_EDGE, 12);
}

/**
 * One spelling quadrant: the whole list to trace, a few words with their definitions, a few words
 * to trace and then copy, or the check. The key fills in the check, and gives the practice quadrants
 * the whole list to look at. The cursive fonts must be preloaded.
 */
export function createSpellingExercise(section: SpellingSection): QuadrantExercise {
    if (!areCursiveFontsLoaded()) {
        throw new Error('Call loadCursiveFonts() before creating a spelling exercise.');
    }

    if (section.kind === 'check') {
        const drawCheck = ({ context }: QuadrantContext, showAnswers: boolean): void => {
            drawTitle(context, getMessages().exerciseTitles.spellingCheck);
            drawNumberedLines(context, section.words, (entry, left, right, baselineY) => {
                if (showAnswers) {
                    drawCheckAnswer(context, entry, left, right, baselineY);
                }
            });
        };
        return {
            render: (quadrantContext: QuadrantContext): void => drawCheck(quadrantContext, false),
            renderAnswers: (quadrantContext: QuadrantContext): void => drawCheck(quadrantContext, true)
        };
    }

    if (section.kind === 'list') {
        return {
            render({ context }: QuadrantContext): void {
                drawTitle(context, getMessages().exerciseTitles.spellingList);
                drawNumberedLines(context, section.words, ({ word }, left, right, baselineY) => {
                    drawTracingWord(context, word, left, right, baselineY, LIST.fontSize);
                });
            }
        };
    }

    const drawPractice = ({ context }: QuadrantContext, isKey: boolean): void => {
        const titles = getMessages().exerciseTitles;
        // Heights are measured from the baseline, so this comes before the title moves it to the top
        context.textBaseline = 'alphabetic';
        const metrics = measureFontMetrics(context);
        if (section.kind === 'definitions') {
            drawTitle(context, titles.spellingDefinitions);
            drawDefinitionRows(context, section.words, metrics, isKey ? DEFINITIONS_KEY : DEFINITIONS);
        } else {
            drawTitle(context, titles.spellingCopy);
            drawCopyRows(context, section.words, metrics, isKey ? COPY_KEY : COPY);
        }
        if (isKey) {
            drawAllWords(context, section.allWords);
        }
    };
    return {
        render: (quadrantContext: QuadrantContext): void => drawPractice(quadrantContext, false),
        renderAnswers: (quadrantContext: QuadrantContext): void => drawPractice(quadrantContext, true)
    };
}
