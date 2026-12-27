import { QuadrantExercise, QuadrantContext, EXERCISE_HEIGHT, EXERCISE_WIDTH } from '../../worksheet/worksheet-layout';
import { getMessages } from '../../text/messages';
import { getSharedImageSync } from '../../asset-manager';
import { KANA_IMAGE_URLS, SANS_SERIF_FONT, COLOR_BLACK, COLOR_LIGHT_GREY, EXERCISE_TITLE_FONT } from '../../constants';
import { KanaScript } from '../../types';

interface SpritePosition {
    sourceX: number;
    sourceY: number;
}

// Position in a list is position on that script's chart: five to a column, blanks included.
// Columns run vowels, k, s, t, n, h, m, y, r, w, and last the lone n.
const CHART_ORDERS: Record<KanaScript, readonly string[]> = {
    hiragana: [
        "あ", "い", "う", "え", "お",
        "か", "き", "く", "け", "こ",
        "さ", "し", "す", "せ", "そ",
        "た", "ち", "つ", "て", "と",
        "な", "に", "ぬ", "ね", "の",
        "は", "ひ", "ふ", "へ", "ほ",
        "ま", "み", "む", "め", "も",
        "や", "", "ゆ", "", "よ",
        "ら", "り", "る", "れ", "ろ",
        "わ", "", "", "", "を",
        "ん"
    ],
    katakana: [
        "ア", "イ", "ウ", "エ", "オ",
        "カ", "キ", "ク", "ケ", "コ",
        "サ", "シ", "ス", "セ", "ソ",
        "タ", "チ", "ツ", "テ", "ト",
        "ナ", "ニ", "ヌ", "ネ", "ノ",
        "ハ", "ヒ", "フ", "ヘ", "ホ",
        "マ", "ミ", "ム", "メ", "モ",
        "ヤ", "", "ユ", "", "ヨ",
        "ラ", "リ", "ル", "レ", "ロ",
        "ワ", "", "", "", "ヲ",
        "ン"
    ]
};

// Measurements of the master chart images, in image pixels. The two charts were drawn on one grid,
// so the same scissors serve both.
// A chart reads as Japanese columns do, right to left: vowels first at the far right, 'n' alone at the left.
// Each sprite takes in the character with its arrows, and stops short of the grey letters printed beneath.
// The charts are large enough that the PDF never has to stretch a sprite, which is what blurs thin arrows.
const FIRST_SPRITE_LEFT = 3298;
const FIRST_SPRITE_TOP = 244;
const SPRITE_COLUMN_SPACING = 320;
const SPRITE_ROW_SPACING = 400;
const SPRITE_WIDTH = 292;
const SPRITE_HEIGHT = 284;
const CHART_ROW_COUNT = 5;

const GUIDE_SCALE = Math.min(
    (EXERCISE_WIDTH * 3 / 5) / SPRITE_WIDTH,
    (EXERCISE_HEIGHT * 3 / 5) / SPRITE_HEIGHT
);

/**
 * Finds where a character lives on its script's chart. The blank entries
 * are empty strings, so an empty request must be turned away at the door
 * or it would cheerfully match one of them.
 */
function findSpritePosition(script: KanaScript, character: string): SpritePosition {
    const characterIndex = character === '' ? -1 : CHART_ORDERS[script].indexOf(character);
    if (characterIndex === -1) {
        throw new Error(`Character "${character}" is not on the ${script} chart.`);
    }

    const columnFromRight = Math.floor(characterIndex / CHART_ROW_COUNT);
    const row = characterIndex % CHART_ROW_COUNT;

    return {
        sourceX: FIRST_SPRITE_LEFT - (columnFromRight * SPRITE_COLUMN_SPACING),
        sourceY: FIRST_SPRITE_TOP + (row * SPRITE_ROW_SPACING)
    };
}

/**
 * Cuts the target character out of the master chart and draws it large,
 * so the student sees the stroke order before attempting it.
 */
