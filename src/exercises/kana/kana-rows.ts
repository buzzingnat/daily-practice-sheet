import { KANA_ROWS, KanaRow, KanaScript } from '../../types';

export interface KanaCard {
    script: KanaScript;
    character: string;
    pronunciationHint: string;
}

// One sound and both ways to write it. The hint belongs to the sound, so it is written once.
export interface KanaSound {
    hiragana: string;
    katakana: string;
    pronunciationHint: string;
}

// Every basic sound, filed by row of the chart. The hints are English
// approximations, as friendly as an approximation can be.
export const KANA_ROW_SOUNDS: Record<KanaRow, readonly KanaSound[]> = {
    'vowels': [
        { hiragana: 'あ', katakana: 'ア', pronunciationHint: '"a" pronounce "ah", as in father.' },
        { hiragana: 'い', katakana: 'イ', pronunciationHint: '"i" pronounce "ee", as in meet.' },
        { hiragana: 'う', katakana: 'ウ', pronunciationHint: '"u" pronounce "oo", as in boot.' },
        { hiragana: 'え', katakana: 'エ', pronunciationHint: '"e" pronounce "eh", as in bet.' },
        { hiragana: 'お', katakana: 'オ', pronunciationHint: '"o" pronounce "oa", as in boat.' }
    ],
    'k': [
        { hiragana: 'か', katakana: 'カ', pronunciationHint: '"ka" pronounce "kah", as in car.' },
        { hiragana: 'き', katakana: 'キ', pronunciationHint: '"ki" pronounce "kee", as in key.' },
        { hiragana: 'く', katakana: 'ク', pronunciationHint: '"ku" pronounce "koo", as in cool.' },
        { hiragana: 'け', katakana: 'ケ', pronunciationHint: '"ke" pronounce "keh", as in kelp.' },
        { hiragana: 'こ', katakana: 'コ', pronunciationHint: '"ko" pronounce "koh", as in coat.' }
    ],
    's': [
        { hiragana: 'さ', katakana: 'サ', pronunciationHint: '"sa" pronounce "sah", as in soft.' },
        { hiragana: 'し', katakana: 'シ', pronunciationHint: '"shi" pronounce "shee", as in sheep.' },
        { hiragana: 'す', katakana: 'ス', pronunciationHint: '"su" pronounce "soo", as in soon.' },
        { hiragana: 'せ', katakana: 'セ', pronunciationHint: '"se" pronounce "seh", as in set.' },
        { hiragana: 'そ', katakana: 'ソ', pronunciationHint: '"so" pronounce "soh", as in soda.' }
    ],
    't': [
        { hiragana: 'た', katakana: 'タ', pronunciationHint: '"ta" pronounce "tah", as in taco.' },
        { hiragana: 'ち', katakana: 'チ', pronunciationHint: '"chi" pronounce "chee", as in cheese.' },
        { hiragana: 'つ', katakana: 'ツ', pronunciationHint: '"tsu" pronounce "tsoo", as in tsunami.' },
        { hiragana: 'て', katakana: 'テ', pronunciationHint: '"te" pronounce "teh", as in ten.' },
        { hiragana: 'と', katakana: 'ト', pronunciationHint: '"to" pronounce "toh", as in toe.' }
    ],
    'n': [
        { hiragana: 'な', katakana: 'ナ', pronunciationHint: '"na" pronounce "nah", as in nachos.' },
        { hiragana: 'に', katakana: 'ニ', pronunciationHint: '"ni" pronounce "nee", as in needle.' },
        { hiragana: 'ぬ', katakana: 'ヌ', pronunciationHint: '"nu" pronounce "noo", as in noodle.' },
        { hiragana: 'ね', katakana: 'ネ', pronunciationHint: '"ne" pronounce "neh", as in net.' },
        { hiragana: 'の', katakana: 'ノ', pronunciationHint: '"no" pronounce "noh", as in nose.' }
    ],
    'h': [
        { hiragana: 'は', katakana: 'ハ', pronunciationHint: '"ha" pronounce "hah", as in haha.' },
        { hiragana: 'ひ', katakana: 'ヒ', pronunciationHint: '"hi" pronounce "hee", as in heat.' },
        { hiragana: 'ふ', katakana: 'フ', pronunciationHint: '"fu" pronounce "foo" or "hoo", as in fool or hula-hoop.' },
        { hiragana: 'へ', katakana: 'ヘ', pronunciationHint: '"he" pronounce "heh", as in help.' },
        { hiragana: 'ほ', katakana: 'ホ', pronunciationHint: '"ho" pronounce "hoh", as in hope.' }
    ],
    'm': [
        { hiragana: 'ま', katakana: 'マ', pronunciationHint: '"ma" pronounce "mah", as in mama.' },
        { hiragana: 'み', katakana: 'ミ', pronunciationHint: '"mi" pronounce "mee", as in meet.' },
        { hiragana: 'む', katakana: 'ム', pronunciationHint: '"mu" pronounce "moo", as in mood.' },
        { hiragana: 'め', katakana: 'メ', pronunciationHint: '"me" pronounce "meh", as in mess.' },
        { hiragana: 'も', katakana: 'モ', pronunciationHint: '"mo" pronounce "moh", as in more.' }
    ],
    'y': [
        { hiragana: 'や', katakana: 'ヤ', pronunciationHint: '"ya" pronounce "yah", as in yacht.' },
        { hiragana: 'ゆ', katakana: 'ユ', pronunciationHint: '"yu" pronounce "yoo", as in you.' },
        { hiragana: 'よ', katakana: 'ヨ', pronunciationHint: '"yo" pronounce "yoh", as in yoga.' }
    ],
    'r': [
        { hiragana: 'ら', katakana: 'ラ', pronunciationHint: '"ra" pronounce "rah" or "lah", as in rock or lock.' },
        { hiragana: 'り', katakana: 'リ', pronunciationHint: '"ri" pronounce "ree" or "lee", as in reed or lean.' },
        { hiragana: 'る', katakana: 'ル', pronunciationHint: '"ru" pronounce "roo" or "loo", as in ruin or loop.' },
        { hiragana: 'れ', katakana: 'レ', pronunciationHint: '"re" pronounce "reh" or "leh", as in red or let.' },
        { hiragana: 'ろ', katakana: 'ロ', pronunciationHint: '"ro" pronounce "roh" or "loh", as in road or low.' }
    ],
    'wn': [
        { hiragana: 'わ', katakana: 'ワ', pronunciationHint: '"wa" pronounce "wah", as in walk.' },
        { hiragana: 'を', katakana: 'ヲ', pronunciationHint: '"wo" pronounce "oh", as in oak. Ignore the w.' },
        { hiragana: 'ん', katakana: 'ン', pronunciationHint: '"n" pronounce a soft "n", as in sun.' }
    ]
};

/**
 * Every card from the chosen rows, in chart order, written in the chosen script.
 */
export function listKanaCards(script: KanaScript, rows: readonly KanaRow[]): KanaCard[] {
    return KANA_ROWS
        .filter((row) => rows.includes(row))
        .flatMap((row) => KANA_ROW_SOUNDS[row])
        .map((sound) => ({ script, character: sound[script], pronunciationHint: sound.pronunciationHint }));
}
