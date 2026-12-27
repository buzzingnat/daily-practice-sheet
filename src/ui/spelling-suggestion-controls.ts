import { loadSpellingHistory, saveSpellingHistory } from '../settings/saved-settings';
import { MAXIMUM_SPELLING_WORDS } from '../settings/spelling-list';
import { suggestSpellingWords, writeSpellingList } from '../settings/spelling-suggestions';
import { PanelSelections } from '../settings/topic-settings';
import { getMessages } from '../text/messages';
import { SPELLING_GRADES } from '../types';

/**
 * The buttons that fill the text box with words of the chosen level: the next pattern, or the last one
 * again. They ask before taking the place of anything the person typed; an untouched suggestion makes
 * way for the next without a fuss.
 */
export function buildSuggestionControls(
    textBox: HTMLTextAreaElement,
    selections: PanelSelections,
    onReplaced: () => void
): HTMLElement {
    const words = getMessages().ui.settings.spelling;
    const container = document.createElement('div');
    container.classList.add('settings-suggestion');
    let untouchedSuggestion = '';
    let isSamePatternWanted = false;

    const makeButton = (label: string): HTMLButtonElement => {
        const button = document.createElement('button');
        button.type = 'button';
        button.classList.add('chip');
        button.textContent = label;
        return button;
    };

    const suggestButton = makeButton(words.suggest(MAXIMUM_SPELLING_WORDS));
    const samePatternButton = makeButton(words.samePattern);
    const buttonRow = document.createElement('div');
    buttonRow.classList.add('choice-row');
    buttonRow.append(suggestButton, samePatternButton);
    const patternNote = document.createElement('p');
    patternNote.classList.add('settings-hint');
    patternNote.setAttribute('aria-live', 'polite');

    const question = document.createElement('div');
    question.classList.add('choice-row');
    question.setAttribute('role', 'group');
    question.setAttribute('aria-label', words.replaceQuestion);
    question.hidden = true;
    const questionText = document.createElement('span');
    questionText.textContent = words.replaceQuestion;
    const replaceButton = makeButton(words.replace);
    const keepButton = makeButton(words.keep);
    question.append(questionText, replaceButton, keepButton);

    const fillBox = (): void => {
        const grade = SPELLING_GRADES.find((candidate) => selections.spellingGrade.includes(candidate)) ?? '1st';
        const history = loadSpellingHistory();
        const suggestion = suggestSpellingWords(grade, history, isSamePatternWanted, Math.random);
        saveSpellingHistory([...history, suggestion.listToRemember]);
        untouchedSuggestion = writeSpellingList(suggestion.words);
        textBox.value = untouchedSuggestion;
        patternNote.textContent = words.suggestionNote(suggestion.patternNames, suggestion.ruleBreaker, suggestion.reviewWords);
        onReplaced();
    };
    // The buttons in the question vanish with it, so keyboard focus goes back to where it came from
    const closeQuestion = (): void => {
        question.hidden = true;
        (isSamePatternWanted ? samePatternButton : suggestButton).focus();
    };

    const requestList = (isSamePattern: boolean): void => {
        isSamePatternWanted = isSamePattern;
        if (textBox.value.trim() === '' || textBox.value === untouchedSuggestion) {
            question.hidden = true;
            fillBox();
        } else {
            question.hidden = false;
            replaceButton.focus();
        }
    };
    suggestButton.addEventListener('click', () => requestList(false));
    samePatternButton.addEventListener('click', () => requestList(true));
    replaceButton.addEventListener('click', () => {
        fillBox();
        closeQuestion();
    });
    keepButton.addEventListener('click', closeQuestion);

    // Once the person types, the words are theirs, and the pattern no longer speaks for them
    textBox.addEventListener('input', () => {
        patternNote.textContent = '';
    });

    container.append(buttonRow, question, patternNote);
    return container;
}
