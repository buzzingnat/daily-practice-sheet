import { describe, expect, test } from 'vitest';
import { KANA_ROW_SOUNDS, listKanaCards } from '../../../../src/exercises/kana/kana-rows';
import { KANA_ROWS, KanaRow, KanaScript } from '../../../../src/types';

const SCRIPTS: readonly KanaScript[] = ['hiragana', 'katakana'];

// The basic charts, row by row, written out by hand so a swapped or lost card is noticed
const EXPECTED_CHART_ORDER: Record<KanaScript, string> = {
    hiragana: 'あいうえお' + 'かきくけこ' + 'さしすせそ' + 'たちつてと' + 'なにぬねの'
        + 'はひふへほ' + 'まみむめも' + 'やゆよ' + 'らりるれろ' + 'わをん',
    katakana: 'アイウエオ' + 'カキクケコ' + 'サシスセソ' + 'タチツテト' + 'ナニヌネノ'
        + 'ハヒフヘホ' + 'マミムメモ' + 'ヤユヨ' + 'ラリルレロ' + 'ワヲン'
};

const EXPECTED_CARDS_PER_ROW: Record<KanaRow, number> = {
    'vowels': 5, 'k': 5, 's': 5, 't': 5, 'n': 5, 'h': 5, 'm': 5, 'y': 3, 'r': 5, 'wn': 3
};

// Each script's block of Unicode, small letters included. The two write "he" almost alike, so the eye is no judge.
const SCRIPT_PATTERNS: Record<KanaScript, RegExp> = { hiragana: /^[ぁ-ゖ]$/u, katakana: /^[ァ-ヺ]$/u };

// Every hint opens with the romanization in quotes, then "pronounce" and the advice
const HINT_PATTERN = /^"[a-z]+" pronounce \S.+\.$/;

function allSounds() {
    return KANA_ROWS.flatMap((row) => KANA_ROW_SOUNDS[row]);
}

describe('KANA_ROW_SOUNDS', () => {
    test('holds exactly the rows the settings panel offers', () => {
        expect(Object.keys(KANA_ROW_SOUNDS).sort()).toEqual([...KANA_ROWS].sort());
    });

    test('has the expected number of cards in every row', () => {
        const wrong = KANA_ROWS.filter((row) => KANA_ROW_SOUNDS[row].length !== EXPECTED_CARDS_PER_ROW[row]);
        expect(wrong).toEqual([]);
    });

    test('holds all 46 basic sounds', () => {
        expect(allSounds()).toHaveLength(46);
    });

    test('lists the characters of each script in chart order', () => {
        SCRIPTS.forEach((script) => {
            expect(allSounds().map((sound) => sound[script]).join('')).toBe(EXPECTED_CHART_ORDER[script]);
        });
    });

    test('never repeats a character', () => {
        const characters = allSounds().flatMap((sound) => SCRIPTS.map((script) => sound[script]));
        expect(new Set(characters).size).toBe(characters.length);
    });

    test('writes every sound as a single character of the right script', () => {
        const strays = allSounds().flatMap((sound) => {
            return SCRIPTS
                .filter((script) => !SCRIPT_PATTERNS[script].test(sound[script]))
                .map((script) => `${script}: ${sound[script]}`);
        });
        expect(strays).toEqual([]);
    });

    test('gives every sound a pronunciation hint', () => {
        const missing = allSounds()
            .filter((sound) => sound.pronunciationHint.trim().length === 0)
            .map((sound) => sound.hiragana);
        expect(missing).toEqual([]);
    });

    test('opens every hint with its romanization in quotes', () => {
        const malformed = allSounds()
            .filter((sound) => !HINT_PATTERN.test(sound.pronunciationHint))
            .map((sound) => `${sound.hiragana}: ${sound.pronunciationHint}`);
        expect(malformed).toEqual([]);
    });

    test('never repeats a hint, which would mean a card was copied and not edited', () => {
        const hints = allSounds().map((sound) => sound.pronunciationHint);
        expect(new Set(hints).size).toBe(hints.length);
    });
});

describe('listKanaCards', () => {
    test('returns nothing when no rows are chosen', () => {
        expect(listKanaCards('katakana', [])).toEqual([]);
    });

    test('returns every character of the chosen script, and none of the other', () => {
        SCRIPTS.forEach((script) => {
            const cards = listKanaCards(script, KANA_ROWS);
            expect(cards.map((card) => card.character).join('')).toBe(EXPECTED_CHART_ORDER[script]);
            expect(cards.every((card) => card.script === script)).toBe(true);
        });
    });

    test('keeps chart order whatever order the rows were chosen in', () => {
        const cards = listKanaCards('hiragana', ['r', 'vowels', 's']);
        expect(cards.map((card) => card.character).join('')).toBe('あいうえおさしすせそらりるれろ');
    });

    test('lists a row once even when it is chosen twice', () => {
        expect(listKanaCards('hiragana', ['k', 'k'])).toEqual(listKanaCards('hiragana', ['k']));
    });

    test('gives both scripts the same hint for the same sound', () => {
        const hintsOf = (script: KanaScript) => listKanaCards(script, KANA_ROWS).map((card) => card.pronunciationHint);
        expect(hintsOf('katakana')).toEqual(hintsOf('hiragana'));
    });
});
