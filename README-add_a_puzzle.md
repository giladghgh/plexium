# Plexium – adding a new puzzle

Checklist written 24 Dec 2026 for the project as it stood then (Worker-judged plays, `worker/puzzles/*.ts` rules, per-puzzle `types.shared.ts`). `<id>` is the puzzle's id (e.g. `letterstorm`), `<Name>` its component name (e.g. `Letterstorm`).

## Decide first

1. Id, title, brief, frequency (`daily`/`weekly`/`monthly`) and time limit.
2. The API: what the browser is **shown** (`view`, never the answer while the game is on), what it **keeps** of the player's moves (`log`), and what it **sends to be judged** (`play`). Decide whether the player's working is saved as they go (like Combos, needs `draft`) or only judged plays change the game (like Decypher).

## Shared (browser and Worker)

3. `src/puzzles/meta.ts`: add the `METAS` entry. Its position sets the display order. `flash` is optional; its images must exist in `src/media/flash/`. This creates the id, and TypeScript then flags `registry.ts` until step 9 is done.
4. `src/puzzles/<id>/types.shared.ts`: `export interface <Name>API extends PuzzleAPI { view ; log ; play }`, plus any small types both sides need. No React or browser-only imports: the Worker imports it.

## Worker

5. `worker/puzzles/<id>.json`: the list of games' data. At least `[]` (an empty file is invalid JSON and breaks the build). Game n plays entry n, cycling.
6. `worker/puzzles/<id>.ts`: default export `{ data , view , play , draft? } satisfies Rules<<Name>API,Datum>`. The file name must be the id: the Worker finds rules with `import.meta.glob("./puzzles/*.ts")`. Without this file the puzzle can't be played. `play` returns the game after the move, or a string saying why it's refused; check every field of the move (`Untrusted`). Don't handle the clock, time limit or saving here: `index.ts` does that for every puzzle.

## Browser

7. `src/puzzles/<id>/<Name>.tsx`:
   - default export: `<GameWrapper puzzle="<id>" Game={Game<Name>} />`
   - `Game<Name>({ index , view , until , found , delay }:GameProps<<Name>API["view"]>)`
   - `interface Progress extends GameProgress { log:<Name>API["log"] }` and a `fresh` progress with `timer:Timer.initial` and an empty `log`
   - `useProgress<Progress,<Name>API>("<id>",found,fresh,view)` gives `[saved,setSaved,judge,view]`
   - `Timer.useClock("<id>",progress,setSaved,ready)` and `<Timer clock={clock} onExpire={() => judge({ timeout:true }).catch(() => {})} />`
   - plays go through `judge(play)`; the scorecard shows win/lose/time's up and `<Countdown until={until} delay={delay} />`
8. Optional: `src/puzzles/<id>/logic.ts` for React-free rules the browser also needs (e.g. drawing the board), `<Name>.module.css`, extra components.
9. `src/puzzles/registry.ts`: add `<id>: lazy(() => import("./<id>/<Name>.tsx"))` to `COMPONENTS` (TypeScript requires it).
10. `src/app/pages/Home.tsx`: remove its "Coming soon" `Potentialcard`, if it has one.

## Check and ship

11. `npm run build`: TypeScript catches a missing registry entry, a view/play that doesn't match the API, or a field the browser doesn't expect.
12. `npm run dev` and play it through: first open (reveal, clock starts), pause/resume, a refused play, a win, a loss, running out of time, reloading mid-game, and its card on Home/Latest in each state.
13. Deploy. No database migration is needed: progress is saved under the puzzle's id in the existing table.
