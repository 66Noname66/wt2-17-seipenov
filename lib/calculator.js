
export function calculate({ ratingA, ratingB, result, k }) {
    const expectedA = 1 / (1 + 10 ** ((ratingB - ratingA) / 400));
    const expectedB = 1 - expectedA;

    const score = {
        a: 1,
        draw: 0.5,
        b: 0
    }[result];

    const change = k * (score - expectedA);

    return {
        expectedA,
        expectedB,
        newRatingA: ratingA + change,
        newRatingB: ratingB - change,
        category: result === 'a'
            ? 'A wins'
            : result === 'b'
                ? 'B wins'
                : 'Draw'
    };
}
