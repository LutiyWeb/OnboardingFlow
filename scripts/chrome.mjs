// Керує встановленим Chrome напряму, без залежностей. Інший шлях до нього задає змінна CHROME.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function openChrome() {
  const profile = mkdtempSync(join(tmpdir(), 'onboardflow-check-'))
  const browser = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--window-size=1440,900', 'about:blank'])
  const close = async () => {
    const closed = new Promise((resolve) => browser.once('exit', resolve))
    browser.kill()
    await closed
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  }
  const port = await new Promise((resolve, reject) => {
    browser.stderr.on('data', (data) => { const found = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(data); if (found) resolve(found[1]) })
    browser.on('error', reject)
  })
  const [page] = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter(({ type }) => type === 'page')
  const socket = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((resolve) => socket.addEventListener('open', resolve))
  const waiting = new Map()
  let id = 0
  socket.addEventListener('message', ({ data }) => { const message = JSON.parse(data); waiting.get(message.id)?.(message); waiting.delete(message.id) })
  const send = (method, params = {}) => new Promise((resolve) => { waiting.set(++id, resolve); socket.send(JSON.stringify({ id, method, params })) })
  const run = async (expression) => {
    const { result } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? expression)
    return result.result.value
  }
  const ready = async () => { while (!await run(`location.href.startsWith('http') && !!document.querySelector('#root button')`)) await sleep(50) }
  const move = (x, y) => send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
  return { send, run, ready, move, close }
}
