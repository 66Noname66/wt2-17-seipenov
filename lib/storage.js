
import {
    readFile,
    writeFile,
    mkdir,
    rename
} from 'node:fs/promises';

const dir = new URL('../data/', import.meta.url);
const file = new URL('history.json', dir);
const temp = new URL('history.tmp', dir);

let queue = Promise.resolve();

async function read() {
    try {
        const data = JSON.parse(
            await readFile(file, 'utf8')
        );

        if (!Array.isArray(data)) {
            throw Error('Invalid history');
        }

        return data;

    } catch (e) {
        if (e.code === 'ENOENT') {
            return [];
        }

        throw e;
    }
}

function serial(task) {
    const next = queue.then(task);
    queue = next.catch(() => {});
    return next;
}

async function write(data) {
    await mkdir(dir, { recursive: true });

    await writeFile(
        temp,
        JSON.stringify(data, null, 2)
    );

    await rename(temp, file);
}

export const history = () => serial(read);

export const append = record => serial(async () => {
    const data = await read();

    data.unshift(record);

    await write(data);
});

export const clear = () => serial(async () => {
    await read();
    await write([]);
});
