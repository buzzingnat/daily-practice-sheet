import { getSharedImage } from "./asset-manager";
import { executeTestSheetGeneration } from './make-example-sheet';
import { generateWorkbookBatch, createWorkbookExerciseFactories } from './generator/randomization-and-difficulty-generator';
import { createClockExercise } from './exercises/clock-exercise';
import { createAdditionExercise} from './exercises/addition-exercise';
import { createSubtractionExercise } from './exercises/subtraction-exercise';
import { createDivisionExercise } from './exercises/division-exercise';
import { createSkipCountingExercise } from './exercises/skip-counting-exercise';
import { createMultiplicationExercise } from './exercises/multiplication-exercise';
import { createFractionsExercise } from './exercises/fractions-exercise';
import { createKanaExercise } from './exercises/kana/kana-exercise';
import { createCursiveExercise } from './exercises/cursive/cursive-exercise';
import { createSpellingExercise } from './exercises/cursive/spelling-exercise';
import { loadCursiveFonts } from './exercises/cursive/cursive-fonts';
import { QuadrantExercise, EXERCISE_WIDTH, EXERCISE_HEIGHT, buildAndDownloadWorksheetBatch } from './worksheet/worksheet-layout';
import { preloadMascotImages } from './worksheet/mascots';
import { loadSansSerifFonts } from './worksheet/sans-serif-fonts';
import { loadChineseFonts } from './exercises/chinese/chinese-fonts';
import { createChineseCharacterExercise } from './exercises/chinese/chinese-character-exercise';
import { getMessages } from './text/messages';
import { createPlaceholderExercise, createBlankExercise } from './utils';
import { loadGeographyData, createGeographyExercise } from './exercises/geography/geography-exercise';
import { loadRegionMapData } from './exercises/geography/region-map-data';
import { createRegionMapExercise } from './exercises/geography/region-map-exercise';
import { AnswerPlacement, TOPIC_KEYS, TopicKey, ViewMode } from './types';
import { KANA_IMAGE_URLS, COLOR_MEDIUM_GREY, COLOR_WHITE, MAXIMUM_TOPIC_COUNT } from './constants';
import {
    findConfigurableTopic,
    resolveTopicSettings,
    summarizeSelection
} from './settings/topic-settings';
import { buildTopicExample, ExampleSpecification } from './generator/example-specifications';
import { createTopicCard, TopicCard } from './ui/topic-card';
import { createSummaryBar, SummaryBar } from './ui/summary-bar';
import { describeSheet, describeTopicDetail } from './settings/sheet-summary';
import { loadSavedSettings, saveAnswerPlacement, saveHalfPageCount, savePanelSelections, saveSelectedTopics, saveViewMode } from './settings/saved-settings';


// Whatever the user chose last visit, checked against what still exists
const savedSettings = loadSavedSettings(MAXIMUM_TOPIC_COUNT);

// for storing user selections for worksheet settings
// the number can be used to hold difficulty level of each exercise
// but perhaps having each stored as an obejct with fields on it for
// difficulty, frequency of repetition, range to practice (like for which subset
// of hiragana or katakana characters to be reviewing; or which region of countries
// to be learning when countries are added in the future) would make more sense
// but we are using numbers for now
// saved to local storage as a list of selected topics
const localState: Record<TopicKey, number>= {
    setTime: 0,
    tellTime: 0,
    fractions: 0,
    addition: 0,
    subtraction: 0,
    multiplication: 0,
    division: 0,
    skipCounting: 0,
    hiragana: 0,
    katakana: 0,
    chineseCharacters: 0,
    cursiveLetters: 0,
    spelling: 0,
    continents: 0,
    countries: 0,
};
savedSettings.selectedTopics.forEach((key) => {
    localState[key] = 1;
});

// What each settings panel currently holds. Kept when a topic is toggled off, so
// changing one's mind does not cost the choices.
const panelSelections = savedSettings.panelSelections;

// How much to print, in half-pages. Two make a page.
let halfPageCount = savedSettings.halfPageCount;

// Full cards, or thumbnails with short text
let viewMode: ViewMode = savedSettings.viewMode;

// Answer pages after all the questions, or each on the back of its own sheet
let answerPlacement: AnswerPlacement = savedSettings.answerPlacement;

