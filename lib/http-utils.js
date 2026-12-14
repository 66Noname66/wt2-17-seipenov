
export function sendHtml(res, status, body) {
    res.writeHead(status, {
        'Content-Type': 'text/html; charset=utf-8'
    });

    res.end(body);
}

export function sendJson(res, status, body) {
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8'
    });

    res.end(JSON.stringify(body));
}

export const parseQuery = params =>
    Object.fromEntries(params);

export function readBody(req) {
    return new Promise((resolve, reject) => {
        let size = 0;
        let chunks = [];
        let failed = false;

        req.on('data', chunk => {
            if (failed) return;

            size += chunk.length;

            if (size > 10240) {
                failed = true;
                chunks = [];

                reject(
                    Object.assign(
                        Error('Body too large'),
                        { status: 413 }
                    )
                );
            } else {
                chunks.push(chunk);
            }
        });

        req.on('end', () => {
            if (!failed) {
                const body = Buffer.concat(chunks).toString();

                resolve(
                    parseQuery(new URLSearchParams(body))
                );
            }
        });

        req.on('error', reject);

        req.on('aborted', () => {
            reject(Error('Request aborted'));
        });
    });
}

export const escapeHtml = value =>
    String(value ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
