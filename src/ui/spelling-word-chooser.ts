import { loadSpellingChoice, saveSpellingChoice } from '../settings/saved-settings';
import { writeSpellingList } from '../settings/spelling-list';
import { listSpellingWeeks, SpellingWeek } from '../settings/spelling-weeks';
import { listThemes, SpellingThemeWords } from '../settings/spelling-word-lookup';
import { getMessages } from '../text/messages';
import { SPELLING_GRADES, SPELLING_MODES } from '../types';
import { buildButton, buildSegments, fillDropdown } from './form-controls';

function buildDropdown(labelText: string): { label: HTMLLabelElement; dropdown: HTMLSelectElement } {
    const label = document.createElement('label');
    label.classList.add('settings-dropdown');
    const dropdown = document.createElement('select');
    label.append(labelText, dropdown);
    return { label, dropdown };
}

// Words nobody typed: an empty box, or one of our own lists with not a letter changed
function isSafeToReplace(text: string): boolean {
    return text.trim() === ''
        || listThemes().some(({ words }) => writeSpellingList(words) === text)
        || SPELLING_GRADES.some((grade) => listSpellingWeeks(grade).some(({ words }) => writeSpellingList(words) === text));
}

interface ReplaceQuestion {
    element: HTMLElement;
    ask(): void;
    close(): void;
}

// Asked before a list takes the place of the person's own words
function buildReplaceQuestion(onReplace: () => void, onAnswered: () => void): ReplaceQuestion {
    const words = getMessages().ui.settings.spelling;
    const element = document.createElement('div');
    element.classList.add('choice-row');
    element.setAttribute('role', 'group');
    element.setAttribute('aria-label', words.replaceQuestion);
    element.hidden = true;
    const questionText = document.createElement('span');
    questionText.textContent = words.replaceQuestion;
    const replaceButton = buildButton('chip', words.replace);
    const keepButton = buildButton('chip', words.keep);
    element.append(questionText, replaceButton, keepButton);

    const close = (): void => {
        element.hidden = true;
    };
    replaceButton.addEventListener('click', () => {
        onReplace();
        close();
        onAnswered();
    });
    keepButton.addEventListener('click', () => {
        close();
        onAnswered();
    });
    return {
        element,
        // Focus goes to the harmless answer, for whoever is still leaning on the Enter key
        ask: (): void => {
            element.hidden = false;
            keepButton.focus();
        },
        close
    };
}

/**
 * Two ways to fill the text box: a grade and its week, or a theme, which heeds no grade. It asks before
 * taking the place of anything the person typed; an untouched list makes way for the next without a fuss.
 */
export function buildSpellingWordChooser(textBox: HTMLTextAreaElement, onReplaced: () => void): HTMLElement {
    const messages = getMessages().ui.settings;
    const words = messages.spelling;
    const themes = listThemes();
    const choice = loadSpellingChoice();

    // A saved week or theme may be gone, if the lists have changed since
    const findWeekNumber = (): number => Math.min(choice.weeks[choice.grade] ?? 1, listSpellingWeeks(choice.grade).length);
    const findWeek = (): SpellingWeek | undefined => listSpellingWeeks(choice.grade)[findWeekNumber() - 1];
    const findTheme = (): SpellingThemeWords | undefined => themes.find(({ name }) => name === choice.theme) ?? themes[0];

    const gradeDropdown = buildDropdown(words.grade);
    const weekDropdown = buildDropdown(words.week);
    const themeDropdown = buildDropdown(words.theme);
    const gradeRow = document.createElement('div');
    gradeRow.append(gradeDropdown.label, weekDropdown.label);
    const themeRow = document.createElement('div');
    themeRow.append(themeDropdown.label);

    const showMode = (): void => {
        gradeRow.hidden = choice.mode !== 'grade';
        themeRow.hidden = choice.mode !== 'theme';
    };
    const showWeeks = (): void => {
        fillDropdown(weekDropdown.dropdown, listSpellingWeeks(choice.grade).map(({ patternNames }, index) => ({
            value: String(index + 1),
            label: words.weekOption(index + 1, patternNames[0] ?? '', patternNames.length > 1)
        })), String(findWeekNumber()));
    };

    const modeRow = buildSegments(
        'spelling-mode',
        SPELLING_MODES.map((mode) => ({ value: mode, label: words.modes[mode] })),
        choice.mode,
        (value) => {
            choice.mode = SPELLING_MODES.find((mode) => mode === value) ?? choice.mode;
            saveSpellingChoice(choice);
            showMode();
        }
    );
    const modeQuestion = document.createElement('span');
    modeQuestion.id = 'spelling-mode-question';
    modeQuestion.textContent = words.modeQuestion;
    modeRow.setAttribute('role', 'radiogroup');
    modeRow.setAttribute('aria-labelledby', modeQuestion.id);
    modeRow.prepend(modeQuestion);

    fillDropdown(gradeDropdown.dropdown, SPELLING_GRADES.map((grade) => ({ value: grade, label: messages.spellingGrades[grade] })), choice.grade);
    gradeDropdown.dropdown.addEventListener('change', () => {
        choice.grade = SPELLING_GRADES.find((grade) => grade === gradeDropdown.dropdown.value) ?? choice.grade;
        saveSpellingChoice(choice);
        showWeeks();
    });
    weekDropdown.dropdown.addEventListener('change', () => {
        choice.weeks[choice.grade] = Number(weekDropdown.dropdown.value);
        saveSpellingChoice(choice);
    });
    fillDropdown(themeDropdown.dropdown, themes.map(({ name }) => ({ value: name, label: words.themeOption(name) })), findTheme()?.name ?? '');
    themeDropdown.dropdown.addEventListener('change', () => {
        choice.theme = themeDropdown.dropdown.value;
        saveSpellingChoice(choice);
    });

    const listNote = document.createElement('p');
    listNote.classList.add('settings-hint');
    listNote.setAttribute('aria-live', 'polite');
    const fillBox = (): void => {
        const theme = findTheme();
        const week = findWeek();
        if (choice.mode === 'theme' && theme) {
            textBox.value = writeSpellingList(theme.words);
            listNote.textContent = words.themeNote(theme.name);
        } else if (week) {
            textBox.value = writeSpellingList(week.words);
            listNote.textContent = words.weekNote(week.patternNames, week.ruleBreaker, week.reviewWords);
        }
        onReplaced();
    };

    const useButton = buildButton('chip', words.useWords);
    // The buttons in the question vanish with it, so keyboard focus goes back to where it came from
    const question = buildReplaceQuestion(fillBox, () => useButton.focus());
    useButton.addEventListener('click', () => {
        if (isSafeToReplace(textBox.value)) {
            question.close();
            fillBox();
        } else {
            question.ask();
        }
    });

    // Once the person types, the words are theirs: the note no longer speaks for them, nor does the question
    textBox.addEventListener('input', () => {
        listNote.textContent = '';
        question.close();
    });

    showMode();
    showWeeks();
    const container = document.createElement('div');
    container.classList.add('settings-chooser');
    container.append(modeRow, gradeRow, themeRow, useButton, question.element, listNote);
    return container;
}