const topicCards = new Map<TopicKey, TopicCard>();
let summaryBar: SummaryBar | undefined;

// a placeholder, this needs to become "generate single sample page" later
function renderTestWorksheetButton() {
    const testButton = document.createElement('button');
    testButton.textContent = 'Make Test Sheet';
    testButton.id = 'test-sheet-generator-btn';
    testButton.addEventListener('click', () => {
        executeTestSheetGeneration();
    });
    const introSection = document.getElementById('intro-section');

    if (introSection) {
        introSection.appendChild(testButton);
    }
}

// a placeholder, this will become Create Worksheet Set later
function makeRandomizedWorksheetBatch(): void {
    buildAndDownloadWorksheetBatch(
        generateWorkbookBatch(
            createWorkbookExerciseFactories(),
            getSelectedTopics(),
            resolveTopicSettings(panelSelections),
            halfPageCount
        ),
        answerPlacement
    );
}

// Past four canvas pixels per point no eye can tell the difference, and a big zoom on a dense screen
// would otherwise ask a dozen canvases for more memory than some phones will lend
const MAXIMUM_PREVIEW_SCALE = 4;

function drawExample(
    exerciseType: QuadrantExercise,
    canvas: HTMLCanvasElement,
    displayWidth: number,
    pixelRatio: number
): void {
    // Drawn on exactly the screen pixels it will cover, so the browser shows it as drawn. A picture
    // of any other size gets stretched soft or squeezed crunchy on its way to the card.
    const scale = Math.min((displayWidth * pixelRatio) / EXERCISE_WIDTH, MAXIMUM_PREVIEW_SCALE);
    // Whole pixels first, then the scale that fills them exactly, so no sliver is left at the edges.
    // Setting the size also wipes the canvas and its old scale, which suits a repaint nicely.
    canvas.width = Math.max(1, Math.round(EXERCISE_WIDTH * scale));
    canvas.height = Math.max(1, Math.round(EXERCISE_HEIGHT * scale));
    const context = canvas.getContext('2d');
    if (!context) {
        throw new Error('No canvas context to draw the example with.');
    }
    context.scale(canvas.width / EXERCISE_WIDTH, canvas.height / EXERCISE_HEIGHT);
    context.fillStyle = COLOR_WHITE;
    context.strokeStyle = COLOR_MEDIUM_GREY;
    context.lineWidth = 4;
    const x = 0, y = 0, width = EXERCISE_WIDTH, height = EXERCISE_HEIGHT;
    context.fillRect(x, y, width, height);
    context.strokeRect(x, y, width, height);
    exerciseType.render({context, width: EXERCISE_WIDTH, height: EXERCISE_HEIGHT});
}

/**
 * Turns one specification into a live quadrant. The closing else clause
 * assigns to never, so a new quadrant type that forgets its branch is
 * caught by the compiler rather than by a confused student.
 */
function createExerciseFromSpecification(specification: ExampleSpecification): QuadrantExercise {
    if (specification.type === 'clock') {
        return createClockExercise(
            specification.clockType,
            { hours: specification.hours, minutes: specification.minutes },
            specification.digitalDisplayLabel
        );
    } else if (specification.type === 'fractions') {
        return createFractionsExercise(specification.grade);
    } else if (specification.type === 'subtraction') {
        return createSubtractionExercise(specification.grade);
    } else if (specification.type === 'addition') {
        return createAdditionExercise(specification.grade);
    } else if (specification.type === 'multiplication') {
        return createMultiplicationExercise(specification.settings);
    } else if (specification.type === 'division') {
        return createDivisionExercise(specification.grade);
    } else if (specification.type === 'skipCounting') {
        return createSkipCountingExercise(specification.grade);
    } else if (specification.type === 'kana') {
        return createKanaExercise(
            specification.script,
            specification.character,
            specification.pronunciation
        );
    } else if (specification.type === 'chineseCharacter') {
        return createChineseCharacterExercise(specification.card);
    } else if (specification.type === 'cursive') {
        return createCursiveExercise(specification.letter, specification.layout);
    } else if (specification.type === 'spelling') {
        return createSpellingExercise(specification.section);
    } else if (specification.type === 'geography') {
        return createGeographyExercise(specification.continent);
    } else if (specification.type === 'regionCountry') {
        return createRegionMapExercise(
            specification.region,
            specification.targetIdentifier
        );
    } else if (specification.type === 'placeholder') {
        return createPlaceholderExercise(specification.title);
    }  else if (specification.type === 'blank') {
        return createBlankExercise();
    } else {
        const unhandledSpecification: never = specification;
        throw new Error(`No quadrant builder for ${JSON.stringify(unhandledSpecification)}`);
    }
}

