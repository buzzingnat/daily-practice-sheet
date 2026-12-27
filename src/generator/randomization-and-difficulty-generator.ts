import { HalfPageLayout, QuadrantExercise } from '../worksheet/worksheet-layout';
import { createKanaExercise } from '../exercises/kana/kana-exercise';
import { createAdditionExercise } from '../exercises/addition-exercise';
import { createSubtractionExercise } from '../exercises/subtraction-exercise';
import { createDivisionExercise } from '../exercises/division-exercise';
import { createSkipCountingExercise } from '../exercises/skip-counting-exercise';
import { createMultiplicationExercise } from '../exercises/multiplication-exercise';
import { ClockType, createClockExercise } from '../exercises/clock-exercise';
import { createFractionsExercise } from '../exercises/fractions-exercise';
import { CONTINENTS, Continent, createGeographyExercise } from '../exercises/geography/geography-exercise';
import { planHalfPages } from './half-page-planner';
import { ShuffledDeck, createShuffledDeck } from './shuffled-deck';
import { createRegionMapExercise, listRegionTargets } from '../exercises/geography/region-map-exercise';
import { KanaCard, listKanaCards } from '../exercises/kana/kana-rows';
import { createCursiveExercise } from '../exercises/cursive/cursive-exercise';
import { CursiveCard, listCursiveCards } from '../exercises/cursive/cursive-cards';
import { createSpellingExercise } from '../exercises/cursive/spelling-exercise';
import { planSpellingSections } from './spelling-sections';
import { ChineseCharacterCard, listChinesePracticeCards } from '../exercises/chinese/chinese-words';
import { createChineseCharacterExercise } from '../exercises/chinese/chinese-character-exercise';
import {
    ChineseGroup,
    ChineseScope,
    CursiveLayoutName,
    GradeLevel,
    KanaScript,
    MultiplicationSettings,
    PopulatedRegion,
    QuadrantTopics,
    RandomSource,
    SpellingSection,
    TopicKey,
    TopicSettings
} from '../types';

// Content that must take turns rather than trust to luck.
export interface ContentDecks {
    // Dealt in order, not shuffled: the list first and the check last
    spellingSections: Iterator<SpellingSection>;
    kana: Record<KanaScript, ShuffledDeck<KanaCard>>;
    // Half new characters and half review, when there is anything to review
    chineseCharacters: ShuffledDeck<ChineseCharacterCard>;
    cursive: ShuffledDeck<CursiveCard>;
    continents: ShuffledDeck<Continent>;
    regions: ShuffledDeck<PopulatedRegion>;
    // One deck of country identifiers per chosen region, so each region cycles through its own countries
    countriesByRegion: Map<PopulatedRegion, ShuffledDeck<string>>;
}

// Factories for instantiating quadrant exercises. Topics with rotating
// content receive the card already dealt; the rest roll their own numbers.
export interface ExerciseFactories {
    createClockExercise(clockType: ClockType): QuadrantExercise;
    createSubtractionExercise(level: GradeLevel): QuadrantExercise;
    createDivisionExercise(level: GradeLevel): QuadrantExercise;
    createSkipCountingExercise(level: GradeLevel): QuadrantExercise;
    createAdditionExercise(level: GradeLevel): QuadrantExercise;
    createMultiplicationExercise(settings: MultiplicationSettings): QuadrantExercise;
    createKanaExercise(card: KanaCard): QuadrantExercise;
    createChineseCharacterExercise(card: ChineseCharacterCard): QuadrantExercise;
    createCursiveExercise(card: CursiveCard, layout: CursiveLayoutName): QuadrantExercise;
    createSpellingExercise(section: SpellingSection): QuadrantExercise;
    createFractionsExercise(level: GradeLevel): QuadrantExercise;
    createGeographyExercise(continent: Continent): QuadrantExercise;
    createCountryExercise(region: PopulatedRegion, countryIdentifier: string): QuadrantExercise;
}

const HALF_PAGES_PER_SHEET = 2;

// Each card appears this often per cycle: five kana twice in ten draws,
// seven continents twice in fourteen.
const COPIES_PER_CYCLE = 2;

// A draw is new material this often when there is review to mix in; the human chose half and half
const CHINESE_NEWEST_SHARE = 0.5;

/**
 * Deals Chinese characters from two decks: the chosen group's new characters, and every earlier
 * group's for review. Each draw picks a deck at random, half and half, so a sheet leans toward what
 * is new without forgetting what came before. With nothing to review, every draw is new.
 */
