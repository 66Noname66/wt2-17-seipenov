
import test from 'node:test';
import assert from 'node:assert/strict';

import { calculate } from '../lib/calculator.js';

function close(actual, expected) {
    assert.ok(Math.abs(actual - expected) < 1e-8);
}

test('Equal ratings: Team A wins', () => {
    const result = calculate({
        ratingA: 1500,
        ratingB: 1500,
        result: 'a',
        k: 32
    });

    close(result.expectedA, 0.5);
    close(result.expectedB, 0.5);
    close(result.newRatingA, 1516);
    close(result.newRatingB, 1484);

    assert.equal(result.category, 'A wins');
});

test('Equal ratings: Team B wins', () => {
    const result = calculate({
        ratingA: 1500,
        ratingB: 1500,
        result: 'b',
        k: 24
    });

    close(result.newRatingA, 1488);
    close(result.newRatingB, 1512);

    assert.equal(result.category, 'B wins');
});

test('Equal ratings: Draw', () => {
    const result = calculate({
        ratingA: 1500,
        ratingB: 1500,
        result: 'draw',
        k: 16
    });

    close(result.newRatingA, 1500);
    close(result.newRatingB, 1500);

    assert.equal(result.category, 'Draw');
});

test('Rating difference of 400', () => {
    const result = calculate({
        ratingA: 1600,
        ratingB: 1200,
        result: 'a',
        k: 32
    });

    close(result.expectedA, 10 / 11);
    close(result.expectedB, 1 / 11);

    close(result.newRatingA, 1600 + 32 / 11);
    close(result.newRatingB, 1200 - 32 / 11);
});

test('Minimum rating boundary', () => {
    const result = calculate({
        ratingA: 0,
        ratingB: 0,
        result: 'draw',
        k: 16
    });

    close(result.newRatingA, 0);
    close(result.newRatingB, 0);
});

test('Maximum rating boundary', () => {
    const result = calculate({
        ratingA: 4000,
        ratingB: 4000,
        result: 'draw',
        k: 32
    });

    close(result.newRatingA, 4000);
    close(result.newRatingB, 4000);
});
