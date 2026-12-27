// The controls that turn up all over the page, built one way

export interface ControlOption {
    value: string;
    label: string;
}

export function buildButton(className: string, text: string): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.classList.add(className);
    button.textContent = text;
    return button;
}

/**
 * A group of radio buttons dressed as a segmented control. A radio group
 * cannot be emptied, so a one-must-stay rule comes free.
 */
export function buildSegments(
    groupName: string,
    options: readonly ControlOption[],
    chosenValue: string | undefined,
    onChoose: (value: string) => void
): HTMLElement {
    const row = document.createElement('div');
    row.classList.add('choice-row');
    options.forEach(({ value, label }) => {
        const segment = document.createElement('label');
        segment.classList.add('segment');
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = groupName;
        radio.value = value;
        radio.checked = value === chosenValue;
        radio.addEventListener('change', () => onChoose(value));
        const text = document.createElement('span');
        text.textContent = label;
        segment.append(radio, text);
        row.append(segment);
    });
    return row;
}

// Replaces whatever the dropdown offered before
export function fillDropdown(dropdown: HTMLSelectElement, options: readonly ControlOption[], chosenValue: string): void {
    dropdown.replaceChildren(...options.map(({ value, label }) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = label;
        return option;
    }));
    dropdown.value = chosenValue;
}