export function createChineseCharacterDeck(
    group: ChineseGroup,
    scope: ChineseScope,
    random: RandomSource
): ShuffledDeck<ChineseCharacterCard> {
    const { newest, review } = listChinesePracticeCards(group, scope);
    const newestDeck = createShuffledDeck(newest, COPIES_PER_CYCLE, random);
    const reviewDeck = review.length > 0 ? createShuffledDeck(review, COPIES_PER_CYCLE, random) : undefined;
    return {
        drawNext(): ChineseCharacterCard {
            // The low half of the dice goes to what is new, the high half to review
            if (reviewDeck !== undefined && random() >= CHINESE_NEWEST_SHARE) {
                return reviewDeck.drawNext();
            }
            return newestDeck.drawNext();
        }
    };
}

/**
 * One deck for each script, so choosing both makes neither repeat sooner.
 */
export function createKanaDecks(
    settings: Pick<TopicSettings, KanaScript>,
    random: RandomSource
): Record<KanaScript, ShuffledDeck<KanaCard>> {
    return {
        hiragana: createShuffledDeck(listKanaCards('hiragana', settings.hiragana.rows), COPIES_PER_CYCLE, random),
        katakana: createShuffledDeck(listKanaCards('katakana', settings.katakana.rows), COPIES_PER_CYCLE, random)
    };
}

/**
 * Builds fresh decks for one batch. Exported so a later task can keep one
 * set alive across clicks; for now every click starts with a new shuffle.
 */
export function createContentDecks(
    random: RandomSource,
    settings: TopicSettings,
    spellingQuadrantCount: number
): ContentDecks {
    const countriesByRegion = new Map<PopulatedRegion, ShuffledDeck<string>>();
    settings.countries.regions.forEach((region) => {
        const identifiers = listRegionTargets(region).map((country) => country.identifier);
        countriesByRegion.set(region, createShuffledDeck(identifiers, COPIES_PER_CYCLE, random));
    });

    return {
        spellingSections: planSpellingSections(settings.spelling.words, spellingQuadrantCount, random).values(),
        kana: createKanaDecks(settings, random),
        chineseCharacters: createChineseCharacterDeck(
            settings.chineseCharacters.group, settings.chineseCharacters.scope, random
        ),
        cursive: createShuffledDeck(listCursiveCards(settings.cursiveLetters.groups), COPIES_PER_CYCLE, random),
        continents: createShuffledDeck(CONTINENTS, COPIES_PER_CYCLE, random),
        regions: createShuffledDeck(settings.countries.regions, COPIES_PER_CYCLE, random),
        countriesByRegion
    };
}

/**
 * Resolves a topic into a concrete exercise, dealing a card where the topic
 * needs one. The closing else assigns to never, so a topic added without a
 * branch is caught by the compiler instead of by a puzzled child.
 */
export function instantiateExercise(
    topic: TopicKey,
    factories: ExerciseFactories,
    decks: ContentDecks,
    settings: TopicSettings
): QuadrantExercise {
    if (topic === 'tellTime') {
        return factories.createClockExercise('telling');
    } else if (topic === 'setTime') {
        return factories.createClockExercise('setting');
    } else if (topic === 'subtraction') {
        return factories.createSubtractionExercise(settings.subtraction.level);
    } else if (topic === 'addition') {
        return factories.createAdditionExercise(settings.addition.level);
    } else if (topic === 'multiplication') {
        return factories.createMultiplicationExercise(settings.multiplication);
    } else if (topic === 'division') {
        return factories.createDivisionExercise(settings.division.level);
    } else if (topic === 'skipCounting') {
        return factories.createSkipCountingExercise(settings.skipCounting.level);
    } else if (topic === 'hiragana' || topic === 'katakana') {
        return factories.createKanaExercise(decks.kana[topic].drawNext());
    } else if (topic === 'chineseCharacters') {
        return factories.createChineseCharacterExercise(decks.chineseCharacters.drawNext());
    } else if (topic === 'cursiveLetters') {
        return factories.createCursiveExercise(decks.cursive.drawNext(), settings.cursiveLetters.layout);
    } else if (topic === 'spelling') {
        const nextSection = decks.spellingSections.next();
        if (nextSection.done) {
            throw new Error('The half-pages ask for more spelling than was planned.');
        }
        return factories.createSpellingExercise(nextSection.value);
    } else if (topic === 'fractions') {
        return factories.createFractionsExercise(settings.fractions.level);
    } else if (topic === 'continents') {
        return factories.createGeographyExercise(decks.continents.drawNext());
    } else if (topic === 'countries') {
        // The region deck says where; that region's own deck says which country
        const region = decks.regions.drawNext();
        const countryDeck = decks.countriesByRegion.get(region);
        if (!countryDeck) {
            throw new Error(`No country deck was built for ${region}.`);
        }
        return factories.createCountryExercise(region, countryDeck.drawNext());
    } else {
        const unhandledTopic: never = topic;
        throw new Error(`No exercise factory for ${String(unhandledTopic)}`);
    }
}

/**
 * Turns one planned half-page into exercises. Quadrants are built one per
 * line, in reading order, so cards are dealt in the order a reader meets them.
 */
