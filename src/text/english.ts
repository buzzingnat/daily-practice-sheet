import { GradeLevel, MultiplicationSettings } from '../types';
import { MessageCatalog } from './message-catalog';

const DIGIT_TAGS: Record<GradeLevel, string> = { '1st': 'Single Digit', '2nd': 'Double Digit', '3rd': 'Triple Digit' };

/**
 * A long list of chosen numbers would overflow the quadrant, so an unbroken run is shown by its ends
 * and anything else as mixed.
 */
function describeMultiplication(settings: MultiplicationSettings): string {
    if (settings.mode === 'two-digit') {
        return 'Two Digit';
    }
    const smallest = settings.factors[0] ?? 0;
    const largest = settings.factors[settings.factors.length - 1] ?? 0;
    if (settings.factors.length === 1) {
        return `${smallest} Table`;
    } else if (largest - smallest + 1 === settings.factors.length) {
        return `${smallest} to ${largest}`;
    } else {
        return 'Mixed';
    }
}

export const english: MessageCatalog = {
    topics: {
        fractions: { name: 'Fractions', shortName: 'Frac' },
        addition: { name: 'Addition', shortName: 'Add' },
        subtraction: { name: 'Subtraction', shortName: 'Sub' },
        multiplication: { name: 'Multiplication', shortName: 'Mult' },
        division: { name: 'Division', shortName: 'Div' },
        skipCounting: { name: 'Skip counting', shortName: 'Skip' },
        setTime: { name: 'Setting time', shortName: 'Set' },
        tellTime: { name: 'Telling time', shortName: 'Tell' },
        hiragana: { name: 'Hiragana', shortName: 'Hira' },
        katakana: { name: 'Katakana', shortName: 'Kata' },
        chineseCharacters: { name: 'Chinese characters', shortName: 'Chinese' },
        cursiveLetters: { name: 'Cursive letters', shortName: 'Cur' },
        spelling: { name: 'Spelling', shortName: 'Spell' },
        continents: { name: 'Continents', shortName: 'Cont' },
        countries: { name: 'Countries', shortName: 'Ctry' }
    },
    exerciseTitles: {
        fractions: 'FRACTIONS',
        addition: 'ADDITION',
        subtraction: 'SUBTRACTION',
        multiplication: 'MULTIPLICATION',
        division: 'DIVISION',
        skipCounting: 'SKIP COUNTING',
        settingTime: 'SETTING TIME',
        tellingTime: 'TELLING TIME',
        hiragana: 'HIRAGANA PRACTICE',
        katakana: 'KATAKANA PRACTICE',
        cursive: 'CURSIVE',
        continents: 'NAME THIS CONTINENT',
        countries: 'NAME THIS COUNTRY',
        chineseCharacters: 'CHINESE CHARACTERS',
        spellingList: 'SPELLING WORDS',
        spellingDefinitions: 'TRACE THE WORDS',
        spellingCopy: 'TRACE, THEN COPY',
        spellingCheck: 'SPELLING CHECK'
    },
    levelTags: {
        addition: (level) => DIGIT_TAGS[level],
        subtraction: (level) => (level === '1st' ? 'Up to 20' : DIGIT_TAGS[level]),
        fractions: (level) => ({ '1st': 'Up to Quarters', '2nd': 'Up to Eighths', '3rd': 'Up to Twelfths' })[level],
        multiplication: describeMultiplication,
        division: (level) => ({ '1st': 'Facts to 5', '2nd': 'Facts to 12', '3rd': 'Triple Digit' })[level],
        skipCounting: (level) => ({ '1st': 'By 2, 5, 10', '2nd': 'By 3 to 9', '3rd': 'Up and Down' })[level]
    },
    worksheet: {
        nameLabel: 'Name:',
        dateLabel: 'Date:',
        answerKey: 'ANSWER KEY',
        allSpellingWords: 'All words:',
        soundAlikeAnswer: (word, soundAlikes) => `${word} (not ${soundAlikes.join(' or ')})`,
        // Seven cheers against eight animals: no pair of animal and cheer repeats until 56 half-pages have gone by
        cheers: [
            'You can do it!',
            'Great job!',
            'Keep going!',
            'Nice work!',
            'You are a star!',
            'Almost there!',
            'Super thinking!'
        ],
        answerKeyCheer: 'Check your work!',
        continentAnswerLabel: 'Continent:',
        countryAnswerLabel: 'Country:'
    },
    ui: {
        page: {
            languageCode: 'en',
            title: 'Daily Practice Sheet Generator',
            heading: 'Daily Practice Sheet',
            subheading: 'A generator for worksheet printables',
            logoAlt: 'Daily Practice Sheet Logo',
            introduction: 'Select up to six topics below. Choose how many half-pages to print. Each half-page mixes the selected topics across its quadrants.',
            creditBeforeLink: 'spratth c 2026 \u00b7 Animal illustrations from ',
            creditAfterLink: ' (CC0)',
            hiraganaCreditImage: 'Hiragana stroke order',
            hiraganaCreditAuthors: ' by Pmx, after Karine Widmer, ',
            hiraganaCreditLicense: 'CC BY-SA 3.0',
            katakanaCreditImage: 'Katakana stroke order',
            katakanaCreditAuthor: ' by Paganetz, with corrections, ',
            katakanaCreditLicense: 'CC BY-SA 3.0',
            spellingCreditList: 'Spelling words',
            spellingCreditAuthors: ' from Simple English Wikipedia, after C. K. Ogden, with changes, ',
            spellingCreditLicense: 'CC BY-SA 4.0'
        },
        summary: {
            nothingChosen: 'Nothing chosen yet. Add a topic below.',
            all: 'all',
            countOf: (count, noun) => `${count} ${noun}`,
            joinChoices: (items, isShort) => items.join(isShort ? ' ' : ', '),
            joinPanels: (details, isShort) => details.join(isShort ? ' ' : '; '),
            joinButtonPanels: (summaries) => summaries.join(', '),
            topicLine: (name, detail) => `${name}: ${detail}`,
            joinTopics: (lines, isShort) => (isShort ? lines.join(' · ') : lines.map((line) => `${line}.`).join(' '))
        },
        topicCard: {
            add: 'Add',
            added: 'Added',
            lockedHint: 'Remove a topic to add this one',
            exampleLabel: (topicName) => `${topicName} example`
        },
        summaryBar: {
            ariaLabel: 'Your sheet',
            fewerHalfPages: 'One fewer half-page',
            halfPages: 'Half-pages',
            moreHalfPages: 'One more half-page',
            cardSize: 'Card size',
            compactView: 'Compact view',
            normalView: 'Normal view',
            growBar: 'Grow the bar',
            shrinkBar: 'Shrink the bar',
            showLess: 'Show less',
            showFullSummary: 'Show full summary',
            make: 'Make',
            answers: 'Key',
            answerPlacements: { 'at-the-end': 'At the end', 'on-the-back': 'On the back' },
            flipReminder: 'Print double-sided, flipping on the long edge.',
            topicsAndPages: (topicCount, maximumTopicCount, pageCount) => {
                return `${topicCount} of ${maximumTopicCount} topics - ${pageCount} ${pageCount === 1 ? 'page' : 'pages'}`;
            }
        },
        settings: {
            allChip: 'All',
            panels: {
                fractions: { heading: 'Fractions', summaryNoun: '' },
                addition: { heading: 'Addition', summaryNoun: '' },
                subtraction: { heading: 'Subtraction', summaryNoun: '' },
                multiplication: { heading: 'Multiplication', summaryNoun: 'numbers' },
                division: { heading: 'Division', summaryNoun: '' },
                skipCounting: { heading: 'Skip counting', summaryNoun: '' },
                hiragana: { heading: 'Hiragana rows', summaryNoun: 'rows' },
                katakana: { heading: 'Katakana rows', summaryNoun: 'rows' },
                chineseCharacters: { heading: 'Chinese characters: group', summaryNoun: '' },
                chineseScope: { heading: 'Chinese characters: which groups', summaryNoun: '' },
                cursiveLetters: { heading: 'Cursive letters: sets', summaryNoun: 'sets' },
                cursiveLayout: { heading: 'Cursive letters: practice lines', summaryNoun: '' },
                spelling: { heading: 'Spelling words', summaryNoun: '' },
                countries: { heading: 'Countries: regions', summaryNoun: 'regions' }
            },
            additionLevels: {
                '1st': { label: 'Single digit', shortLabel: '1-dig' },
                '2nd': { label: 'Double digit', shortLabel: '2-dig' },
                '3rd': { label: 'Triple digit', shortLabel: '3-dig' }
            },
            subtractionLevels: {
                '1st': { label: 'Up to 20', shortLabel: 'To 20' },
                '2nd': { label: 'Double digit', shortLabel: '2-dig' },
                '3rd': { label: 'Triple digit', shortLabel: '3-dig' }
            },
            skipCountingLevels: {
                '1st': { label: 'By 2, 5, 10', shortLabel: '2-5-10' },
                '2nd': { label: 'By 3 to 9', shortLabel: '3 to 9' },
                '3rd': { label: 'Up and down', shortLabel: 'Up/down' }
            },
            divisionLevels: {
                '1st': { label: 'Facts to 5', shortLabel: 'To 5' },
                '2nd': { label: 'Facts to 12', shortLabel: 'To 12' },
                '3rd': { label: 'Triple digit', shortLabel: '3-dig' }
            },
            fractionLevels: {
                '1st': { label: 'Up to fourths', shortLabel: 'To 4ths' },
                '2nd': { label: 'Up to eighths', shortLabel: 'To 8ths' },
                '3rd': { label: 'Up to twelfths', shortLabel: 'To 12ths' }
            },
            multiplication: {
                twoDigit: { label: 'Two digit', shortLabel: '2-dig' },
                upToFive: 'Up to 5',
                upToTwelve: 'Up to 12',
                zeroNeedsCompanion: 'Zero cannot be the only number chosen. Choose at least one other number first.'
            },
            kanaRows: {
                hiragana: {
                    vowels: { label: 'あ vowels', shortLabel: 'あ' },
                    k: { label: 'か k', shortLabel: 'か' },
                    s: { label: 'さ s', shortLabel: 'さ' },
                    t: { label: 'た t', shortLabel: 'た' },
                    n: { label: 'な n', shortLabel: 'な' },
                    h: { label: 'は h', shortLabel: 'は' },
                    m: { label: 'ま m', shortLabel: 'ま' },
                    y: { label: 'や y', shortLabel: 'や' },
                    r: { label: 'ら r', shortLabel: 'ら' },
                    wn: { label: 'わ w + n', shortLabel: 'わ' }
                },
                katakana: {
                    vowels: { label: 'ア vowels', shortLabel: 'ア' },
                    k: { label: 'カ k', shortLabel: 'カ' },
                    s: { label: 'サ s', shortLabel: 'サ' },
                    t: { label: 'タ t', shortLabel: 'タ' },
                    n: { label: 'ナ n', shortLabel: 'ナ' },
                    h: { label: 'ハ h', shortLabel: 'ハ' },
                    m: { label: 'マ m', shortLabel: 'マ' },
                    y: { label: 'ヤ y', shortLabel: 'ヤ' },
                    r: { label: 'ラ r', shortLabel: 'ラ' },
                    wn: { label: 'ワ w + n', shortLabel: 'ワ' }
                }
            },
            chineseGroups: {
                numbers: { label: 'Numbers', shortLabel: 'Num' },
                describing: { label: 'Describing', shortLabel: 'Desc' },
                family: { label: 'Family', shortLabel: 'Fam' },
                pronouns: { label: 'Pronouns', shortLabel: 'Pron' },
                greetings: { label: 'Greetings', shortLabel: 'Greet' },
                verbs: { label: 'Verbs', shortLabel: 'Verb' },
                things: { label: 'Things', shortLabel: 'Thing' },
                colors: { label: 'Colors', shortLabel: 'Color' },
                questions: { label: 'Questions', shortLabel: 'Ques' }
            },
            chineseScopes: {
                'up-to': { label: 'This group and earlier', shortLabel: 'And earlier' },
                'only': { label: 'Only this group', shortLabel: 'Only' }
            },
            spellingGrades: {
                'preschool': 'Preschool: sound it out',
                'kindergarten': 'Kindergarten: sight words',
                '1st': '1st grade',
                '2nd': '2nd grade',
                '3rd': '3rd grade',
                '4th': '4th grade',
                '5th': '5th grade'
            },
            spelling: {
                modeQuestion: 'Words',
                modes: { grade: 'By grade', theme: 'By theme' },
                grade: 'Level',
                week: 'Week',
                weekOption: (weekNumber, patternName, isMixed) => `Week ${weekNumber}: ${patternName}${isMixed ? ', and more' : ''}`,
                theme: 'Theme',
                themeOption: (name) => name,
                themeNote: (name) => `Theme: ${name}.`,
                useWords: 'Use these words',
                weekNote: (newPatterns, ruleBreaker, reviewWords) => [
                    `New: ${newPatterns.join('; ')}.`,
                    ...(ruleBreaker !== undefined ? [`Rule breaker: ${ruleBreaker}.`] : []),
                    ...(reviewWords.length > 0 ? [`Review: ${reviewWords.join(', ')}.`] : [])
                ].join(' '),
                replaceQuestion: 'Replace the words in the box?',
                replace: 'Replace them',
                keep: 'Keep my words',
                missingDefinitions: (words) => `No definition yet for ${words.join(', ')}, so a line to write one on will print.`,
                hint: 'Type your own, or choose a list to fill the box. One word or name per line, printed with the capitals you give it. Add a short definition after a colon, like "friend: a person you like".',
                wordCount: (count, maximum) => (count === 0 ? 'No words yet, so sample words will print.' : `${count} of ${maximum} words`),
                sampleList: [
                    'friend: a person you like and enjoy spending time with',
                    'because: for the reason that',
                    'people: more than one person',
                    'thought: an idea in your mind',
                    'again: one more time',
                    'school: a place where people go to learn',
                    'every: each one, with none left out',
                    'beautiful: lovely to see or hear',
                    'answer: what you say back to a question',
                    'enough: as much as you need'
                ].join('\n'),
                summary: (count) => (count === 0 ? 'sample words' : `${count} ${count === 1 ? 'word' : 'words'}`),
                unusableLine: (text) => `"${text}" cannot be printed, so it was left out. Use one word or name per line, without numbers or unusual letters, and a colon before the definition.`,
                longWord: (word, maximumLetters) => `"${word}" was left out. Words can have up to ${maximumLetters} letters.`,
                repeatedWord: (word) => `"${word}" is listed twice, so the second one was left out.`,
                tooManyWords: (word, maximumWords) => `"${word}" was left out. A list can have up to ${maximumWords} words.`,
                longDefinition: (word, wordCount, maximumWords) => {
                    return `The definition of "${word}" has ${wordCount} words and may be cut off. Aim for ${maximumWords} or fewer.`;
                },
                longDefinitionWords: (word) => `The definition of "${word}" is long and may be cut off. Try shorter words.`
            },
            cursiveLayouts: {
                'one-large-line': { label: 'One large line', shortLabel: '1 line' },
                'two-lines': { label: 'Two lines', shortLabel: '2 lines' }
            },
            regions: {
                'Africa': { label: 'Africa', shortLabel: 'Afr' },
                'Asia': { label: 'Asia', shortLabel: 'Asia' },
                'Central America': { label: 'Central America', shortLabel: 'C.Am' },
                'Europe': { label: 'Europe', shortLabel: 'Eur' },
                'North America': { label: 'North America', shortLabel: 'N.Am' },
                'Oceania': { label: 'Oceania', shortLabel: 'Oce' },
                'South America': { label: 'South America', shortLabel: 'S.Am' }
            }
        }
    },
    titleWithLevel: (title, levelTag) => `${title} (${levelTag})`
};
