import { QuadrantExercise, QuadrantContext, EXERCISE_HEIGHT, EXERCISE_WIDTH } from '../../worksheet/worksheet-layout';
import { getMessages } from '../../text/messages';
import { getSharedImageSync } from '../../asset-manager';
import { KANA_IMAGE_URL, SANS_SERIF_FONT, COLOR_BLACK, COLOR_LIGHT_GREY, EXERCISE_TITLE_FONT } from '../../constants';

interface SpritePosition {
    sourceX: number;
    sourceY: number;
}

// Position in this list is position on the master chart: five to a column, blanks included.
const HIRAGANA_CHART_ORDER: string[] = [
    "あ", "い", "う", "え", "お",   // 0 (a i u e o)
    "か", "き", "く", "け", "こ",   // 1 (ka ki ku ke ko)
    "さ", "し", "す", "せ", "そ",   // 2 (sa shi su se so)
    "た", "ち", "つ", "て", "と",   // 3 (ta chi tsu te to)
    "な", "に", "ぬ", "ね", "の",   // 4 (na ni nu ne no)
    "は", "ひ", "ふ", "へ", "ほ",   // 5 (ha hi fu he ho)
    "ま", "み", "む", "め", "も",   // 6 (ma mi mu me mo)
    "や", "",   "ゆ", "",   "よ",  // 7 (ya [blank] yu [blank] yo)
    "ら", "り", "る", "れ", "ろ",   // 8 (ra ri ru re ro)
    "わ", "",   "",   "",   "を",  // 9 (wa [blank] [blank] [blank] wo)
    "ん"                          // 10 ('n')
];

// Measurements of the master chart image, in image pixels.
// The chart reads as Japanese columns do, right to left: vowels first at the far right, 'n' alone at the left.
// Each sprite takes in the character with its arrows, and stops short of the grey letters printed beneath.
const FIRST_SPRITE_LEFT = 1649;
const FIRST_SPRITE_TOP = 122;
const SPRITE_COLUMN_SPACING = 160;
const SPRITE_ROW_SPACING = 200;
const SPRITE_WIDTH = 146;
const SPRITE_HEIGHT = 140;
const CHART_ROW_COUNT = 5;

const GUIDE_SCALE = Math.min(
    (EXERCISE_WIDTH * 3 / 5) / SPRITE_WIDTH,
    (EXERCISE_HEIGHT * 3 / 5) / SPRITE_HEIGHT
);

/**
 * Finds where a character lives on the master chart. The blank entries
 * are empty strings, so an empty request must be turned away at the door
 * or it would cheerfully match one of them.
 */
function findSpritePosition(character: string): SpritePosition {
    const characterIndex = character === '' ? -1 : HIRAGANA_CHART_ORDER.indexOf(character);
    if (characterIndex === -1) {
        throw new Error(`Character "${character}" is not on the hiragana chart.`);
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
function drawHiraganaGuide(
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
 * Functional component generator for the Hiragana practice quadrant.
 * The master chart image must be preloaded, because a quadrant that waits
 * for its picture mid-render is a quadrant that renders without one.
 */
export function createKanaExercise(
    character: string,
    pronunciationHint: string
): QuadrantExercise {
    const guideImage = getSharedImageSync(KANA_IMAGE_URL);
    if (!guideImage) {
        throw new Error('Call getSharedImage(KANA_IMAGE_URL) before creating a kana exercise.');
    }
    const spritePosition = findSpritePosition(character);

    return {
        render(quadrantContext: QuadrantContext): void {
            const context = quadrantContext.context;

            // Header title
            context.fillStyle = COLOR_BLACK;
            context.font = EXERCISE_TITLE_FONT;
            context.textBaseline = 'top';
            context.textAlign = 'left';
            context.fillText(getMessages().exerciseTitles.hiragana, 15, 12);

            // Left column: large reference guide character
            drawHiraganaGuide(context, guideImage, spritePosition);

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
