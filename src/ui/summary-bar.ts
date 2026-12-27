import { getMessages } from '../text/messages';
import {
    clampHalfPageCount,
    describePrintSize,
    MAXIMUM_HALF_PAGES,
    MINIMUM_HALF_PAGES
} from '../settings/print-size';
import { ANSWER_PLACEMENTS, AnswerPlacement, ViewMode } from '../types';

export interface SummaryBarState {
    selectedTopicCount: number;
    maximumTopicCount: number;
    halfPageCount: number;
    viewMode: ViewMode;
    answerPlacement: AnswerPlacement;
    fullSummary: string;
    shortSummary: string;
}

export interface SummaryBarHandlers {
    onViewModeChange(viewMode: ViewMode): void;
    onHalfPageCountChange(halfPageCount: number): void;
    onAnswerPlacementChange(answerPlacement: AnswerPlacement): void;
    onMake(): void;
}

export interface SummaryBar {
    element: HTMLElement;
    update(state: SummaryBarState): void;
}

// The generate button keeps the id the page has always given it
export const MAKE_BUTTON_ID = 'random-batch-generator-btn';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

// A grid of four squares for compact, one square for normal
function buildViewIcon(viewMode: ViewMode): SVGElement {
    const icon = document.createElementNS(SVG_NAMESPACE, 'svg');
    icon.setAttribute('viewBox', '0 0 16 16');
    icon.setAttribute('width', '16');
    icon.setAttribute('height', '16');
    icon.setAttribute('aria-hidden', 'true');
    const squares = viewMode === 'compact'
        ? [[1, 1], [9, 1], [1, 9], [9, 9]]
        : [[2, 2]];
    const size = viewMode === 'compact' ? 6 : 12;
    squares.forEach(([x, y]) => {
        const square = document.createElementNS(SVG_NAMESPACE, 'rect');
        square.setAttribute('x', String(x));
        square.setAttribute('y', String(y));
        square.setAttribute('width', String(size));
        square.setAttribute('height', String(size));
        square.setAttribute('rx', '1');
        square.setAttribute('fill', 'currentColor');
        icon.appendChild(square);
    });
    return icon;
}

function buildStepperButton(label: string, text: string): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.classList.add('stepper-button');
    button.textContent = text;
    button.setAttribute('aria-label', label);
    return button;
}

/**
 * The fixed bar at the foot of the screen: a count line, the summary of every
 * chosen setting, then the view toggle, where the answers go and the Make button. The summary reads
 * whole in the normal view; in the compact view it is one abbreviated line that
 * a chevron opens to the whole text. A ^ in the top right corner shrinks the bar
 * to one row. The bar keeps no choices of its own beyond those open or shut states; main.ts owns them and calls update.
 */
