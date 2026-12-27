export interface FittedDefinition {
    fontSize: number;
    lines: string[];
}

const LINE_COUNT = 2;
// Largest first. Below seven points a child needs a magnifying glass more than a definition.
export const DEFINITION_FONT_SIZES: readonly number[] = [9, 8.5, 8, 7.5, 7];
const ELLIPSIS = '\u2026';

export function wrapWords(words: readonly string[], fits: (line: string) => boolean): string[] {
    const lines: string[] = [];
    words.forEach((word) => {
        const lastLine = lines[lines.length - 1];
        if (lastLine !== undefined && fits(`${lastLine} ${word}`)) {
            lines[lines.length - 1] = `${lastLine} ${word}`;
        } else {
            lines.push(word);
        }
    });
    return lines;
}

/**
 * Fits a definition on two lines, come what may: full size if it can, smaller if it must, and at the
 * smallest size cut short with an ellipsis. The settings box warns about that last case beforehand.
 */
export function fitDefinition(
    definition: string,
    maximumWidth: number,
    measureWidth: (text: string, fontSize: number) => number
): FittedDefinition {
    const words = definition.split(' ');
    const smallestSize = Math.min(...DEFINITION_FONT_SIZES);

    for (const fontSize of DEFINITION_FONT_SIZES) {
        const fits = (line: string): boolean => measureWidth(line, fontSize) <= maximumWidth;
        const lines = wrapWords(words, fits);
        if (lines.length <= LINE_COUNT && lines.every(fits)) {
            return { fontSize, lines };
        }
    }

    const fitsSmallest = (line: string): boolean => measureWidth(line, smallestSize) <= maximumWidth;
    const shorten = (line: string): string => {
        let kept = line;
        while (kept.length > 0 && !fitsSmallest(kept + ELLIPSIS)) {
            kept = kept.slice(0, -1);
        }
        return kept.trimEnd() + ELLIPSIS;
    };
    const lines = wrapWords(words, fitsSmallest);
    return {
        fontSize: smallestSize,
        lines: lines.slice(0, LINE_COUNT).map((line, lineIndex) => {
            const isCutHere = lineIndex === LINE_COUNT - 1 && lines.length > LINE_COUNT;
            return isCutHere || !fitsSmallest(line) ? shorten(line) : line;
        })
    };
}
