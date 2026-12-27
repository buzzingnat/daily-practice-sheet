import { AnswerPlacement } from '../types';

export interface PrintedPage {
    // Which sheet of the batch, counted from zero
    sheetIndex: number;
    showAnswers: boolean;
}

/**
 * Decides which page follows which, and draws none of them. On the back, every sheet is followed at
 * once by its own answers, so a double-sided printer keeps questions on odd pages and answers on even.
 * Every sheet gets an answer page or none does; one sheet without would put the rest out of step.
 */
export function orderPages(sheetCount: number, hasAnswers: boolean, answerPlacement: AnswerPlacement): PrintedPage[] {
    const questionPages = Array.from({ length: sheetCount }, (unused, sheetIndex): PrintedPage => {
        return { sheetIndex, showAnswers: false };
    });
    if (!hasAnswers) {
        return questionPages;
    }
    const answerPageFor = (page: PrintedPage): PrintedPage => ({ sheetIndex: page.sheetIndex, showAnswers: true });
    if (answerPlacement === 'on-the-back') {
        return questionPages.flatMap((page) => [page, answerPageFor(page)]);
    } else {
        return [...questionPages, ...questionPages.map(answerPageFor)];
    }
}
