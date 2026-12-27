import { expect, test } from 'vitest';
import {
    ContentDecks,
    createChineseCharacterDeck,
    createKanaDecks,
    ExerciseFactories,
    instantiateExercise
} from '../../../src/generator/randomization-and-difficulty-generator';
import { KanaCard } from '../../../src/exercises/kana/kana-rows';
import { resolveTopicSettings } from '../../../src/settings/topic-settings';
import { KanaScript } from '../../../src/types';
import { QuadrantExercise } from '../../../src/worksheet/worksheet-layout';
import { selectionsWith } from '../../support/panel-selections';
import { listChinesePracticeCards } from '../../../src/exercises/chinese/chinese-words';
import { createSeededRandom } from '../../support/seeded-random';

const DRAWS = 400;

function countNewest(group: 'colors', scope: 'up-to' | 'only'): number {
    const newest = listChinesePracticeCards(group, scope).newest;
    const deck = createChineseCharacterDeck(group, scope, createSeededRandom(7));
    let newestCount = 0;
    for (let draw = 0; draw < DRAWS; draw++) {
        if (newest.includes(deck.drawNext())) {
            newestCount = newestCount + 1;
        }
    }
    return newestCount;
}

// One group alone must never print a character from another; with review, about half the draws are
// new (the human's choice), with bounds loose enough that no seed makes the test flicker
test('deals only the newest group when alone, and about half newest when review is mixed in', () => {
    expect(countNewest('colors', 'only')).toBe(DRAWS);
    const mixedNewest = countNewest('colors', 'up-to');
    expect(mixedNewest).toBeGreaterThan(DRAWS * 0.35);
    expect(mixedNewest).toBeLessThan(DRAWS * 0.65);
});

// The two scripts share their rows and hints, so a crossed wire would print a neat sheet of the wrong alphabet.
// Dealt through instantiateExercise, as a real sheet is, since that is where a topic finds its deck.
test('deals each kana topic its own characters, from its own rows', () => {
    const settings = resolveTopicSettings(selectionsWith({ hiragana: ['k'], katakana: ['s'] }));
    // Only the kana parts are ever reached, so only they are built; the country decks would want map data
    const decks = { kana: createKanaDecks(settings, createSeededRandom(7)) } as unknown as ContentDecks;
    const dealt = (topic: KanaScript): string => {
        const characters = new Set<string>();
        const factories = {
            createKanaExercise: (card: KanaCard): QuadrantExercise => {
                characters.add(card.character);
                return { render: () => undefined };
            }
        } as unknown as ExerciseFactories;
        for (let draw = 0; draw < 10; draw++) {
            instantiateExercise(topic, factories, decks, settings);
        }
        return [...characters].sort().join('');
    };
    expect(dealt('hiragana')).toBe('かきくけこ');
    expect(dealt('katakana')).toBe('サシスセソ');
});