/**
 * Draws one card's preview from the topic's current settings. A panel with nothing
 * chosen cannot be resolved, and a quadrant can fail to build; either way the
 * preview already shown stays, and one bad card does not sink the rest.
 */
function refreshPreview(topic: TopicKey): void {
    const card = topicCards.get(topic);
    if (!card) {
        return;
    }
    try {
        const specification = buildTopicExample(topic, resolveTopicSettings(panelSelections));
        if (!specification) {
            return;
        }
        const exercise = createExerciseFromSpecification(specification);
        card.setPreviewPainter((canvas, displayWidth, pixelRatio) => {
            try {
                drawExample(exercise, canvas, displayWidth, pixelRatio);
                return true;
            } catch (error: unknown) {
                console.error(`Could not draw ${topic} example:`, error);
                return false;
            }
        });
    } catch (error: unknown) {
        console.error(`Could not build ${topic} example:`, error);
    }
}

function getSelectedTopics(): TopicKey[] {
    return TOPIC_KEYS.filter((key) => localState[key] > 0);
}

function countSelectedTopics(): number {
    return getSelectedTopics().length;
}

function refreshSummaryBar(): void {
    if (!summaryBar) {
        return;
    }
    const summary = describeSheet(getSelectedTopics(), panelSelections);
    summaryBar.update({
        selectedTopicCount: countSelectedTopics(),
        maximumTopicCount: MAXIMUM_TOPIC_COUNT,
        halfPageCount,
        viewMode,
        answerPlacement,
        fullSummary: summary.full,
        shortSummary: summary.short
    });
}

// At the limit, cards that are not chosen cannot be added
function refreshTopicAvailability(): void {
    const limitReached = countSelectedTopics() >= MAXIMUM_TOPIC_COUNT;
    topicCards.forEach((card) => card.setLocked(limitReached));
}

// A few words under each card's title: its level, or how much of its list is chosen
function refreshCardSummary(topic: TopicKey): void {
    const card = topicCards.get(topic);
    if (!card) {
        return;
    }
    const configurableTopic = findConfigurableTopic(topic);
    card.setSummary(
        configurableTopic ? summarizeSelection(configurableTopic, panelSelections) : '',
        describeTopicDetail(topic, panelSelections, true)
    );
}

function changePanelSelection(topic: TopicKey): void {
    savePanelSelections(panelSelections);
    refreshCardSummary(topic);
    refreshPreview(topic);
    refreshSummaryBar();
}

function clickTopicChoice(topic: TopicKey): void {
    localState[topic] = localState[topic] === 0 ? 1 : 0;
    topicCards.get(topic)?.setSelected(localState[topic] === 1);
    saveSelectedTopics(getSelectedTopics());
    refreshTopicAvailability();
    refreshSummaryBar();
}

function changeViewMode(nextViewMode: ViewMode): void {
    viewMode = nextViewMode;
    saveViewMode(viewMode);
    document.getElementById('topic-grid')?.setAttribute('data-view', viewMode);
    topicCards.forEach((card) => card.setViewMode(viewMode));
    refreshSummaryBar();
}

function changeHalfPageCount(newCount: number): void {
    halfPageCount = newCount;
    saveHalfPageCount(halfPageCount);
    refreshSummaryBar();
}

function changeAnswerPlacement(nextAnswerPlacement: AnswerPlacement): void {
    answerPlacement = nextAnswerPlacement;
    saveAnswerPlacement(answerPlacement);
    refreshSummaryBar();
}

