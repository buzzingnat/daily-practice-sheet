import {
    AnswerPlacement,
    CursiveLayoutName,
    GradeLevel,
    KanaRow,
    KanaScript,
    MultiplicationSettings,
    PanelId,
    PopulatedRegion,
    SpellingGrade,
    SpellingMode,
    TopicKey,
    ChineseGroup,
    ChineseScope
} from '../types';

// A chip's words in full, and cut short for the compact view and the summary bar
export interface OptionWords {
    label: string;
    shortLabel: string;
}

/**
 * Every word a person reads, for one language. Code names things by id (`TopicKey`, the specification
 * `type`); the words live here and are looked up when drawn. A language that leaves a string out does
 * not compile, which is how a translator finds the gaps.
 */
export interface MessageCatalog {
    // What a person reads on a topic card, and the same cut short for the compact view and the summary bar
    topics: Record<TopicKey, { name: string; shortName: string }>;
    // The heading printed on each exercise, named by what the exercise is
    exerciseTitles: {
        fractions: string;
        addition: string;
        subtraction: string;
        multiplication: string;
        division: string;
        skipCounting: string;
        settingTime: string;
        tellingTime: string;
        hiragana: string;
        katakana: string;
        cursive: string;
        continents: string;
        countries: string;
        chineseCharacters: string;
        spellingList: string;
        spellingDefinitions: string;
        spellingCopy: string;
        spellingCheck: string;
    };
    // The tag after a title that says how hard the problems are. Functions, so a language may order its words as it likes.
    levelTags: {
        addition(level: GradeLevel): string;
        subtraction(level: GradeLevel): string;
        fractions(level: GradeLevel): string;
        multiplication(settings: MultiplicationSettings): string;
        division(level: GradeLevel): string;
        skipCounting(level: GradeLevel): string;
    };
    worksheet: {
        // Just the labels; the worksheet draws the line to write on after each
        nameLabel: string;
        dateLabel: string;
        answerKey: string;
        // Leads the small list on a practice answer key, words following
        allSpellingWords: string;
        // An answer that sounds like other words, and which ones it is not
        soundAlikeAnswer(word: string, soundAlikes: readonly string[]): string;
        // Printed in the speech bubble. The list must not be empty; the mascot cycles through it by half-page number.
        cheers: readonly string[];
        answerKeyCheer: string;
        continentAnswerLabel: string;
        countryAnswerLabel: string;
    };
    ui: {
        // The static page around the cards. The credit's link, a web address, stays in the page itself.
        page: {
            languageCode: string;
            title: string;
            heading: string;
            subheading: string;
            logoAlt: string;
            introduction: string;
            creditBeforeLink: string;
            creditAfterLink: string;
            // The kana charts' credits, which their licenses ask for: a link, who made it, then a link to the license
            hiraganaCreditImage: string;
            hiraganaCreditAuthors: string;
            hiraganaCreditLicense: string;
            katakanaCreditImage: string;
            katakanaCreditAuthor: string;
            katakanaCreditLicense: string;
            spellingCreditList: string;
            spellingCreditAuthors: string;
            spellingCreditLicense: string;
        };
        // How a choice is told back to the person. Functions, so a language may join and punctuate in its own way.
        summary: {
            nothingChosen: string;
            all: string;
            countOf(count: number, noun: string): string;
            joinChoices(items: readonly string[], isShort: boolean): string;
            joinPanels(details: readonly string[], isShort: boolean): string;
            joinButtonPanels(summaries: readonly string[]): string;
            topicLine(name: string, detail: string): string;
            joinTopics(lines: readonly string[], isShort: boolean): string;
        };
        topicCard: {
            add: string;
            added: string;
            lockedHint: string;
            // Read aloud for the picture of the example, which has no text of its own
            exampleLabel(topicName: string): string;
        };
        summaryBar: {
            ariaLabel: string;
            fewerHalfPages: string;
            halfPages: string;
            moreHalfPages: string;
            cardSize: string;
            compactView: string;
            normalView: string;
            growBar: string;
            shrinkBar: string;
            showLess: string;
            showFullSummary: string;
            make: string;
            // Names the choice of where the answer pages go, and stands beside it
            answers: string;
            answerPlacements: Record<AnswerPlacement, string>;
            // Shown only for answers on the back; the other flip puts them behind the wrong half
            flipReminder: string;
            // The count line: topics chosen of the most allowed, and the pages they fill
            topicsAndPages(topicCount: number, maximumTopicCount: number, pageCount: number): string;
        };
        settings: {
            allChip: string;
            // The noun counts the chosen chips on a button ("3 regions"); panels that choose one thing leave it empty
            panels: Record<PanelId, { heading: string; summaryNoun: string }>;
            additionLevels: Record<GradeLevel, OptionWords>;
            subtractionLevels: Record<GradeLevel, OptionWords>;
            divisionLevels: Record<GradeLevel, OptionWords>;
            skipCountingLevels: Record<GradeLevel, OptionWords>;
            fractionLevels: Record<GradeLevel, OptionWords>;
            multiplication: {
                twoDigit: OptionWords;
                upToFive: string;
                upToTwelve: string;
                zeroNeedsCompanion: string;
            };
            kanaRows: Record<KanaScript, Record<KanaRow, OptionWords>>;
            chineseGroups: Record<ChineseGroup, OptionWords>;
            chineseScopes: Record<ChineseScope, OptionWords>;
            spellingGrades: Record<SpellingGrade, string>;
            spelling: {
                // The switch between the two ways to choose words
                modeQuestion: string;
                modes: Record<SpellingMode, string>;
                grade: string;
                week: string;
                // Mixed when the pattern ran short and others lent words
                weekOption(weekNumber: number, patternName: string, isMixed: boolean): string;
                theme: string;
                themeOption(name: string): string;
                themeNote(name: string): string;
                useWords: string;
                // What a week is made of. The first has nothing to review, and some patterns no exception.
                weekNote(newPatterns: readonly string[], ruleBreaker: string | undefined, reviewWords: readonly string[]): string;
                // Asked before a chosen list takes the place of the person's own words
                replaceQuestion: string;
                replace: string;
                keep: string;
                missingDefinitions(words: readonly string[]): string;
                hint: string;
                // The running count under the text box
                wordCount(count: number, maximum: number): string;
                // Printed until the person types words of their own, in the same form they would type them
                sampleList: string;
                // The list in a few words, for the card and the summary bar; zero means the sample prints
                summary(count: number): string;
                unusableLine(text: string): string;
                longWord(word: string, maximumLetters: number): string;
                repeatedWord(word: string): string;
                tooManyWords(word: string, maximumWords: number): string;
                longDefinition(word: string, wordCount: number, maximumWords: number): string;
                longDefinitionWords(word: string): string;
            };
            cursiveLayouts: Record<CursiveLayoutName, OptionWords>;
            regions: Record<PopulatedRegion, OptionWords>;
        };
    };
    // A title with its level tag, as printed in the quadrant's heading
    titleWithLevel(title: string, levelTag: string): string;
}
