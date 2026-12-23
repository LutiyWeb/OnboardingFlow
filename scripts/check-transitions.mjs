// Наводить мишу на кожен інтерактивний елемент і шукає зміни без проміжних значень.
// Запуск: npm run dev, потім npm run check:transitions -- http://localhost:5173/
// Залежностей немає: керує встановленим Chrome напряму. Інший шлях до нього задає змінна CHROME.
import { openChrome, sleep } from './chrome.mjs'

const url = process.argv[2] ?? 'http://localhost:5173/'

const button = (text) => `[...document.querySelectorAll('button')].findLast((item) => item.textContent.trim() === '${text}' && item.checkVisibility()).click()`
const person = `[...document.querySelectorAll('.row-link')].find((item) => item.textContent.includes('Андрій')).click()`
const screens = [
  { name: 'Вхід', hash: '', login: false, steps: [] },
  { name: 'Огляд', hash: 'overview', steps: [] },
  { name: 'Чекають рішення', hash: 'inbox', steps: [] },
  { name: 'Форма рішення', hash: 'inbox', steps: [button('Вирішити')] },
  { name: 'Панель картки', hash: 'inbox', steps: [`document.querySelector('.tile p').click()`] },
  { name: 'Історія картки', hash: 'inbox', steps: [`document.querySelector('.tile p').click()`, button('Історія')] },
  { name: 'Згорнуте меню', hash: 'overview', steps: [button('Згорнути меню')] },
  { name: 'Нижня панель', hash: 'overview', width: 375, steps: [] },
  { name: 'Співробітники', hash: 'employees', steps: [] },
  { name: 'Календар', hash: 'calendar', steps: [`document.querySelector('[aria-label="Наступний місяць"]').click()`] },
  { name: 'Пошук', hash: 'employees', steps: [`(() => { const field = document.querySelector('.search input'); field.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field, 'а'); field.dispatchEvent(new Event('input', { bubbles: true })) })()`] },
  { name: 'Панель новачка', hash: 'employees', steps: [person] },
  { name: 'Відстежується', hash: 'employees', steps: [person, button('Відстежувати')] },
  { name: 'Мої', hash: 'employees', steps: [person, button('Відстежувати'), `document.querySelector('.panel__header .icon-button').click()`, button('Мої 1')] },
  { name: 'Повідомлення відповідальному', hash: 'employees', steps: [person, `document.querySelector('.stage--current dd .text-link').click()`] },
  { name: 'Завершення етапу', hash: 'employees', steps: [person, button('Завершити етап')] },
  { name: 'Новий співробітник', hash: 'employees', steps: [button('Додати новачка')] },
  { name: 'Запитання про закриття', hash: 'employees', steps: [button('Додати новачка'), `(() => { const select = document.querySelector('dialog select'); select.value = 'qa'; select.dispatchEvent(new Event('change', { bubbles: true })) })()`, `document.querySelector('.panel__header .icon-button').click()`] },
  { name: 'Повідомлення', hash: 'employees', steps: [person, button('Завершити етап'), button('Завершити етап')] },
]

