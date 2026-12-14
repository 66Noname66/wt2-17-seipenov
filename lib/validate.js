
export function validate(raw) {
    const errors = {};
    const values = {};

    for (const field of ['ratingA', 'ratingB']) {
        const v = raw[field];

        if (
            typeof v !== 'string' ||
            !v.trim() ||
            !Number.isFinite(Number(v)) ||
            Number(v) < 0 ||
            Number(v) > 4000
        ) {
            errors[field] = 'Rating must be between 0 and 4000';
        } else {
            values[field] = Number(v);
        }
    }

    if (!['a', 'draw', 'b'].includes(raw.result)) {
        errors.result = 'Select a match result';
    } else {
        values.result = raw.result;
    }

    if (!['16', '24', '32'].includes(raw.k)) {
        errors.k = 'Select 16, 24 or 32';
    } else {
        values.k = Number(raw.k);
    }

    return {
        ok: Object.keys(errors).length === 0,
        values,
        errors
    };
}

