import { createDefaultSelections, findPanelSpecification, listChoices, PanelSelections } from './topic-settings';
import { clampHalfPageCount, DEFAULT_HALF_PAGES } from './print-size';
import { ANSWER_PLACEMENTS, AnswerPlacement, PANEL_IDS, PanelId, SPELLING_GRADES, SPELLING_MODES, SpellingGrade, SpellingMode, TOPIC_KEYS, TopicKey, VIEW_MODES, ViewMode } from '../types';

// One key per setting. The version sits in the key, so a change of shape can move to
// v2 and leave the old values to gather dust rather than be misread.
const KEY_PREFIX = 'daily-practice-sheet.v1';
export const SELECTED_TOPICS_KEY = `${KEY_PREFIX}.selected-topics`;
export const HALF_PAGE_COUNT_KEY = `${KEY_PREFIX}.half-page-count`;
export const VIEW_MODE_KEY = `${KEY_PREFIX}.view-mode`;
export const ANSWER_PLACEMENT_KEY = `${KEY_PREFIX}.answer-placement`;
export const SPELLING_CHOICE_KEY = `${KEY_PREFIX}.spelling-choice`;

export function panelSelectionKey(panel: PanelId): string {
    return `${KEY_PREFIX}.panel.${panel}`;
}

export interface SavedSettings {
    selectedTopics: TopicKey[];
    panelSelections: PanelSelections;
    halfPageCount: number;
    viewMode: ViewMode;
    answerPlacement: AnswerPlacement;
}

export interface SpellingChoice {
    mode: SpellingMode;
    grade: SpellingGrade;
    // The week each grade was left at, counted from 1
    weeks: Partial<Record<SpellingGrade, number>>;
    // By name
    theme: string;
}

// Hands back the stored text for a key, or null when there is none to be had
export type StoredTextReader = (key: string) => string | null;

function parseJson(storedText: string | null): unknown {
    if (storedText === null) {
        return undefined;
    }
    try {
        return JSON.parse(storedText);
    } catch {
        return undefined;
    }
}

function parseStringList(storedText: string | null): string[] {
    const parsed = parseJson(storedText);
    if (!Array.isArray(parsed)) {
        return [];
    }
    return parsed.filter((item): item is string => typeof item === 'string');
}

/**
 * Known topics only, in topic order, without duplicates, and no more than the
 * limit. Storage is a guest; it does not get to decide what the house holds.
 */
export function parseSelectedTopics(storedText: string | null, maximumTopicCount: number): TopicKey[] {
    const stored = parseStringList(storedText);
    return TOPIC_KEYS.filter((topic) => stored.includes(topic)).slice(0, maximumTopicCount);
}

/**
 * Keeps the values the panel offers. A single-choice panel keeps one, and an
 * empty result falls back to the default, so the one-must-stay rule outlives a reload.
 */
export function parsePanelSelection(panel: PanelId, storedText: string | null): string[] {
    const specification = findPanelSpecification(panel);
    const stored = parseStringList(storedText);
    // Typed text is kept as it was typed; reading it is the generator's business
    if (specification.kind === 'text') {
        return [stored[0] ?? ''];
    }
    const offered = listChoices(specification).map((option) => option.value);
    const kept = offered.filter((value) => stored.includes(value));
    const trimmed = specification.kind === 'single' ? kept.slice(0, 1) : kept;
    // A value that needs a companion cannot stand alone, whatever the storage says
    const standsAlone = trimmed.length === 1 && trimmed[0] === specification.needsCompanion?.value;
    return trimmed.length > 0 && !standsAlone ? trimmed : [...specification.defaultValues];
}

export function parseHalfPageCount(storedText: string | null): number {
    const parsed = parseJson(storedText);
    return typeof parsed === 'number' ? clampHalfPageCount(parsed) : DEFAULT_HALF_PAGES;
}

export function parseViewMode(storedText: string | null): ViewMode {
    const parsed = parseJson(storedText);
    return VIEW_MODES.find((mode) => mode === parsed) ?? 'normal';
}

