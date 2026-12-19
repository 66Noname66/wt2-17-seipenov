import {readFile, writeFile, rename} from 'node:fs/promises'
const file = process.env.TEAMS_FILE || new URL('../data/teams.json', import.meta.url)
const temp = new URL('../data/teams.tmp', import.meta.url)
export async function read() {
  return JSON.parse(await readFile(file, 'utf8'))
}
let pending = Promise.resolve()
export function mutate(change) {
  const task = pending.then(async () => {
    const rows = await read()
    const result = change(rows)
    const target = process.env.TEAMS_FILE ? file + '.tmp' : temp
    await writeFile(target, JSON.stringify(rows, null, 2))
    await rename(target, file)
    return result
  })
  pending = task.catch(() => {})
  return task
}
