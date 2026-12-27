import { expect, test } from 'vitest';
import { parseSpellingList } from '../../../src/settings/spelling-list';

test('keeps words with and without definitions, and reports each line it cannot print as typed', () => {
    const elevenWords = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
    expect(parseSpellingList('Friend:  a person   you like: truly\n\nbecause\npeople\tmore than one person')).toEqual({
        words: [
            { word: 'friend', definition: 'a person you like: truly' },
            { word: 'because', definition: '' },
            { word: 'people', definition: 'more than one person' }
        ],
        problems: []
    });
    expect(parseSpellingList("two words\nabracadabracadabra\nagain\nagain").problems).toEqual([
        { kind: 'unusable', text: 'two words' },
        { kind: 'long-word', word: 'abracadabracadabra' },
        { kind: 'repeated', word: 'again' }
    ]);
    expect(parseSpellingList(elevenWords.join('\n')).problems).toEqual([{ kind: 'too-many', word: 'eleven' }]);
});

test('reads either apostrophe as the same mark, tells its from it\'s, and refuses a stray one', () => {
    expect(parseSpellingList("its\nIt's\nit\u2019s\ndogs'\ni")).toEqual({
        words: [
            { word: 'its', definition: '' },
            { word: 'it\u2019s', definition: '' },
            { word: 'I', definition: '' }
        ],
        problems: [
            { kind: 'repeated', word: 'it\u2019s' },
            { kind: 'unusable', text: "dogs'" }
        ]
    });
});

test('gives days and months their capital, and leaves march and may as typed', () => {
    const typed = 'february\nWEDNESDAY\nMay\nmay\nmarch\nFriend';
    expect(parseSpellingList(typed)).toEqual({
        words: ['February', 'Wednesday', 'May', 'may', 'march', 'friend'].map((word) => ({ word, definition: '' })),
        problems: []
    });
});

test('warns about a definition with too many words, and still keeps the word', () => {
    const tenWords = 'a b c d e f g h i j';
    expect(parseSpellingList(`friend: ${tenWords}`).problems).toEqual([]);
    const long = parseSpellingList(`friend: ${tenWords} k`);
    expect(long.problems).toEqual([{ kind: 'long-definition', word: 'friend', wordCount: 11 }]);
    expect(long.words).toHaveLength(1);
});
