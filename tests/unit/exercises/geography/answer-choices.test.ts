import { describe, expect, test } from 'vitest';
import { AnswerChoices, drawAnswerChoices, pickAnswerChoices } from '../../../../src/exercises/geography/answer-choices';
import { createRecordingContext } from '../../../support/recording-context';
import { createSeededRandom } from '../../../support/seeded-random';

const SEEDS = Array.from({ length: 200 }, (unused, seed) => seed);
const FONT_SIZE = 10;

// Every letter is half as wide as the type is tall, which keeps the sums honest and simple
function measureText(text: string, fontSize: number): number {
    return text.length * fontSize * 0.5;
}

function pickOverSeeds(answer: string, otherNames: readonly string[]): AnswerChoices[] {
    return SEEDS.map((seed) => pickAnswerChoices(answer, otherNames, FONT_SIZE, measureText, createSeededRandom(seed)));
}

describe('pickAnswerChoices', () => {
    test('deals three different names, with the right answer where it says and in every place in turn', () => {
        const others = ['Chad', 'Mali', 'Togo', 'Niger'];
        const picks = pickOverSeeds('Kenya', others);

        const offenders = picks.filter((choices) => {
            const wrongAnswers = choices.names.filter((name) => others.includes(name));
            return new Set(choices.names).size !== 3
                || wrongAnswers.length !== 2
                || choices.names[choices.correctIndex] !== 'Kenya';
        });
        expect(offenders).toEqual([]);
        expect(new Set(picks.map((choices) => choices.correctIndex))).toEqual(new Set([0, 1, 2]));
        expect(new Set(picks.flatMap((choices) => choices.names))).toEqual(new Set(['Kenya', ...others]));
    });

    test('never deals names too wide for the row, though long ones are in the running', () => {
        // The 236pt between the margins, less three 11pt circles with their gaps and two 8pt spaces
        const roomForNames = 236 - (11 * 3) - (8 * 2);
        const others = ['Burkina Faso', 'Mozambique', 'Rwanda', 'Mali', 'Chad'];
        const picks = pickOverSeeds('Central African Rep.', others);

        const offenders = picks.filter((choices) => {
            return choices.names.reduce((total, name) => total + measureText(name, FONT_SIZE), 0) > roomForNames;
        });
        expect(offenders).toEqual([]);
        // Burkina Faso and Rwanda miss by 3pt, so a gap pinched to squeeze them in would show here.
        // Each longer name fits beside a short one, so it must still get its turn
        expect(new Set(picks.flatMap((choices) => choices.names))).toEqual(new Set(['Central African Rep.', ...others]));
    });

    test('says so when no pair fits, or when there are not two wrong answers to be had', () => {
        const tooLong = 'A name that goes on for rather longer than anyone asked';
        expect(() => pickOverSeeds('Kenya', [tooLong, 'Mali'])).toThrow('Kenya');
        expect(() => pickOverSeeds('Kenya', ['Mali'])).toThrow('Kenya');
    });
});

describe('drawAnswerChoices', () => {
    const choices: AnswerChoices = { names: ['Kenya', 'Mali', 'Chad'], correctIndex: 1, fontSize: FONT_SIZE };

    function draw(showAnswers: boolean) {
        const recording = createRecordingContext();
        const { context, width, height } = recording.quadrantContext;
        drawAnswerChoices(context, width, height, choices, showAnswers);
        return recording;
    }

    test('the worksheet gives nothing away; the key has the same row with only the right circle filled', () => {
        const worksheet = draw(false);
        const key = draw(true);
        expect(worksheet.texts.map((entry) => entry.text)).toEqual(choices.names);
        expect(key.texts).toEqual(worksheet.texts);
        expect(worksheet.calls.filter((call) => call.name === 'fill')).toHaveLength(0);

        // Circles drawn before the fill, the filled one included, tell which was filled
        const fillPositions = key.calls.flatMap((call, position) => (call.name === 'fill' ? [position] : []));
        expect(fillPositions).toHaveLength(1);
        const circlesUpToFill = key.calls.slice(0, fillPositions[0]).filter((call) => call.name === 'arc');
        expect(circlesUpToFill).toHaveLength(choices.correctIndex + 1);
    });

    test('circles and names keep out of each other\'s way and inside the quadrant', () => {
        const { texts, calls, quadrantContext } = draw(false);
        const circles = calls.filter((call) => call.name === 'arc').map((call) => {
            const [centerX, , radius] = call.args as [number, number, number];
            return { left: centerX - radius, right: centerX + radius };
        });
        expect(circles).toHaveLength(texts.length);

        // The recording context calls every name 40 wide
        const nameWidth = 40;
        const offenders = texts.filter((entry, index) => {
            const previous = texts[index - 1];
            const circle = circles[index] as typeof circles[number];
            return (previous !== undefined && circle.left < previous.x + nameWidth)
                || entry.x < circle.right
                || entry.x + nameWidth > quadrantContext.width - 15
                || entry.y > quadrantContext.height;
        });
        expect(offenders).toEqual([]);
    });
});
