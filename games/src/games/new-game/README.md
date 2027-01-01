# Add a game

The template uses `NewGame` as its URL name and `new-game` as its directory name.
The steps below use `Foo` and `foo` for the new game. All paths start at the repository root.

## Copy the template

1. Copy the TypeScript files and tests from `games/src/games/new-game/` to `games/src/games/foo/`.
2. Copy `games/src/public/new-game.ts` to `games/src/public/foo.ts`. This exposes the game through `@everyboard/games/foo`.
3. Copy `src/app/games/new-game/` to `src/app/games/foo/`, including the component, template, tutorial, definition and tests.
4. Replace `NewGame` with `Foo` and `new-game` with `foo` in filenames, class names, selectors and imports. Keep `super('Foo')` in the component consistent with the URL name.
5. Run `npm run dependencies:build` before testing the Angular component.

## Register the game

Keep the board, tutorial and rules together in [the definition](../../../../src/app/games/new-game/NewGameDefinition.ts).
The component declares the AI dependencies. The exported `createDefinition()` function creates a fresh definition and tutorial on each call.

Add a localized description to `GameDescription.ts` next to [GameInfo.ts](../../../../src/app/components/normal-component/pick-game/GameInfo.ts).
Follow the existing descriptions and name the new function `FOO`.
Add this entry to the array in `GameInfo.fillAllGames()`, using the actual creation date.

```ts
new GameInfo(
    $localize`Foo`,
    'Foo',
    lazy(() => import('../../../games/foo/FooDefinition')),
    new Date('2026-01-01'),
    GameDescription.FOO(),
),
```

Use a literal URL name and a relative dynamic import for each selectable game, including each variant.
Keep all static imports of game implementations out of `GameInfo.ts` so the catalog can display metadata without downloading boards.
Add `Foo.png` under both `src/assets/images/light/` and `src/assets/images/dark/`.

## Implement and test

- Start with the move, state and rules, then implement the board, tutorial and AI. Write tests as you go.
- Replace the introductory tutorial step with instructions for your game. The demo uses tutorial positions to render its cards.
- Remove the template-only registration and its two hooks in the copied component spec. The shared test setup loads registered games before `fakeAsync`. Keep the asynchronous board setup and adapt the assertions to Foo.
- Check `this.canUserPlay(id)` before handling a player interaction and pass failures to `cancelMove`. Add the methods and example arguments to [clickableMethods.spec.ts](../../../../src/app/components/game-components/game-component/tests/clickableMethods.spec.ts) for the online observer tests.
- Add the URL name and board component to the route cases in [game-resolution.spec.ts](../../../../src/app/game-resolution.spec.ts).
- Run `npm run test:ci`, `npm run check`, `npm run build -- --stats-json` and `npm run check:game-bundles` in order. In a fresh browser session, verify that opening the description leaves the game chunk unloaded and starting a game renders the board.

See [CONTRIBUTING.md](../../../../CONTRIBUTING.md) for translations and other project checks.
