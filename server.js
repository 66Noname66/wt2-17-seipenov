
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

import { calculate } from './lib/calculator.js';
import { validate } from './lib/validate.js';
import { history, append, clear } from './lib/storage.js';

import {
    sendHtml,
    sendJson,
    readBody,
    parseQuery,
    escapeHtml as esc
} from './lib/http-utils.js';

const person = 'Damir Seipenov · Student ID: REPLACE_WITH_ID';

const page = (title, content) => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport"
          content="width=device-width,initial-scale=1">
    <title>${title}</title>
    <link rel="stylesheet" href="/style.css">
</head>
<body>
    <main>
        <h1>${title}</h1>

        ${content}

        <p>
            <a href="/">Calculate again</a> ·
            <a href="/history">Last 10 calculations</a>
        </p>

        <footer>${person}</footer>
    </main>
</body>
</html>
`;

async function form(raw = {}, errors = {}) {
    const template = await readFile(
        new URL('./public/index.html', import.meta.url),
        'utf8'
    );

    return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
        if (key.startsWith('error_')) {
            const msg = errors[key.slice(6)];

            return msg
                ? `<p class="error">${esc(msg)}</p>`
                : '';
        }

        if (key.startsWith('sel_')) {
            const v = key.slice(4);

            const selected = ['a', 'b', 'draw'].includes(v)
                ? raw.result ?? 'a'
                : raw.k ?? '32';

            return v === selected ? 'selected' : '';
        }

        return esc(raw[key] ?? '1500');
    });
}

const routes = new Map();

const route = (method, path, fn) =>
    routes.set(`${method} ${path}`, fn);

route('GET', '/', async (req, res) => {
    sendHtml(res, 200, await form());
});

route('GET', '/style.css', async (req, res) => {
    const css = await readFile(
        new URL('./public/style.css', import.meta.url)
    );

    res.writeHead(200, {
        'Content-Type': 'text/css'
    });

    res.end(css);
});

async function compute(req, res, url, api) {
    const raw = api
        ? parseQuery(url.searchParams)
        : await readBody(req);

    const v = validate(raw);

    if (!v.ok) {
        if (api) {
            return sendJson(res, 400, {
                error: 'ValidationError',
                details: v.errors
            });
        }

        return sendHtml(
            res,
            400,
            await form(raw, v.errors)
        );
    }

    const result = calculate(v.values);
    const createdAt = new Date().toISOString();

    await append({
        id: randomUUID(),
        input: v.values,
        result,
        createdAt
    });

    if (api) {
        return sendJson(res, 200, {
            input: v.values,
            result,
            calculatedAt: createdAt
        });
    }

    const cls = v.values.result === 'draw'
        ? 'draw'
        : v.values.result === 'a'
            ? 'win'
            : 'loss';

    sendHtml(res, 200, page('Match result', `
        <article>
            <p>Rating A: ${v.values.ratingA}</p>
            <p>Rating B: ${v.values.ratingB}</p>
            <p>K-factor: ${v.values.k}</p>

            <h2 class="${cls}">
                ${result.category}
            </h2>

            <p>
                Expected score A:
                ${(result.expectedA * 100).toFixed(2)}%
            </p>

            <p>
                Expected score B:
                ${(result.expectedB * 100).toFixed(2)}%
            </p>

            <p>
                New rating A:
                ${result.newRatingA.toFixed(2)}
            </p>

            <p>
                New rating B:
                ${result.newRatingB.toFixed(2)}
            </p>
        </article>
    `));
}

route('POST', '/calculate', (req, res, url) =>
    compute(req, res, url, false)
);

route('GET', '/api/calculate', (req, res, url) =>
    compute(req, res, url, true)
);

route('GET', '/api/history', async (req, res, url) => {
    const limit = url.searchParams.get('limit') ?? '20';

    if (
        !/^\d+$/.test(limit) ||
        +limit < 1 ||
        +limit > 100
    ) {
        return sendJson(res, 400, {
            error: 'Invalid limit'
        });
    }

    const data = await history();

    sendJson(res, 200, data.slice(0, +limit));
});

route('DELETE', '/api/history', async (req, res) => {
    await clear();

    res.writeHead(204);
    res.end();
});

route('GET', '/history', async (req, res) => {
    const data = await history();

    const items = data.slice(0, 10).map(r => `
        <li>
            ${esc(r.createdAt)} —
            ${esc(r.result.category)}:
            ${Number(r.result.newRatingA).toFixed(2)} /
            ${Number(r.result.newRatingB).toFixed(2)}
        </li>
    `).join('');

    sendHtml(
        res,
        200,
        page('Last 10 calculations', `<ol>${items}</ol>`)
    );
});

route('GET', '/about', async (req, res) => {
    sendHtml(res, 200, page('About', `
        <p>${person}</p>
        <p>Variant 17 — Sports League</p>
    `));
});

const server = http.createServer(async (req, res) => {
    const start = process.hrtime.bigint();

    res.on('finish', () => {
        const duration =
            Number(process.hrtime.bigint() - start) / 1e6;

        console.log(
            `${new Date().toISOString()} ` +
            `${req.method} ${req.url} ` +
            `${res.statusCode} ${duration.toFixed(1)}ms`
        );
    });

    let path = '';

    try {
        const url = new URL(req.url, 'http://localhost');

        path = url.pathname;

        const handler = routes.get(`${req.method} ${path}`);

        if (handler) {
            return await handler(req, res, url);
        }

        const allowed = [...routes.keys()]
            .filter(key => key.endsWith(' ' + path))
            .map(key => key.split(' ')[0]);

        const status = allowed.length ? 405 : 404;

        if (allowed.length) {
            res.setHeader('Allow', allowed.join(', '));
        }

        const message = status === 405
            ? 'Method not allowed'
            : 'Not found';

        return path.startsWith('/api/')
            ? sendJson(res, status, { error: message })
            : sendHtml(res, status, page(message, ''));

    } catch (e) {
        console.error(e);

        if (res.headersSent) {
            return res.destroy();
        }

        const status = e.status === 413 ? 413 : 500;

        const message = status === 413
            ? 'Body too large'
            : 'Internal server error';

        return path.startsWith('/api/')
            ? sendJson(res, status, { error: message })
            : sendHtml(res, status, page(message, ''));
    }
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