function buildHalfPageLayout(
    topics: QuadrantTopics,
    factories: ExerciseFactories,
    decks: ContentDecks,
    settings: TopicSettings
): HalfPageLayout {
    const [topLeftTopic, topRightTopic, bottomLeftTopic, bottomRightTopic] = topics;
    const topLeft = instantiateExercise(topLeftTopic, factories, decks, settings);
    const topRight = instantiateExercise(topRightTopic, factories, decks, settings);
    const bottomLeft = instantiateExercise(bottomLeftTopic, factories, decks, settings);
    const bottomRight = instantiateExercise(bottomRightTopic, factories, decks, settings);
    return { topLeft, topRight, bottomLeft, bottomRight };
}

/**
 * Supplies the concrete exercise builders. Clock times, sums and fractions
 * still roll their own dice; only topic placement and rotating content
 * answer to the planner.
 */
export function createWorkbookExerciseFactories(): ExerciseFactories {
    return {
        createClockExercise: (clockType: ClockType): QuadrantExercise => {
            // Generate a random hour between 1 and 12 inclusive
            const randomHour = Math.floor(Math.random() * 12) + 1;
            // Generate a random minute interval snapping cleanly to 5-minute ticks
            const randomMinute = Math.floor(Math.random() * 12) * 5;
            return createClockExercise(clockType, { hours: randomHour, minutes: randomMinute });
        },
        createFractionsExercise: (level: GradeLevel): QuadrantExercise => {
            return createFractionsExercise(level);
        },
        createSubtractionExercise: (level: GradeLevel): QuadrantExercise => {
            return createSubtractionExercise(level);
        },
        createDivisionExercise: (level: GradeLevel): QuadrantExercise => {
            return createDivisionExercise(level);
        },
        createSkipCountingExercise: (level: GradeLevel): QuadrantExercise => {
            return createSkipCountingExercise(level);
        },
        createAdditionExercise: (level: GradeLevel): QuadrantExercise => {
            return createAdditionExercise(level);
        },
        createMultiplicationExercise: (multiplicationSettings: MultiplicationSettings): QuadrantExercise => {
            return createMultiplicationExercise(multiplicationSettings);
        },
        createKanaExercise: (card: KanaCard): QuadrantExercise => {
            return createKanaExercise(card.script, card.character, card.pronunciationHint);
        },
        createChineseCharacterExercise: (card: ChineseCharacterCard): QuadrantExercise => {
            return createChineseCharacterExercise(card);
        },
        createCursiveExercise: (card: CursiveCard, layout: CursiveLayoutName): QuadrantExercise => {
            return createCursiveExercise(card.letter, layout);
        },
        createSpellingExercise: (section: SpellingSection): QuadrantExercise => {
            return createSpellingExercise(section);
        },
        createGeographyExercise: (continent: Continent): QuadrantExercise => {
            // Map data was preloaded at startup, so this stays synchronous
            return createGeographyExercise(continent);
        },
        createCountryExercise: (region: PopulatedRegion, countryIdentifier: string): QuadrantExercise => {
            return createRegionMapExercise(region, countryIdentifier);
        }
    };
}

/**
 * Compiles the workbook sheets from the selected topics, one half-page per unit asked for.
 * An odd count leaves the last sheet holding a single half-page.
 * The planner decides who sits where; the decks decide which kana and which
 * continent; the factories do the drawing.
 */
export function generateWorkbookBatch(
    factories: ExerciseFactories,
    selectedTopics: readonly TopicKey[],
    settings: TopicSettings,
    halfPageCount: number,
    random: RandomSource = Math.random
): HalfPageLayout[][] {
    if (selectedTopics.length === 0) {
        throw new Error('Select at least one topic before generating a worksheet.');
    }

    if (!Number.isInteger(halfPageCount) || halfPageCount < 1) {
        throw new Error(`Cannot print ${halfPageCount} half-pages.`);
    }

    const plans = planHalfPages(selectedTopics, halfPageCount, random);
    const spellingQuadrantCount = plans.flat().filter((topic) => topic === 'spelling').length;
    const decks = createContentDecks(random, settings, spellingQuadrantCount);

    const workbookBatch: HalfPageLayout[][] = [];
    let currentSheetHalfPages: HalfPageLayout[] = [];

    plans.forEach((topics) => {
        currentSheetHalfPages.push(buildHalfPageLayout(topics, factories, decks, settings));
        if (currentSheetHalfPages.length === HALF_PAGES_PER_SHEET) {
            workbookBatch.push(currentSheetHalfPages);
            currentSheetHalfPages = [];
        }
    });

    // An odd count leaves one half-page waiting for a partner that is not coming
    if (currentSheetHalfPages.length > 0) {
        workbookBatch.push(currentSheetHalfPages);
    }

    return workbookBatch;
}