export function createSummaryBar(initialState: SummaryBarState, handlers: SummaryBarHandlers): SummaryBar {
    let state = initialState;
    let isExpanded = false;
    let isCollapsed = false;
    const words = getMessages().ui.summaryBar;

    const element = document.createElement('section');
    element.classList.add('summary-bar');
    element.setAttribute('aria-label', words.ariaLabel);

    const countRow = document.createElement('div');
    countRow.classList.add('summary-count-row');
    const countLine = document.createElement('p');
    countLine.classList.add('summary-count');
    const stepper = document.createElement('div');
    stepper.classList.add('summary-stepper');
    const decreaseButton = buildStepperButton(words.fewerHalfPages, '-');
    const halfPageInput = document.createElement('input');
    halfPageInput.type = 'number';
    halfPageInput.min = String(MINIMUM_HALF_PAGES);
    halfPageInput.max = String(MAXIMUM_HALF_PAGES);
    halfPageInput.step = '1';
    halfPageInput.setAttribute('aria-label', words.halfPages);
    const increaseButton = buildStepperButton(words.moreHalfPages, '+');
    // Decorative; the count line says the same thing in words. Normal view only.
    const pageDiagram = document.createElement('div');
    pageDiagram.classList.add('page-diagram');
    pageDiagram.setAttribute('aria-hidden', 'true');
    stepper.append(decreaseButton, halfPageInput, increaseButton, pageDiagram);
    // The corner toggle: shrinks the whole bar to one row, or grows it back
    const collapseButton = document.createElement('button');
    collapseButton.type = 'button';
    collapseButton.classList.add('summary-collapse');
    collapseButton.textContent = '^';
    collapseButton.addEventListener('click', () => {
        isCollapsed = !isCollapsed;
        render();
    });
    countRow.append(countLine, stepper, collapseButton);

    const summaryRow = document.createElement('div');
    summaryRow.classList.add('summary-text-row');
    const summaryText = document.createElement('p');
    summaryText.classList.add('summary-text');
    summaryText.id = 'summary-text';
    const chevron = document.createElement('button');
    chevron.type = 'button';
    chevron.classList.add('summary-chevron');
    chevron.setAttribute('aria-controls', summaryText.id);
    chevron.addEventListener('click', () => {
        isExpanded = !isExpanded;
        render();
    });
    summaryRow.append(summaryText, chevron);

    const buttonRow = document.createElement('div');
    buttonRow.classList.add('summary-button-row');
    const viewToggle = document.createElement('div');
    viewToggle.classList.add('view-toggle');
    viewToggle.setAttribute('role', 'group');
    viewToggle.setAttribute('aria-label', words.cardSize);
    const viewButtons = new Map<ViewMode, HTMLButtonElement>();
    (['compact', 'normal'] as const).forEach((viewMode) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.classList.add('view-toggle-button');
        button.setAttribute('aria-label', viewMode === 'compact' ? words.compactView : words.normalView);
        button.appendChild(buildViewIcon(viewMode));
        button.addEventListener('click', () => handlers.onViewModeChange(viewMode));
        viewButtons.set(viewMode, button);
        viewToggle.appendChild(button);
    });
    const makeButton = document.createElement('button');
    makeButton.type = 'button';
    makeButton.id = MAKE_BUTTON_ID;
    makeButton.classList.add('make-button');
    makeButton.textContent = words.make;
    makeButton.addEventListener('click', handlers.onMake);
    const answerLabel = document.createElement('label');
    answerLabel.classList.add('answer-placement');
    const answerSelect = document.createElement('select');
    ANSWER_PLACEMENTS.forEach((answerPlacement) => {
        const option = document.createElement('option');
        option.value = answerPlacement;
        option.textContent = words.answerPlacements[answerPlacement];
        answerSelect.appendChild(option);
    });
    answerSelect.addEventListener('change', () => {
        const chosen = ANSWER_PLACEMENTS.find((answerPlacement) => answerPlacement === answerSelect.value);
        if (chosen) {
            handlers.onAnswerPlacementChange(chosen);
        }
    });
    answerLabel.append(words.answers, answerSelect);
    buttonRow.append(viewToggle, answerLabel, makeButton);

    // Flipped on the short edge, the answers stand on their heads behind somebody else's questions
    const flipReminder = document.createElement('p');
    flipReminder.classList.add('flip-reminder');
    flipReminder.id = 'flip-reminder';
    flipReminder.textContent = words.flipReminder;

    element.append(countRow, summaryRow, buttonRow, flipReminder);

    const changeHalfPages = (requested: number): void => {
        handlers.onHalfPageCountChange(clampHalfPageCount(requested));
    };
    decreaseButton.addEventListener('click', () => changeHalfPages(state.halfPageCount - 1));
    increaseButton.addEventListener('click', () => changeHalfPages(state.halfPageCount + 1));
    halfPageInput.addEventListener('change', () => changeHalfPages(halfPageInput.valueAsNumber));

    // Everything is updated in place, which keeps keyboard focus where the user left it
    function render(): void {
        const isCompact = state.viewMode === 'compact';
        element.classList.toggle('collapsed', isCollapsed);
        collapseButton.setAttribute('aria-expanded', String(!isCollapsed));
        collapseButton.setAttribute('aria-label', isCollapsed ? words.growBar : words.shrinkBar);
        const pageCount = describePrintSize(state.halfPageCount).pageCount;
        countLine.textContent = words.topicsAndPages(state.selectedTopicCount, state.maximumTopicCount, pageCount);

        pageDiagram.hidden = isCompact;
        pageDiagram.replaceChildren();
        for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
            const page = document.createElement('div');
            page.classList.add('page-icon');
            for (let halfIndex = 0; halfIndex < 2; halfIndex += 1) {
                const half = document.createElement('div');
                half.classList.add('half-icon');
                if (pageIndex * 2 + halfIndex < state.halfPageCount) {
                    half.classList.add('printed');
                }
                page.appendChild(half);
            }
            pageDiagram.appendChild(page);
        }

        halfPageInput.value = String(state.halfPageCount);
        decreaseButton.disabled = state.halfPageCount <= MINIMUM_HALF_PAGES;
        increaseButton.disabled = state.halfPageCount >= MAXIMUM_HALF_PAGES;

        const showsShortText = isCompact && !isExpanded;
        summaryText.textContent = showsShortText ? state.shortSummary : state.fullSummary;
        element.classList.toggle('compact', isCompact);
        summaryText.classList.toggle('one-line', showsShortText);
        chevron.hidden = !isCompact;
        chevron.setAttribute('aria-expanded', String(isExpanded));
        chevron.setAttribute('aria-label', isExpanded ? words.showLess : words.showFullSummary);
        chevron.textContent = isExpanded ? '▾' : '▴';

        viewButtons.forEach((button, viewMode) => {
            button.setAttribute('aria-pressed', String(viewMode === state.viewMode));
        });
        answerSelect.value = state.answerPlacement;
        const needsFlipReminder = state.answerPlacement === 'on-the-back';
        flipReminder.hidden = !needsFlipReminder;
        // A screen reader reads a description even when it is hidden, so the tie goes when the reminder does
        if (needsFlipReminder) {
            answerSelect.setAttribute('aria-describedby', flipReminder.id);
        } else {
            answerSelect.removeAttribute('aria-describedby');
        }
        makeButton.disabled = state.selectedTopicCount === 0;
    }

    render();
    return {
        element,
        update(nextState: SummaryBarState): void {
            state = nextState;
            render();
        }
    };
}
