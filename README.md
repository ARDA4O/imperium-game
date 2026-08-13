# IMPERIUM

Бір сабаққа арналған браузерлік тарихи стратегия ойыны. Оқушы — билеуші;
7 хат арқылы империяны басқарады, шешім қабылдайды және әр шешімнен кейін
шынайы тарихпен салыстырады.

## Стек

- **React 19 + TypeScript + Vite**
- Иконкалар: `lucide-react`
- Стиль: таза CSS (liquid glass дизайн-жүйесі, `src/styles/globals.css`)
- Backend / auth / API / router **жоқ** — толығымен фронтенд, Vercel-ге дайын
- Прогресс `localStorage`-та сақталады (кілт: `imperium-game-v1`)

## Іске қосу

```bash
npm install
npm run dev       # әзірлеу сервері
```

Басқа командалар:

```bash
npm run build     # production build (tsc + vite)
npm run preview   # build нәтижесін қарау
npm run lint      # oxlint
npm run test      # vitest (логика + өзара әрекет тесттері)
```

## Құрылым

```
src/
  types/game.ts        — типтер
  data/
    scenarios.ts       — 6 сценарий (мәтін, таңдау, delta, тарихи карточка)
    meta.ts            — қарсы алу + №07 қорытынды хат
  lib/
    metrics.ts         — 4 метрика (Саясат, Экономика, Қоғам, Мәдениет)
    gameEngine.ts      — таза reducer + қорытынды есеп логикасы
    storage.ts         — localStorage (схема тексерумен)
  hooks/useGameState.ts
  components/          — экрандар мен UI блоктары
  styles/globals.css   — дизайн-жүйе
public/images/scenarios/ — 12 .webp сурет (mystery + history)
```

## Ойын циклі

Қарсы алу → Штаб (хаттар торы) → мәселе → 3 таңдаудың бірі → салдар + 4 метрика
өзгерісі → «Бұл қандай тарихи оқиғаға ұқсайды?» → тарихи карточка (шешіммен
салыстыру) → Штабқа оралу. 6 мәселе шешілген соң №07 қорытынды хат ашылады →
финалдық таңдау → империя профилі мен шешім жолы.

Метрикалар 0–100 аралығында ұсталады, әр delta дәл бір рет қосылады
(React Strict Mode-та да). Тарих суреті ешқашан ашылымнан бұрын көрсетілмейді.
