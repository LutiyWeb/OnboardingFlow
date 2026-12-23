// Перевіряє, що повідомлення зникають самі: із закритою й відкритою карткою, під курсором, після помилки запису.
// Запуск: npm run dev, потім npm run check:toasts -- http://localhost:5173/
import { openChrome, sleep } from './chrome.mjs'

const url = process.argv[2] ?? 'http://localhost:5173/'
const watch = `document.querySelector('dialog[open] .watch-button').click()`
const closePanel = `document.querySelector('.panel__header .icon-button').click()`
const breakStorage = `Storage.prototype.setItem = () => { throw new Error('full') }`

const { run, ready, move, send, close } = await openChrome()
const overToast = async () => {
  const [x, y] = await run(`(() => { const box = document.querySelector('.toast').getBoundingClientRect(); return [box.left + 60, box.top + 20] })()`)
  await move(x, y)
  await move(x + 4, y + 2)
}
const cases = [
  { name: 'Картка відкрита', act: () => run(watch) },
  { name: 'Картку закрили', act: async () => { await run(watch); await sleep(400); await run(closePanel) } },
  { name: 'Курсор стоїть на місці появи', act: async () => { await move(1240, 800); await run(watch) } },
  { name: 'Навели, і картку закрили', max: 4800, act: async () => { await run(watch); await sleep(400); await overToast(); await run(closePanel) } },
  { name: 'Навели на 2,5 с і відвели', max: 4800, act: async () => { await run(watch); await sleep(400); for (let i = 0; i < 5; i += 1) { await overToast(); await sleep(500) } await move(5, 5) } },
  { name: 'Помилка запису', max: 7000, act: async () => { await run(breakStorage); await run(watch) } },
]

let failed = 0
try {
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  for (const { name, act, max = 4000 } of cases) {
    await send('Page.navigate', { url })
    await ready()
    await run(`localStorage.clear(); localStorage.setItem('onboardflow:session', 'active'); location.hash = 'employees'; location.reload()`)
    await sleep(150)
    await ready()
    await sleep(400)
    await move(5, 5)
    await run(`[...document.querySelectorAll('.row-link')].find((item) => item.textContent.includes('Андрій')).click()`)
    await sleep(400)
    const started = Date.now()
    await act()
    if (!await run(`!!document.querySelector('.toast')`)) throw new Error(`${name}: повідомлення не з'явилося`)
    while (Date.now() - started < 10000 && await run(`!!document.querySelector('.toast')`)) await sleep(50)
    const time = Date.now() - started
    if (time > max) failed += 1
    console.log(`${time > max ? '✗' : '✓'} ${name}: ${(time / 1000).toFixed(1)} с`)
  }
} finally {
  await close()
}
process.exit(failed ? 1 : 0)