function drawKanaGuide(
    context: CanvasRenderingContext2D,
    guideImage: HTMLImageElement,
    spritePosition: SpritePosition
): void {
    context.drawImage(
        guideImage,
        spritePosition.sourceX,
        spritePosition.sourceY,
        SPRITE_WIDTH,
        SPRITE_HEIGHT,
        20,
        35,
        SPRITE_WIDTH * GUIDE_SCALE,
        SPRITE_HEIGHT * GUIDE_SCALE
    );
}

/**
 * Draws the two-by-two tracing matrix. The top row carries a faint
 * watermark of the character to trace; the bottom row is left blank,
 * because eventually the student must go without a net.
 */
function drawTracingMatrix(context: CanvasRenderingContext2D, character: string): void {
    const boxSize = 44;
    const gridStartCoordinateX = 154;
    const gridStartCoordinateY = 36;

    for (let row = 0; row < 2; row++) {
        for (let column = 0; column < 2; column++) {
            const boxCoordinateX = gridStartCoordinateX + (column * boxSize);
            const boxCoordinateY = gridStartCoordinateY + (row * boxSize);

            // Structural frame
            context.strokeStyle = COLOR_BLACK;
            context.lineWidth = 1;
            context.strokeRect(boxCoordinateX, boxCoordinateY, boxSize, boxSize);

            // Dotted center crosshair, a hint for proportion
            context.strokeStyle = COLOR_LIGHT_GREY;
            context.lineWidth = 1;
            context.lineCap = 'butt'; // this keeps the dashed lines more spaced apart
            context.setLineDash([2, 2]);

            context.beginPath();
            context.moveTo(boxCoordinateX + boxSize / 2, boxCoordinateY);
            context.lineTo(boxCoordinateX + boxSize / 2, boxCoordinateY + boxSize);
            context.moveTo(boxCoordinateX, boxCoordinateY + boxSize / 2);
            context.lineTo(boxCoordinateX + boxSize, boxCoordinateY + boxSize / 2);
            context.stroke();

            context.setLineDash([]);

            // Light grey watermark to trace over, top row only
            if (row === 0) {
                context.fillStyle = COLOR_LIGHT_GREY;
                context.font = '38px HiraganaTracing';
                context.textBaseline = 'middle';
                context.textAlign = 'center';
                context.fillText(
                    character,
                    boxCoordinateX + (boxSize / 2),
                    boxCoordinateY + (boxSize / 2) + 4
                );
            }
        }
    }
}

/**
 * Functional component generator for the hiragana and katakana practice quadrants.
 * The scripts differ in their chart, their title and little else.
 * The master chart image must be preloaded, because a quadrant that waits
 * for its picture mid-render is a quadrant that renders without one.
 */
export function createKanaExercise(
    script: KanaScript,
    character: string,
    pronunciationHint: string
): QuadrantExercise {
    const guideImage = getSharedImageSync(KANA_IMAGE_URLS[script]);
    if (!guideImage) {
        throw new Error(`Load the ${script} chart with getSharedImage before creating a kana exercise.`);
    }
    const spritePosition = findSpritePosition(script, character);

    return {
        render(quadrantContext: QuadrantContext): void {
            const context = quadrantContext.context;

            // Header title
            context.fillStyle = COLOR_BLACK;
            context.font = EXERCISE_TITLE_FONT;
            context.textBaseline = 'top';
            context.textAlign = 'left';
            context.fillText(getMessages().exerciseTitles[script], 15, 12);

            // Left column: large reference guide character
            drawKanaGuide(context, guideImage, spritePosition);

            // Pronunciation note beneath the guide
            context.fillStyle = COLOR_BLACK;
            context.font = `italic 10px ${SANS_SERIF_FONT}`;
            context.textBaseline = 'top';
            context.textAlign = 'left';
            context.fillText(pronunciationHint, 15, 136);

            // Right column: tracing matrix
            drawTracingMatrix(context, character);
        }
    };
}