function renderMainInitial() {
    const mainElement = document.getElementsByTagName('main')[0];
    if (!mainElement) return Error('No main element found in DOM.');
    mainElement.replaceChildren();
    topicCards.clear();

    const introSection = document.createElement('section');
    introSection.id = 'intro-section';
    const instructionPara = document.createElement('p');
    instructionPara.textContent = getMessages().ui.page.introduction;
    introSection.appendChild(instructionPara);
    mainElement.appendChild(introSection);

    const topicGrid = document.createElement('section');
    topicGrid.id = 'topic-grid';
    topicGrid.setAttribute('data-view', viewMode);
    for (const topic of TOPIC_KEYS) {
        const card = createTopicCard(topic, panelSelections, {
            onToggle: () => clickTopicChoice(topic),
            onSettingsChange: () => changePanelSelection(topic)
        });
        card.setSelected(localState[topic] > 0);
        card.setViewMode(viewMode);
        topicCards.set(topic, card);
        topicGrid.appendChild(card.element);
    }
    mainElement.appendChild(topicGrid);

    // Sits after main and before the page footer, so it stops against the footer's top edge
    document.getElementById('summary-bar-slot')?.remove();
    summaryBar = createSummaryBar(
        {
            selectedTopicCount: countSelectedTopics(),
            maximumTopicCount: MAXIMUM_TOPIC_COUNT,
            halfPageCount,
            viewMode,
            answerPlacement,
            fullSummary: '',
            shortSummary: ''
        },
        {
            onViewModeChange: changeViewMode,
            onHalfPageCountChange: changeHalfPageCount,
            onAnswerPlacementChange: changeAnswerPlacement,
            onMake: makeRandomizedWorksheetBatch
        }
    );
    summaryBar.element.id = 'summary-bar-slot';
    mainElement.after(summaryBar.element);
}

export function renderApp() {
    try {
        renderMainInitial();
        renderTestWorksheetButton();
        // Restored topics need their limit, summaries and bar before anyone clicks
        refreshTopicAvailability();
        TOPIC_KEYS.forEach((topic) => {
            refreshCardSummary(topic);
            refreshPreview(topic);
        });
        refreshSummaryBar();
    } catch (error) {
        if (error instanceof Error) {
            console.error(error.message);
        }
    }
}

// The page's own words come from the catalog, so the HTML holds structure and nothing a translator would need to touch
function applyPageWords(): void {
    const words = getMessages().ui.page;
    document.documentElement.lang = words.languageCode;
    document.title = words.title;
    const setText = (id: string, text: string): void => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = text;
        }
    };
    setText('page-heading', words.heading);
    setText('page-subheading', words.subheading);
    setText('credit-before-link', words.creditBeforeLink);
    setText('credit-after-link', words.creditAfterLink);
    setText('hiragana-credit-image', words.hiraganaCreditImage);
    setText('hiragana-credit-authors', words.hiraganaCreditAuthors);
    setText('hiragana-credit-license', words.hiraganaCreditLicense);
    setText('katakana-credit-image', words.katakanaCreditImage);
    setText('katakana-credit-author', words.katakanaCreditAuthor);
    setText('katakana-credit-license', words.katakanaCreditLicense);
    setText('spelling-credit-list', words.spellingCreditList);
    setText('spelling-credit-authors', words.spellingCreditAuthors);
    setText('spelling-credit-license', words.spellingCreditLicense);
    document.getElementById('logo')?.setAttribute('alt', words.logoAlt);
}

async function initializeApp() {
    applyPageWords();
    try {
        // preload all image assets
        const [hiraganaGuide, katakanaGuide] = await Promise.all([
            getSharedImage(KANA_IMAGE_URLS.hiragana),
            getSharedImage(KANA_IMAGE_URLS.katakana),
            loadGeographyData(),
            loadRegionMapData(),
            loadCursiveFonts(),
            loadSansSerifFonts(),
            loadChineseFonts(),
            preloadMascotImages()
        ]);

        console.log("Assets ready! Assembling worksheet preview...", {hiraganaGuide, katakanaGuide});

        // Now that the image is 100% ready, safely create your component layouts
        renderApp();
        // Zoom and a move to another monitor change the screen's density, which only the window hears
        window.addEventListener('resize', () => {
            topicCards.forEach((card) => card.repaintPreviewIfResized());
        });

    } catch (error) {
        console.error("Critical asset failed to load. Cannot render worksheet:", error);
    }
}

initializeApp();
