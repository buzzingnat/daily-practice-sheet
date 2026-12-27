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
    expect(parseSpellingList("don't\nabracadabracadabra\nagain\nagain").problems).toEqual([
        { kind: 'unusable', text: "don't" },
        { kind: 'long-word', word: 'abracadabracadabra' },
        { kind: 'repeated', word: 'again' }
    ]);
    expect(parseSpellingList(elevenWords.join('\n')).problems).toEqual([{ kind: 'too-many', word: 'eleven' }]);
});

test('warns about a definition with too many words, and still keeps the word', () => {
    const tenWords = 'a b c d e f g h i j';
    expect(parseSpellingList(`friend: ${tenWords}`).problems).toEqual([]);
    const long = parseSpellingList(`friend: ${tenWords} k`);
    expect(long.problems).toEqual([{ kind: 'long-definition', word: 'friend', wordCount: 11 }]);
    expect(long.words).toHaveLength(1);
});