export function parseAnswerPlacement(storedText: string | null): AnswerPlacement {
    const parsed = parseJson(storedText);
    return ANSWER_PLACEMENTS.find((placement) => placement === parsed) ?? 'at-the-end';
}

/**
 * Where the spelling words were last chosen. Anything unreadable falls back by itself, so one bad week
 * does not cost the grade. Week and theme may name what no longer exists; whoever lists them decides.
 */
export function parseSpellingChoice(storedText: string | null): SpellingChoice {
    const parsed = parseJson(storedText);
    const stored: Partial<Record<keyof SpellingChoice, unknown>> = typeof parsed === 'object' && parsed !== null ? parsed : {};
    const storedWeeks = new Map(typeof stored.weeks === 'object' && stored.weeks !== null ? Object.entries(stored.weeks) : []);
    const weeks: SpellingChoice['weeks'] = {};
    SPELLING_GRADES.forEach((grade) => {
        const week: unknown = storedWeeks.get(grade);
        if (typeof week === 'number' && Number.isInteger(week) && week >= 1) {
            weeks[grade] = week;
        }
    });
    return {
        mode: SPELLING_MODES.find((mode) => mode === stored.mode) ?? 'grade',
        grade: SPELLING_GRADES.find((grade) => grade === stored.grade) ?? '1st',
        weeks,
        theme: typeof stored.theme === 'string' ? stored.theme : ''
    };
}

/**
 * Pure apart from the reader it is given, so the check script can run it under Node
 * with a Map standing in for the browser.
 */
export function parseSavedSettings(readStoredText: StoredTextReader, maximumTopicCount: number): SavedSettings {
    const panelSelections = createDefaultSelections();
    PANEL_IDS.forEach((panel) => {
        panelSelections[panel] = parsePanelSelection(panel, readStoredText(panelSelectionKey(panel)));
    });
    return {
        selectedTopics: parseSelectedTopics(readStoredText(SELECTED_TOPICS_KEY), maximumTopicCount),
        panelSelections,
        halfPageCount: parseHalfPageCount(readStoredText(HALF_PAGE_COUNT_KEY)),
        viewMode: parseViewMode(readStoredText(VIEW_MODE_KEY)),
        answerPlacement: parseAnswerPlacement(readStoredText(ANSWER_PLACEMENT_KEY))
    };
}

// A private window or a stern browser can refuse storage outright. Then nothing was saved.
function readFromLocalStorage(key: string): string | null {
    try {
        return window.localStorage.getItem(key);
    } catch {
        return null;
    }
}

// A refusal costs the user their settings on reload, not their worksheet now
function writeToLocalStorage(key: string, value: unknown): void {
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error: unknown) {
        console.warn(`Could not save ${key}:`, error);
    }
}

export function loadSavedSettings(maximumTopicCount: number): SavedSettings {
    return parseSavedSettings(readFromLocalStorage, maximumTopicCount);
}

// Read when the spelling card opens rather than at startup, since nothing else needs it
export function loadSpellingChoice(): SpellingChoice {
    return parseSpellingChoice(readFromLocalStorage(SPELLING_CHOICE_KEY));
}

export function saveSpellingChoice(choice: SpellingChoice): void {
    writeToLocalStorage(SPELLING_CHOICE_KEY, choice);
}

export function saveSelectedTopics(selectedTopics: readonly TopicKey[]): void {
    writeToLocalStorage(SELECTED_TOPICS_KEY, selectedTopics);
}

// The panels report a change without naming the topic, and a few small writes cost little
export function savePanelSelections(panelSelections: PanelSelections): void {
    PANEL_IDS.forEach((panel) => {
        writeToLocalStorage(panelSelectionKey(panel), panelSelections[panel]);
    });
}

export function saveHalfPageCount(halfPageCount: number): void {
    writeToLocalStorage(HALF_PAGE_COUNT_KEY, halfPageCount);
}

export function saveViewMode(viewMode: ViewMode): void {
    writeToLocalStorage(VIEW_MODE_KEY, viewMode);
}

export function saveAnswerPlacement(answerPlacement: AnswerPlacement): void {
    writeToLocalStorage(ANSWER_PLACEMENT_KEY, answerPlacement);
}