// Виконується на сторінці.
function install() {
  const props = ['background-color', 'background-image', 'color', 'border-top-color', 'border-top-width', 'box-shadow', 'opacity', 'transform', 'filter',
    'outline-style', 'outline-color', 'text-decoration-color', 'text-decoration-line', 'font-weight', 'visibility', 'display', 'width', 'height']
  let targets = []
  window.check = {
    list() {
      const root = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document
      targets = [...root.querySelectorAll('a, button, input, select, textarea, label, li')].filter((item) =>
        item.checkVisibility() && !item.closest('[inert]') && item.tabIndex !== undefined && !item.matches('.sr-only, .date-button input'))
      return targets.length
    },
    point(index) {
      const item = targets[index]
      item.scrollIntoView({ block: 'center', behavior: 'instant' })
      const box = item.getBoundingClientRect()
      const x = box.left + Math.min(box.width / 2, 24), y = box.top + Math.min(box.height / 2, 12)
      const hit = document.elementFromPoint(x, y)
      return hit && (item.contains(hit) || hit.contains(item)) ? { x, y } : null
    },
    watch(index) {
      const item = targets[index]
      const nodes = [...new Set([item, item.parentElement, item.parentElement?.parentElement, item.closest('li, .stuck__row'), ...(item.closest('li, .stuck__row') ?? item).querySelectorAll('*')])].filter(Boolean)
      const read = () => nodes.flatMap((node) => [null, '::before', '::after'].flatMap((pseudo) => {
        const style = getComputedStyle(node, pseudo)
        return pseudo && style.content === 'none' ? props.map(() => '') : props.map((prop) => style.getPropertyValue(prop))
      }))
      const samples = [read()]
      const started = performance.now()
      window.check.result = new Promise((resolve) => {
        const tick = () => {
          samples.push(read())
          if (performance.now() - started < 420) return requestAnimationFrame(tick)
          const first = samples[0], last = samples.at(-1), sudden = []
          let changed = 0
          first.forEach((value, i) => {
            if (value === last[i]) return
            changed += 1
            if (samples.some((sample) => sample[i] !== value && sample[i] !== last[i])) return
            const node = nodes[Math.floor(i / props.length / 3)]
            sudden.push(`${node.tagName.toLowerCase()}.${node.getAttribute('class') ?? ''}${['', '::before', '::after'][Math.floor(i / props.length) % 3]} ${props[i % props.length]}: ${value} → ${last[i]}`)
          })
          resolve({ changed, sudden, frames: samples.length, name: `${item.tagName.toLowerCase()} «${(item.getAttribute('aria-label') ?? item.textContent).trim().slice(0, 30)}»` })
        }
        requestAnimationFrame(tick)
      })
    },
  }
}

let failed = 0, checked = 0, reacting = 0, covered = 0
const queue = [...screens]

// Кожен процес має свій профіль, щоб дані екранів не змішувались.
async function work() {
const { send, run, ready, move, close } = await openChrome()
try {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })

  for (let screen = queue.shift(); screen; screen = queue.shift()) {
    const { name, hash, login = true, width = 1440, steps } = screen
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false })
    await send('Page.navigate', { url })
    await ready()
    await run(`localStorage.clear(); ${login ? `localStorage.setItem('onboardflow:session', 'active');` : ''} location.hash = '${hash}'; location.reload()`)
    await sleep(150)
    await ready()
    await sleep(400)
    for (const step of steps) { await run(step); await sleep(450) }
    await run(`(${install})()`)
    const count = await run('check.list()')
    let screenFailed = 0
    for (let index = 0; index < count; index += 1) {
      await move(1, 1)
      const point = await run(`check.point(${index})`)
      if (!point) { covered += 1; continue }
      const measure = async () => {
        await move(1, 1)
        await sleep(260)
        await run(`check.watch(${index})`)
        await move(point.x, point.y)
        return run('check.result')
      }
      let result = await measure()
      // Браузер міг пропустити кадри. Справжній ривок повториться.
      if (result.sudden.length) {
        const again = await measure()
        if (again.changed) result = again
      }
      const { changed, sudden, name: item } = result
      checked += 1
      if (changed) reacting += 1
      if (sudden.length) { screenFailed += 1; console.log(`✗ ${name}: ${item}\n    ${sudden.slice(0, 4).join('\n    ')}`) }
    }
    failed += screenFailed
    if (!count) throw new Error(`${name}: елементів не знайдено`)
    console.log(`${name}: ${count} елементів, без переходу ${screenFailed}`)
  }
  await run('localStorage.clear()')
} finally {
  await close()
}
}
await Promise.all(Array.from({ length: 4 }, work))
console.log(`Перевірено ${checked}, реагують на наведення ${reacting}, без переходу ${failed}, закриті іншими ${covered}`)
process.exit(failed || !checked ? 1 : 0)
