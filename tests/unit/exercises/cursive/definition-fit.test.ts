import { expect, test } from 'vitest';
import { DEFINITION_FONT_SIZES, fitDefinition } from '../../../../src/exercises/cursive/definition-fit';

// A typewriter for a font: every character is half as wide as it is tall
const measureWidth = (text: string, fontSize: number): number => text.length * fontSize * 0.5;
const WIDTH = 122;

test('holds every definition to two lines that fit, shrinking first and cutting only as a last resort', () => {
    const short = fitDefinition('for the reason that', WIDTH, measureWidth);
    expect(short).toEqual({ fontSize: 9, lines: ['for the reason that'] });

    const shrunk = fitDefinition('a person whom you like and enjoy spending your time with', WIDTH, measureWidth);
    expect(shrunk.fontSize).toBeLessThan(9);
    expect(shrunk.lines.join(' ')).toBe('a person whom you like and enjoy spending your time with');

    const endless = ['word '.repeat(40).trim(), 'antidisestablishmentarianism'.repeat(3)];
    endless.forEach((definition) => {
        const cut = fitDefinition(definition, WIDTH, measureWidth);
        expect(cut.fontSize).toBe(Math.min(...DEFINITION_FONT_SIZES));
        expect(cut.lines.length).toBeLessThanOrEqual(2);
        expect(cut.lines.at(-1)).toMatch(/\u2026$/);
        expect(cut.lines.every((line) => measureWidth(line, cut.fontSize) <= WIDTH)).toBe(true);
    });
});
