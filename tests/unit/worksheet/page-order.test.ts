import { describe, expect, test } from 'vitest';
import { MAXIMUM_HALF_PAGES } from '../../../src/settings/print-size';
import { AnswerPlacement } from '../../../src/types';
import { orderPages } from '../../../src/worksheet/page-order';

// Reads as a person would leaf through the stack: "questions 1", "answers 1"
function listPages(sheetCount: number, hasAnswers: boolean, answerPlacement: AnswerPlacement): string[] {
    return orderPages(sheetCount, hasAnswers, answerPlacement)
        .map((page) => `${page.showAnswers ? 'answers' : 'questions'} ${page.sheetIndex + 1}`);
}

describe('orderPages with answers at the end', () => {
    test('puts every question page before every answer page', () => {
        expect(listPages(3, true, 'at-the-end')).toEqual([
            'questions 1', 'questions 2', 'questions 3', 'answers 1', 'answers 2', 'answers 3'
        ]);
    });

    test('follows a single sheet with its answers', () => {
        expect(listPages(1, true, 'at-the-end')).toEqual(['questions 1', 'answers 1']);
    });
});

describe('orderPages with answers on the back', () => {
    test('follows a single sheet with its answers', () => {
        expect(listPages(1, true, 'on-the-back')).toEqual(['questions 1', 'answers 1']);
    });

    test('keeps questions on odd pages and their own answers on the next, for every size of batch', () => {
        const offenders: string[] = [];
        for (let sheetCount = 1; sheetCount <= Math.ceil(MAXIMUM_HALF_PAGES / 2); sheetCount += 1) {
            const pages = listPages(sheetCount, true, 'on-the-back');
            if (pages.length !== sheetCount * 2) {
                offenders.push(`${sheetCount} sheets: ${pages.length} pages`);
            }
            pages.forEach((page, pageIndex) => {
                const sheetNumber = Math.floor(pageIndex / 2) + 1;
                const expected = `${pageIndex % 2 === 0 ? 'questions' : 'answers'} ${sheetNumber}`;
                if (page !== expected) {
                    offenders.push(`${sheetCount} sheets, page ${pageIndex + 1}: ${page}, not ${expected}`);
                }
            });
        }
        expect(offenders).toEqual([]);
    });
});

describe('orderPages with nothing to answer', () => {
    test('prints the question pages alone, wherever the answers would have gone', () => {
        expect(listPages(2, false, 'at-the-end')).toEqual(['questions 1', 'questions 2']);
        expect(listPages(2, false, 'on-the-back')).toEqual(['questions 1', 'questions 2']);
    });
});
