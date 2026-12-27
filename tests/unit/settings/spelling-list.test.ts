import { expect, test } from 'vitest';
import { parseSpellingList } from '../../../src/settings/spelling-list';

test('keeps words with and without definitions, and reports each line it cannot print as typed', () => {
    const elevenWords = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
    expect(parseSpellingList('friend:  a person   you like: truly\n\nbecause\npeople\tmore than one person')).toEqual({
        words: [
            { word: 'friend', definition: 'a person you like: truly' },
            { word: 'because', definition: '' },
            { word: 'people', definition: 'more than one person' }
        ],
        problems: []
    });
    expect(parseSpellingList("2 words\nabracadabracadabra\nagain\nagain").problems).toEqual([
        { kind: 'unusable', text: '2 words' },
        { kind: 'long-word', word: 'abracadabracadabra' },
        { kind: 'repeated', word: 'again' }
    ]);
    expect(parseSpellingList(elevenWords.join('\n')).problems).toEqual([{ kind: 'too-many', word: 'eleven' }]);
});

test('reads either apostrophe as the same mark, tells its from it\'s, and refuses a stray one', () => {
    expect(parseSpellingList("its\nit's\nit\u2019s\ndogs'")).toEqual({
        words: [
            { word: 'its', definition: '' },
            { word: 'it\u2019s', definition: '' }
        ],
        problems: [
            { kind: 'repeated', word: 'it\u2019s' },
            { kind: 'unusable', text: "dogs'" }
        ]
    });
});

test('prints names and places as typed, capitals and all, and refuses what is neither word nor name', () => {
    const names = ['Maya', 'maya', 'NASA', 'New York', 'Mary-Kate', 'St. Louis', 'José', 'Washington D.C.', '\u00C1ngel Jr.', 'de la Cruz Jr.'];
    expect(parseSpellingList(names.join('\n'))).toEqual({ words: names.map((word) => ({ word, definition: '' })), problems: [] });
    // The letters say accent and e apart; the eye sees one, and so must the limit and the font
    expect(parseSpellingList('Jose\u0301').words).toEqual([{ word: 'José', definition: '' }]);
    const strays = ['again.', 'cat, dog', '-cat', 'New  - York', 'route 66', '\u5317\u4eac', '.', 'San Francisco Bay Area'];
    expect(parseSpellingList(strays.join('\n')).words).toEqual([]);
});

test('warns about a definition with too many words, and still keeps the word', () => {
    const tenWords = 'a b c d e f g h i j';
    expect(parseSpellingList(`friend: ${tenWords}`).problems).toEqual([]);
    const long = parseSpellingList(`friend: ${tenWords} k`);
    expect(long.problems).toEqual([{ kind: 'long-definition', word: 'friend', wordCount: 11 }]);
    expect(long.words).toHaveLength(1);
});
