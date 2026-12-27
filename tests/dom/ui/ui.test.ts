// @vitest-environment jsdom
import { describe, expect, test, vi } from 'vitest';
import { createSummaryBar, SummaryBarState } from '../../../src/ui/summary-bar';
import { createTopicCard } from '../../../src/ui/topic-card';
import { renderTopicSettings } from '../../../src/ui/topic-settings-panel';
import { createDefaultSelections } from '../../../src/settings/topic-settings';
import { setMessages } from '../../../src/text/messages';
import { CONFIGURABLE_TOPICS, TOPIC_KEYS } from '../../../src/types';
import { createMarkerCatalog } from '../../support/marker-catalog';
import { collectWords, findUnmarkedWords } from '../../support/visible-words';

// One file for all three, because jsdom takes seconds to start and milliseconds to use. The setup
// file restores English after each test, so none is needed here.

const baseState: SummaryBarState = {
    selectedTopicCount: 4,
    maximumTopicCount: 6,
    halfPageCount: 2,
    viewMode: 'normal',
    answerPlacement: 'on-the-back',
    fullSummary: 'Addition: double digit.',
    shortSummary: 'Add: 2-dig'
};

describe('createSummaryBar words', () => {
    const handlers = { onViewModeChange: vi.fn(), onHalfPageCountChange: vi.fn(), onAnswerPlacementChange: vi.fn(), onMake: vi.fn() };

    test('writes no English of its own, in either view', () => {
        setMessages(createMarkerCatalog());
        const offenders: string[] = [];
        for (const viewMode of ['normal', 'compact'] as const) {
            const bar = createSummaryBar({ ...baseState, viewMode, fullSummary: 'summary:full', shortSummary: 'summary:short' }, handlers);
            findUnmarkedWords(collectWords(bar.element)).forEach((word) => offenders.push(`${viewMode}: ${word}`));
        }
        expect(offenders).toEqual([]);
    });

    test('hands the count line the numbers and lets the catalog say them', () => {
        setMessages(createMarkerCatalog());
        const bar = createSummaryBar(baseState, handlers);
        expect(bar.element.querySelector('.summary-count')?.textContent).toBe('bar:count:4:6:1');
        expect(bar.element.querySelector('.make-button')?.textContent).toBe('bar:make');
    });
});

describe('createTopicCard words', () => {
    test('writes no English of its own, chosen or not, locked or not, in either view', () => {
        setMessages(createMarkerCatalog());
        const offenders: string[] = [];
        for (const topic of TOPIC_KEYS) {
            const card = createTopicCard(topic, createDefaultSelections(), { onToggle: vi.fn(), onSettingsChange: vi.fn() });
            for (const isSelected of [false, true]) {
                for (const viewMode of ['normal', 'compact'] as const) {
                    card.setSelected(isSelected);
                    card.setLocked(!isSelected);
                    card.setViewMode(viewMode);
                    findUnmarkedWords(collectWords(card.element)).forEach((word) => offenders.push(`${topic}: ${word}`));
                }
            }
        }
        expect(offenders).toEqual([]);
    });
});

describe('renderTopicSettings', () => {
    test('writes no English of its own for any topic', () => {
        setMessages(createMarkerCatalog());
        const offenders: string[] = [];
        for (const topic of CONFIGURABLE_TOPICS) {
            const container = document.createElement('div');
            renderTopicSettings(container, topic, createDefaultSelections(), () => undefined);
            findUnmarkedWords(collectWords(container)).forEach((word) => offenders.push(`${topic}: ${word}`));
        }
        expect(offenders).toEqual([]);
    });

    test('puts the catalog\'s All chip on every multiple-choice panel that offers one', () => {
        setMessages(createMarkerCatalog());
        const container = document.createElement('div');
        renderTopicSettings(container, 'countries', createDefaultSelections(), () => undefined);
        const chipTexts = [...container.querySelectorAll('button')].map((button) => button.textContent);
        expect(chipTexts).toContain('ui:allChip');
    });
});

describe('the spelling word chooser', () => {
    // Rebuilt from the saved choice, as after a reload
    function openCard(text: string): { textBox: HTMLTextAreaElement; press(label: string): void; isAsking(): boolean; choose(label: string, value: string): void } {
        const container = document.createElement('div');
        document.body.replaceChildren(container);
        renderTopicSettings(container, 'spelling', { ...createDefaultSelections(), spelling: [text] }, () => undefined);
        const textBox = container.querySelector('textarea');
        const buttons = [...container.querySelectorAll('button')];
        const dropdowns = [...container.querySelectorAll('select')];
        if (!textBox) {
            throw new Error('The spelling card has no text box.');
        }
        return {
            textBox,
            press: (label) => buttons.find((button) => button.textContent === label)?.click(),
            isAsking: () => container.querySelector<HTMLElement>('[role=group]')?.hidden === false,
            choose: (label, value) => {
                const dropdown = dropdowns.find((candidate) => candidate.labels[0]?.textContent?.startsWith(label));
                if (dropdown) {
                    dropdown.value = value;
                    dropdown.dispatchEvent(new Event('change'));
                }
            }
        };
    }

    test('replaces typed words only when told to, and its own lists without asking, even after a reload', () => {
        window.localStorage.clear();
        const card = openCard('Maya');
        card.press('Use these words');
        expect([card.isAsking(), document.activeElement?.textContent]).toEqual([true, 'Keep my words']);
        card.press('Keep my words');
        expect([card.isAsking(), card.textBox.value]).toEqual([false, 'Maya']);
        card.press('Use these words');
        card.press('Replace them');
        const firstWeek = card.textBox.value;
        expect(firstWeek.split('\n')).toHaveLength(10);

        // Another week is chosen but not used, and then the page is loaded again
        card.choose('Week', '5');
        const reloaded = openCard(firstWeek);
        reloaded.press('Use these words');
        expect(reloaded.isAsking()).toBe(false);
        expect(reloaded.textBox.value).not.toBe(firstWeek);
    });
});
