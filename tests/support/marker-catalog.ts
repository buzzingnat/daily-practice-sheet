import { CHINESE_GROUPS, CHINESE_SCOPES, CURSIVE_LAYOUT_NAMES, KANA_ROWS, PANEL_IDS, POPULATED_REGIONS, TOPIC_KEYS } from '../../src/types';
import { MessageCatalog, OptionWords } from '../../src/text/message-catalog';
import { english } from '../../src/text/english';

function markOptions<Key extends string>(group: string, keys: readonly Key[]): Record<Key, OptionWords> {
    return Object.fromEntries(
        keys.map((key) => [key, { label: `option:${group}:${key}`, shortLabel: `short:${group}:${key}` }])
    ) as Record<Key, OptionWords>;
}

/**
 * A made-up language in which every string says where it came from ("title:addition", "level:addition").
 * Exercises drawn in it show whether any English is still hard-coded.
 */
export function createMarkerCatalog(): MessageCatalog {
    const exerciseTitles = Object.fromEntries(
        Object.keys(english.exerciseTitles).map((key) => [key, `title:${key}`])
    ) as MessageCatalog['exerciseTitles'];
    return {
        topics: Object.fromEntries(
            TOPIC_KEYS.map((topic) => [topic, { name: `name:${topic}`, shortName: `short:${topic}` }])
        ) as MessageCatalog['topics'],
        exerciseTitles,
        levelTags: {
            addition: (level) => `level:addition:${level}`,
            subtraction: (level) => `level:subtraction:${level}`,
            fractions: (level) => `level:fractions:${level}`,
            multiplication: (settings) => `level:multiplication:${settings.mode}`,
            division: (level) => `level:division:${level}`,
            skipCounting: (level) => `level:skipCounting:${level}`
        },
        worksheet: {
            nameLabel: 'worksheet:nameLabel',
            dateLabel: 'worksheet:dateLabel',
            answerKey: 'worksheet:answerKey',
            allSpellingWords: 'worksheet:allSpellingWords',
            soundAlikeAnswer: (word, soundAlikes) => `worksheet:${word}:not:${soundAlikes.join()}`,
            cheers: ['worksheet:cheer'],
            answerKeyCheer: 'worksheet:answerKeyCheer',
            continentAnswerLabel: 'worksheet:continentAnswerLabel',
            countryAnswerLabel: 'worksheet:countryAnswerLabel'
        },
        ui: {
            page: {
                languageCode: 'xx',
                title: 'ui:title',
                heading: 'ui:heading',
                subheading: 'ui:subheading',
                logoAlt: 'ui:logoAlt',
                introduction: 'ui:introduction',
                creditBeforeLink: 'ui:creditBeforeLink',
                creditAfterLink: 'ui:creditAfterLink',
                hiraganaCreditImage: 'ui:hiraganaCreditImage',
                hiraganaCreditAuthors: 'ui:hiraganaCreditAuthors',
                hiraganaCreditLicense: 'ui:hiraganaCreditLicense',
                katakanaCreditImage: 'ui:katakanaCreditImage',
                katakanaCreditAuthor: 'ui:katakanaCreditAuthor',
                katakanaCreditLicense: 'ui:katakanaCreditLicense',
                spellingCreditList: 'ui:spellingCreditList',
                spellingCreditAuthors: 'ui:spellingCreditAuthors',
                spellingCreditLicense: 'ui:spellingCreditLicense'
            },
            summary: {
                nothingChosen: 'summary:nothingChosen',
                all: 'summary:all',
                countOf: (count, noun) => `summary:count:${count}:${noun}`,
                joinChoices: (items, isShort) => `summary:choices:${isShort}:${items.join('+')}`,
                joinPanels: (details, isShort) => `summary:panels:${isShort}:${details.join('+')}`,
                joinButtonPanels: (summaries) => `summary:buttonPanels:${summaries.join('+')}`,
                topicLine: (name, detail) => `summary:topic:${name}:${detail}`,
                joinTopics: (lines, isShort) => `summary:topics:${isShort}:${lines.join('+')}`
            },
            topicCard: {
                add: 'card:add',
                added: 'card:added',
                lockedHint: 'card:lockedHint',
                exampleLabel: (topicName) => `card:example:${topicName}`
            },
            summaryBar: {
                ariaLabel: 'bar:ariaLabel',
                fewerHalfPages: 'bar:fewerHalfPages',
                halfPages: 'bar:halfPages',
                moreHalfPages: 'bar:moreHalfPages',
                cardSize: 'bar:cardSize',
                compactView: 'bar:compactView',
                normalView: 'bar:normalView',
                growBar: 'bar:growBar',
                shrinkBar: 'bar:shrinkBar',
                showLess: 'bar:showLess',
                showFullSummary: 'bar:showFullSummary',
                make: 'bar:make',
                answers: 'bar:answers',
                answerPlacements: { 'at-the-end': 'bar:atTheEnd', 'on-the-back': 'bar:onTheBack' },
                flipReminder: 'bar:flipReminder',
                topicsAndPages: (topicCount, maximumTopicCount, pageCount) => `bar:count:${topicCount}:${maximumTopicCount}:${pageCount}`
            },
            settings: {
                allChip: 'ui:allChip',
                panels: Object.fromEntries(
                    PANEL_IDS.map((panel) => [panel, { heading: `heading:${panel}`, summaryNoun: `noun:${panel}` }])
                ) as MessageCatalog['ui']['settings']['panels'],
                additionLevels: markOptions('addition', ['1st', '2nd', '3rd']),
                subtractionLevels: markOptions('subtraction', ['1st', '2nd', '3rd']),
                divisionLevels: markOptions('division', ['1st', '2nd', '3rd']),
                skipCountingLevels: markOptions('skipCounting', ['1st', '2nd', '3rd']),
                fractionLevels: markOptions('fractions', ['1st', '2nd', '3rd']),
                multiplication: {
                    twoDigit: { label: 'option:multiplication:two-digit', shortLabel: 'short:multiplication:two-digit' },
                    upToFive: 'preset:upToFive',
                    upToTwelve: 'preset:upToTwelve',
                    zeroNeedsCompanion: 'ui:zeroNeedsCompanion'
                },
                kanaRows: {
                    hiragana: markOptions('hiragana', KANA_ROWS),
                    katakana: markOptions('katakana', KANA_ROWS)
                },
                chineseGroups: markOptions('chineseCharacters', CHINESE_GROUPS),
                chineseScopes: markOptions('chineseScope', CHINESE_SCOPES),
                spellingGrades: {
                    'preschool': 'option:spellingGrade:preschool',
                    'kindergarten': 'option:spellingGrade:kindergarten',
                    '1st': 'option:spellingGrade:1st',
                    '2nd': 'option:spellingGrade:2nd',
                    '3rd': 'option:spellingGrade:3rd',
                    '4th': 'option:spellingGrade:4th',
                    '5th': 'option:spellingGrade:5th'
                },
                spelling: {
                    modeQuestion: 'ui:spelling:modeQuestion',
                    modes: { grade: 'ui:spelling:mode:grade', theme: 'ui:spelling:mode:theme' },
                    grade: 'ui:spelling:grade',
                    week: 'ui:spelling:week',
                    weekOption: (weekNumber, patternName, isMixed) => `ui:spelling:weekOption:${weekNumber}:${patternName}:${isMixed}`,
                    theme: 'ui:spelling:theme',
                    themeOption: (name) => `ui:spelling:themeOption:${name}`,
                    themeNote: (name) => `ui:spelling:themeNote:${name}`,
                    useWords: 'ui:spelling:useWords',
                    weekNote: (newPatterns, ruleBreaker, reviewWords) => `ui:spelling:note:${[...newPatterns, ruleBreaker, ...reviewWords].join()}`,
                    replaceQuestion: 'ui:spelling:replaceQuestion',
                    replace: 'ui:spelling:replace',
                    keep: 'ui:spelling:keep',
                    missingDefinitions: (words) => `ui:spelling:missing:${words.join()}`,
                    hint: 'ui:spelling:hint',
                    wordCount: (count, maximum) => `ui:spelling:count:${count}:${maximum}`,
                    sampleList: 'marker: spelling:definition',
                    summary: (count) => `ui:spelling:summary:${count}`,
                    unusableLine: (text) => `ui:spelling:unusable:${text}`,
                    longWord: (word, maximumLetters) => `ui:spelling:longWord:${word}:${maximumLetters}`,
                    repeatedWord: (word) => `ui:spelling:repeated:${word}`,
                    tooManyWords: (word, maximumWords) => `ui:spelling:tooMany:${word}:${maximumWords}`,
                    longDefinition: (word, wordCount, maximumWords) => `ui:spelling:longDefinition:${word}:${wordCount}:${maximumWords}`,
                    longDefinitionWords: (word) => `ui:spelling:longDefinitionWords:${word}`
                },
                cursiveLayouts: markOptions('cursiveLayout', CURSIVE_LAYOUT_NAMES),
                regions: markOptions('countries', POPULATED_REGIONS)
            }
        },
        titleWithLevel: (title, levelTag) => `${title}|${levelTag}`
    };
}
